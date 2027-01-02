# I prompt della serie di immagini (compito 4B-1). I soggetti seguono docs/dati/carte.json.

STYLE = ("Style: hand-painted fantasy game art with a clean dark outline and soft painterly shading, "
         "'enchanted night' mood: deep midnight blue, violet, polished silver, blue crystal, small warm amber accents. "
         "The light comes from the upper left. Completely original design, not taken from any existing game, film or brand. "
         "No text, no letters, no numbers, no logos, no signature, no watermark.")

def chroma(nome="green", codice="#00FF00"):
    return (f"Background: one flat, uniform, pure {nome} ({codice}), no gradient, no texture, no shadow on it. "
            f"Do not use any {nome} on the object itself.")

FRONT = "Seen straight from the front, perfectly centred, the whole object visible with an empty margin around it."

# ---- interfaccia: (file, titolo, formato, riferimento, testo, riusata) ----
# riferimento: 'cornice', 'pulsante', 'topo', 'carta', None
SAME = ("Use the attached frame as the exact template: keep the same canvas size and vertical 3:4 format, "
        "and keep the oval opening at exactly the same size, shape and position. ")
OVAL = f"The oval opening is empty: fill it with the same flat green as the background. {chroma()} {FRONT}"
EMPTY_CENTRE = ("The middle of the button is a plain, calm, empty dark blue surface with no ornament and no symbol, "
                "because the game writes on it. ")
WIDE = ("Horizontal game button, wide 2:1 image: a dark blue slab with cut corners, a light blue crystal bevel and a thin silver inner line, "
        "like the attached button (same materials, same thickness, same proportions). All decoration stays only at the far left and far right ends, "
        "mirrored, so that the middle can be stretched. " + EMPTY_CENTRE)
SYM = ("Square 1:1 image of a single game badge icon, bold simple shape that stays readable when very small, "
       "with the same silver and crystal craftsmanship as the attached image (use it only for materials and painting style, do not draw a frame). ")
SYM_END = "The middle of the badge is smooth and uncluttered, because the game writes a number over it."

