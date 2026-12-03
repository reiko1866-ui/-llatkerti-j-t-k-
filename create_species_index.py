import json
from pathlib import Path

raw = """
Emlősök|vulpes-vulpes|Vörös róka|Vulpes vulpes
Emlősök|capreolus-capreolus|Őz|Capreolus capreolus
Emlősök|cervus-elaphus|Gímszarvas|Cervus elaphus
Emlősök|sus-scrofa|Vaddisznó|Sus scrofa
Emlősök|lepus-europaeus|Mezei nyúl|Lepus europaeus
Emlősök|sciurus-vulgaris|Mókus|Sciurus vulgaris
Emlősök|erinaceus-roumanicus|Keleti sün|Erinaceus roumanicus
Emlősök|talpa-europaea|Vakond|Talpa europaea
Emlősök|castor-fiber|Eurázsiai hód|Castor fiber
Emlősök|lutra-lutra|Vidra|Lutra lutra
Emlősök|meles-meles|Borz|Meles meles
Emlősök|martes-foina|Nyest|Martes foina
Emlősök|martes-martes|Nyuszt|Martes martes
Emlősök|mustela-nivalis|Menyét|Mustela nivalis
Emlősök|mustela-putorius|Közönséges görény|Mustela putorius
Emlősök|felis-silvestris|Vadmacska|Felis silvestris
Emlősök|canis-aureus|Aranysakál|Canis aureus
Emlősök|canis-lupus|Szürke farkas|Canis lupus
Emlősök|lynx-lynx|Eurázsiai hiúz|Lynx lynx
Emlősök|pipistrellus-pipistrellus|Törpedenevér|Pipistrellus pipistrellus
Madarak|ciconia-ciconia|Fehér gólya|Ciconia ciconia
Madarak|ardea-cinerea|Szürke gém|Ardea cinerea
Madarak|anas-platyrhynchos|Tőkés réce|Anas platyrhynchos
Madarak|cygnus-olor|Bütykös hattyú|Cygnus olor
Madarak|buteo-buteo|Egerészölyv|Buteo buteo
Madarak|falco-tinnunculus|Vörös vércse|Falco tinnunculus
Madarak|aquila-heliaca|Parlagi sas|Aquila heliaca
Madarak|haliaeetus-albicilla|Rétisas|Haliaeetus albicilla
Madarak|strix-aluco|Macskabagoly|Strix aluco
Madarak|athene-noctua|Kuvik|Athene noctua
Madarak|dendrocopos-major|Nagy fakopáncs|Dendrocopos major
Madarak|picus-viridis|Zöld küllő|Picus viridis
Madarak|pica-pica|Szarka|Pica pica
Madarak|corvus-corax|Holló|Corvus corax
Madarak|corvus-cornix|Dolmányos varjú|Corvus cornix
Madarak|garrulus-glandarius|Szajkó|Garrulus glandarius
Madarak|parus-major|Széncinege|Parus major
Madarak|cyanistes-caeruleus|Kék cinege|Cyanistes caeruleus
Madarak|hirundo-rustica|Füsti fecske|Hirundo rustica
Madarak|delichon-urbicum|Molnárfecske|Delichon urbicum
Madarak|turdus-merula|Fekete rigó|Turdus merula
Madarak|turdus-philomelos|Énekes rigó|Turdus philomelos
Madarak|erithacus-rubecula|Vörösbegy|Erithacus rubecula
Madarak|sturnus-vulgaris|Seregély|Sturnus vulgaris
Madarak|passer-domesticus|Házi veréb|Passer domesticus
Madarak|fringilla-coelebs|Erdei pinty|Fringilla coelebs
Madarak|carduelis-carduelis|Tengelic|Carduelis carduelis
Madarak|upupa-epops|Búbos banka|Upupa epops
Madarak|merops-apiaster|Gyurgyalag|Merops apiaster
Madarak|vanellus-vanellus|Bíbic|Vanellus vanellus
Kétéltűek|salamandra-salamandra|Foltos szalamandra|Salamandra salamandra
Kétéltűek|ichthyosaura-alpestris|Alpesi gőte|Ichthyosaura alpestris
Kétéltűek|lissotriton-vulgaris|Pettyes gőte|Lissotriton vulgaris
Kétéltűek|triturus-cristatus|Közönséges tarajosgőte|Triturus cristatus
Kétéltűek|triturus-dobrogicus|Dunai tarajosgőte|Triturus dobrogicus
Kétéltűek|bombina-bombina|Vöröshasú unka|Bombina bombina
Kétéltűek|bombina-variegata|Sárgahasú unka|Bombina variegata
Kétéltűek|pelobates-fuscus|Barna ásóbéka|Pelobates fuscus
Kétéltűek|bufo-bufo|Barna varangy|Bufo bufo
Kétéltűek|bufotes-viridis|Zöld varangy|Bufotes viridis
Kétéltűek|hyla-arborea|Zöld levelibéka|Hyla arborea
Kétéltűek|rana-temporaria|Gyepi béka|Rana temporaria
Kétéltűek|rana-arvalis|Mocsári béka|Rana arvalis
Kétéltűek|rana-dalmatina|Erdei béka|Rana dalmatina
Kétéltűek|pelophylax-ridibundus|Nagy tavibéka|Pelophylax ridibundus
Kétéltűek|pelophylax-lessonae|Kis tavibéka|Pelophylax lessonae
Kétéltűek|pelophylax-esculentus|Kecskebéka|Pelophylax kl. esculentus
Hüllők|zootoca-vivipara|Elevenszülő gyík|Zootoca vivipara
Hüllők|zamenis-longissimus|Erdei sikló|Zamenis longissimus
Hüllők|podarcis-muralis|Fali gyík|Podarcis muralis
Hüllők|lacerta-agilis|Fürge gyík|Lacerta agilis
Hüllők|podarcis-tauricus|Homoki gyík|Podarcis tauricus
Hüllők|dolichophis-caspius|Kaszpi haragossikló|Dolichophis caspius
Hüllők|anguis-colchica|Kékpettyes lábatlangyík|Anguis colchica
Hüllők|vipera-berus|Keresztes vipera|Vipera berus
Hüllők|natrix-tessellata|Kockás sikló|Natrix tessellata
Hüllők|anguis-fragilis|Közönséges lábatlangyík|Anguis fragilis
Hüllők|emys-orbicularis|Mocsári teknős|Emys orbicularis
Hüllők|ablepharus-kitaibelii|Pannongyík|Ablepharus kitaibelii
Hüllők|vipera-ursinii-rakosiensis|Rákosi vipera|Vipera ursinii rakosiensis
Hüllők|coronella-austriaca|Rézsikló|Coronella austriaca
Hüllők|natrix-natrix|Vízisikló|Natrix natrix
Hüllők|lacerta-viridis|Zöld gyík|Lacerta viridis
Hüllők|trachemys-scripta|Vörösfülű ékszerteknős|Trachemys scripta
Hüllők|testudo-hermanni|Görög teknős|Testudo hermanni
Halak|cyprinus-carpio|Ponty|Cyprinus carpio
Halak|esox-lucius|Csuka|Esox lucius
Halak|sander-lucioperca|Fogassüllő|Sander lucioperca
Halak|silurus-glanis|Harcsa|Silurus glanis
Halak|tinca-tinca|Compó|Tinca tinca
Halak|scardinius-erythrophthalmus|Vörösszárnyú keszeg|Scardinius erythrophthalmus
Halak|rutilus-rutilus|Bodorka|Rutilus rutilus
Halak|barbus-barbus|Márna|Barbus barbus
Halak|squalius-cephalus|Domolykó|Squalius cephalus
Halak|salmo-trutta|Sebes pisztráng|Salmo trutta
Gerinctelenek|lucanus-cervus|Nagy szarvasbogár|Lucanus cervus
Gerinctelenek|cerambyx-cerdo|Nagy hőscincér|Cerambyx cerdo
Gerinctelenek|papilio-machaon|Fecskefarkú lepke|Papilio machaon
Gerinctelenek|aglais-io|Nappali pávaszem|Aglais io
Gerinctelenek|aglais-urticae|Kis rókalepke|Aglais urticae
"""

species = []
for line in raw.strip().splitlines():
    group, ident, hu, scientific = line.split("|")
    species.append({
        "id": ident,
        "name": {"hu": hu, "scientific": scientific},
        "group": group,
        "country": "Magyarország",
        "status": "candidate",
        "profileFile": ident + ".json"
    })

assert len(species) == 100, f"Hiba: {len(species)} faj szerepel, nem 100!"
assert len({s["id"] for s in species}) == 100, "Duplikált azonosító található!"

result = {
    "title": "Vadleső – Magyarország 100 vadon élő állata",
    "version": 1,
    "totalSpecies": 100,
    "note": "Előzetes fajjelölt-lista. Minden faj hazai előfordulását, rendszertani nevét és státuszát ellenőrizni kell. Az idegenhonos fajokat külön jelöljük.",
    "species": species
}

Path("data/animals/species-index.json").write_text(
    json.dumps(result, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8"
)

print("Elkészült a fajlista:", len(species), "faj")
for group in sorted({s["group"] for s in species}):
    print(group + ":", sum(s["group"] == group for s in species))
