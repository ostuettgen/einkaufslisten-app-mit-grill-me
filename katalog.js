// Abteilungen in typischer Supermarkt-Reihenfolge: id, Name, Farbe
const ABT = [
  ['obst', 'Obst & Gemüse', '#96d64b'], ['brot', 'Brot & Gebäck', '#ffb648'], ['fleisch', 'Fleisch & Fisch', '#ff8d80'],
  ['kuehl', 'Kühlregal', '#8fcbfa'], ['vorrat', 'Vorräte', '#ffdb3a'], ['frueh', 'Frühstück & Kaffee', '#e2a676'],
  ['suess', 'Süßes & Salziges', '#ff9fc9'], ['getraenke', 'Getränke', '#4fd1bd'], ['tk', 'Tiefkühl', '#bfe4ec'],
  ['drogerie', 'Drogerie', '#c9b6ff'], ['haushalt', 'Haushalt', '#aebfd0'], ['sonst', 'Sonstiges', '#e4e0ee'],
];
// Name | übliche Tage zwischen zwei Einkäufen | Zeichnung | andere Namen
const ROH = {
  obst: `Äpfel|8|apfel|Apfel
Bananen|6|banane
Tomaten|6|tomate|Rispentomaten,Cocktailtomaten
Gurke|7|gurke|Salatgurke,Zucchini
Möhren|12|moehre|Karotten,Mohrrüben
Kartoffeln|14|kartoffel|Süßkartoffeln
Zwiebeln|18|zwiebel|Schalotten,Frühlingszwiebeln
Knoblauch|30|knoblauch
Salat|7|salat|Kopfsalat,Feldsalat,Rucola,Spinat,Eisbergsalat
Paprika|8|paprika
Brokkoli|14|brokkoli|Blumenkohl
Champignons|14|pilz|Pilze
Avocado|10|avocado
Zitronen|18|zitrone|Limetten
Orangen|12|orange|Mandarinen,Clementinen
Birnen|14|birne
Trauben|14|traube|Weintrauben,Heidelbeeren,Blaubeeren
Erdbeeren|14|erdbeere|Himbeeren
Kräuter|12|kraeuter|Basilikum,Petersilie,Schnittlauch,Minze
Blumen|21|blumen|Tulpen,Rosen`,
  brot: `Brot|5|brot|Vollkornbrot,Baguette
Brötchen|5|broetchen|Semmeln,Schrippen
Toast|12|brot|Toastbrot
Brezeln|12|brezel|Laugenbrezeln
Croissants|14|croissant
Wraps|28|broetchen|Tortillas,Burgerbrötchen`,
  fleisch: `Hackfleisch|12|hack|Hack,Rinderhack,Gehacktes
Hähnchenbrust|12|huhn|Hähnchen,Hühnchen,Hähnchenfilet,Pute
Steak|21|fleisch|Rindfleisch,Schnitzel,Schweinefleisch,Gulasch,Fleisch
Bratwurst|21|wurst|Würstchen,Wiener
Salami|10|wurst|Wurst
Schinken|10|schinken|Aufschnitt,Speck
Lachs|18|fisch|Fisch,Forelle,Räucherlachs`,
  kuehl: `Milch|5|milch|H-Milch,Vollmilch
Hafermilch|7|hafermilch|Haferdrink,Sojamilch,Mandelmilch
Butter|12|butter|Margarine
Eier|9|ei|Ei
Käse|8|kaese|Gouda,Emmentaler,Bergkäse
Mozzarella|14|quark
Parmesan|28|kaese|Reibekäse
Feta|16|kaese|Schafskäse,Hirtenkäse
Frischkäse|12|quark
Joghurt|7|joghurt|Skyr
Quark|10|quark
Sahne|14|sahne|Schmand,Crème fraîche,Saure Sahne
Tofu|18|tofu
Hummus|14|quark`,
  vorrat: `Nudeln|16|nudeln|Pasta,Penne,Fusilli
Spaghetti|20|spaghetti|Tagliatelle
Reis|35|reis|Basmatireis
Mehl|45|mehl
Zucker|60|zucker
Dosentomaten|20|dose|Gehackte Tomaten,Passierte Tomaten
Tomatenmark|40|dose
Mais|30|mais
Kidneybohnen|35|dose|Bohnen,Kichererbsen
Linsen|45|reis
Kokosmilch|35|dose
Olivenöl|50|oel|Öl,Rapsöl,Sonnenblumenöl
Essig|90|essig|Balsamico
Ketchup|50|ketchup
Senf|75|senf
Mayonnaise|50|senf|Mayo
Salz|120|gewuerz
Pfeffer|120|gewuerz|Gewürze,Currypulver,Oregano
Brühe|70|suppe|Gemüsebrühe,Suppe`,
  frueh: `Kaffee|18|kaffee|Espresso,Kaffeebohnen
Tee|35|tee
Müsli|18|muesli|Cornflakes,Granola
Haferflocken|25|muesli
Marmelade|35|marmelade|Konfitüre
Honig|50|honig
Nutella|35|nuss|Nuss-Nougat-Creme,Schokocreme
Erdnussbutter|45|nuss|Erdnussmus`,
  suess: `Schokolade|12|schokolade|Schoki
Kekse|16|keks|Plätzchen
Gummibärchen|18|gummi|Haribo,Weingummi
Chips|16|chips
Nüsse|21|nuss|Mandeln,Cashews,Erdnüsse,Walnüsse
Salzstangen|30|spaghetti`,
  getraenke: `Wasser|7|wasser|Mineralwasser,Sprudel
Apfelsaft|14|saft|Orangensaft,Saft,O-Saft,Multivitaminsaft
Cola|14|cola|Cola Zero,Spezi
Limonade|18|limo|Limo,Eistee,Apfelschorle
Bier|14|bier|Radler,Alkoholfreies Bier
Wein|18|wein|Rotwein,Weißwein,Sekt`,
  tk: `Tiefkühlpizza|16|pizza|Pizza,TK-Pizza
Tiefkühlgemüse|20|tkgemuese|TK-Gemüse,Erbsen,TK-Spinat,TK-Beeren
Pommes|25|pommes
Fischstäbchen|28|fisch
Eis|18|eis|Speiseeis,Eiscreme`,
  drogerie: `Toilettenpapier|24|klopapier|Klopapier,WC-Papier
Taschentücher|35|taschentuch
Zahnpasta|45|zahnpasta|Zahncreme
Zahnbürste|80|buerste
Shampoo|50|shampoo|Spülung
Duschgel|35|shampoo|Bodylotion
Seife|45|seife|Handseife
Deo|50|spray
Rasierklingen|70|rasierer
Sonnencreme|150|shampoo|Handcreme
Wattestäbchen|90|taschentuch|Wattepads`,
  haushalt: `Spülmittel|40|waschmittel
Spülmaschinentabs|45|waschmittel|Spülitabs
Waschmittel|45|waschmittel|Weichspüler
Küchenrolle|28|klopapier|Küchenpapier
Müllbeutel|40|muellbeutel|Müllsäcke,Mülltüten
Schwämme|45|schwamm|Spülschwämme
Putzmittel|60|spray|Allzweckreiniger,Badreiniger,Glasreiniger
Backpapier|60|backpapier|Alufolie,Frischhaltefolie
Batterien|120|batterie
Glühbirnen|180|gluehbirne|Glühlampen,LED-Lampen
Katzenfutter|10|tierfutter|Hundefutter`,
};
const KATALOG = Object.entries(ROH).flatMap(([abt, t]) => t.split('\n').map(z => {
  const [name, tage, bild, auch] = z.split('|');
  return { name, abt, tage: +tage, bild, auch: auch ? auch.split(',') : [] };
}));
const GRUNDSTOCK = ['Milch', 'Brot', 'Butter', 'Eier', 'Käse', 'Äpfel', 'Bananen', 'Kartoffeln', 'Zwiebeln', 'Nudeln', 'Kaffee', 'Toilettenpapier'];