UI = [
 ("Cornici", [
  ("cornice-provocazione", "Cornice Provocazione (scudo)", "3:4", None,
   "Già fatta nella prova: è il modello per tutte le altre cornici.", True),
  ("cornice-normale", "Cornice normale", "3:4", "cornice",
   SAME + "Remove the whole shield behind: keep only the oval ring of faceted blue crystal with its silver bindings and four small gems. "
   "Nothing else around the ring. " + OVAL, False),
  ("cornice-scudo", "Cornice Scudo (involucro)", "3:4", "cornice",
   SAME + "Remove the shield behind and keep the oval crystal ring. Around it add a protective cocoon: a complete closed outer shell of curved, "
   "faceted pale blue and white crystal plates joined by thin silver arcs, clearly enclosing the whole ring like a magic barrier, with a rounded egg-like outline. "
   "The plates are solid and opaque, no transparency, no soft glow spreading on the background. " + OVAL, False),
  ("cornice-dorata", "Cornice dorata", "3:4", "cornice",
   SAME + "Remove the shield behind. Turn the oval ring into a golden version: rich warm gold bindings, amber and blue gems, "
   "a scalloped, shaped outer edge, and a small royal crown on top of the ring. It must be recognisable from its outline alone. " + OVAL, False),
  ("cornice-dorata-provocazione", "Cornice dorata con Provocazione", "3:4", "cornice",
   SAME + "Keep the large shield shape behind the oval ring and turn all the silver and steel into rich warm gold, with amber and blue gems. "
   "Add a scalloped, shaped edge and a small royal crown at the top, so it reads both as a shield and as a golden frame from its outline alone. " + OVAL, False),
 ]),
 ("Pulsanti", [
  ("pulsante-menu", "Pulsante menu", "2:1", None, "Già fatto nella prova: è il modello per gli altri pulsanti.", True),
  ("pulsante-gioca", "Pulsante Gioca (cerchio di luce)", "1:1", "pulsante",
   "Square 1:1 image of one big round game button: a circle of light. A thick ring of glowing pale cyan crystal set in polished silver, "
   "with four small blue gems, around a calm, empty, dark blue centre with a soft inner light and no symbol, because the game writes on it. "
   "Same materials as the attached button. The glow stays inside the outline, never on the background. " + chroma() + " " + FRONT, False),
  ("pulsante-potenzia", "Pulsante Potenzia", "2:1", "pulsante",
   WIDE + "Only at the two ends: ornaments of stacked silver chevrons pointing upward with a small amber gem, suggesting an upgrade. " + chroma() + " " + FRONT, False),
  ("pulsante-ricambia", "Pulsante Ricambia", "2:1", "pulsante",
   WIDE + "Only at the two ends: ornaments of two curved silver arrows chasing each other in a circle around a small violet gem, suggesting a refresh. " + chroma() + " " + FRONT, False),
  ("pulsante-congela", "Pulsante Congela", "2:1", "pulsante",
   WIDE + "Only at the two ends: clusters of sharp white and ice-blue frost crystals and small icicles, suggesting freezing. " + chroma() + " " + FRONT, False),
  ("pulsante-potere", "Pulsante potere dell'eroe", "1:1", "pulsante",
   "Square 1:1 image of one round medallion button for a hero's special power: a dark blue slab inside a light blue crystal bevel and a silver ring, "
   "with eight small pointed silver ornaments like a star around the rim and one amber gem at the top. The centre is plain, calm and empty, "
   "because the game draws on it. Same materials as the attached button. " + chroma() + " " + FRONT, False),
 ]),
 ("Simboli", [
  ("simbolo-attacco", "Attacco (rombo d'ambra)", "1:1", "cornice",
   SYM + "A rhombus (diamond shape) of glowing warm amber in a silver setting. " + SYM_END + " " + chroma() + " " + FRONT, False),
  ("simbolo-salute", "Salute (cuore di rubino)", "1:1", "cornice",
   SYM + "A heart cut from deep red ruby in a silver setting. " + SYM_END + " " + chroma() + " " + FRONT, False),
  ("simbolo-armatura", "Armatura", "1:1", "cornice",
   SYM + "A small heater shield of brushed silver steel with a dark blue enamel centre and rivets. " + SYM_END + " " + chroma() + " " + FRONT, False),
  ("simbolo-livello", "Livello (esagono azzurro)", "1:1", "cornice",
   SYM + "A hexagon of pale azure crystal in a silver setting. " + SYM_END + " " + chroma() + " " + FRONT, False),
  ("simbolo-monete", "Moneta", "1:1", "cornice",
   SYM + "One round golden coin with a raised rim and a simple crescent moon emblem, no writing and no digits. " + SYM_END + " " + chroma() + " " + FRONT, False),
 ]),
 ("Carte grandi", [
  ("carta-normale", "Carta grande normale", "2:3", "cornice",
   "Vertical 2:3 image of one blank trading card template for an original fantasy game, built in this order from top to bottom: "
   "a large oval window framed by a faceted blue crystal ring with silver bindings, taking the upper half; below it an empty silver-edged name ribbon; "
   "below that a large empty dark blue panel with a thin silver border for rules text. The card body is very dark, almost black wood with fine luminous inlays, "
   "with cut corners. Use the attached image for materials and painting style. The oval window is empty: fill it with the same flat green as the background. "
   "Ribbon and panel are completely blank. " + chroma() + " " + FRONT, False),
  ("carta-dorata", "Carta grande dorata", "2:3", "carta",
   "Edit the attached card: keep exactly the same canvas, layout, window, ribbon and panel positions and sizes, and turn it into the golden version. "
   "Silver becomes rich warm gold, add amber gems, a scalloped shaped outer edge and a small royal crown above the oval window, "
   "so it is recognisable from its outline alone. The oval window stays filled with flat green; ribbon and panel stay blank. " + chroma() + " " + FRONT, False),
 ]),
 ("Fondi", [
  ("fondo-tavolo", "Fondo del tavolo", "16:9", "topo",
   "Wide 16:9 landscape background for a card game battle table, seen from above: dark violet-blue wooden planks, a large circle of luminous "
   "abstract geometric ornaments inlaid in the middle (they must not look like letters or writing), two pale moons reflected in the polished wood, "
   "darker edges, and a calm, uncluttered centre where the game places the pieces. No characters, no cards, no objects, no interface. "
   "Use the attached picture only for colours and brushwork: do not draw its character.", False),
  ("fondo-menu", "Fondo del menu", "16:9", "topo",
   "Wide 16:9 landscape background for a game menu: a cosy crooked fantasy tavern at night, deep in a forest, its roof leaning to one side, "
   "blue smoke from the chimney, warm amber windows, a blank hanging sign shaped like a cauldron, two moons in a starry sky, fireflies. "
   "The tavern sits left of centre; the right third is dark and calm so the game can place buttons there. No characters, no interface. "
   "Use the attached picture only for colours and brushwork: do not draw its character.", False),
 ]),
]

