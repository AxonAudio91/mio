# Compito 10E e icone dei poteri degli 8 eroi nuovi (02/01/2027). Numeri in coda (da 189).
# Icone: (file, titolo, soggetto), stesso stile delle altre (_icona in prompt.py).
ICONE = [
 ("potere-gruna", "Potere: Nessuno alle spalle (Gruna)", "two short battle axes with dark wooden handles crossed back to back, with a small curved silver arrow looping behind them."),
 ("potere-sibilla", "Potere: Scorte d'inverno (Sibilla)", "a round glass snow globe with a glowing pale blue snowflake inside, on a small silver stand."),
 ("potere-ferrante", "Potere: Pochi ma fidati (Ferrante)", "an open silver pocket watch with no numerals, with a black wolf head silhouette on its face."),
 ("potere-orsolo", "Potere: Muro a secco (Orsolo)", "a short dry stone wall made of three rows of big rounded rocks, warm sand and slate colours."),
 ("potere-malerba", "Potere: Ingrediente segreto (Zia Malerba)", "a tied bunch of swamp herbs and a twisted root, with a small violet glow among the leaves."),
 ("potere-cenerino", "Potere: Scintille (Mastro Cenerino)", "a black chimney sweep brush with three big orange sparks bursting from its bristles."),
 ("potere-baratto", "Potere: Impegnare l'elmo (Fra Baratto)", "a dented steel knight helmet with one golden coin standing beside it."),
 ("potere-agata", "Potere: Foglia d'oro (Agata)", "a single large leaf of shining gold foil lifting off a small flat gilder brush, with a few golden flecks."),
]

