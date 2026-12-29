<?php
declare(strict_types=1);
// Bestellsystem Al Sole. Eine Datei, eine SQLite-Datenbank, keine fremden Dienste.
date_default_timezone_set('Europe/Berlin');
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const COOKIE = 'alsole_kueche';
const AKTIV = ['neu', 'angenommen', 'unterwegs', 'bereit'];

function out(array $d, int $code = 200): never { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function fail(string $msg, int $code = 400, string $field = ''): never { out(['error' => $msg, 'field' => $field], $code); }
set_exception_handler(function (Throwable $e) { error_log('Al Sole Bestellung: ' . $e->getMessage()); fail('Das hat nicht geklappt. Bitte rufen Sie uns an.', 500); });

$karte = json_decode((string) file_get_contents(__DIR__ . '/karte.json'), true, 32, JSON_THROW_ON_ERROR);
$cfg = is_file(__DIR__ . '/config.php') ? require __DIR__ . '/config.php' : [];
$aktiv = !empty($cfg['aktiv']) && strlen((string) ($cfg['passwort'] ?? '')) >= 10;
$now = new DateTimeImmutable($cfg['testzeit'] ?? 'now');

function db(): PDO {
    static $db; global $cfg;
    if ($db) return $db;
    $dir = $cfg['daten'];
    if (!is_dir($dir) && !mkdir($dir, 0700, true)) throw new RuntimeException('Datenordner fehlt');
    $db = new PDO('sqlite:' . $dir . '/bestellungen.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $db->exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;
        CREATE TABLE IF NOT EXISTS bestellung (id INTEGER PRIMARY KEY, token TEXT UNIQUE, schluessel TEXT UNIQUE, tag TEXT, nr INTEGER, status TEXT, art TEXT, wunsch TEXT, minuten INTEGER, fertig_um INTEGER, grund TEXT, posten TEXT, summe INTEGER, liefer INTEGER, zahlung TEXT, name TEXT, telefon TEXT, email TEXT, strasse TEXT, plz TEXT, ort TEXT, hinweis TEXT, erstellt INTEGER, geaendert INTEGER);
        CREATE INDEX IF NOT EXISTS b_status ON bestellung(status); CREATE INDEX IF NOT EXISTS b_wunsch ON bestellung(wunsch);
        CREATE TABLE IF NOT EXISTS wert (k TEXT PRIMARY KEY, v TEXT);
        CREATE TABLE IF NOT EXISTS sitzung (hash TEXT PRIMARY KEY, bis INTEGER);
        CREATE TABLE IF NOT EXISTS versuch (art TEXT, ip TEXT, zeit INTEGER);');
    return $db;
}
function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }
function wert(string $k, string $or = ''): string { $v = q('SELECT v FROM wert WHERE k=?', [$k])->fetchColumn(); return $v === false ? $or : $v; }
function merke(string $k, string $v): void { q('INSERT INTO wert(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', [$k, $v]); }

// Zu viele Versuche derselben Adresse bremsen. Die IP wird nur gehasht und kurz behalten.
function bremse(string $art, int $max, int $sek, bool $zaehlen = true): void {
    global $now, $cfg;
    $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $cfg['passwort']); $t = $now->getTimestamp();
    q('DELETE FROM versuch WHERE zeit < ?', [$t - 3600]);
    if ((int) q('SELECT COUNT(*) FROM versuch WHERE art=? AND ip=? AND zeit>?', [$art, $ip, $t - $sek])->fetchColumn() >= $max) fail('Zu viele Versuche. Bitte warten Sie kurz oder rufen Sie uns an.', 429);
    if ($zaehlen) q('INSERT INTO versuch VALUES(?,?,?)', [$art, $ip, $t]);
}