# ---- illustrazioni: nome in carte.json -> soggetto in inglese ----
EROI = {
 "Ottavia Mestolo": "A sturdy, smiling tavern cook woman with a crooked white bonnet and a midnight blue apron, raising a large silver ladle.",
 "Baldovino il Gufo": "An elderly slate-grey owl astronomer with small round spectacles, a cloak embroidered with silver stars and a brass spyglass.",
 "Dama Rosalinda": "An elegant, haughty green frog lady in a blue court gown with a delicate tiara, holding an open fan.",
 "Sergente Grufolo": "A brown wild boar veteran sergeant with tusks, a dented helmet, a short red cape and a battle horn, shouting.",
 "Conte Baffetto": "A shabby noble black cat with curled whiskers and a wide-brimmed feathered hat, flipping a gold coin that has only a moon emblem on it.",
 "Nonno Tappo": "A tiny old dwarf brewer with a white beard tied with string, a small barrel on his back and an iron key in his hand.",
 "Ser Gisella Latta": "A proud young woman knight whose armour is made of copper pots, with a pot lid as a shield and a colander as a helmet.",
 "Nebbia la Straniera": "A mysterious hooded grey-blue figure whose face is hidden in shadow with two glowing eyes, mist at the feet, holding a jingling coin purse.",
}
OSTE = "A friendly tavern-keeper golem shaped like a round-bellied lantern, an amber flame as its face, brass arms, a blue apron, carrying a serving tray."
CREATURE = {
 "Pagnotta Scappata": "A round loaf of bread running away on tiny legs with frightened eyes, leaving a trail of crumbs.",
 "Cucchiaino Audace": "A brave little silver teaspoon with a proud face and a red cape cut from a napkin.",
 "Riccio Muschiato": "A small hedgehog with green moss and tiny cream and brown mushrooms on its back, nose turned up.",
 "Lumachina Paziente": "A little snail with a spiral shell covered in small green leaves and a serene smile.",
 "Topo Lanternaio": "",
 "Candelina Coraggiosa": "A brave stubby candle with determined eyes and a blue flame, holding a toothpick as a spear.",
 "Volpe Contabile": "A fox bookkeeper with half-moon spectacles, a quill pen and a closed ledger under its arm.",
 "Gazza Ladruncola": "A black and white magpie thief with a gold ring in its beak and a sly look.",
 "Teiera Borbottona": "A grumpy blue porcelain teapot with a pouting face and steam coming out of its spout.",
 "Cesto di Panini": "A wicker basket with three bread rolls with lively eyes peeking out.",
 "Fungo Brontolone": "A fat grumbling mushroom with a purple cap with pale spots, frowning eyebrows and crossed arms.",
 "Talpa Giardiniera": "A mole gardener with a straw hat, a tin watering can and small green sprouts.",
 "Guardiana di Ghisa": "A cast-iron guardian statue shaped like a stove, wearing a helmet, with a round shield and glowing embers in her belly.",
 "Falena di Vetro": "A large moth with wings of blue and amber stained glass and silver antennae.",
 "Furetto Borsaiolo": "A pickpocket ferret with a black mask, hugging a coin purse bigger than itself.",
 "Apprendista Stregato": "A young boy apprentice with an oversized wizard hat, hair standing on end and a sparking wand.",
 "Formaggio Stagionato": "A wheel of aged cheese with blue mould, a wicked grin and visible yellow swirls of smell.",
 "Paiolo Vagante": "A wandering iron cauldron on three legs, wearing its lid as a hat, full of glowing bubbles.",
 "Cervo Fiorito": "A young stag whose branching antlers are full of white blossoms and green leaves.",
 "Armatura Vuota": "A silver suit of armour with nobody inside, blue light shining from the visor.",
 "Campanaro di Ottone": "A little brass man with a bell as a hat, holding a lit candle in each hand.",
 "Corvo Scrivano": "A raven scribe with spectacles, a feather dipped in ink and a fluttering blank parchment.",
 "Gatta Strozzina": "A ginger female cat moneylender with a purple shawl, counting coins with one claw.",
 "Oca da Guardia": "A furious white guard goose with wings spread, a studded collar and a tiny helmet.",
 "Torta a Sorpresa": "A three-tier cake with little candles and a mouth hidden between the layers of cream.",
 "Tasso Erborista": "A badger herbalist with a satchel of green herbs, a stone mortar and leaves caught in its fur.",
 "Orso Sonnacchioso": "A huge sleepy brown bear with a blue nightcap and a pillow under its arm.",
 "Sentinella del Faro": "A tall guardian whose head is a lighthouse lantern, holding a silver halberd.",
 "Procione Alchimista": "A raccoon alchemist with a leather apron, gloves and coloured flasks of amber and blue liquid.",
 "Gazza Spadaccina": "A magpie duellist in a red doublet with two silver stilettos and a feather in its hat.",
 "Menestrello Stonato": "A lanky off-key minstrel with a lute whose strings are snapping, crooked swirls of sound in the air (not musical notation).",
 "Gran Calderone": "An enormous copper cauldron with a kindly face, overflowing with blue soup.",
 "Vecchia Quercia Ciarliera": "An ancient talkative oak tree with a face in its bark, a green crown and a bird nest among the branches.",
 "Lampionaio Gigante": "A gentle giant lamplighter using a street lamp as a walking stick, with lanterns hanging from his belt.",
 "Baronessa Cornacchia": "A noble crow baroness in a black and silver gown with a monocle and a feather fan.",
 "Drago da Salotto": "A chubby little purple dragon sitting in an armchair with slippers and a teacup, puffing out a little flame.",
 "Sua Maestà la Credenza": "A monumental dark wood kitchen sideboard wearing a crown, its doors wide open like a mouth, plates flying around.",
 "Grande Rospo Lunare": "A colossal green toad with a crescent moon mark on its forehead, sitting on a lily pad.",
 "Faro Errante": "A lighthouse tower walking on stone legs, casting a beam of blue light.",
 "Re dei Borsaioli": "A stoat king of thieves with a crooked crown and a cloak full of pockets stuffed with stolen goods.",
}
GETTONI = {
 "Briciola": "A tiny crumb of bread with two eyes and little feet.",
 "Moccolo": "A tiny candle stub wearing a thimble as a helmet, with a small amber flame.",
}
MAGIE = {
 "Zuppa Bollente": "A steaming earthenware bowl of red-amber soup boiling up in the shape of a flame.",
 "Pane di Ieri": "Two slices of stale bread on a wooden cutting board with a blue magic spark.",
 "Campanella di Servizio": "A ringing silver service bell with waves of light around it.",
 "Coperchio di Rame": "A polished copper pot lid held up like a shield, reflecting two moons.",
 "Brindisi": "Four tankards clinking together with glowing splashes of cider.",
 "Lanterna dei Desideri": "A silver lantern holding three small flames of different colours: amber, azure and violet.",
 "Lievito di Luna": "A glass jar of glowing rising dough, with a blank label showing only a crescent moon.",
 "Ricetta Segreta": "A rolled parchment with a wax seal, spice smoke rising from it and forming the vague shape of a figure.",
}