# Creature approvate: fazione -> [(nome italiano, soggetto)]. Si aggiunge una fazione quando l'utente la approva.
CREATURE = {
 "Zannaferro": [
  ("Signora delle Iene", 'A tall lanky orc woman with ash-grey skin whistling with two fingers, holding two snarling hyenas on leashes that pull in opposite directions. Wide composition, three-quarter view.'),
  ("Istigatrice sul Barile", 'A very tiny goblin girl standing on top of a wooden barrel, shouting into a dented tin funnel, free fist raised. Seen from a low angle.'),
  ("Testa d'Ariete", 'A heavy rhinoceros-faced brute running in side view with a huge wooden battering ram log under one arm.'),
  ("Suonatrice del Grande Corno", 'An enormous orc woman with ash-grey skin and puffed cheeks blowing a giant curved horn that wraps around her shoulders. Side view.'),
  ("Iena Ridente", 'A single scruffy laughing hyena with a much too large iron collar, head tilted, tongue out.'),
 ],
 "Stirpe del Gelo": [
  ("Pinguino Cassiere", 'A serious penguin bookkeeper with a green eyeshade, sliding beads on an abacus made of ice, small stacks of coins beside him.'),
  ("Yeti sulla Soglia", 'A huge shaggy white yeti sitting cross-legged in front of a wooden door, arms folded, eyes half closed.'),
  ("Cigna dell'Aurora", 'A swan woman singing with her head raised, in profile, wide open wings tinted with green and violet aurora colours.'),
  ("Intagliatrice di Soldatini", 'A tiny old gnome woman on top of a stepladder, carving a block of ice with a chisel and a little hammer, ice chips flying.'),
  ("Soldatino di Brina", 'A stiff toy soldier made of clear ice standing at attention with a small spear, a wind-up key in his back.'),
 ],
 "La Dispensa Ribelle": [
  ("Saliera Ballerina", 'A glass salt shaker with long thin legs doing a ballet pirouette, salt grains spraying in a circle.'),
  ("Madama Sfoglia", 'An elegant lady made of layered puff pastry and cream, holding a wooden rolling pin like a parasol. Side view.'),
  ("Mannaia Impaziente", 'A kitchen cleaver with crossed eyes, hopping on its wooden handle, its tip just stuck into a chopping board.'),
  ("Nonna Madia", 'An old wooden bread chest come to life, with floury arms and a lace bonnet, kneading dough on its own lid.'),
  ("Biscotto", 'A round cookie with dark chocolate drops for eyes, arms spread wide to block the way, one bite missing.'),
 ],
 "Il Popolo del Muschio": [
  ("Salice Piangente", 'A small bent willow tree with long branches like hair, sobbing while standing in a pond.', True),
  ("Lontra Seminatrice", 'An otter floating on its back in a stream, a little cloth bag of seeds on its belly, seen from above.'),
  ("Mantide delle Felci", 'A tall slender praying mantis shaped like a fern leaf, both scythe arms raised, seen from below.', True),
  ("Regina delle Api", 'A huge fuzzy queen bee with a tiny crown of pollen, sitting like royalty on a golden honeycomb.'),
  ("Germoglio", 'A cracked seed with two little leaves on top and two root feet, toddling unsteadily.', True),
 ],
 "La Guardia delle Lanterne": [
  ("Custode delle Chiavi", 'A short squat creature made of one big iron key ring hung with many keys, a padlock for a belly.'),
  ("Lucidatrice di Scudi", 'A tin oil can with thin arms and a rag, polishing a round shield much bigger than herself.'),
  ("Leonessa del Ponte", 'A stone lioness statue from an old bridge, lying in side view, holding a lit blue lantern in her mouth.'),
  ("La Campana Maestra", 'A colossal bronze bell standing on two stubby legs, blue light glowing from under its rim. Seen from a low angle.'),
 ],
 "La Banda delle Gazze": [
  ("Donnola Ricettatrice", 'A long weasel peeking out of an oversized coat with many trinkets and spoons hanging inside, one side held open.'),
  ("Camaleonte Baro", 'A violet chameleon whose eyes look two opposite ways, hiding blank playing cards in its curled tail. Side view.'),
  ("Ragno Notaio", 'A round-bellied spider with small spectacles and a waistcoat, stamping several blank papers with different legs at once, seen from above.'),
  ("Capitan Beccolesto", 'A red parrot pirate captain with an eye patch and a tricorn hat, wings spread wide over a treasure chest.'),
 ],
 "Figli della Mezzanotte": [
  ("Cerbiatta Mannara", 'A young doe with glowing fiery eyes and small fangs, wearing a dressing gown, turning her head sharply.'),
  ("Lepre Mannara", 'A lean jumpy werehare with long claws, caught mid-leap, ears flat back.'),
  ("Orso Mannaro Portiere", 'An enormous bear in a doorman uniform with buttons popping off, holding a heavy door with one paw.'),
  ("Contessa dei Gatti", 'A panther lady in an armchair with three black cats draped over her, holding a fan.'),
 ],
 "Spaccamonti": [
  ("Geode Curioso", 'A round rock split open and full of violet crystals with one eye in the middle, rolling.'),
  ("Pestasassi", 'A very wide low stone giant jumping with both feet together, rocks flying. Seen from below.'),
  ("Colosso d'Argilla", 'A colossus of cracked red clay covered in old hand prints, crumbling at the shoulders.'),
  ("Madre delle Cime", "A giantess of snow and rock sitting among clouds, with eagle nests in her hair."),
 ],
 "Megere della Palude": [
  ("Barattolaia", 'A toad woman seen from behind, bent under a very tall backpack of clinking glass jars, looking back.'),
  ("Coccodrilla Speziale", 'A dark brown crocodile herbalist in an apron, grinding herbs in a mortar, snout in profile.'),
  ("Soffiatrice di Bolle", 'A small amphibian witch blowing through a reed and filling the air with violet bubbles.'),
  ("Megera Mercantessa", 'A tall thin swamp hag holding a balance scale, many necklaces of little wooden charms, standing on a raft.'),
  ("Bolla Velenosa", 'A single violet bubble with a mischievous little face, floating.'),
 ],
 "Vermi di Brace": [
  ("Crisalide Rovente", 'A chrysalis of black rock hanging from a burnt branch, with one glowing crack.'),
  ("Verme Fonditore", 'A thick worm carrying a crucible of molten metal on its back, tipping it so it drips.'),
  ("Verme Corazzato", 'A worm curled into a ball inside red-hot iron plates, one eye peeking out.'),
  ("Vecchio Verme Brontolone", 'An old grumpy worm with long moustaches of smoke and a blanket, leaning on a fire poker.'),
  ("Falena di Brace", 'A dark moth with flame-shaped wings, seen from above.'),
 ],
}