function fenster(DateTimeImmutable $tag): ?array {
    global $karte;
    $h = $karte['hours'][(int) $tag->format('w')];
    return $h ? [$tag->modify($h[0]), $tag->modify($h[1])] : null;
}
function zeiten(): array {
    global $karte, $now;
    $voll = q("SELECT wunsch, COUNT(*) n FROM bestellung WHERE wunsch IS NOT NULL AND status<>'abgelehnt' GROUP BY wunsch")->fetchAll(PDO::FETCH_KEY_PAIR);
    $tage = []; $frueh = $now->modify('+' . $karte['lead'] . ' minutes');
    for ($d = 0; $d < $karte['days']; $d++) {
        $f = fenster($now->setTime(0, 0)->modify("+$d days")); if (!$f) continue;
        $l = [];
        for ($t = $f[0]->modify('+' . $karte['lead'] . ' minutes'); $t <= $f[1]; $t = $t->modify('+' . $karte['step'] . ' minutes'))
            if ($t >= $frueh && ($voll[$t->format('Y-m-d H:i')] ?? 0) < $karte['perSlot']) $l[] = $t->format('H:i');
        if ($l) $tage[] = ['date' => $f[0]->format('Y-m-d'), 'times' => $l];
    }
    return $tage;
}
function lage(): array {
    global $aktiv, $now;
    if (!$aktiv) return ['active' => false, 'open' => false, 'reason' => 'aus', 'soldOut' => [], 'days' => []];
    $f = fenster($now->setTime(0, 0)); $t = $now->getTimestamp();
    $grund = '';
    if (!$f || $now < $f[0] || $now > $f[1]) $grund = 'zu';
    elseif ((int) wert('pause', '0') > $t) $grund = 'pause';
    elseif ((int) wert('gesehen', '0') < $t - 180) $grund = 'offline'; // Küchenbildschirm ist aus: nichts annehmen, was niemand sieht
    return ['active' => true, 'open' => $grund === '', 'reason' => $grund, 'soldOut' => json_decode(wert('aus', '[]'), true), 'days' => zeiten()];
}