REF_STYLE = ("Match the painting style, outline and lighting of the attached picture (style reference only: "
             "do not copy its character, clothes or objects). ")
CROP = ("Vertical 3:4 image. The subject is centred, its face or main part in the upper middle, with generous empty space on all sides, "
        "because the picture will be cropped into an oval. No frame, no border, no interface. ")

def illustrazione(tipo, soggetto, verde):
    cosa = {"eroe": "Portrait of one game hero, chest-up, facing the viewer.",
            "oste": "Portrait of one game character, chest-up, facing the viewer.",
            "creatura": "Portrait of one game creature, facing the viewer.",
            "magia": "Still-life illustration of one magic object for a game spell card, with no characters and no hands."}[tipo]
    if verde:
        sfondo = ("Background: one flat, uniform, pure magenta (#FF00FF), no scenery, no gradient, no shadow on it. "
                  "No magenta or pink anywhere on the subject.")
    elif tipo in ("eroe", "oste"):
        sfondo = "Background: simple, soft and blurred, a dim tavern interior at night with cool moonlight."
    elif tipo == "magia":
        sfondo = "Background: simple, soft and blurred, a dark wooden tavern table at night."
    else:
        sfondo = "Background: simple, soft and blurred, a moonlit night forest."
    return f"{cosa} Subject: {soggetto} {CROP}{sfondo} {REF_STYLE}{STYLE}"

