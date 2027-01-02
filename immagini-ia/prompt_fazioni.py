# Soggetti in inglese per le fazioni e gli eroi approvati il 02/01/2027 (compito 10A).
# Ordine: quello di proposte/fazioni/dati.py. Il terzo valore vero = soggetto verde, fondo magenta.
ORCO = "ash-grey skin (not green), "

# Uno sfondo per fazione, con luogo e colore propri, perché si riconoscano a colpo d'occhio.
SFONDI = {
 "Zannaferro": "an orc war camp at sunset, burnt orange and blood red sky, leather tents, iron spikes, drifting smoke",
 "Stirpe del Gelo": "a frozen mountain pass, pale cyan and white, snow drifts, sharp ice spires, a faint aurora",
 "Figli della Mezzanotte": "the crooked rooftops of an old town at midnight under one huge full moon, deep purple and black, thin silver mist",
 "Spaccamonti": "high rocky cliffs and a stone quarry at dawn, warm ochre, sand and slate grey, golden light",
 "Megere della Palude": "a murky swamp, sickly olive green and yellow fog, twisted dead trees, reeds, small hanging lanterns",
 "Vermi di Brace": "a dark cave under a giant fireplace, black rock with glowing red and orange cracks, floating sparks",
}

FAZIONI = {
 "Zannaferro": [
  ("Zanna Novizia", "A young orc woman recruit with " + ORCO + "a single iron tusk and a dented pot lid as a shield."),
  ("Tamburino di Guerra", "A stocky orc war drummer with " + ORCO + "a leather drum strapped to his belly and two bone drumsticks."),
  ("Lanciaccette", "A lean orc woman with " + ORCO + "a belt full of hatchets, one hatchet already raised to throw."),
  ("Bruto Sfregiato", "A huge orc brute with " + ORCO + "covered in old scars, a broken chain hanging from his wrist."),
  ("Maestra d'Armi", "An old orc weapons mistress with " + ORCO + "a patch over one eye, sharpening a blade on a grindstone."),
  ("Gemelli delle Mannaie", "Two small orc twins with " + ORCO + "one riding on the other's shoulders, each holding a cleaver."),
  ("Portastendardo di Ferro", "An orc standard bearer with " + ORCO + "in black iron plate armour, holding a torn war banner painted with a single tusk."),
  ("Capoclan Spaccaelmi", "An orc clan chief with " + ORCO + "a fur mantle on his shoulders and a great war hammer, mouth open in a battle cry."),
  ("Urzanna, Madre di Guerra", "An orc war queen with " + ORCO + "an iron crown, golden tusk caps and a double-bladed axe."),
 ],
 "Stirpe del Gelo": [
  ("Lucciola di Brina", "A tiny ice spirit shaped like a firefly, with a cold pale light glowing in its belly."),
  ("Volpina delle Nevi", "A white snow fox with blue eyes, breathing out a small cloud of frost."),
  ("Pupazzo di Guardia", "A stern snowman guard with branch arms, a tin helmet and a shield of ice."),
  ("Pescatrice del Ghiaccio", "An ice fisherwoman in a hooded fur coat, holding a fishing line with a frozen fish."),
  ("Lince Bianca", "A crouching white lynx with tufts of ice on its ears."),
  ("Tessitrice di Ghiaccio", "A slender frost weaver woman stretching threads of ice between her fingers like a spider web."),
  ("Tricheco Mercante", "A walrus merchant with long tusks and a fur hat, pushing a small cart of frozen goods."),
  ("Matriarca dei Ghiacci", "An old frost queen with a crown of icicles and a cloak of falling snow."),
  ("Vecchio Inverno", "A bearded giant made of ice and snow, with a gnarled staff and blue eyes."),
 ],
 "Figli della Mezzanotte": [
  ("Cucciolo Mannaro", "A little werewolf child in pyjamas, with wolf ears and a wolf tail sticking out."),
  ("Pipistrella Insonne", "A sleepless bat lady with dark rings under her eyes, wrapped in her own wings like a blanket."),
  ("Mastino di Mezzanotte", "A big black mastiff with violet eyes and a broken silver chain."),
  ("Sarta delle Pelli", "A moon-pale seamstress sewing a fur cloak with a silver needle."),
  ("Lupa Mannara", "A she-werewolf standing upright in a torn evening gown."),
  ("Ululatore", "A thin werewolf with its muzzle raised, howling at two moons."),
  ("Cacciatrice della Luna", "A huntress with a wolf-head hood and a silver bow."),
  ("Capobranco Zannagrigia", "An old grey werewolf pack leader with a scar across his muzzle, wearing a gentleman's overcoat."),
  ("La Bestia di Mezzanotte", "An enormous black wolf beast with amber eyes in front of a tower clock face with plain marks and no numerals, both hands pointing straight up."),
 ],
 "Spaccamonti": [
  ("Sassolino", "A small giant made of pebbles, with two big round eyes."),
  ("Raccattapietre", "A young stone giant carrying a basket of rocks on his back."),
  ("Pugno di Granito", "A stone giant with two oversized granite fists."),
  ("Lavandaia di Roccia", "A stone giantess washerwoman with dry brown moss for hair, holding a wooden washtub."),
  ("Scalpellino", "A stone giant mason with a chisel and a mallet, stone dust in his beard."),
  ("Frana Ambulante", "A walking heap of boulders with a crooked face."),
  ("Ariete di Basalto", "A black basalt giant with curled ram horns."),
  ("Re sotto la Montagna", "A giant stone king with a crown of rough uncut crystals."),
  ("Il Monte che Cammina", "A walking mountain with a face, bare dead trees on its shoulders and clouds around its head."),
 ],
 "Megere della Palude": [
  ("Megera Apprendista", "A young swamp witch girl with a floppy hat, holding a wooden ladle taller than herself."),
  ("Rana da Pentolone", "A resigned-looking brown warty frog sitting inside a small bubbling iron pot."),
  ("Serpe di Stagno", "A dark swamp snake with violet eyes among brown reeds."),
  ("Comare del Fango", "A plump swamp hag covered in mud, carrying a wicker pannier of dried brown weeds."),
  ("Vecchia del Calderotto", "A bent old hag sniffing the violet steam of a small cauldron."),
  ("Megera degli Spilli", "A tall hag with pins in her hair, holding a rag doll."),
  ("Tessitrice di Malocchi", "A hag at a spinning wheel with violet threads swirling around her."),
  ("Mamma Melma", "A huge motherly woman made of brown mud and roots, with a wide smile."),
  ("Gran Madre della Palude", "An ancient swamp hag on a throne of twisted roots, with a marsh raven and violet lanterns."),
 ],
 "Vermi di Brace": [
  ("Larva Ardente", "A small glowing red larva on a burning ember."),
  ("Verme Scavatore", "A worm with a black crust and glowing orange cracks, poking out of a fireplace brick."),
  ("Bruco di Lava", "A fat caterpillar made of rock segments with lava glowing between the rings."),
  ("Nido di Cenere", "A mound of ash with many tiny glowing eyes inside."),
  ("Sputabrace", "An upright ember worm with a round mouth, spitting embers to both sides."),
  ("Verme Ingordo", "A swollen ember worm chewing on a lump of coal."),
  ("Serpente di Brace", "A long legless ember wyrm, coiled, with crests of flame."),
  ("Madre Covatrice", "An enormous queen ember worm protecting a cluster of incandescent eggs."),
  ("Il Verme sotto il Focolare", "The colossal head of a giant worm bursting through a stone floor, jaws full of fire."),
 ],
}

GETTONI = [("Vermetto", "A tiny ember worm with an angry little face.")]

EROI = [
 ("Gruna Retroguardia", "A veteran orc woman with " + ORCO + "a long grey braid and two axes crossed on her back."),
 ("Sibilla di Brina", "A frost seeress holding a snow globe between her hands."),
 ("Ferrante il Lupo", "A werewolf gentleman in human shape, with thick sideburns and amber eyes, holding a pocket watch with no numerals."),
 ("Orsolo il Montanaro", "A good-natured half-giant mountaineer carrying a building stone under his arm."),
 ("Zia Malerba", "A smiling swamp hag with dried herbs hanging from her hat, holding a bunch of roots."),
 ("Mastro Cenerino", "A chimney sweep black with soot, with a small glowing ember worm on his shoulder."),
 ("Fra Baratto", "A round friar holding a helmet in one hand and a plain coin in the other."),
 ("Agata la Doratrice", "A gilder craftswoman with a gold-stained apron and a fine brush."),
]