function kueche(): void {
    global $now;
    $c = (string) ($_COOKIE[COOKIE] ?? '');
    if ($c === '' || !q('SELECT 1 FROM sitzung WHERE hash=? AND bis>?', [hash('sha256', $c), $now->getTimestamp()])->fetchColumn()) fail('Bitte anmelden.', 401);
}
function keks(string $v, int $bis): void { setcookie(COOKIE, $v, ['expires' => $bis, 'path' => '/bestellung/', 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off', 'httponly' => true, 'samesite' => 'Strict']); }

function geld(int $c): string { return number_format($c / 100, 2, ',', '.') . ' €'; }
function post(string $an, string $betreff, string $text): void {
    global $cfg;
    if (!$an || !empty($cfg['ohne_mail'])) return;
    $von = $cfg['mail_absender'];
    @mail($an, mb_encode_mimeheader($betreff, 'UTF-8'), $text, "From: Al Sole <$von>\r\nReply-To: $von\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit");
}
function bon(array $b): string {
    $z = array_map(fn($p) => $p['n'] . ' x ' . $p['name'] . '  ' . geld($p['n'] * $p['cents']) . ($p['note'] ? "\n    " . $p['note'] : ''), json_decode($b['posten'], true));
    if ($b['liefer']) $z[] = 'Lieferung  ' . geld((int) $b['liefer']);
    return implode("\n", $z) . "\n\nGesamt  " . geld((int) $b['summe']) . "\nZahlung: " . $b['zahlung'] . ($b['art'] === 'lieferung' ? ' bei Lieferung' : ' bei Abholung');
}

function text(array $in, string $k, int $max, bool $pflicht, string $msg): string {
    $v = $in[$k] ?? ''; if (!is_string($v)) $v = '';
    $v = trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v));
    if (mb_strlen($v) > $max) fail('Dieser Text ist zu lang.', 400, $k);
    if ($pflicht && mb_strlen($v) < 2) fail($msg, 400, $k);
    return $v;
}

function bestellen(array $in): never {
    global $karte, $cfg, $now;
    if (!empty($in['website'])) fail('Das hat nicht geklappt. Bitte rufen Sie uns an.'); // Falle für Bots
    $key = $in['key'] ?? ''; if (!is_string($key) || !preg_match('/^[a-z0-9-]{16,64}$/i', $key)) fail('Bitte laden Sie die Seite neu.');
    if ($t = q('SELECT token FROM bestellung WHERE schluessel=?', [$key])->fetchColumn()) out(['token' => $t]); // doppelt gesendet
    bremse('bestellung', 6, 600);
    $lage = lage();

    $art = ($in['type'] ?? '') === 'abholung' ? 'abholung' : 'lieferung';
    $posten = []; $summe = 0; $stueck = 0; $alle = array_column($karte['items'], null, 'id');
    foreach (is_array($in['items'] ?? null) ? $in['items'] : [] as $p) {
        $i = is_array($p) && is_string($p['id'] ?? null) ? ($alle[$p['id']] ?? null) : null; $n = $p['n'] ?? 0;
        if (!$i || !is_int($n) || $n < 1 || $n > 20) fail('Bitte prüfen Sie Ihre Auswahl.', 400, 'items');
        if (in_array($i['id'], $lage['soldOut'], true)) fail($i['name'] . ' ist gerade ausverkauft.', 409, 'items');
        $posten[] = ['id' => $i['id'], 'name' => $i['name'], 'n' => $n, 'cents' => $i['cents'], 'note' => text($p, 'note', 120, false, '')];
        $summe += $n * $i['cents']; $stueck += $n;
    }
    if (!$posten || $stueck > 40) fail($posten ? 'Für so große Bestellungen rufen Sie uns bitte an.' : 'Ihr Karton ist noch leer.', 400, 'items');

    $name = text($in, 'name', 80, true, 'Bitte geben Sie Ihren Namen an.');
    $tel = text($in, 'phone', 30, true, 'Bitte geben Sie eine Telefonnummer an.');
    if (strlen((string) preg_replace('/\D/', '', $tel)) < 6 || !preg_match('#^[\d\s+()/.-]+$#', $tel)) fail('Bitte prüfen Sie die Telefonnummer.', 400, 'phone');
    $mail = text($in, 'email', 120, false, '');
    if ($mail !== '' && !filter_var($mail, FILTER_VALIDATE_EMAIL)) fail('Bitte prüfen Sie die E-Mail-Adresse.', 400, 'email');
    $str = $plz = $ort = ''; $liefer = 0;
    if ($art === 'lieferung') {
        $str = text($in, 'street', 120, true, 'Bitte geben Sie Straße und Hausnummer an.');
        if (!preg_match('/\d/', $str)) fail('Bitte ergänzen Sie die Hausnummer.', 400, 'street');
        $zone = array_column($karte['zones'], null, 'plz')[is_string($in['plz'] ?? null) ? $in['plz'] : ''] ?? null;
        if (!$zone) fail('Dorthin liefern wir leider nicht. Sie können gern abholen.', 400, 'plz');
        if ($summe < $zone['min']) fail('Wir liefern ab ' . geld($zone['min']) . ' Bestellwert.', 400, 'items');
        [$plz, $ort, $liefer] = [$zone['plz'], $zone['ort'], $zone['fee']];
    }
    $zahl = array_column($karte['pay'], 'label', 'id')[is_string($in['pay'] ?? null) ? $in['pay'] : ''] ?? null; if (!$zahl) fail('Bitte wählen Sie, wie Sie zahlen.', 400, 'pay');
    $hinweis = text($in, 'note', 300, false, '');

    db()->exec('BEGIN IMMEDIATE');
    try {
        $wunsch = null; $w = $in['time'] ?? '';
        if ($w === '') { if (!$lage['open']) { db()->exec('ROLLBACK'); fail('Sofort geht es gerade nicht. Bitte wählen Sie eine Wunschzeit.', 409, 'time'); } }
        else {
            [$d, $u] = array_pad(explode(' ', is_string($w) ? $w : ''), 2, '');
            $frei = array_column(zeiten(), 'times', 'date');
            if (!in_array($u, $frei[$d] ?? [], true)) { db()->exec('ROLLBACK'); fail('Diese Zeit ist inzwischen vergeben. Bitte wählen Sie eine andere.', 409, 'time'); }
            $wunsch = "$d $u";
        }
        $tag = $now->format('Y-m-d'); $token = bin2hex(random_bytes(16)); $ts = $now->getTimestamp();
        $nr = 1 + (int) q('SELECT MAX(nr) FROM bestellung WHERE tag=?', [$tag])->fetchColumn();
        q('INSERT INTO bestellung(token,schluessel,tag,nr,status,art,wunsch,posten,summe,liefer,zahlung,name,telefon,email,strasse,plz,ort,hinweis,erstellt,geaendert) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
            [$token, $key, $tag, $nr, 'neu', $art, $wunsch, json_encode($posten, JSON_UNESCAPED_UNICODE), $summe + $liefer, $liefer, $zahl, $name, $tel, $mail, $str, $plz, $ort, $hinweis, $ts, $ts]);
        db()->exec('COMMIT');
    } catch (Throwable $e) { try { db()->exec('ROLLBACK'); } catch (Throwable) {} throw $e; }

    $b = q('SELECT * FROM bestellung WHERE token=?', [$token])->fetch();
    $wann = $wunsch ? "Wunschzeit: $wunsch Uhr" : 'So schnell wie möglich';
    post((string) ($cfg['mail_kueche'] ?? ''), "Bestellung Nr. $nr, " . ($art === 'lieferung' ? 'Lieferung' : 'Abholung'), "$wann\n\n" . bon($b) . "\n\n$name\n$tel\n" . ($str ? "$str\n$plz $ort\n" : '') . ($hinweis ? "\nHinweis: $hinweis\n" : '') . "\nAnnehmen: {$cfg['seite']}/kueche/");
    post($mail, "Ihre Bestellung Nr. $nr bei Al Sole", "Guten Tag $name,\n\nwir haben Ihre Bestellung erhalten. Sobald die Küche sie annimmt, erfahren Sie die Uhrzeit.\n\n$wann\n\n" . bon($b) . "\n\nStand ansehen: {$cfg['seite']}/bestellung/#$token\nFragen: {$karte['phone']}\n\nAl Sole GbR, Strandbaddamm 3, 22880 Wedel");
    out(['token' => $token]);
}

function oeffentlich(array $b): array {
    return ['nr' => (int) $b['nr'], 'status' => $b['status'], 'type' => $b['art'], 'time' => $b['wunsch'], 'readyAt' => $b['fertig_um'] ? (int) $b['fertig_um'] : null, 'reason' => $b['grund'], 'items' => json_decode($b['posten'], true), 'total' => (int) $b['summe'], 'fee' => (int) $b['liefer'], 'pay' => $b['zahlung'], 'created' => (int) $b['erstellt']];
}

$a = (string) ($_GET['a'] ?? ''); $post = $_SERVER['REQUEST_METHOD'] === 'POST'; $in = [];
if ($post) {
    // Eigener Kopf plus SameSite-Cookie: fremde Seiten können nichts auslösen
    if (($_SERVER['HTTP_X_ALSOLE'] ?? '') !== '1') fail('Nicht erlaubt.', 403);
    $raw = (string) file_get_contents('php://input', false, null, 0, 20001); if (strlen($raw) > 20000) fail('Zu groß.', 413);
    $in = json_decode($raw, true); if (!is_array($in)) fail('Ungültige Anfrage.');
}
if ($a === 'status') out(lage());
if (!$aktiv) fail('Online-Bestellungen sind noch nicht eingeschaltet.', 503);
$t = $now->getTimestamp();

if ($a === 'order' && $post) bestellen($in);
if ($a === 'track') {
    $b = q('SELECT * FROM bestellung WHERE token=?', [is_string($_GET['t'] ?? null) ? $_GET['t'] : ''])->fetch();
    $b ? out(oeffentlich($b)) : fail('Diese Bestellung haben wir nicht gefunden.', 404);
}
if ($a === 'login' && $post) {
    bremse('login', 8, 900, false);
    $p = is_string($in['password'] ?? null) ? $in['password'] : ''; $soll = $cfg['passwort'];
    if (!(password_get_info($soll)['algo'] ? password_verify($p, $soll) : hash_equals($soll, $p))) { bremse('login', 8, 900); usleep(400000); fail('Das Passwort stimmt nicht.', 401, 'password'); }
    $c = bin2hex(random_bytes(32)); $bis = $t + 30 * 86400;
    q('DELETE FROM sitzung WHERE bis<?', [$t]); q('INSERT INTO sitzung VALUES(?,?)', [hash('sha256', $c), $bis]);
    keks($c, $bis); out(['ok' => true]);
}
if ($a === 'logout' && $post) { q('DELETE FROM sitzung WHERE hash=?', [hash('sha256', (string) ($_COOKIE[COOKIE] ?? ''))]); keks('', 1); out(['ok' => true]); }

if (in_array($a, ['orders', 'set', 'stock', 'pause'], true)) {
    kueche();
    if ($a === 'orders') {
        merke('gesehen', (string) $t);
        q("UPDATE bestellung SET name='',telefon='',email='',strasse='',hinweis='' WHERE erstellt<? AND name<>''", [$t - 86400 * max(1, (int) ($cfg['loeschen_nach_tagen'] ?? 30))]);
        $l = q("SELECT * FROM bestellung WHERE status IN ('neu','angenommen','unterwegs','bereit') OR geaendert>? ORDER BY COALESCE(wunsch, datetime(erstellt,'unixepoch','localtime')), id", [$now->setTime(0, 0)->getTimestamp()])->fetchAll();
        out(['orders' => array_map(fn($b) => oeffentlich($b) + ['id' => (int) $b['id'], 'name' => $b['name'], 'phone' => $b['telefon'], 'street' => $b['strasse'], 'plz' => $b['plz'], 'ort' => $b['ort'], 'note' => $b['hinweis']], $l), 'soldOut' => json_decode(wert('aus', '[]'), true), 'pause' => max(0, (int) wert('pause', '0') - $t)]);
    }
    if (!$post) fail('Nicht erlaubt.', 405);
    if ($a === 'pause') { $m = $in['minutes'] ?? 0; if (!is_int($m) || $m < 0 || $m > 720) fail('Ungültige Dauer.'); merke('pause', (string) ($m ? $t + $m * 60 : 0)); out(['ok' => true]); }
    if ($a === 'stock') {
        $id = $in['id'] ?? ''; if (!in_array($id, array_column($karte['items'], 'id'), true)) fail('Unbekanntes Gericht.');
        $aus = array_values(array_diff(json_decode(wert('aus', '[]'), true), [$id])); if (empty($in['on'])) $aus[] = $id;
        merke('aus', json_encode($aus)); out(['ok' => true]);
    }
    $b = q('SELECT * FROM bestellung WHERE id=?', [(int) ($in['id'] ?? 0)])->fetch(); if (!$b) fail('Bestellung nicht gefunden.', 404);
    $neu = $in['status'] ?? '';
    $wege = ['neu' => ['angenommen', 'abgelehnt'], 'angenommen' => [$b['art'] === 'lieferung' ? 'unterwegs' : 'bereit', 'abgelehnt'], 'unterwegs' => ['fertig'], 'bereit' => ['fertig']];
    if (!in_array($neu, $wege[$b['status']] ?? [], true)) fail('Dieser Schritt geht nicht mehr. Bitte die Liste ansehen.', 409);
    $min = null; $um = $b['fertig_um']; $grund = null;
    if ($neu === 'angenommen') {
        $min = $in['minutes'] ?? 0;
        if ($b['wunsch']) $um = (new DateTimeImmutable($b['wunsch']))->getTimestamp();
        else { if (!is_int($min) || $min < 5 || $min > 180) fail('Bitte eine Zeit wählen.'); $um = $t + $min * 60; }
    }
    if ($neu === 'abgelehnt') $grund = text($in, 'reason', 160, true, 'Bitte einen Grund angeben.');
    // Nur ändern, wenn kein zweites Gerät schneller war
    if (!q('UPDATE bestellung SET status=?, minuten=COALESCE(?,minuten), fertig_um=?, grund=?, geaendert=? WHERE id=? AND status=?', [$neu, $min, $um, $grund, $t, $b['id'], $b['status']])->rowCount()) fail('Ein anderes Gerät war schneller.', 409);
    if ($neu === 'angenommen') post($b['email'], "Ihre Bestellung Nr. {$b['nr']} ist angenommen", "Guten Tag {$b['name']},\n\ndie Küche hat Ihre Bestellung angenommen. " . ($b['art'] === 'lieferung' ? 'Sie ist voraussichtlich um ' : 'Sie können sie voraussichtlich um ') . date('H:i', (int) $um) . ($b['art'] === 'lieferung' ? ' Uhr bei Ihnen.' : ' Uhr abholen.') . "\n\nStand ansehen: {$cfg['seite']}/bestellung/#{$b['token']}\n\nAl Sole");
    if ($neu === 'abgelehnt') post($b['email'], "Ihre Bestellung Nr. {$b['nr']}", "Guten Tag {$b['name']},\n\nleider können wir Ihre Bestellung nicht ausführen: $grund\nEs entstehen Ihnen keine Kosten. Fragen: {$karte['phone']}\n\nAl Sole");
    out(['ok' => true]);
}
fail('Unbekannte Anfrage.', 404);