# ---- tavolo nuovo (compito 5B): (file, titolo, formato, riferimento, testo, fondo) ----
# Nessun disegno nuovo lo fa il gioco: arrivano tutti da qui, vuoti; numeri e parole li scrive il gioco.
def _pezzo(testo, fondo="verde"):
    colore = chroma() if fondo == "verde" else chroma("magenta", "#FF00FF")
    return f"{testo} {colore} {FRONT} {STYLE}"

_MAT = "Use the attached image only for materials and painting style. "
_TELA = "Vertical 3:4 image of one hanging banner for a game button: dark blue cloth with a swallowtail bottom edge, hung from a polished silver rod with two small crystal finials, a thin silver hem and a small tassel. "
_ALTO = "The upper quarter of the cloth is plain, because the game places a cost coin there. "

def _tavolo(file, titolo, formato, rif, testo, fondo="verde"):
    return (file, titolo, formato, rif, _pezzo(testo, fondo), fondo)

TAVOLO = [
 _tavolo("locanda-nicchia", "Nicchia dell'oste", "2:1", "cornice",
   _MAT + "An arched niche for a tavern keeper, seen from the front: a dark wood arch with silver inlays, a blue crystal at the top, slim columns and a low counter shelf at the bottom. The whole inside of the arch is one single empty opening filled with the same flat colour as the background, because the game places the character there."),
 _tavolo("stendardo-potenzia", "Stendardo Potenzia", "3:4", "cornice",
   _MAT + _TELA + "In the lower middle a gold emblem of a star with an upward arrow. " + _ALTO),
 _tavolo("stendardo-ricambia", "Stendardo Ricambia", "3:4", "cornice",
   _MAT + _TELA + "In the lower middle a gold emblem of two curved arrows chasing each other in a circle. " + _ALTO),
 _tavolo("stendardo-congela", "Stendardo Congela", "3:4", "cornice",
   _MAT + _TELA + "In the lower middle a pale ice-blue snowflake emblem. " + _ALTO),
 _tavolo("stendardo-livello", "Stendardino del livello (vuoto)", "3:4", "cornice",
   _MAT + "A short empty pennant: dark blue cloth with a swallowtail bottom and a thin silver hem, hung from a small silver rod. Nothing on the cloth, because the game places small stars on it."),
 _tavolo("stella-livello", "Stellina del livello", "1:1", "cornice",
   _MAT + "One single bold five-pointed golden star, simple shape that stays readable when tiny."),
 _tavolo("scudo-armatura", "Scudo dell'armatura", "1:1", "cornice",
   _MAT + "One heater shield of bright brushed silver steel with a thick, simple rim and a few rivets. The large middle is a smooth, flat, dark slate-blue field, completely empty, because the game writes a big number on it. Bold silhouette that stays readable when very small, filling most of the image."),
 _tavolo("segno-vita", "Segno della vita", "1:1", "cornice",
   _MAT + "One large plump drop of deep red ruby, pointed at the top and round at the bottom, in a thick simple silver setting. The large middle is smooth, even and rather dark, completely empty, because the game writes a big number on it. Bold silhouette that stays readable when very small, filling most of the image."),
 _tavolo("cornice-eroe", "Cornice del ritratto dell'eroe", "3:4", "cornice",
   _MAT + "A hero portrait frame shaped like a tall arched window: rounded arch on top, flat base, thick rim of dark wood and silver with a few small blue crystals. Narrow on the sides, so that badges can overlap the right edge. The inside is one empty opening filled with the same flat colour as the background."),
 _tavolo("cornice-classifica", "Cornice piccola della classifica", "1:1", "cornice",
   _MAT + "A small square portrait frame with slightly rounded corners: a thin, simple rim of polished silver and dark blue, no protruding ornaments, readable when very small. The inside is one large empty opening filled with the same flat colour as the background."),
 _tavolo("cornice-prossimo", "Cornice del prossimo avversario (rossa)", "1:1", "cornice",
   _MAT + "A small square portrait frame with slightly rounded corners: a bold rim of glowing ruby red and dark metal with a small pointed tip on the right side, readable when very small. The glow stays inside the outline. The inside is one large empty opening filled with the same flat colour as the background."),
 _tavolo("zona-vendita", "Zona «Vendi»", "2:1", "cornice",
   _MAT + "A wide, shallow wooden and silver tray with rounded bottom corners, with a few golden coins only at the far left and far right ends. The wide middle is plain and empty, because the game writes on it."),
 _tavolo("segno-veleno", "Segno Veleno", "1:1", "cornice",
   _MAT + "One bold emerald green drop of poison with a tiny silver collar, simple shape readable when tiny.", "magenta"),
 _tavolo("segno-rinascita", "Segno Rinascita", "1:1", "cornice",
   _MAT + "One bold pale blue phoenix feather curled into an almost closed circle, simple shape readable when tiny."),
 _tavolo("segno-doppio", "Segno Doppio attacco", "1:1", "cornice",
   _MAT + "Two short silver blades crossed in an X with amber handles, simple bold shape readable when tiny."),
 _tavolo("tasto-menu", "Tasto Menu (vuoto)", "3:2", "cornice",
   _MAT + "A small button plaque, slightly wider than tall: dark carved wood in the middle, a simple thick silver rim with four rivets and one tiny blue crystal at the top. The large middle is smooth, flat, dark and completely empty, because the game writes a word on it. Bold shape that stays readable when very small, filling most of the image."),
 _tavolo("quadrante-tempo", "Quadrante del tempo (vuoto)", "1:1", "cornice",
   _MAT + "A round timer medallion: a thick silver and dark wood ring with four small blue crystals and a tiny hourglass-shaped crest on top. The large round middle is smooth, flat, dark slate blue and completely empty, because the game writes a big number on it. Bold silhouette that stays readable when small, filling most of the image."),
 _tavolo("miccia-corda", "Miccia: la corda", "16:9", "cornice",
   _MAT + "One straight, perfectly horizontal piece of thick twisted fuse cord made of warm tan and brown hemp fibres, a little rough, with a few thin frayed hairs. It runs from the very left edge to the very right edge of the image, cut flat at both ends, with exactly the same thickness and the same twist all along, so that it can be repeated side by side. Thickness about one eighth of the image height, centred. No knots, no bends, no flame, no spark."),
 _tavolo("miccia-fiamma", "Miccia: la fiamma", "1:1", "cornice",
   _MAT + "One small lively burning spark for the tip of a fuse: a bright white and yellow core, short pointed orange and red flames around it and a few separate tiny sparks flying out. Solid painted shapes with a crisp edge, no smoke and no soft glow spreading on the background. Compact, centred, readable when very small, without any cord."),
]

