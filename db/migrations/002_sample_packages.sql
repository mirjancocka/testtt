-- Sample packages, created UNPUBLISHED. They are a starting point for the owner:
-- review dishes, set prices and publish them in Admin → Menüs. Nothing here is
-- shown on the public site until it is published.
insert into packages (slug, name, category, summary, items, dietary, min_guests, sort_order) values
('aperitivo-fingerfood', 'Aperitivo', 'fingerfood',
 'Kleine Happen zum Stehempfang, zum Sektempfang oder für den Abend im Büro.',
 array['Bruschette mit Tomate und Basilikum','Arancini mit Mozzarella','Caprese-Spieße','Focaccia mit Rosmarin','Mini-Tramezzini'],
 array['vegetarisch-moeglich'], 20, 10),
('buffet-mediterraneo', 'Buffet Mediterraneo', 'buffet',
 'Warmes und kaltes Buffet zum Selbstbedienen – für Feiern, bei denen alle ins Gespräch kommen sollen.',
 array['Antipasti-Auswahl','Insalata mista','Lasagne al forno','Hähnchen mit Zitrone und Kräutern','Ofengemüse','Tiramisu'],
 array['vegetarisch-moeglich','vegan-moeglich'], 25, 20),
('menu-nozze', 'Hochzeitsmenü', 'menue',
 'Gesetztes Menü in mehreren Gängen, am Tisch serviert – auf Wunsch mit Servicepersonal.',
 array['Antipasto misto','Hausgemachte Pasta','Hauptgang nach Saison','Dolce'],
 array['vegetarisch-moeglich'], 30, 30),
('pranzo-ufficio', 'Pranzo im Büro', 'office',
 'Mittagessen für Teams, geliefert und verzehrfertig – für Meetings, Workshops und Schulungen.',
 array['Pasta des Tages','Gemischter Salat','Focaccia','Obst oder kleines Dessert'],
 array['vegetarisch-moeglich'], 10, 40)
on conflict (slug) do nothing;
