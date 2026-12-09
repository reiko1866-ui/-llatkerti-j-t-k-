window.VadlesoJourney = {
  active: null,

  // A 4 kaland-faj videója HELYI (assets/video/, 720p, átkódolva az
  // eredeti Wikimedia Commons felvételből — a szerző, a licenc és a
  // forrás megmaradt az egyes bejegyzésekben). Helyi videó kell,
  // mert (a) az 50–109 MB-os eredetik mobilneten akadoztak, és
  // (b) a távoli videóból canvas-szal nem lehetett fényképet
  // készíteni (CORS-tainted canvas → toDataURL hiba, 2026-12-09).
  // A többi 208 faj videója továbbra is távoli Commons-URL.
  media: {
    "red-fox": {
      url: "assets/video/red-fox.webm",
      title: "Red fox hunting",
      author: "Scarabinol",
      source: "https://commons.wikimedia.org/wiki/File:Red_fox_hunting.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "vulpes-vulpes": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Red_fox_%28Vulpes_vulpes%29_kit.webm",
      title: "Red fox (Vulpes vulpes) kit",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Red_fox_%28Vulpes_vulpes%29_kit.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "capreolus-capreolus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-04-24_LJUBLJANSKO_BARJE_ARTIODACTYLA_Capreolus_capreolus_SRNA.webm",
      title: "2022-04-24 LJUBLJANSKO BARJE ARTIODACTYLA Capreolus capreolus SRNA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-04-24_LJUBLJANSKO_BARJE_ARTIODACTYLA_Capreolus_capreolus_SRNA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "sciurus-vulgaris": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Red_Squirrel_%28Sciurus_vulgaris%29.webm",
      title: "Red Squirrel (Sciurus vulgaris)",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Red_Squirrel_%28Sciurus_vulgaris%29.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "rana-dalmatina": {
      url: "assets/video/rana-dalmatina.webm",
      title: "Agile frog (Rana dalmatina) in Romania",
      author: "Horia Varlan",
      source: "https://commons.wikimedia.org/wiki/File:Agile_frog_%28Rana_dalmatina%29_in_Romania.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "roe-deer": {
      url: "assets/video/roe-deer.webm",
      title: "Roe deer in Birmenstorf",
      author: "Scarabinol",
      source: "https://commons.wikimedia.org/wiki/File:Roe_deer_in_Birmenstorf.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "red-squirrel": {
      url: "assets/video/red-squirrel.webm",
      title: "Red Squirrel (Sciurus vulgaris)",
      author: "Gailhampshire",
      source: "https://commons.wikimedia.org/wiki/File:Red_Squirrel_(Sciurus_vulgaris).webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "rana-dalmatina": {
      url: "assets/video/rana-dalmatina.webm",
      title: "Agile frog in Romania",
      author: "Horia Varlan",
      source: "https://commons.wikimedia.org/wiki/File:Agile_frog_(Rana_dalmatina)_in_Romania.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "accipiter-gentilis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Northern_goshawk_%28Accipiter_gentilis%29_in_Slovakia.webm",
      title: "Northern goshawk (Accipiter gentilis) in Slovakia",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Northern_goshawk_%28Accipiter_gentilis%29_in_Slovakia.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "aegithalos-caudatus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Aegithalos_caudatus_-_kanagawa_-_2026_1_26-1080p30.webm",
      title: "Aegithalos caudatus - kanagawa - 2026 1 26-1080p30",
      author: "Nesnad",
      source: "https://commons.wikimedia.org/wiki/File:Aegithalos_caudatus_-_kanagawa_-_2026_1_26-1080p30.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "aglais-io": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/European_Peacock_%28Aglais_io%29_butterflies_sunbathing.webm",
      title: "European Peacock (Aglais io) butterflies sunbathing",
      author: "gailhampshire",
      source: "https://commons.wikimedia.org/wiki/File:European_Peacock_%28Aglais_io%29_butterflies_sunbathing.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "aglais-urticae": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Small_tortoiseshell_feeding_20220915_163214.webm",
      title: "Small tortoiseshell feeding 20220915 163214",
      author: "Orgio89",
      source: "https://commons.wikimedia.org/wiki/File:Small_tortoiseshell_feeding_20220915_163214.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "alburnus-alburnus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/A_school_of_juvenile_common_bleak_%28Alburnus_alburnus%29_swimming_in_shallow_water_of_the_Drina_river.webm",
      title: "A school of juvenile common bleak (Alburnus alburnus) swimming in shallow water of the Drina river",
      author: "Liquid Art",
      source: "https://commons.wikimedia.org/wiki/File:A_school_of_juvenile_common_bleak_%28Alburnus_alburnus%29_swimming_in_shallow_water_of_the_Drina_river.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "alcedo-atthis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_kingfisher_%28Alcedo_atthis%29.webm",
      title: "Common kingfisher (Alcedo atthis)",
      author: "Bernard Stam",
      source: "https://commons.wikimedia.org/wiki/File:Common_kingfisher_%28Alcedo_atthis%29.webm",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "alces-alces": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2023-08-18_ZOO_LJUBLJANA_-_Alces_alces.webm",
      title: "2023-08-18 ZOO LJUBLJANA - Alces alces",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2023-08-18_ZOO_LJUBLJANA_-_Alces_alces.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "anas-acuta": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-05-21_IZLIV_SO%C4%8CE_ANSERIFORMES_Anas_acuta_DOLGOREPA_RACA.webm",
      title: "2022-05-21 IZLIV SOČE ANSERIFORMES Anas acuta DOLGOREPA RACA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-05-21_IZLIV_SO%C4%8CE_ANSERIFORMES_Anas_acuta_DOLGOREPA_RACA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "anas-crecca": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-09-02_LJUBLJANA_Krajinski_park_Tivoli_ANSERIFORMES_Anas_crecca_KREHELJC.webm",
      title: "2022-09-02 LJUBLJANA Krajinski park Tivoli ANSERIFORMES Anas crecca KREHELJC",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-09-02_LJUBLJANA_Krajinski_park_Tivoli_ANSERIFORMES_Anas_crecca_KREHELJC.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "anas-platyrhynchos": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Anas_platyrhynchos-mallard-Bulgaria.webm",
      title: "Anas platyrhynchos-mallard-Bulgaria",
      author: "Нели Иванова - Сдружение за дива природа БАЛКАНИ",
      source: "https://commons.wikimedia.org/wiki/File:Anas_platyrhynchos-mallard-Bulgaria.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "anax-imperator": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Anax_imperator_laying._Blue_Emperor_video.webm",
      title: "Anax imperator laying. Blue Emperor video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Anax_imperator_laying._Blue_Emperor_video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "andrena-fulva": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Tawny_Mining_Bee._Adrena_fulva_video.webm",
      title: "Tawny Mining Bee. Adrena fulva video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Tawny_Mining_Bee._Adrena_fulva_video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "anguis-fragilis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Anguis_fragilis_%28Slow_worm%29_rejected_tail_%2826434427563%29-video.webm",
      title: "Anguis fragilis (Slow worm) rejected tail (26434427563)-video",
      author: "[1]",
      source: "https://commons.wikimedia.org/wiki/File:Anguis_fragilis_%28Slow_worm%29_rejected_tail_%2826434427563%29-video.webm",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "apis-mellifera": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Western_Honey_Bee_%28Apis_mellifera%29_in_snapdragon.webm",
      title: "Western Honey Bee (Apis mellifera) in snapdragon",
      author: "Tlee6552",
      source: "https://commons.wikimedia.org/wiki/File:Western_Honey_Bee_%28Apis_mellifera%29_in_snapdragon.webm",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    },
    "apodemus-sylvaticus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Wood_mouse_%28Apodemus_sylvaticus%29.webm",
      title: "Wood mouse (Apodemus sylvaticus)",
      author: "Brian Seaman",
      source: "https://commons.wikimedia.org/wiki/File:Wood_mouse_%28Apodemus_sylvaticus%29.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "aquila-chrysaetos": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Golden_eagle_%28Aquila_chrysaetos%29_in_Slovakia.webm",
      title: "Golden eagle (Aquila chrysaetos) in Slovakia",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Golden_eagle_%28Aquila_chrysaetos%29_in_Slovakia.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "araneus-diadematus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/European_garden_spider_%28Araneus_diadematus%29_in_the_UK.webm",
      title: "European garden spider (Araneus diadematus) in the UK",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:European_garden_spider_%28Araneus_diadematus%29_in_the_UK.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "araschnia-levana": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/20250706_113300_Landk%C3%A4rtchen_%28Araschnia_levana_f._prorsa%29.webm",
      title: "20250706 113300 Landkärtchen (Araschnia levana f. prorsa)",
      author: "AchimStump",
      source: "https://commons.wikimedia.org/wiki/File:20250706_113300_Landk%C3%A4rtchen_%28Araschnia_levana_f._prorsa%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "ardea-alba": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Great_egret_%28Ardea_alba%29.webm",
      title: "Great egret (Ardea alba)",
      author: "Ace of Spades (https://archive.org/details/ace_200905_03)",
      source: "https://commons.wikimedia.org/wiki/File:Great_egret_%28Ardea_alba%29.webm",
      license: "CC0",
      licenseUrl: "https://creativecommons.org/licenses/zero/1.0/"
    },
    "ardea-cinerea": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Grey_heron_%28Ardea_cinerea%29_in_Kasai_Rinkai_Park%2C_Tokyo.webm",
      title: "Grey heron (Ardea cinerea) in Kasai Rinkai Park, Tokyo",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Grey_heron_%28Ardea_cinerea%29_in_Kasai_Rinkai_Park%2C_Tokyo.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "ardea-purpurea": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-05-21_LAGUNSKA_RIBOGOJNICA_CICONIIFORMES_Ardea_purpurea_RJAVA_%C4%8CAPLJA.webm",
      title: "2022-05-21 LAGUNSKA RIBOGOJNICA CICONIIFORMES Ardea purpurea RJAVA ČAPLJA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-05-21_LAGUNSKA_RIBOGOJNICA_CICONIIFORMES_Ardea_purpurea_RJAVA_%C4%8CAPLJA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "argiope-bruennichi": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Wasp_spider_%28Argiope_bruennichi%29.webm",
      title: "Wasp spider (Argiope bruennichi)",
      author: "Guglielmo",
      source: "https://commons.wikimedia.org/wiki/File:Wasp_spider_%28Argiope_bruennichi%29.webm",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "arion-rufus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Arion_rufus_eating_a_Fungus_1.webm",
      title: "Arion rufus eating a Fungus 1",
      author: "Leonhard Lenz",
      source: "https://commons.wikimedia.org/wiki/File:Arion_rufus_eating_a_Fungus_1.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "armadillidium-vulgare": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Pill_woodlouse_%28Armadillidium_vulgare%29.webm",
      title: "Pill woodlouse (Armadillidium vulgare)",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Pill_woodlouse_%28Armadillidium_vulgare%29.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "asio-otus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Long-eared_owl_in_Central_Park_%2850234%29.webm",
      title: "Long-eared owl in Central Park (50234)",
      author: "Rhododendrites",
      source: "https://commons.wikimedia.org/wiki/File:Long-eared_owl_in_Central_Park_%2850234%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "athene-noctua": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Little_owl_Athene_noctua_at_Nuthurst_West_Sussex_England_10.webm",
      title: "Little owl Athene noctua at Nuthurst West Sussex England 10",
      author: "Acabashi",
      source: "https://commons.wikimedia.org/wiki/File:Little_owl_Athene_noctua_at_Nuthurst_West_Sussex_England_10.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "aythya-ferina": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-04-27_STARA_DOLINA_Di_Valle_Vecchia_ANSERIFORMES_RACE_Aythya_ferina_SIVKA.webm",
      title: "2022-04-27 STARA DOLINA Di Valle Vecchia ANSERIFORMES RACE Aythya ferina SIVKA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-04-27_STARA_DOLINA_Di_Valle_Vecchia_ANSERIFORMES_RACE_Aythya_ferina_SIVKA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "aythya-fuligula": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%9F%D0%B5%D1%82%D1%80%D0%BE%D0%B7%D0%B0%D0%B2%D0%BE%D0%B4%D1%81%D0%BA%2C_%D0%A4%D1%80%D0%B0%D0%BD%D1%86%D1%83%D0%B7%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D1%80%D1%83%D0%B4%2C_%D1%85%D0%BE%D1%85%D0%BB%D0%B0%D1%82%D0%B0%D1%8F_%D1%87%D0%B5%D1%80%D0%BD%D0%B5%D1%82%D1%8C_%281%29.webm",
      title: "Петрозаводск, Французский пруд, хохлатая чернеть (1)",
      author: "Olksolo",
      source: "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%82%D1%80%D0%BE%D0%B7%D0%B0%D0%B2%D0%BE%D0%B4%D1%81%D0%BA%2C_%D0%A4%D1%80%D0%B0%D0%BD%D1%86%D1%83%D0%B7%D1%81%D0%BA%D0%B8%D0%B9_%D0%BF%D1%80%D1%83%D0%B4%2C_%D1%85%D0%BE%D1%85%D0%BB%D0%B0%D1%82%D0%B0%D1%8F_%D1%87%D0%B5%D1%80%D0%BD%D0%B5%D1%82%D1%8C_%281%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "aythya-nyroca": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-03-05_BLED_ANSERIFORMES_Aythya_nyroca_KOSTANJEVKA.webm",
      title: "2022-03-05 BLED ANSERIFORMES Aythya nyroca KOSTANJEVKA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-03-05_BLED_ANSERIFORMES_Aythya_nyroca_KOSTANJEVKA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "bison-bonasus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/European_bison_%28Bison_bonasus%29_in_the_Netherlands.webm",
      title: "European bison (Bison bonasus) in the Netherlands",
      author: "Sander van Schie - De Verfilmer",
      source: "https://commons.wikimedia.org/wiki/File:European_bison_%28Bison_bonasus%29_in_the_Netherlands.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "bombina-variegata": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-06-25_RIBNIKI_V_DOLINI_DRAGE_SALIENTISA_Bombina_variegata_HRIBSKI_URH.webm",
      title: "2022-06-25 RIBNIKI V DOLINI DRAGE SALIENTISA Bombina variegata HRIBSKI URH",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-06-25_RIBNIKI_V_DOLINI_DRAGE_SALIENTISA_Bombina_variegata_HRIBSKI_URH.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "bombus-hortorum": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/ID15200_-_Hagehumle_-_Bombus_hortorum.webm",
      title: "ID15200 - Hagehumle - Bombus hortorum",
      author: "Artsdatabanken",
      source: "https://commons.wikimedia.org/wiki/File:ID15200_-_Hagehumle_-_Bombus_hortorum.webm",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    },
    "bombus-pascuorum": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/ID15220_-_%C3%85kerhumle_-_Bombus_pascuorum.webm",
      title: "ID15220 - Åkerhumle - Bombus pascuorum",
      author: "Artsdatabanken",
      source: "https://commons.wikimedia.org/wiki/File:ID15220_-_%C3%85kerhumle_-_Bombus_pascuorum.webm",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    },
    "bombus-terrestris": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Bombus_terrestris_2018-09-14_0495.webm",
      title: "Bombus terrestris 2018-09-14 0495",
      author: "Salicyna",
      source: "https://commons.wikimedia.org/wiki/File:Bombus_terrestris_2018-09-14_0495.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "bombycilla-garrulus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Waxwings._%28Bombycilla_garrulus%29.webm",
      title: "Waxwings. (Bombycilla garrulus)",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Waxwings._%28Bombycilla_garrulus%29.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "bubo-bubo": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-02-18_LJUBLJANA_Krajinski_park_Tivoli_STRIGIDAE_Bubo_bubo_VELIKA_UHARICA.webm",
      title: "2022-02-18 LJUBLJANA Krajinski park Tivoli STRIGIDAE Bubo bubo VELIKA UHARICA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-02-18_LJUBLJANA_Krajinski_park_Tivoli_STRIGIDAE_Bubo_bubo_VELIKA_UHARICA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "bucephala-clangula": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_goldeneye_diving_for_crayfish_at_Seedskadee_National_Wildlife_Refuge_%2825956308407%29.webm",
      title: "Common goldeneye diving for crayfish at Seedskadee National Wildlife Refuge (25956308407)",
      author: "USFWS Mountain Prairie",
      source: "https://commons.wikimedia.org/wiki/File:Common_goldeneye_diving_for_crayfish_at_Seedskadee_National_Wildlife_Refuge_%2825956308407%29.webm",
      license: "Public domain",
      licenseUrl: "https://creativecommons.org/licenses/publicdomain/"
    },
    "buteo-buteo": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_buzzard_%28Buteo_buteo%29_chicks.webm",
      title: "Common buzzard (Buteo buteo) chicks",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Common_buzzard_%28Buteo_buteo%29_chicks.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "canis-lupus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Italian_wolves_%28Canis_lupus_italicus%29.webm",
      title: "Italian wolves (Canis lupus italicus)",
      author: "Al ritmo delle stagioni",
      source: "https://commons.wikimedia.org/wiki/File:Italian_wolves_%28Canis_lupus_italicus%29.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "carabus-coriaceus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Carabus_coriaceus_-_2014-09-01.webm",
      title: "Carabus coriaceus - 2014-09-01",
      author: "Pristurus",
      source: "https://commons.wikimedia.org/wiki/File:Carabus_coriaceus_-_2014-09-01.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "carassius-gibelio": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Video_of_prussian_carp_%28October_2022%29.webm",
      title: "Video of prussian carp (October 2022)",
      author: "Sillerkiil",
      source: "https://commons.wikimedia.org/wiki/File:Video_of_prussian_carp_%28October_2022%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "carduelis-carduelis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/European_goldfinches_%28Carduelis_carduelis%29.webm",
      title: "European goldfinches (Carduelis carduelis)",
      author: "thintruman",
      source: "https://commons.wikimedia.org/wiki/File:European_goldfinches_%28Carduelis_carduelis%29.webm",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "castor-fiber": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_beaver_%28Castor_fiber%29_in_the_wild.webm",
      title: "Eurasian beaver (Castor fiber) in the wild",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_beaver_%28Castor_fiber%29_in_the_wild.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "cepaea-hortensis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/White-lipped_Snail_%28Cepaea_hortensis%29.webm",
      title: "White-lipped Snail (Cepaea hortensis)",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:White-lipped_Snail_%28Cepaea_hortensis%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "cepaea-nemoralis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Cepaea_nemoralis_Footage.webm",
      title: "Cepaea nemoralis Footage",
      author: "Rick Hoppmann",
      source: "https://commons.wikimedia.org/wiki/File:Cepaea_nemoralis_Footage.webm",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    },
    "cerambyx-cerdo": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Cerambyx_cerdo_wing_-_natural_origami.webm",
      title: "Cerambyx cerdo wing - natural origami",
      author: "Eiku",
      source: "https://commons.wikimedia.org/wiki/File:Cerambyx_cerdo_wing_-_natural_origami.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "cervus-elaphus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2023-02-17_ZOO_LJUBLJANA_-_Cervus_elaphus_3.webm",
      title: "2023-02-17 ZOO LJUBLJANA - Cervus elaphus 3",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2023-02-17_ZOO_LJUBLJANA_-_Cervus_elaphus_3.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "cetonia-aurata": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Cetonia_aurata_larva.webm",
      title: "Cetonia aurata larva",
      author: "Eiku",
      source: "https://commons.wikimedia.org/wiki/File:Cetonia_aurata_larva.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "chloris-chloris": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-03-21_LJUBLJANA_Doma_PASSERIFORMES_Carduelis_chloris_ZELENEC.webm",
      title: "2022-03-21 LJUBLJANA Doma PASSERIFORMES Carduelis chloris ZELENEC",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-03-21_LJUBLJANA_Doma_PASSERIFORMES_Carduelis_chloris_ZELENEC.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "chondrostoma-nasus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_nase_%28Chondrostoma_nasus%29_swimming_in_the_shallow_water_close_up.webm",
      title: "Common nase (Chondrostoma nasus) swimming in the shallow water close up",
      author: "Liquid Art",
      source: "https://commons.wikimedia.org/wiki/File:Common_nase_%28Chondrostoma_nasus%29_swimming_in_the_shallow_water_close_up.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "ciconia-ciconia": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Storks_on_migration._Ciconia_ciconia_%281%29_video.webm",
      title: "Storks on migration. Ciconia ciconia (1) video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Storks_on_migration._Ciconia_ciconia_%281%29_video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "ciconia-nigra": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2023-02-17_ZOO_LJUBLJANA_CICONIIFORMES_Ciconia_nigra_%C4%8CRNA_%C5%A0TORKLJA_2.webm",
      title: "2023-02-17 ZOO LJUBLJANA CICONIIFORMES Ciconia nigra ČRNA ŠTORKLJA 2",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2023-02-17_ZOO_LJUBLJANA_CICONIIFORMES_Ciconia_nigra_%C4%8CRNA_%C5%A0TORKLJA_2.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "circus-aeruginosus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-10-08_Naravni_rezervat_ORMO%C5%A0KE_LAGUNE_Circus_aeruginosus_UJEDA.webm",
      title: "2022-10-08 Naravni rezervat ORMOŠKE LAGUNE Circus aeruginosus UJEDA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-10-08_Naravni_rezervat_ORMO%C5%A0KE_LAGUNE_Circus_aeruginosus_UJEDA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "coccothraustes-coccothraustes": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Hawfinch_%28Coccothraustes_coccothraustes%29.webm",
      title: "Hawfinch (Coccothraustes coccothraustes)",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Hawfinch_%28Coccothraustes_coccothraustes%29.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "columba-livia": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Rock_dove_%28Columba_livia%29.webm",
      title: "Rock dove (Columba livia)",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Rock_dove_%28Columba_livia%29.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "columba-palumbus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_wood_pigeons_%28Columba_palumbus%29.webm",
      title: "Common wood pigeons (Columba palumbus)",
      author: "thintruman",
      source: "https://commons.wikimedia.org/wiki/File:Common_wood_pigeons_%28Columba_palumbus%29.webm",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "coracias-garrulus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Courtship_of_European_Rollers.webm",
      title: "Courtship of European Rollers",
      author: "Andy  Morffew",
      source: "https://commons.wikimedia.org/wiki/File:Courtship_of_European_Rollers.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "corvus-corax": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-09-22_MIRKE_PASSERIFORMES_Corvus_corax_KROKAR.webm",
      title: "2022-09-22 MIRKE PASSERIFORMES Corvus corax KROKAR",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-09-22_MIRKE_PASSERIFORMES_Corvus_corax_KROKAR.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "corvus-cornix": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Hooded_Crow_%28Corvus_cornix%29_cleans_rain_gutter.webm",
      title: "Hooded Crow (Corvus cornix) cleans rain gutter",
      author: ".js",
      source: "https://commons.wikimedia.org/wiki/File:Hooded_Crow_%28Corvus_cornix%29_cleans_rain_gutter.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "corvus-frugilegus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Saatkr%C3%A4hen_Jever_Schlosspark.webm",
      title: "Saatkrähen Jever Schlosspark",
      author: "Jacek Rużyczka",
      source: "https://commons.wikimedia.org/wiki/File:Saatkr%C3%A4hen_Jever_Schlosspark.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "corvus-monedula": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Western_jackdaw_%28Corvus_monedula%29_on_a_bird_table.webm",
      title: "Western jackdaw (Corvus monedula) on a bird table",
      author: "thintruman",
      source: "https://commons.wikimedia.org/wiki/File:Western_jackdaw_%28Corvus_monedula%29_on_a_bird_table.webm",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "cottus-gobio": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/The_bullhead_%28Cottus_gobio%29_on_the_bottom_of_the_Drina_river.webm",
      title: "The bullhead (Cottus gobio) on the bottom of the Drina river",
      author: "Liquid Art",
      source: "https://commons.wikimedia.org/wiki/File:The_bullhead_%28Cottus_gobio%29_on_the_bottom_of_the_Drina_river.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "cuculus-canorus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_cuckoo_%28Cuculus_canorus%29_and_host.webm",
      title: "Common cuckoo (Cuculus canorus) and host",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Common_cuckoo_%28Cuculus_canorus%29_and_host.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "cyanistes-caeruleus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Blue_tit_%28Cyanistes_caeruleus%29_nest.webm",
      title: "Blue tit (Cyanistes caeruleus) nest",
      author: "Philip Heron Fsphil",
      source: "https://commons.wikimedia.org/wiki/File:Blue_tit_%28Cyanistes_caeruleus%29_nest.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "cygnus-olor": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Mute_swan_%28Cygnus_olor%29_and_two_cygnets.webm",
      title: "Mute swan (Cygnus olor) and two cygnets",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Mute_swan_%28Cygnus_olor%29_and_two_cygnets.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "dama-dama": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Fallow_deer_Dama_dama_video_2.webm",
      title: "Fallow deer Dama dama video 2",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Fallow_deer_Dama_dama_video_2.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "dendrocopos-major": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Great_spotted_woodpecker_%28Dendrocopos_major%29_in_Slovakia.webm",
      title: "Great spotted woodpecker (Dendrocopos major) in Slovakia",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Great_spotted_woodpecker_%28Dendrocopos_major%29_in_Slovakia.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "dendrocopos-syriacus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Syrian_Woodpecker._Dendrocopos_syriacus.webm",
      title: "Syrian Woodpecker. Dendrocopos syriacus",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Syrian_Woodpecker._Dendrocopos_syriacus.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "dryocopus-martius": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/AlbertBob%C3%A9_%E2%80%93_Picot_Negre_Mascle_Dryocopus_martius_Hortons_Catalunya.WebM",
      title: "AlbertBobé – Picot Negre Mascle Dryocopus martius Hortons Catalunya",
      author: "Albert Bobé",
      source: "https://commons.wikimedia.org/wiki/File:AlbertBob%C3%A9_%E2%80%93_Picot_Negre_Mascle_Dryocopus_martius_Hortons_Catalunya.WebM",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    },
    "egretta-garzetta": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-05-21_PANCAN_CICONIIFORMES_Egretta_garzetta_MALA_BELA_%C4%8CAPLJA.webm",
      title: "2022-05-21 PANCAN CICONIIFORMES Egretta garzetta MALA BELA ČAPLJA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-05-21_PANCAN_CICONIIFORMES_Egretta_garzetta_MALA_BELA_%C4%8CAPLJA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "emberiza-citrinella": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Yellowhammer_%28Emberiza_citrinella%29_and_chicks.webm",
      title: "Yellowhammer (Emberiza citrinella) and chicks",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Yellowhammer_%28Emberiza_citrinella%29_and_chicks.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "emys-orbicularis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-04-27_STARA_DOLINA_Di_Valle_Vecchia_TESTUDINES_Emys_orbicularis_MO%C4%8CVIRSKA_SKEDNICA.webm",
      title: "2022-04-27 STARA DOLINA Di Valle Vecchia TESTUDINES Emys orbicularis MOČVIRSKA SKEDNICA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-04-27_STARA_DOLINA_Di_Valle_Vecchia_TESTUDINES_Emys_orbicularis_MO%C4%8CVIRSKA_SKEDNICA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "erinaceus-roumanicus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%87%D0%B6%D0%B0%D0%BA_%D0%B1%D1%96%D0%BB%D0%BE%D1%87%D0%B5%D1%80%D0%B5%D0%B2%D0%B8%D0%B9.webm",
      title: "Їжак білочеревий",
      author: "Atoly",
      source: "https://commons.wikimedia.org/wiki/File:%D0%87%D0%B6%D0%B0%D0%BA_%D0%B1%D1%96%D0%BB%D0%BE%D1%87%D0%B5%D1%80%D0%B5%D0%B2%D0%B8%D0%B9.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "erithacus-rubecula": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/03-European_Robin-nX-2.webm",
      title: "03-European Robin-nX-2",
      author: "PsamatheM",
      source: "https://commons.wikimedia.org/wiki/File:03-European_Robin-nX-2.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "esox-lucius": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Northern_pike_%28Esox_lucius%29_in_Austria.webm",
      title: "Northern pike (Esox lucius) in Austria",
      author: "Joachim T.",
      source: "https://commons.wikimedia.org/wiki/File:Northern_pike_%28Esox_lucius%29_in_Austria.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "falco-cherrug": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Altai_saker_falcon_%28Falco_cherrug%29_in_Avon_Valley.webm",
      title: "Altai saker falcon (Falco cherrug) in Avon Valley",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Altai_saker_falcon_%28Falco_cherrug%29_in_Avon_Valley.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "falco-peregrinus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Peregrine_falcon_%28Falco_peregrinus%29_in_West_Reno%2C_Nevada%2C_USA.webm",
      title: "Peregrine falcon (Falco peregrinus) in West Reno, Nevada, USA",
      author: "Paul Hurtado",
      source: "https://commons.wikimedia.org/wiki/File:Peregrine_falcon_%28Falco_peregrinus%29_in_West_Reno%2C_Nevada%2C_USA.webm",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "falco-tinnunculus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Falco_tinnunculus_%28Turmfalken%29_male_brings_food_to_female.webm",
      title: "Falco tinnunculus (Turmfalken) male brings food to female",
      author: "MWill",
      source: "https://commons.wikimedia.org/wiki/File:Falco_tinnunculus_%28Turmfalken%29_male_brings_food_to_female.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "formica-rufa": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Formica_rufa_in_action.webm",
      title: "Formica rufa in action",
      author: "Rhetos",
      source: "https://commons.wikimedia.org/wiki/File:Formica_rufa_in_action.webm",
      license: "CC0",
      licenseUrl: "https://creativecommons.org/licenses/zero/1.0/"
    },
    "fringilla-coelebs": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Naturalis_Biodiversity_Center_-_ZMA.AVES.45427_-_Fringilla_coelebs_gengleri_Kleinschmidt%2C_O.%2C_1909_-_Fringillidae_-_bird_skin_specimen.webm",
      title: "Naturalis Biodiversity Center - ZMA.AVES.45427 - Fringilla coelebs gengleri Kleinschmidt, O., 1909 - Fringillidae - bird skin specimen",
      author: "Kleinschmidt, O., 1909",
      source: "https://commons.wikimedia.org/wiki/File:Naturalis_Biodiversity_Center_-_ZMA.AVES.45427_-_Fringilla_coelebs_gengleri_Kleinschmidt%2C_O.%2C_1909_-_Fringillidae_-_bird_skin_specimen.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "fulica-atra": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_coot_%28Fulica_atra%29.webm",
      title: "Eurasian coot (Fulica atra)",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_coot_%28Fulica_atra%29.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "gallinago-gallinago": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-03-12_IZLIV_SO%C4%8CE_CHARADRIIFORMES_Gallinago_gallinago_KOZICA.webm",
      title: "2022-03-12 IZLIV SOČE CHARADRIIFORMES Gallinago gallinago KOZICA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-03-12_IZLIV_SO%C4%8CE_CHARADRIIFORMES_Gallinago_gallinago_KOZICA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "gallinula-chloropus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_Moorhen_%28Gallinula_chloropus%29.webm",
      title: "Common Moorhen (Gallinula chloropus)",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Common_Moorhen_%28Gallinula_chloropus%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "garrulus-glandarius": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-09-22_MIRKE_PASSERIFORMES_Garrulus_glandarius_%C5%A0OJA.webm",
      title: "2022-09-22 MIRKE PASSERIFORMES Garrulus glandarius ŠOJA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-09-22_MIRKE_PASSERIFORMES_Garrulus_glandarius_%C5%A0OJA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "geotrupes-stercorarius": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Dor_beetle_%28Geotrupes_stercorarius%29.webm",
      title: "Dor beetle (Geotrupes stercorarius)",
      author: "postman.pete",
      source: "https://commons.wikimedia.org/wiki/File:Dor_beetle_%28Geotrupes_stercorarius%29.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "gonepteryx-rhamni": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-07-23_RIBNIKI_V_DOLINI_DRAGE_LEPIDOPTERA_Gonepteryx_rhamni_CITRON%C4%8CEK.webm",
      title: "2022-07-23 RIBNIKI V DOLINI DRAGE LEPIDOPTERA Gonepteryx rhamni CITRONČEK",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-07-23_RIBNIKI_V_DOLINI_DRAGE_LEPIDOPTERA_Gonepteryx_rhamni_CITRON%C4%8CEK.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "grus-grus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Grus_grus_0986.webm",
      title: "Grus grus 0986",
      author: "Marc-André Aßbrock",
      source: "https://commons.wikimedia.org/wiki/File:Grus_grus_0986.webm",
      license: "CC BY-SA 3.0 de",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "gryllus-campestris": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-08-31_GORNJI_IG_ORTHOPTERA_Gryllus_campestris_POLJSKI_MUREN.webm",
      title: "2022-08-31 GORNJI IG ORTHOPTERA Gryllus campestris POLJSKI MUREN",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-08-31_GORNJI_IG_ORTHOPTERA_Gryllus_campestris_POLJSKI_MUREN.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "haliaeetus-albicilla": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/White-tailed_eagle_%28Haliaeetus_albicilla%29.webm",
      title: "White-tailed eagle (Haliaeetus albicilla)",
      author: "Glen Bowman",
      source: "https://commons.wikimedia.org/wiki/File:White-tailed_eagle_%28Haliaeetus_albicilla%29.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "hirudo-medicinalis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Medicinal_leeches_in_glass_container.webm",
      title: "Medicinal leeches in glass container",
      author: "Mrshaxas",
      source: "https://commons.wikimedia.org/wiki/File:Medicinal_leeches_in_glass_container.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "hirundo-rustica": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Barn_Swallow_-_Hirundo_Rustica_-_John_Heinz_National_Wildlife_Refuge%2C_Philadelphia%2C_Pennsylvania%2C_USA.webm",
      title: "Barn Swallow - Hirundo Rustica - John Heinz National Wildlife Refuge, Philadelphia, Pennsylvania, USA",
      author: "Needsmoreritalin",
      source: "https://commons.wikimedia.org/wiki/File:Barn_Swallow_-_Hirundo_Rustica_-_John_Heinz_National_Wildlife_Refuge%2C_Philadelphia%2C_Pennsylvania%2C_USA.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "hyla-arborea": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Hyla_arborea_-_2014-05-21.webm",
      title: "Hyla arborea - 2014-05-21",
      author: "Pristurus",
      source: "https://commons.wikimedia.org/wiki/File:Hyla_arborea_-_2014-05-21.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "hypophthalmichthys-molitrix": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Silver_carp_jumping_out_of_the_Illinois_River.webm",
      title: "Silver carp jumping out of the Illinois River",
      author: "Bob Kratt",
      source: "https://commons.wikimedia.org/wiki/File:Silver_carp_jumping_out_of_the_Illinois_River.webm",
      license: "Public domain",
      licenseUrl: "https://creativecommons.org/licenses/publicdomain/"
    },
    "ichthyosaura-alpestris": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Ichthyosaura_alpestris_2025-03-28-b-540-2pass.webm",
      title: "Ichthyosaura alpestris 2025-03-28-b-540-2pass",
      author: "Rolf Gebhardt",
      source: "https://commons.wikimedia.org/wiki/File:Ichthyosaura_alpestris_2025-03-28-b-540-2pass.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "ixobrychus-minutus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Ixobrychus_minutus_Little_bittern_VP8.webm",
      title: "Ixobrychus minutus Little bittern VP8",
      author: "Нели Иванова - Сдружение за дива природа БАЛКАНИ",
      source: "https://commons.wikimedia.org/wiki/File:Ixobrychus_minutus_Little_bittern_VP8.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "jynx-torquilla": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_wryneck_%28Jynx_torquilla%29_calling.webm",
      title: "Eurasian wryneck (Jynx torquilla) calling",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_wryneck_%28Jynx_torquilla%29_calling.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "lacerta-agilis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Je%C5%A1t%C4%9Brka_obecn%C3%A1_%28Lacerta_agilis%2C_Linnaeus%29_-_video.webm",
      title: "Ještěrka obecná (Lacerta agilis, Linnaeus) - video",
      author: "Pohled 111",
      source: "https://commons.wikimedia.org/wiki/File:Je%C5%A1t%C4%9Brka_obecn%C3%A1_%28Lacerta_agilis%2C_Linnaeus%29_-_video.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "lacerta-viridis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-05-08_Gri%C4%8D_%C5%A0ENTAN_SAURIA_Lacerta_viridis_complex_ZELENEC.webm",
      title: "2022-05-08 Grič ŠENTAN SAURIA Lacerta viridis complex ZELENEC",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-05-08_Gri%C4%8D_%C5%A0ENTAN_SAURIA_Lacerta_viridis_complex_ZELENEC.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "lampyris-noctiluca": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_glow-worm_%28Lampyris_noctiluca%29.webm",
      title: "Common glow-worm (Lampyris noctiluca)",
      author: "Katya",
      source: "https://commons.wikimedia.org/wiki/File:Common_glow-worm_%28Lampyris_noctiluca%29.webm",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "lanius-collurio": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Red-backed_shrike_%28Lanius_collurio%29_in_Slovakia.webm",
      title: "Red-backed shrike (Lanius collurio) in Slovakia",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Red-backed_shrike_%28Lanius_collurio%29_in_Slovakia.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "larus-ridibundus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Larus_ridibundus_plica_semilunaris%2C_nictitating_membrane_%28third_eyelid%29_of_a_black-headed_gull.webm",
      title: "Larus ridibundus plica semilunaris, nictitating membrane (third eyelid) of a black-headed gull",
      author: "Jannefoo",
      source: "https://commons.wikimedia.org/wiki/File:Larus_ridibundus_plica_semilunaris%2C_nictitating_membrane_%28third_eyelid%29_of_a_black-headed_gull.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "lasius-niger": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Lasius_Niger_Queen_Digging_Founding_Nest.webm",
      title: "Lasius Niger Queen Digging Founding Nest",
      author: "ThePointyHatGnome",
      source: "https://commons.wikimedia.org/wiki/File:Lasius_Niger_Queen_Digging_Founding_Nest.webm",
      license: "CC0",
      licenseUrl: "https://creativecommons.org/licenses/zero/1.0/"
    },
    "lepomis-gibbosus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Pumpkinseed_sunfish_guarding_his_nest_%2834467468511%29.webm",
      title: "Pumpkinseed sunfish guarding his nest (34467468511)",
      author: "U.S. Fish and Wildlife Service - Midwest Region",
      source: "https://commons.wikimedia.org/wiki/File:Pumpkinseed_sunfish_guarding_his_nest_%2834467468511%29.webm",
      license: "Public domain",
      licenseUrl: "https://creativecommons.org/licenses/publicdomain/"
    },
    "lepus-europaeus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-04-19_%C5%A0TARANCAN_LEPORIDAE_Lepus_Europaeus_POLJSKI_ZAJEC.webm",
      title: "2022-04-19 ŠTARANCAN LEPORIDAE Lepus Europaeus POLJSKI ZAJEC",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-04-19_%C5%A0TARANCAN_LEPORIDAE_Lepus_Europaeus_POLJSKI_ZAJEC.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "leucaspius-delineatus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Leucaspius_delineatus_brood_care.webm",
      title: "Leucaspius delineatus brood care",
      author: "Coroenchen",
      source: "https://commons.wikimedia.org/wiki/File:Leucaspius_delineatus_brood_care.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "libellula-depressa": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Libellula_depressa_-_2013-07-05.webm",
      title: "Libellula depressa - 2013-07-05",
      author: "Pristurus",
      source: "https://commons.wikimedia.org/wiki/File:Libellula_depressa_-_2013-07-05.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "limax-maximus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Apareamiento_de_babosa_tigre_Limax_maximus.webm",
      title: "Apareamiento de babosa tigre Limax maximus",
      author: "Brandon Antonio Segura Torres & Priscilla Vieto Bonilla",
      source: "https://commons.wikimedia.org/wiki/File:Apareamiento_de_babosa_tigre_Limax_maximus.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "limosa-limosa": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Foeragerende_grutto-4961651.webm",
      title: "Foeragerende grutto",
      author: "Marc Plomp",
      source: "https://commons.wikimedia.org/wiki/File:Foeragerende_grutto-4961651.webm",
      license: "CC BY-SA 3.0 nl",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "lota-lota": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Preparing_Burbot_from_Garrison_Dam_National_Fish_Hatchery_for_Stocking_%2851301200069%29.webm",
      title: "Preparing Burbot from Garrison Dam National Fish Hatchery for Stocking (51301200069)",
      author: "USFWS Mountain Prairie",
      source: "https://commons.wikimedia.org/wiki/File:Preparing_Burbot_from_Garrison_Dam_National_Fish_Hatchery_for_Stocking_%2851301200069%29.webm",
      license: "Public domain",
      licenseUrl: "https://creativecommons.org/licenses/publicdomain/"
    },
    "lucanus-cervus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Lucanus_Cervus_fighting.webm",
      title: "Lucanus Cervus fighting",
      author: "Nicolai Urbaniak",
      source: "https://commons.wikimedia.org/wiki/File:Lucanus_Cervus_fighting.webm",
      license: "CC0",
      licenseUrl: "https://creativecommons.org/licenses/zero/1.0/"
    },
    "lumbricus-terrestris": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Lumbricus_terrestris_%281%29.webm",
      title: "Lumbricus terrestris (1)",
      author: "Jordi escarre",
      source: "https://commons.wikimedia.org/wiki/File:Lumbricus_terrestris_%281%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "luscinia-megarhynchos": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-04-24_LJUBLJANSKO_BARJE_PASSERIFORMES_2.webm",
      title: "2022-04-24 LJUBLJANSKO BARJE PASSERIFORMES 2",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-04-24_LJUBLJANSKO_BARJE_PASSERIFORMES_2.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "lutra-lutra": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_Otter._Lutra_lutra._Mustelidae.webm",
      title: "Eurasian Otter. Lutra lutra. Mustelidae",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_Otter._Lutra_lutra._Mustelidae.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "lycaena-phlaeas": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Small_Copper_Butterfly_%28Lycaena_phlaeas%29.webm",
      title: "Small Copper Butterfly (Lycaena phlaeas)",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Small_Copper_Butterfly_%28Lycaena_phlaeas%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "lymnaea-stagnalis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Great_Pond_Snail_._Lymnaea_stagnalis_video.webm",
      title: "Great Pond Snail . Lymnaea stagnalis video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Great_Pond_Snail_._Lymnaea_stagnalis_video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "lynx-lynx": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_lynx_in_Lincoln_Park_Zoo%2C_Chicago.webm",
      title: "Eurasian lynx in Lincoln Park Zoo, Chicago",
      author: "https://www.flickr.com/photos/laurelephant/6034694810/",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_lynx_in_Lincoln_Park_Zoo%2C_Chicago.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "macroglossum-stellatarum": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Macroglossum_Stellatarum.webm",
      title: "Macroglossum Stellatarum",
      author: "Itterbero",
      source: "https://commons.wikimedia.org/wiki/File:Macroglossum_Stellatarum.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "maniola-jurtina": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Meadow_brown_%28Maniola_jurtina%29.webm",
      title: "Meadow brown (Maniola jurtina)",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Meadow_brown_%28Maniola_jurtina%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "mantis-religiosa": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Mantis_religiosa%2C_female%2C_adult%2C_green.webm",
      title: "Mantis religiosa, female, adult, green",
      author: "Bigcran",
      source: "https://commons.wikimedia.org/wiki/File:Mantis_religiosa%2C_female%2C_adult%2C_green.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "mareca-penelope": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-07-04_GARDSKO_JEZERO_Sirmione_ANSERIFORMES_Anas_penelope_%C5%BDVI%C5%BDGAVKA.webm",
      title: "2022-07-04 GARDSKO JEZERO Sirmione ANSERIFORMES Anas penelope ŽVIŽGAVKA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-07-04_GARDSKO_JEZERO_Sirmione_ANSERIFORMES_Anas_penelope_%C5%BDVI%C5%BDGAVKA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "mareca-strepera": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/20260307_gadwall_with_breast_wound_beaver_brook_open_space_wm1.webm",
      title: "20260307 gadwall with breast wound beaver brook open space wm1",
      author: "Paul Danese",
      source: "https://commons.wikimedia.org/wiki/File:20260307_gadwall_with_breast_wound_beaver_brook_open_space_wm1.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "martes-foina": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Martes_foina-%28drkb%29-1.webm",
      title: "Martes foina-(drkb)-1",
      author: "Drahkrub. Attribution must include the URL http://de.wikipedia.org/wiki/Benutzer:Drahkrub.",
      source: "https://commons.wikimedia.org/wiki/File:Martes_foina-%28drkb%29-1.webm",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    },
    "meles-meles": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/European_badger_%28Meles_meles%29_digging_for_food.webm",
      title: "European badger (Meles meles) digging for food",
      author: "Ron Bury",
      source: "https://commons.wikimedia.org/wiki/File:European_badger_%28Meles_meles%29_digging_for_food.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "mergus-merganser": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-01-08_BLED_ANSERIFORMES_Mergus_merganser_VELIKI_%C5%BDAGAR.webm",
      title: "2022-01-08 BLED ANSERIFORMES Mergus merganser VELIKI ŽAGAR",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-01-08_BLED_ANSERIFORMES_Mergus_merganser_VELIKI_%C5%BDAGAR.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "merops-apiaster": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-05-21_IZLIV_SO%C4%8CE_CORACIIFORMES_Merops_apiaster_%C4%8CEBELAR.webm",
      title: "2022-05-21 IZLIV SOČE CORACIIFORMES Merops apiaster ČEBELAR",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-05-21_IZLIV_SO%C4%8CE_CORACIIFORMES_Merops_apiaster_%C4%8CEBELAR.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "messor-structor": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Dance_of_the_Harvester_Ants.webm",
      title: "Dance of the Harvester Ants",
      author: "Bob Peterson",
      source: "https://commons.wikimedia.org/wiki/File:Dance_of_the_Harvester_Ants.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "milvus-migrans": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Black_kite_-_oiso_kanagawa_-_2023_April_28.webm",
      title: "Black kite - oiso kanagawa - 2023 April 28",
      author: "Nesnad",
      source: "https://commons.wikimedia.org/wiki/File:Black_kite_-_oiso_kanagawa_-_2023_April_28.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "milvus-milvus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2018-03_Red_kite_%28Milvus_milvus%29_grabs_prey_%28Deutschland_Niedersachsen%29.webm",
      title: "2018-03 Red kite (Milvus milvus) grabs prey (Deutschland Niedersachsen)",
      author: "Justin Dill",
      source: "https://commons.wikimedia.org/wiki/File:2018-03_Red_kite_%28Milvus_milvus%29_grabs_prey_%28Deutschland_Niedersachsen%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "misumena-vatia": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Misumena_vatia_-_2019-06-14.webm",
      title: "Misumena vatia - 2019-06-14",
      author: "Pristurus",
      source: "https://commons.wikimedia.org/wiki/File:Misumena_vatia_-_2019-06-14.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "motacilla-alba": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-07-28_HRA%C5%A0E_Hra%C5%A1ki_mlaki_PASSERIFORMES_Motacilla_alba_BELA_PASTIRICA.webm",
      title: "2022-07-28 HRAŠE Hraški mlaki PASSERIFORMES Motacilla alba BELA PASTIRICA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-07-28_HRA%C5%A0E_Hra%C5%A1ki_mlaki_PASSERIFORMES_Motacilla_alba_BELA_PASTIRICA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "mus-musculus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Fancy_mouse_%28Mus_musculus%29_in_Avon_Valley.webm",
      title: "Fancy mouse (Mus musculus) in Avon Valley",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Fancy_mouse_%28Mus_musculus%29_in_Avon_Valley.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "muscardinus-avellanarius": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Hazelmuis_kruipt_in_slaapnest-5231715.webm",
      title: "Hazelmuis kruipt in slaapnest",
      author: "Willem Berents",
      source: "https://commons.wikimedia.org/wiki/File:Hazelmuis_kruipt_in_slaapnest-5231715.webm",
      license: "CC BY-SA 3.0 nl",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "muscicapa-striata": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Fledgling_Spotted_Flycatchers._Muscicapa_striata.webm",
      title: "Fledgling Spotted Flycatchers. Muscicapa striata",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Fledgling_Spotted_Flycatchers._Muscicapa_striata.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "mustela-erminea": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Fawene.webm",
      title: "Fawene",
      author: "Lucyin",
      source: "https://commons.wikimedia.org/wiki/File:Fawene.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "mustela-putorius": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Ferrets_%28Mustela_putorius_furo%29.webm",
      title: "Ferrets (Mustela putorius furo)",
      author: "Dani Winter",
      source: "https://commons.wikimedia.org/wiki/File:Ferrets_%28Mustela_putorius_furo%29.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "myotis-myotis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-08-09_GRAD_KAMEN_CHIOROPTERA_Myotis_myotis_NAVADNI_NETOPIR.webm",
      title: "2022-08-09 GRAD KAMEN CHIOROPTERA Myotis myotis NAVADNI NETOPIR",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-08-09_GRAD_KAMEN_CHIOROPTERA_Myotis_myotis_NAVADNI_NETOPIR.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "natrix-natrix": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Grass_snake_%28Natrix_natrix%29_swimming.webm",
      title: "Grass snake (Natrix natrix) swimming",
      author: "Bernhard Thiel",
      source: "https://commons.wikimedia.org/wiki/File:Grass_snake_%28Natrix_natrix%29_swimming.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "natrix-tessellata": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Dice_snake_%28Natrix_tessellata%29_hiding_beneath_a_rock_underwater.webm",
      title: "Dice snake (Natrix tessellata) hiding beneath a rock underwater",
      author: "Liquid Art",
      source: "https://commons.wikimedia.org/wiki/File:Dice_snake_%28Natrix_tessellata%29_hiding_beneath_a_rock_underwater.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "netta-rufina": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-04-27_STARA_DOLINA_Di_Valle_Vecchia_ANSERIFORMES_Netta_rufina_TATARSKA_%C5%BDVI%C5%BDGAVKA.webm",
      title: "2022-04-27 STARA DOLINA Di Valle Vecchia ANSERIFORMES Netta rufina TATARSKA ŽVIŽGAVKA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-04-27_STARA_DOLINA_Di_Valle_Vecchia_ANSERIFORMES_Netta_rufina_TATARSKA_%C5%BDVI%C5%BDGAVKA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "numenius-arquata": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Bonte_strandlopers-Stichting_Natuurbeelden-172227.webm",
      title: "Bonte strandlopers-Stichting Natuurbeelden-172227",
      author: "Enting Films (producer) / Netherlands Institute for Sound and Vision (curator)",
      source: "https://commons.wikimedia.org/wiki/File:Bonte_strandlopers-Stichting_Natuurbeelden-172227.webm",
      license: "CC BY-SA 3.0 nl",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "nycticorax-nycticorax": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-05-14_VRHNIKA_Ribniki_pri_stari_opekarni_CICONIIFORMES_Nycticorax_nyctiocorax_KVAKA%C4%8C.webm",
      title: "2022-05-14 VRHNIKA Ribniki pri stari opekarni CICONIIFORMES Nycticorax nyctiocorax KVAKAČ",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-05-14_VRHNIKA_Ribniki_pri_stari_opekarni_CICONIIFORMES_Nycticorax_nyctiocorax_KVAKA%C4%8C.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "ondatra-zibethicus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Muskrat_%28Ondatra_zibethicus%29_grooming.webm",
      title: "Muskrat (Ondatra zibethicus) grooming",
      author: "K. Theule/ USFWS Mountain-Prairie",
      source: "https://commons.wikimedia.org/wiki/File:Muskrat_%28Ondatra_zibethicus%29_grooming.webm",
      license: "Public domain",
      licenseUrl: "https://creativecommons.org/licenses/publicdomain/"
    },
    "oriolus-oriolus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Golden_Oriole._Oriolus_oriolus_v.webm",
      title: "Golden Oriole. Oriolus oriolus v",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Golden_Oriole._Oriolus_oriolus_v.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "oryctolagus-cuniculus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Saerbeck_-_Wildfreigehege_N%C3%B6ttler_Berg_-_Oryctolagus_cuniculus-Myxomatosis_01_ies.webm",
      title: "Saerbeck - Wildfreigehege Nöttler Berg - Oryctolagus cuniculus-Myxomatosis 01 ies",
      author: "Frank Vincentz",
      source: "https://commons.wikimedia.org/wiki/File:Saerbeck_-_Wildfreigehege_N%C3%B6ttler_Berg_-_Oryctolagus_cuniculus-Myxomatosis_01_ies.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "ovis-orientalis-musimon": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Haltern_-_Naturwildpark_Granat_-_Dama_dama_dama%2BOvis_orientalis_musimon_01_%281%29_ies.webm",
      title: "Haltern - Naturwildpark Granat - Dama dama dama+Ovis orientalis musimon 01 (1) ies",
      author: "Frank Vincentz",
      source: "https://commons.wikimedia.org/wiki/File:Haltern_-_Naturwildpark_Granat_-_Dama_dama_dama%2BOvis_orientalis_musimon_01_%281%29_ies.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "pandion-haliaetus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Chirping_ospreys_%28Pandion_haliaetus%29.webm",
      title: "Chirping ospreys (Pandion haliaetus)",
      author: "Paul VanDerWerf",
      source: "https://commons.wikimedia.org/wiki/File:Chirping_ospreys_%28Pandion_haliaetus%29.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "papilio-machaon": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Papilio_machaon_-_2018-05-25.webm",
      title: "Papilio machaon - 2018-05-25",
      author: "Pristurus",
      source: "https://commons.wikimedia.org/wiki/File:Papilio_machaon_-_2018-05-25.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "parus-major": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Asian_great_tit_%28Parus_major%29_Jan_24_2018_from_Ulaanbaatar_Mongolia.webm",
      title: "Asian great tit (Parus major) Jan 24 2018 from Ulaanbaatar Mongolia",
      author: "Orgio89",
      source: "https://commons.wikimedia.org/wiki/File:Asian_great_tit_%28Parus_major%29_Jan_24_2018_from_Ulaanbaatar_Mongolia.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "passer-domesticus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/20240804_dust_bathing_house_sparrows_old_south_cemetery_wm.webm",
      title: "20240804 dust bathing house sparrows old south cemetery wm",
      author: "Paul Danese",
      source: "https://commons.wikimedia.org/wiki/File:20240804_dust_bathing_house_sparrows_old_south_cemetery_wm.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "passer-montanus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_Tree_Sparrow_%28Passer_montanus%29_pecking.webm",
      title: "Eurasian Tree Sparrow (Passer montanus) pecking",
      author: "Uusijani",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_Tree_Sparrow_%28Passer_montanus%29_pecking.webm",
      license: "CC0",
      licenseUrl: "https://creativecommons.org/licenses/zero/1.0/"
    },
    "pelophylax-esculentus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Pelophylax_esculentus_-_2014-05-21.webm",
      title: "Pelophylax esculentus - 2014-05-21",
      author: "Pristurus",
      source: "https://commons.wikimedia.org/wiki/File:Pelophylax_esculentus_-_2014-05-21.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "pelophylax-ridibundus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Frogs_Pelophylax_ridibundus_with_two_vocal_sacs_calling_%28video%29.webm",
      title: "Frogs Pelophylax ridibundus with two vocal sacs calling (video)",
      author: "Vassia Atanassova - Spiritia",
      source: "https://commons.wikimedia.org/wiki/File:Frogs_Pelophylax_ridibundus_with_two_vocal_sacs_calling_%28video%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "perca-fluviatilis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/School_of_juvenile_European_perch_%28Perca_fluviatilis%29_in_the_shallow_water_in_the_Drina_river.webm",
      title: "School of juvenile European perch (Perca fluviatilis) in the shallow water in the Drina river",
      author: "Liquid Art",
      source: "https://commons.wikimedia.org/wiki/File:School_of_juvenile_European_perch_%28Perca_fluviatilis%29_in_the_shallow_water_in_the_Drina_river.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "phalacrocorax-carbo": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Great_cormorant_%28Phalacrocorax_carbo%29_trying_to_take_off.webm",
      title: "Great cormorant (Phalacrocorax carbo) trying to take off",
      author: "postman.pete",
      source: "https://commons.wikimedia.org/wiki/File:Great_cormorant_%28Phalacrocorax_carbo%29_trying_to_take_off.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "phasianus-colchicus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-04-24_LJUBLJANSKO_BARJE_GALLIFORMES_Phasianus_colchicus_FAZAN.webm",
      title: "2022-04-24 LJUBLJANSKO BARJE GALLIFORMES Phasianus colchicus FAZAN",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-04-24_LJUBLJANSKO_BARJE_GALLIFORMES_Phasianus_colchicus_FAZAN.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "phoenicurus-ochruros": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-09-06_MIRKE_PASSERIFORMES_Phoenicurus_ochruros_%C5%A0MARNICA.webm",
      title: "2022-09-06 MIRKE PASSERIFORMES Phoenicurus ochruros ŠMARNICA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-09-06_MIRKE_PASSERIFORMES_Phoenicurus_ochruros_%C5%A0MARNICA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "pholcus-phalangioides": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Araign%C3%A9e_invisible%2C_Pholcus_phalangioides.webm",
      title: "Araignée invisible, Pholcus phalangioides",
      author: "Bernard de Go Mars",
      source: "https://commons.wikimedia.org/wiki/File:Araign%C3%A9e_invisible%2C_Pholcus_phalangioides.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "phoxinus-phoxinus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_minnow_%28Phoxinus_phoxinus%29_searching_for_food_at_the_confluence_of_the_Tara_and_Piva_rivers.webm",
      title: "Common minnow (Phoxinus phoxinus) searching for food at the confluence of the Tara and Piva rivers",
      author: "Liquid Art",
      source: "https://commons.wikimedia.org/wiki/File:Common_minnow_%28Phoxinus_phoxinus%29_searching_for_food_at_the_confluence_of_the_Tara_and_Piva_rivers.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "phylloscopus-collybita": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Chiffchaff_singing._Phylloscopus_collybita.webm",
      title: "Chiffchaff singing. Phylloscopus collybita",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Chiffchaff_singing._Phylloscopus_collybita.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "pica-pica": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_magpie_%28Pica_pica%29_bathing.webm",
      title: "Eurasian magpie (Pica pica) bathing",
      author: "NicolasCoeurdelion",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_magpie_%28Pica_pica%29_bathing.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "picus-viridis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/European_green_woodpecker_%28Picus_viridis%29_drinking.webm",
      title: "European green woodpecker (Picus viridis) drinking",
      author: "thintruman",
      source: "https://commons.wikimedia.org/wiki/File:European_green_woodpecker_%28Picus_viridis%29_drinking.webm",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    "pieris-rapae": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Small_White_butterfly_%28Pieris_rapae_crucivora%29.webm",
      title: "Small White butterfly (Pieris rapae crucivora)",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Small_White_butterfly_%28Pieris_rapae_crucivora%29.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "pipistrellus-pipistrellus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Trinkende_Zwergfledermaus_%28Pipistrellus_pipistrellus%29.webm",
      title: "Trinkende Zwergfledermaus (Pipistrellus pipistrellus)",
      author: "Fiver, der Hellseher",
      source: "https://commons.wikimedia.org/wiki/File:Trinkende_Zwergfledermaus_%28Pipistrellus_pipistrellus%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "pisaura-mirabilis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Pisaura_mirabilis_skating_on_water.webm",
      title: "Pisaura mirabilis skating on water",
      author: "Syrio",
      source: "https://commons.wikimedia.org/wiki/File:Pisaura_mirabilis_skating_on_water.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "platalea-leucorodia": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_Spoonbills_%28Platalea_leucorodia%29.webm",
      title: "Eurasian Spoonbills (Platalea leucorodia)",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_Spoonbills_%28Platalea_leucorodia%29.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "podarcis-muralis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Common_wall_lizard_%28Podarcis_muralis%29_video.webm",
      title: "Common wall lizard (Podarcis muralis) video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Common_wall_lizard_%28Podarcis_muralis%29_video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "podiceps-cristatus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Great_crested_grebe_%28Podiceps_cristatus%29_in_the_wild.webm",
      title: "Great crested grebe (Podiceps cristatus) in the wild",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Great_crested_grebe_%28Podiceps_cristatus%29_in_the_wild.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "podiceps-nigricollis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Black-necked_Grebe._Podiceps_nigricollis._video.webm",
      title: "Black-necked Grebe. Podiceps nigricollis. video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Black-necked_Grebe._Podiceps_nigricollis._video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "polyommatus-icarus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-08-26_LJUBLJANA_Krajinski_park_Tivoli_LEPIDOPTERA_Polyommatus_icarus_NAVADNI_MODRIN.webm",
      title: "2022-08-26 LJUBLJANA Krajinski park Tivoli LEPIDOPTERA Polyommatus icarus NAVADNI MODRIN",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-08-26_LJUBLJANA_Krajinski_park_Tivoli_LEPIDOPTERA_Polyommatus_icarus_NAVADNI_MODRIN.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "pyrrhula-pyrrhula": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Bullfinch_-_Pyrrhula_pyrrhula.webm",
      title: "Bullfinch - Pyrrhula pyrrhula",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Bullfinch_-_Pyrrhula_pyrrhula.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "rallus-aquaticus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Rallus_aquaticus_%2C_Water_Rail._video.webm",
      title: "Rallus aquaticus , Water Rail. video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Rallus_aquaticus_%2C_Water_Rail._video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "rana-temporaria": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-06-02_LJUBLJANA_Botani%C4%8Dni_vrt_SALIENTISA_Rana_temporaria_SEKULJA.webm",
      title: "2022-06-02 LJUBLJANA Botanični vrt SALIENTISA Rana temporaria SEKULJA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-06-02_LJUBLJANA_Botani%C4%8Dni_vrt_SALIENTISA_Rana_temporaria_SEKULJA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "recurvirostra-avosetta": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-05-21_IZLIV_SO%C4%8CE_CHARADRIIFORMES_Recurvirostra_avosetta_SABLJARKA.webm",
      title: "2022-05-21 IZLIV SOČE CHARADRIIFORMES Recurvirostra avosetta SABLJARKA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-05-21_IZLIV_SO%C4%8CE_CHARADRIIFORMES_Recurvirostra_avosetta_SABLJARKA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "salamandra-salamandra": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-09-19_V_GOZDU_CAUDATA_Salamandra_salamandra_NAVADNI_MO%C4%8CERAD.webm",
      title: "2022-09-19 V GOZDU CAUDATA Salamandra salamandra NAVADNI MOČERAD",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-09-19_V_GOZDU_CAUDATA_Salamandra_salamandra_NAVADNI_MO%C4%8CERAD.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "salmo-trutta": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Salmo_trutta%2C_Smolyan.webm",
      title: "Salmo trutta, Smolyan",
      author: "Vislupus",
      source: "https://commons.wikimedia.org/wiki/File:Salmo_trutta%2C_Smolyan.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "salmo-trutta-fario": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Brown_Trout_%28Salmo_truta_morpha_fario%29_in_Piva_River_high_angle_surface_shot.webm",
      title: "Brown Trout (Salmo truta morpha fario) in Piva River high angle surface shot",
      author: "Liquid Art",
      source: "https://commons.wikimedia.org/wiki/File:Brown_Trout_%28Salmo_truta_morpha_fario%29_in_Piva_River_high_angle_surface_shot.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "salticus-scenicus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2026-09-12_zebra_spider_%28Salticus_scenicus%29_1_webm.webm",
      title: "2026-09-12 zebra spider (Salticus scenicus) 1 webm",
      author: "Jumpingsloth",
      source: "https://commons.wikimedia.org/wiki/File:2026-09-12_zebra_spider_%28Salticus_scenicus%29_1_webm.webm",
      license: "CC0",
      licenseUrl: "https://creativecommons.org/licenses/zero/1.0/"
    },
    "saturnia-pyri": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Saturnia_pyri_caterpillar_01.webm",
      title: "Saturnia pyri caterpillar 01",
      author: "Stefan Nagy",
      source: "https://commons.wikimedia.org/wiki/File:Saturnia_pyri_caterpillar_01.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "saxicola-rubicola": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/European_stonechat_%28Saxicola_rubicola%29_in_the_UK.webm",
      title: "European stonechat (Saxicola rubicola) in the UK",
      author: "Boxmoor Blog",
      source: "https://commons.wikimedia.org/wiki/File:European_stonechat_%28Saxicola_rubicola%29_in_the_UK.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "sitta-europaea": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Sitta_europaea.webm",
      title: "Sitta europaea",
      author: "Ivan Medenica",
      source: "https://commons.wikimedia.org/wiki/File:Sitta_europaea.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "sorex-araneus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/05-Common_Shrew_Spring_Summer_2021_nX.webm",
      title: "05-Common Shrew Spring Summer 2021 nX",
      author: "PsamatheM",
      source: "https://commons.wikimedia.org/wiki/File:05-Common_Shrew_Spring_Summer_2021_nX.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "spatula-clypeata": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/L%C3%B6ffelenten_-_Northern_Shoveler_-_Anas_clypeata.webm",
      title: "Löffelenten - Northern Shoveler - Anas clypeata",
      author: "AO1Uta",
      source: "https://commons.wikimedia.org/wiki/File:L%C3%B6ffelenten_-_Northern_Shoveler_-_Anas_clypeata.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "spermophilus-citellus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Europ%C3%A4isches_Ziesel_B%C3%BCffelreservat_Kapolnapuszta%2C_Ungarn_%2812%29.webm",
      title: "Europäisches Ziesel Büffelreservat Kapolnapuszta, Ungarn (12)",
      author: "Fiver, der Hellseher",
      source: "https://commons.wikimedia.org/wiki/File:Europ%C3%A4isches_Ziesel_B%C3%BCffelreservat_Kapolnapuszta%2C_Ungarn_%2812%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "sterna-hirundo": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-07-14_PANCAN_CHARADRIIFORMES_Sterna_hirundo_NAVADNA_%C4%8CIGRA.webm",
      title: "2022-07-14 PANCAN CHARADRIIFORMES Sterna hirundo NAVADNA ČIGRA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-07-14_PANCAN_CHARADRIIFORMES_Sterna_hirundo_NAVADNA_%C4%8CIGRA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "streptopelia-decaocto": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_collared_dove_%28Streptopelia_decaocto%29_in_Slovakia.webm",
      title: "Eurasian collared dove (Streptopelia decaocto) in Slovakia",
      author: "Lubo Ondrasko",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_collared_dove_%28Streptopelia_decaocto%29_in_Slovakia.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "strix-aluco": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian_tawny_owl_%28Strix_aluco%29.webm",
      title: "Eurasian tawny owl (Strix aluco)",
      author: "Erik Junberger",
      source: "https://commons.wikimedia.org/wiki/File:Eurasian_tawny_owl_%28Strix_aluco%29.webm",
      license: "Public domain",
      licenseUrl: "https://creativecommons.org/licenses/publicdomain/"
    },
    "sturnus-vulgaris": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Flock_of_starlings_%28Sturnus_vulgaris%29.webm",
      title: "Flock of starlings (Sturnus vulgaris)",
      author: "Karen Roe",
      source: "https://commons.wikimedia.org/wiki/File:Flock_of_starlings_%28Sturnus_vulgaris%29.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "sus-scrofa": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Sus_scrofa-wild_boars-Bulgaria_VP8.webm",
      title: "Sus scrofa-wild boars-Bulgaria VP8",
      author: "Нели Иванова - Сдружение за дива природа БАЛКАНИ",
      source: "https://commons.wikimedia.org/wiki/File:Sus_scrofa-wild_boars-Bulgaria_VP8.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "sylvia-atricapilla": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Blackcap_male._Sylvia_atricapilla_video.webm",
      title: "Blackcap male. Sylvia atricapilla video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Blackcap_male._Sylvia_atricapilla_video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "tachybaptus-ruficollis": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Little_grebe_%28Tachybaptus_ruficollis%29_in_Tokyo.webm",
      title: "Little grebe (Tachybaptus ruficollis) in Tokyo",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Little_grebe_%28Tachybaptus_ruficollis%29_in_Tokyo.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "tadorna-tadorna": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-05-21_IZLIV_SO%C4%8CE_ANSERIFORMES_Tadorna_tadorna_DUPLINSKA_KOZARKA.webm",
      title: "2022-05-21 IZLIV SOČE ANSERIFORMES Tadorna tadorna DUPLINSKA KOZARKA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-05-21_IZLIV_SO%C4%8CE_ANSERIFORMES_Tadorna_tadorna_DUPLINSKA_KOZARKA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "testudo-hermanni": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Hermann%27s_Tortoise._Testudo_hermanni_video.webm",
      title: "Hermann's Tortoise. Testudo hermanni video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Hermann%27s_Tortoise._Testudo_hermanni_video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "tettigonia-viridissima": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Tettigonia_viridissima_with_butterfly_%28js%29%2C_Lodz_%28Poland%29.webm",
      title: "Tettigonia viridissima with butterfly (js), Lodz (Poland)",
      author: "Jerzystrzelecki",
      source: "https://commons.wikimedia.org/wiki/File:Tettigonia_viridissima_with_butterfly_%28js%29%2C_Lodz_%28Poland%29.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "thymallus-thymallus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/A_grayling_%28Thymallus_thymallus%29_swimming_at_the_confluence_of_the_Tara_and_Piva_rivers_close_up.webm",
      title: "A grayling (Thymallus thymallus) swimming at the confluence of the Tara and Piva rivers close up",
      author: "Liquid Art",
      source: "https://commons.wikimedia.org/wiki/File:A_grayling_%28Thymallus_thymallus%29_swimming_at_the_confluence_of_the_Tara_and_Piva_rivers_close_up.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "trachemys-scripta": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Trachemys_scripta_elegans_-_Tokyo_-_2021_4_7.webm",
      title: "Trachemys scripta elegans - Tokyo - 2021 4 7",
      author: "Nesnad",
      source: "https://commons.wikimedia.org/wiki/File:Trachemys_scripta_elegans_-_Tokyo_-_2021_4_7.webm",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    },
    "triturus-cristatus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Courtship_of_northern_crested_newt_%28Triturus_cristatus%29.webm",
      title: "Courtship of northern crested newt (Triturus cristatus)",
      author: "Jack Perks",
      source: "https://commons.wikimedia.org/wiki/File:Courtship_of_northern_crested_newt_%28Triturus_cristatus%29.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "troglodytes-troglodytes": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-03-04_LJUBLJANA_Prule_PASSERIFORMES_Troglodytes_troglodytes_STR%C5%BDEK.webm",
      title: "2022-03-04 LJUBLJANA Prule PASSERIFORMES Troglodytes troglodytes STRŽEK",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-03-04_LJUBLJANA_Prule_PASSERIFORMES_Troglodytes_troglodytes_STR%C5%BDEK.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "turdus-merula": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Blackbird_%28Turdus_merula%29_bathing_01.webm",
      title: "Blackbird (Turdus merula) bathing 01",
      author: "Luis García (Zaqarbal)",
      source: "https://commons.wikimedia.org/wiki/File:Blackbird_%28Turdus_merula%29_bathing_01.webm",
      license: "CC BY-SA 3.0 es",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "turdus-philomelos": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-01-08_BLED_PASSERIFORMES_Turdus_philomelos_CIKOVT.webm",
      title: "2022-01-08 BLED PASSERIFORMES Turdus philomelos CIKOVT",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-01-08_BLED_PASSERIFORMES_Turdus_philomelos_CIKOVT.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "tyto-alba": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Barn_Owl_%28Tyto_alba%29.webm",
      title: "Barn Owl (Tyto alba)",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Barn_Owl_%28Tyto_alba%29.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "upupa-epops": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Hoopoe_%28Upupa_epops%29_in_Austria.webm",
      title: "Hoopoe (Upupa epops) in Austria",
      author: "Bernhard Thiel",
      source: "https://commons.wikimedia.org/wiki/File:Hoopoe_%28Upupa_epops%29_in_Austria.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "ursus-arctos": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Brown_Bear_%28Ursus_arctos%29.webm",
      title: "Brown Bear (Ursus arctos)",
      author: "U.S. Fish and Wildlife Service, National Conservation Training Center (USFWS/NCTC)",
      source: "https://commons.wikimedia.org/wiki/File:Brown_Bear_%28Ursus_arctos%29.webm",
      license: "Public domain",
      licenseUrl: "https://creativecommons.org/licenses/publicdomain/"
    },
    "vanellus-vanellus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-04-19_IZLIV_SO%C4%8CE_CHARADRIIFORMES_Vanellus_vanellus_PRIBA.webm",
      title: "2022-04-19 IZLIV SOČE CHARADRIIFORMES Vanellus vanellus PRIBA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-04-19_IZLIV_SO%C4%8CE_CHARADRIIFORMES_Vanellus_vanellus_PRIBA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "vanessa-atalanta": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Vanessa_atalanta_-_2018-07-13.webm",
      title: "Vanessa atalanta - 2018-07-13",
      author: "Pristurus",
      source: "https://commons.wikimedia.org/wiki/File:Vanessa_atalanta_-_2018-07-13.webm",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    "vanessa-cardui": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Painted_lady_butterfly_%28Vanessa_cardui%29_in_February.webm",
      title: "Painted lady butterfly (Vanessa cardui) in February",
      author: "The Nature Box",
      source: "https://commons.wikimedia.org/wiki/File:Painted_lady_butterfly_%28Vanessa_cardui%29_in_February.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "vipera-berus": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Adder_._Hen_snake._Vipera_berus_video.webm",
      title: "Adder . Hen snake. Vipera berus video",
      author: "https://www.flickr.com/photos/gails_pictures/",
      source: "https://commons.wikimedia.org/wiki/File:Adder_._Hen_snake._Vipera_berus_video.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "xylocopa-violacea": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/2022-06-19_LJUBLJANA_Botani%C4%8Dni_vrt_ANTOPHILA_Xylocopa_violacea_LESNA_%C4%8CEBELA.webm",
      title: "2022-06-19 LJUBLJANA Botanični vrt ANTOPHILA Xylocopa violacea LESNA ČEBELA",
      author: "NaIzletuSi ™",
      source: "https://commons.wikimedia.org/wiki/File:2022-06-19_LJUBLJANA_Botani%C4%8Dni_vrt_ANTOPHILA_Xylocopa_violacea_LESNA_%C4%8CEBELA.webm",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/"
    },
    "zootoca-vivipara": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%9A%D1%83%D1%80%D1%88%D1%81%D0%BA%D0%B0%D1%8F_%D0%BA%D0%BE%D1%81%D0%B0%2C_%D0%9C%D0%BE%D1%80%D1%81%D0%BA%D0%BE%D0%B5%2C_%D1%8F%D1%89%D0%B5%D1%80%D0%B8%D1%86%D0%B0.webm",
      title: "Куршская коса, Морское, ящерица",
      author: "Olksolo",
      source: "https://commons.wikimedia.org/wiki/File:%D0%9A%D1%83%D1%80%D1%88%D1%81%D0%BA%D0%B0%D1%8F_%D0%BA%D0%BE%D1%81%D0%B0%2C_%D0%9C%D0%BE%D1%80%D1%81%D0%BA%D0%BE%D0%B5%2C_%D1%8F%D1%89%D0%B5%D1%80%D0%B8%D1%86%D0%B0.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    }
  },

  // JAVÍTÁS (audit 4. pont): a kötelező állatkirakó képforrásai.
  // Helyi, ellenőrzött fotók (mind a 4 fájl létezik a repóban) — az
  // állatok továbbra is valóságos fotók maradnak, nem rajzok.
  puzzlePhotos: {
    "red-fox": "assets/images/animals/mammals/vulpes-vulpes.png",
    "roe-deer": "assets/images/animals/mammals/capreolus-capreolus.jpg",
    "red-squirrel": "assets/images/animals/mammals/sciurus-vulgaris.jpg",
    "rana-dalmatina": "assets/images/animals/rana-dalmatina.jpg"
  },

  // Emoji-fallback: ha a fotó nem tölthető be, vagy a fajnak nincs
  // fotója, a kirakó természet-emoji darabokkal játszható.
  puzzleEmojis: ["🌲", "🍂", "🐾", "🌿", "🍄", "🌼", "🪵", "🍃", "🌰"],

  tasks: {
    "red-fox": [
      {
        title: "🦊 Első nyom – Lábnyomok",
        question: "Melyik nyom utal leginkább a rókára?",
        answers: [
          "Négy lábujj és karmok nyoma",
          "Patanyom",
          "Madarak háromujjú lábnyoma"
        ],
        correct: 0,
        explanation: "A róka mancsnyoma négy ujjat és karmok nyomát mutatja."
      },
      {
        title: "🦊 Második nyom – Táplálék",
        question: "Mivel táplálkozik a vörös róka?",
        answers: [
          "Kisebb emlősökkel, rovarokkal és gyümölcsökkel is",
          "Kizárólag fűvel",
          "Csak halakkal"
        ],
        correct: 0,
        explanation: "A róka mindenevő, változatos táplálékot fogyaszt."
      }
    ],

    "roe-deer": [
      {
        title: "🦌 Első nyom – Patanyom",
        question: "Milyen nyomot hagy az őz?",
        answers: [
          "Hasított patanyomot",
          "Mancsnyomot",
          "Háromujjú madárnyomot"
        ],
        correct: 0,
        explanation: "Az őz páros, hasított patanyomot hagy."
      },
      {
        title: "🦌 Második nyom – Táplálék",
        question: "Mit fogyaszt szívesen az őz?",
        answers: [
          "Lombot, hajtásokat és lágyszárú növényeket",
          "Kizárólag halakat",
          "Kizárólag rovarokat"
        ],
        correct: 0,
        explanation: "Az őz növényevő, tápláléka évszakonként változik."
      }
    ],

    "red-squirrel": [
      {
        title: "🐿️ Első nyom – Rágásnyom",
        question: "Melyik lehet a mókus jelenlétének jele?",
        answers: [
          "Megrágott toboz",
          "Nagy patanyom",
          "Sártól tiszta toll"
        ],
        correct: 0,
        explanation: "A mókus gyakran hagy rágásnyomokat a tobozokon."
      },
      {
        title: "🐿️ Második nyom – Élőhely",
        question: "Hol találkozhatunk gyakran mókussal?",
        answers: [
          "Fás, erdős területeken",
          "Nyílt tengeren",
          "Homoksivatagban"
        ],
        correct: 0,
        explanation: "A mókus fákhoz kötődő, ügyes mászó."
      }
    ],

    "rana-dalmatina": [
      {
        title: "🐸 Első nyom – Élőhely",
        question: "Milyen környezet kedvez az erdei békának?",
        answers: [
          "Nedves erdők és szaporodóhelyek közelében",
          "Száraz sivatagban",
          "Nyílt tengeren"
        ],
        correct: 0,
        explanation: "Az erdei béka nedves élőhelyekhez és szaporodóvizekhez kötődik."
      },
      {
        title: "🐸 Második nyom – Hang",
        question: "Miért fontos a békák hangja a szaporodási időszakban?",
        answers: [
          "A hímek így hívják a nőstényeket",
          "A táplálékukat keresik vele",
          "A fák növekedését segítik"
        ],
        correct: 0,
        explanation: "A békák hangja fontos szerepet játszik a párkeresésben."
      }
    ]
  },

  getPanel() {
    let panel = document.getElementById("discovery-notice");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "discovery-notice";

      const map = document.getElementById("map");
      if (map) map.insertAdjacentElement("afterend", panel);
    }

    panel.style.cssText =
      "margin:14px 0;padding:18px;border:2px solid #b9c98d;" +
      "border-radius:16px;background:#244a32;color:#fff4d5;" +
      "text-align:center;";

    return panel;
  },

  show(text) {
    const panel = this.getPanel();
    panel.replaceChildren();

    const message = document.createElement("p");
    message.textContent = text;
    panel.appendChild(message);
  },

  getStartError(place) {
    if (!place || typeof place !== "object") {
      return "Nem sikerült betölteni a felfedezőhely adatait. Próbáld újra.";
    }

    const speciesId = place.speciesId;
    const tasks = this.tasks[speciesId];

    if (!tasks || tasks.length < 2) {
      return "Ehhez az állathoz még nincs elkészítve mindkét nyomfeladat.";
    }

    const stages = Array.isArray(place.stages)
      ? place.stages
      : [];

    if (stages.length < 2) {
      return "Ehhez a felfedezőhelyhez még nincs rögzítve mindkét GPS-nyomállomás.";
    }

    for (let i = 0; i < 2; i++) {
      const stage = stages[i];

      if (!stage) {
        return "Hiányzik a(z) " + (i + 1) + ". GPS-nyomállomás.";
      }

      const latitude = Number(stage.latitude);
      const longitude = Number(stage.longitude);

      if (
        stage.latitude === null ||
        stage.latitude === "" ||
        stage.longitude === null ||
        stage.longitude === "" ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return "A(z) " + (i + 1) + ". GPS-nyomállomás koordinátái hibásak. Ezt a felfedezést most nem indíthatjuk el.";
      }
    }

    return null;
  },

  start(place) {
    // ÁLLATVÁLASZTÁS (2026-12-09): ha a felfedezés közvetlenül a
    // térképről indul (nem a történet-kalandból), itt is a napi
    // sorsolás dönt — ugyanazt adja, mint a történet, mert a
    // sorsolás naponta rögzített (hely + dátum).
    var runPlace = place;
    if (window.VadlesoSpots && typeof window.VadlesoSpots.pickSpecies === "function") {
      var picked = window.VadlesoSpots.pickSpecies(place);
      if (picked && picked !== place.speciesId) {
        runPlace = Object.assign({}, place, { speciesId: picked });
      }
    }
    const error = this.getStartError(runPlace);

    if (error) {
      this.active = null;
      this.show("⚠️ " + error);
      return false;
    }

    const speciesId = runPlace.speciesId;
    const tasks = this.tasks[speciesId];
    const stages = runPlace.stages;

    this.active = {
      place: runPlace,
      speciesId,
      tasks,
      stages,
      stage: 0,
      stageUnlocked: false,
      solved: [false, false],
      lastPosition: null
    };

    this.showStage();
    return true;
  },

  showStage() {
    if (!this.active) return;

    const journey = this.active;
    const stage = journey.stages[journey.stage];
    const task = journey.tasks[journey.stage];

    const panel = this.getPanel();
    panel.replaceChildren();

    const title = document.createElement("h3");
    title.textContent = task.title;
    panel.appendChild(title);

    const distance = document.createElement("p");
    distance.textContent =
      journey.stage === 0
        ? "Első nyom – oldd meg a feladatot!"
        : "Második nyom – keresd meg a következő GPS-pontot!";
    panel.appendChild(distance);

    // TÓPARTI TÁRSAK (2026-12-09): tóparti helyen az első
    // nyomállomáson megmutatjuk a víz körül élő társakat is —
    // récét, halakat, vízimadarakat a lexikonból, fotóval.
    if (journey.stage === 0) {
      var neighbours = window.VadlesoSpots &&
        typeof window.VadlesoSpots.waterNeighbours === "function"
        ? window.VadlesoSpots.waterNeighbours(journey.place) : [];
      if (neighbours.length) {
        var nBox = document.createElement("div");
        nBox.style.cssText = "margin:12px 0;padding:12px;border:2px solid #7fb0c9;border-radius:14px;background:#e8f2f7;color:#23404f;text-align:left;";
        var nHtml = "<strong>💧 Tóparti társak — nézz körül, kik élnek még itt!</strong>";
        neighbours.forEach(function (n) {
          nHtml += '<div style="display:flex;gap:10px;align-items:center;margin-top:10px;">' +
            '<img src="' + n.photo + '" alt="' + n.name + '" style="width:64px;height:64px;object-fit:cover;border-radius:10px;flex:0 0 auto;">' +
            '<span><strong>' + n.name + '</strong><br><small>' + n.fact + '</small></span></div>';
        });
        nHtml += "<small>Őket csak megfigyeljük — nem zavarjuk meg, és nem etetjük őket.</small>";
        nBox.innerHTML = nHtml;
        panel.appendChild(nBox);
      }
    }

    const current = window.VadlesoCurrentPosition;
    const positionIsUsable = current &&
      Number.isFinite(Number(current.latitude)) &&
      Number.isFinite(Number(current.longitude)) &&
      Number.isFinite(Number(current.accuracy)) &&
      Number(current.accuracy) <= 35 &&
      Number.isFinite(Number(current.timestamp)) &&
      Date.now() - Number(current.timestamp) >= 0 &&
      Date.now() - Number(current.timestamp) <= 60000;

    if (!positionIsUsable) {
      // JAVÍTÁS (H13): eddig a várakozó üzenet felülírta a panelt, és
      // nem volt se kilépés, se újrapróbálkozás — ha a GPS leállt, a
      // játékos ezen az üzeneten ragadt. Most újrapróbálkozni és
      // megszakítani is lehet; a következő GPS-frissítés továbbra is
      // automatikusan továbbléptet (updatePosition).
      const waitMessage = document.createElement("p");
      waitMessage.textContent =
        "📍 Pontos, friss GPS-helyzetre várunk. Indítsd el a sétát, és várj a pontos helymeghatározásra!";
      panel.appendChild(waitMessage);

      const retryButton = document.createElement("button");
      retryButton.textContent = "🔄 Újrapróbálom";
      retryButton.style.cssText =
        "width:100%;padding:14px;margin-top:12px;" +
        "border:0;border-radius:10px;background:#dce8c9;" +
        "color:#263d2d;font-weight:bold;";
      retryButton.addEventListener("click", () => this.showStage());
      panel.appendChild(retryButton);

      const cancelButton = document.createElement("button");
      cancelButton.textContent = "✕ Kaland megszakítása";
      cancelButton.style.cssText =
        "width:100%;padding:14px;margin-top:12px;" +
        "border:0;border-radius:10px;background:#f3d99e;" +
        "color:#29452d;font-weight:bold;";
      cancelButton.addEventListener("click", () => {
        this.active = null;
        this.show("A kaland megszakadt. Ha újra próbálnád, sétálj vissza a felfedezőhely közelébe!");
      });
      panel.appendChild(cancelButton);
      return;
    }

    const meters = window.VadlesoDiscovery.distanceMeters(
      Number(current.latitude),
      Number(current.longitude),
      Number(stage.latitude),
      Number(stage.longitude)
    );

    if (meters > 35) {
      distance.textContent = journey.stage === 0
        ? "🧭 Az első nyomállomás " + Math.round(meters) + " méterre van. Sétálj oda a feladat megnyitásához!"
        : "🧭 A következő nyom " + Math.round(meters) + " méterre van. Sétálj tovább a GPS-pont felé!";
      return;
    }

    journey.stageUnlocked = true;

    const question = document.createElement("p");
    question.textContent = task.question;
    panel.appendChild(question);

    const feedback = document.createElement("p");
    feedback.setAttribute("aria-live", "polite");
    panel.appendChild(feedback);

    const finishTask = () => {
      if (journey.solved[journey.stage]) return;

      journey.solved[journey.stage] = true;
      feedback.textContent = task.explanation;

      const next = document.createElement("button");
      next.textContent =
        journey.stage === 0
          ? "🧭 Következő nyom keresése"
          : "🎬 Tovább az állatbemutatóhoz";

      next.style.cssText =
        "width:100%;padding:14px;margin-top:12px;" +
        "border:0;border-radius:10px;background:#dce8c9;" +
        "color:#263d2d;font-weight:bold;";

      next.addEventListener("click", () => {
        if (journey.stage === 0) {
          journey.stage = 1;
          journey.stageUnlocked = false;
          this.showStage();
        } else {
          this.showVideoStep();
        }
      });

      panel.appendChild(next);
      panel.querySelectorAll("button").forEach(button => {
        if (button !== next) button.disabled = true;
      });
    };

    if (journey.stage === 0) {
      const mode = document.createElement("p");
      mode.textContent = "🔎 NYOMNYOMOZÓ – válaszd ki a helyes megfejtést!";
      panel.appendChild(mode);

      task.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.textContent = answer;
        button.style.cssText =
          "display:block;width:100%;padding:13px;margin:8px 0;" +
          "border:0;border-radius:10px;background:#f3d99e;" +
          "color:#29452d;font-weight:bold;";

        button.addEventListener("click", () => {
          if (index !== task.correct) {
            feedback.textContent =
              "Nem egészen. Próbáld újra, nem vesztetted el a haladást.";
            return;
          }
          finishTask();
        });

        panel.appendChild(button);
      });

    } else {
      const mode = document.createElement("p");
      mode.textContent =
        "🧠 MEMÓRIAPRÓBA – jegyezd meg a válaszokat! 4 másodperc múlva eltűnnek.";
      panel.appendChild(mode);

      const gameArea = document.createElement("div");
      gameArea.style.cssText =
        "display:grid;grid-template-columns:1fr 1fr;gap:10px;";
      panel.appendChild(gameArea);

      const shuffled = task.answers.map((answer, index) => ({
        answer,
        index
      }));

      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      let memorizing = true;

      shuffled.forEach(item => {
        const card = document.createElement("button");
        card.textContent = item.answer;
        card.style.cssText =
          "min-height:75px;padding:12px;border:2px solid #8b9b75;" +
          "border-radius:12px;background:#e4edda;color:#29452d;" +
          "font-weight:bold;";

        card.addEventListener("click", () => {
          if (memorizing || journey.solved[journey.stage]) return;

          if (item.index === task.correct) {
            finishTask();
          } else {
            feedback.textContent =
              "Nem ez volt a helyes válasz. Új memóriakör indul!";

            memorizing = true;
            mode.textContent =
              "🧠 Jegyezd meg újra a válaszokat! 4 másodperced van.";

            gameArea.querySelectorAll("button").forEach((card, index) => {
              card.textContent = shuffled[index].answer;
            });

            setTimeout(() => {
              if (
                this.active !== journey ||
                !panel.isConnected ||
                journey.solved[journey.stage]
              ) return;

              memorizing = false;

              gameArea.querySelectorAll("button").forEach(card => {
                card.textContent = "❓";
              });

              mode.textContent =
                "🧠 Válaszd ki emlékezetből a helyes választ!";
            }, 4000);
          }
        });

        gameArea.appendChild(card);
      });

      setTimeout(() => {
        if (this.active !== journey || !panel.isConnected) return;

        memorizing = false;

        gameArea.querySelectorAll("button").forEach(card => {
          card.textContent = "❓";
        });

        mode.textContent =
          "🧠 Válaszd ki emlékezetből a helyes választ!";
      }, 4000);
    }

  },

  updatePosition(position) {
    const journey = this.active;

    if (!journey || journey.stageUnlocked || !position) {
      return;
    }

    const timestamp = Number(position.timestamp);
    const age = Date.now() - timestamp;

    if (
      !Number.isFinite(Number(position.latitude)) ||
      !Number.isFinite(Number(position.longitude)) ||
      !Number.isFinite(Number(position.accuracy)) ||
      Number(position.accuracy) > 35 ||
      !Number.isFinite(timestamp) ||
      age < 0 ||
      age > 60000
    ) {
      return;
    }

    const target = journey.stages[journey.stage];
    const distance = window.VadlesoDiscovery.distanceMeters(
      Number(position.latitude),
      Number(position.longitude),
      Number(target.latitude),
      Number(target.longitude)
    );

    if (distance <= 35) {
      journey.stageUnlocked = true;
      this.showStage();
    }
  },

  showVideoStep() {
    const journey = this.active;
    if (!journey) return;

    const panel = this.getPanel();
    panel.replaceChildren();

    const title = document.createElement("h3");
    title.textContent = "🎬 Állatbemutató";
    panel.appendChild(title);

    const media = this.media[journey.speciesId];
    const customUrl = journey.place.videoUrl;
    const videoUrl = customUrl || (media && media.url);

    if (!videoUrl) {
      this.show("Ehhez a fajhoz még nincs hozzárendelve bemutatóvideó.");
      return;
    }

    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = videoUrl;
    video.style.cssText = "width:100%;border-radius:12px;background:#000;";
    panel.appendChild(video);

    if (media && !customUrl) {
      const credit = document.createElement("p");
      credit.style.cssText = "font-size:12px;opacity:.85;margin-top:10px;";
      credit.textContent =
        "Felvétel: " + media.title +
        " · Készítő: " + media.author +
        " · " + media.license + " · Wikimedia Commons";
      panel.appendChild(credit);

      const source = document.createElement("a");
      source.href = media.source;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.textContent = "Eredeti felvétel és forrás";
      source.style.cssText = "color:#f3d99e;display:inline-block;margin:5px;";
      panel.appendChild(source);

      const license = document.createElement("a");
      license.href = media.licenseUrl;
      license.target = "_blank";
      license.rel = "noopener noreferrer";
      license.textContent = "Licenc feltételei";
      license.style.cssText = "color:#f3d99e;display:inline-block;margin:5px;";
      panel.appendChild(license);
    }

    const feedback = document.createElement("p");
    feedback.setAttribute("aria-live", "polite");
    feedback.textContent = "Nézd végig a videót a kvíz megnyitásához.";
    panel.appendChild(feedback);

    const continueButton = document.createElement("button");
    continueButton.textContent = "Tovább a megfigyelési kvízhez";
    continueButton.disabled = true;
    continueButton.style.cssText =
      "width:100%;padding:14px;margin-top:12px;" +
      "border:0;border-radius:10px;background:#dce8c9;" +
      "color:#263d2d;font-weight:bold;";
    continueButton.addEventListener("click", () => {
      if (!continueButton.disabled) this.showFinalQuiz();
    });
    panel.appendChild(continueButton);

    video.addEventListener("ended", () => {
      feedback.textContent = "✅ Végignézted a bemutatót! Jöhet a kvíz.";
      continueButton.disabled = false;
    });

    video.addEventListener("error", () => {
      if (panel.querySelector("[data-video-fallback]")) return;

      feedback.textContent =
        "A videó nem indult el a beépített lejátszóban. Nyisd meg az eredeti felvételt, majd jelezd, ha megnézted.";

      const openLink = document.createElement("a");
      openLink.href = media && !customUrl ? media.source : videoUrl;
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.textContent = "Videó megnyitása külön";
      openLink.dataset.videoFallback = "true";
      openLink.style.cssText = "display:block;color:#f3d99e;margin:12px;";
      panel.insertBefore(openLink, continueButton);

      const acknowledge = document.createElement("button");
      acknowledge.textContent = "Megnéztem a videót";
      acknowledge.style.cssText =
        "width:100%;padding:12px;border:0;border-radius:10px;" +
        "background:#dce8c9;color:#263d2d;font-weight:bold;";
      acknowledge.addEventListener("click", () => {
        feedback.textContent = "Köszönjük! Folytathatod a kvízzel.";
        continueButton.disabled = false;
        acknowledge.disabled = true;
      });
      panel.insertBefore(acknowledge, continueButton);
    });
  },

  /**
   * JAVÍTÁS (audit 4. pont): kötelező állatkirakó puzzle.
   * A végső kvíz helyes válasza után, a mentés ELŐTT fut. Csak sikeres
   * kirakás után hívódik meg az onSolved() — az állat adatlapja
   * (mentés + jutalom) addig nem jelenhet meg.
   * 3×3-as HÚZÓS kirakó (2026-12-09): a darabot húzni kell a
   * helyére (touch + egér, pointer events). Csak akkor ragad be,
   * ha a megfelelő hely közelébe húzzák; rossz helyre húzva
   * visszacsúszik a kiinduló helyére. Húzás közben a darab
   * megnő és kiemelkedik.
   * Fotó módban a faj valós fotójából darabol; ha a fotó nem tölthető
   * be, emoji módban játszik (a helyes sorrend ilyenkor is látszik).
   */
  showPuzzleStep(journey, onSolved) {
    const panel = this.getPanel();
    panel.replaceChildren();

    const speciesName =
      (window.VadlesoNotice && window.VadlesoNotice.species &&
        window.VadlesoNotice.species[journey.speciesId] &&
        window.VadlesoNotice.species[journey.speciesId].name) ||
      "az állat";

    const title = document.createElement("h3");
    title.textContent = "🧩 Állatkirakó — " + speciesName;
    panel.appendChild(title);

    const instruction = document.createElement("p");
    instruction.textContent =
      "Rakd össze a képet! Húzd a darabokat a helyükre — fogd meg, " +
      "és húzd oda, ahová illik. Ha rossz helyre húzod, visszacsúszik. " +
      "Csak a kész kirakó után kerül be az állat a gyűjteményedbe.";
    panel.appendChild(instruction);

    const feedback = document.createElement("p");
    feedback.setAttribute("aria-live", "polite");
    panel.appendChild(feedback);

    const photoUrl = this.puzzlePhotos[journey.speciesId] || null;
    let order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    let solved = false;

    const grid = document.createElement("div");
    grid.style.cssText =
      "display:grid;grid-template-columns:repeat(3,1fr);gap:6px;" +
      "width:100%;max-width:330px;margin:14px auto;";
    panel.appendChild(grid);

    function shuffle(source) {
      const shuffled = source.slice();
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      // Ne induljon eleve készen a kirakó.
      if (shuffled.every((value, index) => value === index)) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }
      return shuffled;
    }

    const render = (usePhoto) => {
      grid.replaceChildren();

      order.forEach((value, position) => {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "discovery-puzzle-tile";
        tile.draggable = false;
        tile.setAttribute("aria-label", "Kirakódarab " + (position + 1));
        tile.style.cssText =
          "aspect-ratio:1/1;padding:0;border:2px solid #8b9b75;" +
          "border-radius:10px;cursor:grab;overflow:hidden;" +
          "font-size:34px;background-color:#e4edda;" +
          "touch-action:none;user-select:none;-webkit-user-select:none;";

        if (usePhoto) {
          tile.style.backgroundImage = "url(" + photoUrl + ")";
          tile.style.backgroundSize = "300% 300%";
          tile.style.backgroundPosition =
            (value % 3) * 50 + "% " + Math.floor(value / 3) * 50 + "%";
        } else {
          tile.textContent = this.puzzleEmojis[value];
        }

        // HÚZÓS kirakó: a darab követi az ujjat/egeret, húzás
        // közben megnő és kiemelkedik. Csak a megfelelő hely
        // közelébe húzva ragad be (a helyére kerül, a másik darab
        // pedig az ő régi helyére); rossz helyre húzva
        // visszacsúszik a kiinduló helyére.
        let down = false;
        let startX = 0;
        let startY = 0;
        let dragging = false;
        let justDragged = false;

        tile.addEventListener("pointerdown", (event) => {
          if (solved) return;
          event.preventDefault();
          down = true;
          startX = event.clientX;
          startY = event.clientY;
          dragging = false;
          justDragged = false;
          try { tile.setPointerCapture(event.pointerId); } catch (e) {}
        });

        tile.addEventListener("pointermove", (event) => {
          if (solved || !down) return;
          const dx = event.clientX - startX;
          const dy = event.clientY - startY;
          if (!dragging && Math.hypot(dx, dy) > 8) {
            dragging = true;
            tile.classList.add("dragging");
          }
          if (dragging) {
            tile.style.transform =
              "translate(" + dx + "px," + dy + "px) scale(1.12)";
            tile.style.zIndex = "10";
          }
        });

        const revertTile = () => {
          tile.classList.remove("dragging");
          tile.style.zIndex = "";
          tile.style.transition = "transform .18s ease";
          tile.style.transform = "";
          setTimeout(() => render(usePhoto), 180);
        };

        tile.addEventListener("pointerup", (event) => {
          if (!down) return;
          down = false;
          if (!dragging) {
            feedback.textContent =
              "Húzd a darabot a helyére! 👆 Fogd meg, és húzd oda, ahová illik.";
            return;
          }
          justDragged = true;
          setTimeout(() => { justDragged = false; }, 100);
          tile.classList.remove("dragging");
          tile.style.zIndex = "";

          // Célhely: melyik rácsmező középpontjához van legközelebb
          // az ujj/egér — csak fél darabnyi távolságon belül számít.
          const tiles = Array.from(grid.children);
          const size = tile.getBoundingClientRect().width || 100;
          let target = -1;
          let best = Infinity;
          tiles.forEach((other, index) => {
            const r = other.getBoundingClientRect();
            const d = Math.hypot(
              event.clientX - (r.left + r.width / 2),
              event.clientY - (r.top + r.height / 2)
            );
            if (d < best) { best = d; target = index; }
          });
          const near = target >= 0 && best < size * 0.6;
          // Beragad, ha a húzott darab pont oda illik, vagy a
          // célhelyen lévő darab a húzott darab helyére illik.
          const snaps =
            near && (value === target || order[target] === position);

          if (!snaps) {
            feedback.textContent =
              "Nem oda illik — próbáld máshová! 🙂";
            revertTile();
            return;
          }

          [order[position], order[target]] =
            [order[target], order[position]];
          feedback.textContent = "";
          render(usePhoto);

          if (order.every((v, index) => v === index)) {
            solved = true;
            feedback.textContent =
              "🎉 Kész a kirakó! Mentjük a felfedezést...";
            grid.querySelectorAll("button").forEach(item => {
              item.disabled = true;
            });
            setTimeout(() => {
              if (this.active === journey) onSolved();
            }, 700);
          }
        });

        tile.addEventListener("pointercancel", () => {
          if (!down) return;
          down = false;
          dragging = false;
          revertTile();
        });

        // Húzás utáni kattintás ne csináljon semmit.
        tile.addEventListener("click", (event) => {
          if (justDragged) {
            event.preventDefault();
            event.stopPropagation();
          }
        });

        grid.appendChild(tile);
      });
    };

    const reshuffleButton = document.createElement("button");
    reshuffleButton.textContent = "🔀 Újrakeverés";
    reshuffleButton.style.cssText =
      "width:100%;padding:13px;margin-top:12px;" +
      "border:0;border-radius:10px;background:#f3d99e;" +
      "color:#29452d;font-weight:bold;";
    reshuffleButton.addEventListener("click", () => {
      if (solved) return;
      order = shuffle(order);
      render(lastUsePhoto);
    });
    panel.appendChild(reshuffleButton);

    let lastUsePhoto = false;
    order = shuffle(order);

    if (!photoUrl) {
      const reference = document.createElement("p");
      reference.textContent =
        "Helyes sorrend: " + this.puzzleEmojis.join(" ");
      panel.insertBefore(reference, grid);
      render(false);
      return;
    }

    // Fotó-előnézet + betöltés-ellenőrzés: ha a kép nem jön be,
    // emoji módban indul a kirakó (nem blokkolja a játékot).
    // JAVÍTÁS (2026-12-09): a rács AZONNAL kirajzolódik emoji
    // csempékkel — korábban a fotó betöltésére vártunk, és a panel
    // akár 4 másodpercig üres volt. Ha a fotó betöltődik, ugyanaz
    // a keverés fotós csempékre vált.
    const preview = document.createElement("img");
    preview.src = photoUrl;
    preview.alt = speciesName + " — a kirakó mintaképe";
    preview.style.cssText =
      "display:block;width:120px;margin:10px auto;border-radius:10px;";
    panel.insertBefore(preview, grid);
    render(false);

    const probe = new Image();
    let decided = false;

    const decide = (usePhoto) => {
      if (decided) return;
      decided = true;
      lastUsePhoto = usePhoto;
      if (!usePhoto) {
        preview.remove();
        const reference = document.createElement("p");
        reference.textContent =
          "A fotó most nem tölthető be — emoji kirakóval játszol. " +
          "Helyes sorrend: " + this.puzzleEmojis.join(" ");
        panel.insertBefore(reference, grid);
      } else {
        render(true);
      }
    };

    probe.onload = () => decide(true);
    probe.onerror = () => decide(false);
    probe.src = photoUrl;
    setTimeout(() => decide(false), 4000);
  },

  /**
   * JAVÍTÁS (audit 4. pont): a felfedezés lezárása — mentés + jutalom.
   * Korábban ez közvetlenül a kvíz helyes válasza után futott; most
   * csak a kirakó sikeres megoldása után hívódik meg.
   */
  async finishDiscovery(journey) {
    const panel = this.getPanel();
    panel.replaceChildren();

    const feedback = document.createElement("p");
    feedback.setAttribute("aria-live", "polite");
    feedback.textContent = "Mentés...";
    panel.appendChild(feedback);

    try {
      const saved = await window.VadlesoNotice.saveDiscoveredAnimal(
        journey.speciesId,
        journey.place
      );

      if (!saved.success) {
        feedback.textContent = saved.message;
        const retry = document.createElement("button");
        retry.textContent = "🔄 Újrapróbálom a mentést";
        retry.style.cssText =
          "width:100%;padding:14px;margin-top:12px;" +
          "border:0;border-radius:10px;background:#dce8c9;" +
          "color:#263d2d;font-weight:bold;";
        retry.addEventListener("click", () => this.finishDiscovery(journey));
        panel.appendChild(retry);
        return;
      }

      const reward = await window.VadlesoNotice.giveReward(
        journey.place,
        journey.speciesId,
        !saved.alreadyOwned
      );

      feedback.textContent = "🎉 " + saved.message + " " + reward;
      this.active = null;
    } catch (error) {
      console.error("Felfedezés mentési hiba:", error);
      feedback.textContent = "A mentés nem sikerült. Próbáld újra!";
      const retry = document.createElement("button");
      retry.textContent = "🔄 Újrapróbálom a mentést";
      retry.style.cssText =
        "width:100%;padding:14px;margin-top:12px;" +
        "border:0;border-radius:10px;background:#dce8c9;" +
        "color:#263d2d;font-weight:bold;";
      retry.addEventListener("click", () => this.finishDiscovery(journey));
      panel.appendChild(retry);
    }
  },

  showFinalQuiz() {
    const journey = this.active;
    if (!journey) return;

    const panel = this.getPanel();
    panel.replaceChildren();

    const questions = {
      "red-fox": {
        question: "Mit keresett a róka a felvételen?",
        answers: ["Rágcsálókat", "Vízinövényeket", "Rovarokat a fatörzsön"],
        correct: "Rágcsálókat"
      },
      "roe-deer": {
        question: "Mit csináltak az őzek a felvételen?",
        answers: ["Legeltek", "Fészket építettek", "A vízben úsztak"],
        correct: "Legeltek"
      },
      "red-squirrel": {
        question: "Milyen állat látható a Newborough-erdőben készült felvételen?",
        answers: ["Vörös mókus", "Róka", "Őz"],
        correct: "Vörös mókus"
      },
      "rana-dalmatina": {
        question: "Milyen virágok mellett pihent az erdei béka a felvételen?",
        answers: ["Ibolyák", "Napraforgók", "Pipacsok"],
        correct: "Ibolyák"
      }
    };

    const quiz = questions[journey.speciesId];

    if (!quiz) {
      this.show("Ehhez a fajhoz még nincs elkészítve a videóhoz kapcsolódó kvíz.");
      return;
    }

    const title = document.createElement("h3");
    title.textContent = "🔎 Videómegfigyelési kvíz";
    panel.appendChild(title);

    const question = document.createElement("p");
    question.textContent = quiz.question;
    panel.appendChild(question);

    const feedback = document.createElement("p");
    feedback.setAttribute("aria-live", "polite");
    panel.appendChild(feedback);

    const answers = quiz.answers.slice();

    for (let i = answers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [answers[i], answers[j]] = [answers[j], answers[i]];
    }

    answers.forEach(answer => {
      const button = document.createElement("button");
      button.textContent = answer;
      button.style.cssText =
        "display:block;width:100%;padding:13px;margin:8px 0;" +
        "border:0;border-radius:10px;background:#f3d99e;" +
        "color:#29452d;font-weight:bold;";

      button.addEventListener("click", async () => {
        if (answer !== quiz.correct) {
          feedback.textContent = "Nem jó válasz. Figyeld meg újra a videót, és próbáld meg ismét!";
          return;
        }

        panel.querySelectorAll("button").forEach(item => {
          item.disabled = true;
        });
        feedback.textContent = "✨ Helyes válasz! Most rakd össze az állat képét!";

        // JAVÍTÁS (audit 4. pont): a mentés és a jutalom csak a
        // kötelező kirakó sikeres megoldása után futhat.
        this.showPuzzleStep(journey, () => this.finishDiscovery(journey));
      });

      panel.appendChild(button);
    });
  }
};

console.log("Vadleső kétállomásos GPS-nyomkövető betöltve.");