# ---- coerenza grafica (compito 5C): (file, titolo, formato, riferimento, testo, fondo) ----
# Le prime tre sono la prova: le altre restano in attesa finché l'utente non le approva.
_NUDO = ("Every straight side is perfectly uniform from one corner to the other, with no ornament, gem or rivet in the middle of a side, "
         "because the game stretches it to any size. ")
_ICONA = ("Square 1:1 image of one single game icon for a hero's special power, to be placed in the middle of a round dark blue button. "
          "A bold, chunky, simple shape with very few details, that stays readable when tiny, filling most of the image. "
          "No frame, no circle, no button around it. Use the attached image only for materials and painting style. ")

def _icona(file, titolo, soggetto):
    return _tavolo(file, titolo, "1:1", "pulsante", _ICONA + "Subject: " + soggetto)

PROVA_5C = [
 _tavolo("finestra", "Finestra (il riquadro di menu e avvisi)", "3:2", "pulsante",
   _MAT + "One empty rectangular window panel for game menus, slightly wider than tall: a narrow rim of dark carved wood with a thin polished silver inner line, "
   "and a small silver corner piece with a tiny blue crystal on each of the four corners. " + _NUDO +
   "The whole inside is one large, flat, smooth, very dark midnight blue surface, completely empty, because the game writes and puts buttons on it. "
   "The panel fills almost the whole image."),
 _tavolo("tassello", "Tassello (il tasto piccolo)", "1:1", "pulsante",
   _MAT + "One small square button tile with slightly cut corners, made like the attached button: a thick dark blue slab, a light blue crystal bevel "
   "and a thin silver inner line, with a tiny silver rivet on each corner. " + _NUDO +
   "The middle is plain, calm, empty dark blue, because the game puts an icon and a word on it. The tile fills almost the whole image."),
 _icona("potere-mestolata", "Potere: Mestolata (Ottavia Mestolo)", "a big polished silver soup ladle with a wooden handle, swung diagonally, with a splash of warm amber broth flying out of it."),
]

