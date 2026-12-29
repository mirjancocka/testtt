<?php
// Kopieren als config.php und ausfüllen. Ohne config.php nimmt die Seite keine Bestellungen an.
return [
    'aktiv' => true,
    // Passwort für /kueche/, mindestens 10 Zeichen (oder ein Wert aus password_hash())
    'passwort' => '',
    'mail_kueche' => 'info@alsole.de',   // erhält jede neue Bestellung, leer = keine E-Mail
    'mail_absender' => 'info@alsole.de',
    'seite' => 'https://alsole.de',
    // Ordner für die Bestelldaten, außerhalb des öffentlichen Webordners
    'daten' => dirname(__DIR__, 2) . '/alsole-bestellungen',
    // Namen, Adressen und Telefonnummern werden nach so vielen Tagen gelöscht
    'loeschen_nach_tagen' => 30,
];