ATTESA_5C = [
 _tavolo("targhetta", "Targhetta (titoli ed etichette)", "2:1", "pulsante",
   _MAT + "One long, low nameplate for a title: dark carved wood in the middle, a thin silver rim, and a small pointed silver end piece with a blue crystal "
   "at the far left and far right, mirrored. Nothing at the top or bottom of the middle, because the game stretches it sideways. "
   "The wide middle is flat, dark and completely empty, because the game writes on it."),
 _tavolo("casella", "Casella incassata (righe, campi, scelte)", "2:1", "pulsante",
   _MAT + "One wide, low, shallow recessed field, as if carved into the surface: a very thin dull silver rim with softly cut corners and a subtle inner shadow at the top. "
   + _NUDO + "The inside is flat, smooth, very dark blue and completely empty. No crystals, no rivets. The field fills almost the whole image."),
 ("fondo-sala", "Fondo delle schermate di attesa", "16:9", "pulsante",
   "Wide 16:9 landscape background for a game's waiting screens: the inside of a crooked fantasy tavern at night, seen straight on, dark wooden walls and beams, "
   "a leaded window with two moons on the left, a few warm candles only near the side edges, deep midnight blue shadows. Dim, soft and low in contrast; "
   "the whole central area is calm and empty, because the game puts windows and portraits there. No characters, no animals, no tables in front, no interface. "
   "Use the attached picture only for colours and brushwork: do not draw a button. " + STYLE, None),
 _icona("potere-oroscopo", "Potere: Oroscopo (Baldovino)", "a small silver astrolabe ring around a glowing blue crystal ball, with two little gold stars."),
 _icona("potere-sottosopra", "Potere: Sottosopra (Dama Rosalinda)", "two thick curved arrows chasing each other in a circle, the upper one amber gold and the lower one ruby red, around a tiny silver hourglass."),
 _icona("potere-carica", "Potere: Alla carica! (Sergente Grufolo)", "a curved ivory war horn with silver bands and a small ruby red pennant flying from it."),
 _icona("potere-testa-o-croce", "Potere: Testa o croce (Conte Baffetto)", "one golden coin spinning in the air, seen tilted, with a crescent moon on it and two curved silver motion arcs around it."),
 _icona("potere-cantina", "Potere: Dalla cantina (Nonno Tappo)", "an old dusty deep violet glass bottle with a popped cork and a little swirl of blue magic light coming out of the neck, with a blank label."),
 _icona("potere-pentole", "Potere: Pentole addosso (Ser Gisella Latta)", "a dented copper cooking pot worn upside down as a knight's helmet, with a riveted silver visor under it."),
 _icona("potere-conto", "Potere: Conto in sospeso (Nebbia)", "a small dark leather coin pouch tied with a violet cord, with one golden coin slipping out of it."),
 ("icona-gioco", "Icona dell'app", "1:1", "pulsante",
   "Square 1:1 app icon for an original fantasy game: a big polished silver soup ladle crossing a large pale crescent moon, with a small warm amber glow inside the ladle, "
   "on a deep midnight blue and violet night sky with a few tiny stars. The background fills the whole square up to all four edges: no frame, no rounded corners, no transparency. "
   "Ladle and moon are large, bold and simple, and stay inside the central two thirds of the square, because phones cut the edges. "
   "Use the attached picture only for materials and painting style: do not draw a button. " + STYLE, None),
]

# Aggiunta al 5C: il colpo finale all'eroe e i segni dei danni. Sono da generare subito.
COLPO_5C = [
 _tavolo("colpo-volo", "Colpo: la cometa che vola verso l'eroe", "2:1", "pulsante",
   _MAT + "One single magic projectile flying horizontally from left to right: at the right a sharp bright head made of pale blue crystal with a white hot core, "
   "and behind it to the left a tapering tail of painted amber and violet flames with a few separate sparks. It points exactly to the right and is perfectly horizontal, "
   "because the game turns it toward the target. Solid painted shapes with a crisp edge, no soft glow or smoke spreading on the background. It fills most of the width."),
 _tavolo("colpo-carica", "Colpo: il medaglione che conta i danni", "1:1", "pulsante",
   _MAT + "One round medallion that gathers the force of an attack: a ring of polished silver with six short pointed flames of amber crystal around it like a small sun. "
   "The large round middle is smooth, flat, very dark warm brown and completely empty, because the game writes a big number on it. "
   "Bold silhouette that stays readable when small, filling most of the image."),
 _tavolo("colpo-impatto", "Colpo: lo scoppio sull'eroe", "1:1", "pulsante",
   _MAT + "One impact burst seen from the front: long sharp shards of pale blue and silver crystal and pointed tongues of amber flame bursting outward in all directions "
   "from the centre, with a few small separate fragments. The central third is a simple bright warm flash with no detail. Solid painted shapes with a crisp edge, "
   "no soft glow or smoke spreading on the background. It fills most of the image."),
 _tavolo("segno-danno", "Segno del danno (eroe e creature)", "1:1", "pulsante",
   _MAT + "One damage mark: a jagged starburst of deep ruby red crystal with eight irregular sharp points, with a thin dark silver edge, a few cracks only near the points. "
   "The large middle is smooth, flat, dark red and completely empty, because the game writes a big white number on it. "
   "Bold silhouette that stays readable when very small, filling most of the image."),
]

# Le quattro icone del menu principale: dopo il sì.
_MENU = ("Square 1:1 image of one single game icon for a main menu button, to be placed on a small square dark blue button above a word. "
         "A bold, chunky, simple shape with very few details, that stays readable when tiny, filling most of the image. "
         "No frame, no circle, no button around it. Use the attached image only for materials and painting style. ")

def _menu(file, titolo, soggetto):
    return _tavolo(file, titolo, "1:1", "pulsante", _MENU + "Subject: " + soggetto)

MENU_5C = [
 _menu("menu-collezione", "Icona del menu: Collezione", "a thick open book with a dark blue cover and silver corners, with two blank game cards sticking out of its pages."),
 _menu("menu-missioni", "Icona del menu: Missioni", "a partly unrolled blank parchment scroll with an amber wax seal and a short silver quill crossing it."),
 _menu("menu-amici", "Icona del menu: Amici", "two wooden tavern tankards with silver bands clinking together, with a little splash of warm foam."),
 _menu("menu-opzioni", "Icona del menu: Opzioni", "one chunky polished silver cogwheel with a round blue crystal in its centre."),
]
