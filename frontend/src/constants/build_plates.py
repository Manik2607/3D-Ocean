import json

# Define the full set of global tectonic plate boundaries matching the user's reference infographic
GLOBAL_PLATE_BOUNDARIES = [
    # 1. INDIAN PLATE & SURROUNDINGS
    {
        "id": "plate_bnd_himalayas",
        "name": "Himalayan Frontal Thrust & Indus-Yarlung Suture",
        "shortName": "Main Himalayan Thrust",
        "type": "Continental Collision Megathrust",
        "plate_boundary": "Indian Plate ↔ Eurasian Plate",
        "motion_type": "Continental collision (38 to 50 mm/year)",
        "average_depth_m": 0,
        "length_km": 2900,
        "color": "#38bdf8",
        "glowPower": 0.45,
        "width": 4.5,
        "description": "Earth's premier continental collision zone. The Indian subcontinent collides into Eurasia, uplifting the Himalayas and Tibetan Plateau. Major source of high-magnitude earthquakes.",
        "coordinates": [
            [72.5, 36.0], [74.5, 34.8], [76.5, 33.2], [78.8, 31.2],
            [81.2, 29.8], [83.5, 28.5], [86.0, 27.8], [88.5, 27.4],
            [91.5, 27.5], [94.0, 28.2], [96.8, 29.5]
        ]
    },
    {
        "id": "plate_bnd_indoburma",
        "name": "Indo-Burman Ranges & Sagaing Fault",
        "shortName": "Indo-Burman Arc",
        "type": "Oblique Subduction & Strike-Slip Margin",
        "plate_boundary": "Indian Plate ↔ Burma / Eurasian Plate",
        "motion_type": "Dextral transpressional slip (35 mm/year)",
        "average_depth_m": 500,
        "length_km": 1800,
        "color": "#38bdf8",
        "glowPower": 0.4,
        "width": 3.8,
        "description": "Eastern boundary of the Indian Plate, connecting the eastern Himalayan syntaxis down through Myanmar and the Andaman Sea.",
        "coordinates": [
            [96.8, 29.5], [95.2, 26.5], [94.0, 23.5], [93.6, 20.0],
            [94.0, 16.5], [93.5, 14.5]
        ]
    },
    {
        "id": "plate_bnd_sunda_trench",
        "name": "Sunda (Java) Megathrust Trench",
        "shortName": "Sunda Megathrust",
        "type": "Convergent Megathrust Subduction Zone",
        "plate_boundary": "Indo-Australian Plate ↔ Sunda / Eurasian Plate",
        "motion_type": "Subduction convergence (55 to 68 mm/year)",
        "average_depth_m": 6500,
        "length_km": 5400,
        "color": "#0ea5e9",
        "glowPower": 0.45,
        "width": 4.5,
        "description": "Continuous megathrust arc curving from the Andaman Islands past Sumatra, Java, Bali, Lombok, and Timor into the Banda Arc.",
        "coordinates": [
            [93.5, 14.5], [93.8, 11.5], [93.5, 8.5], [95.2, 5.5],
            [96.8, 2.5], [99.5, -0.5], [102.5, -3.8], [105.8, -6.8],
            [109.0, -8.8], [113.0, -10.0], [117.5, -10.8], [121.5, -11.2],
            [126.0, -10.5], [130.0, -8.5], [132.8, -5.5], [134.5, -3.5]
        ]
    },
    {
        "id": "plate_bnd_chaman_makran",
        "name": "Chaman Fault & Makran Subduction Zone",
        "shortName": "Chaman-Makran Boundary",
        "type": "Transpressional Strike-Slip & Subduction",
        "plate_boundary": "Indian Plate ↔ Eurasian Plate (Afghan / Iranian Block)",
        "motion_type": "Left-lateral strike-slip & subduction (20 to 30 mm/year)",
        "average_depth_m": 1200,
        "length_km": 2100,
        "color": "#38bdf8",
        "glowPower": 0.4,
        "width": 3.8,
        "description": "Western terrestrial boundary of the Indian Plate running from the Pamir syntaxis through Pakistan to the Arabian Sea.",
        "coordinates": [
            [72.5, 36.0], [70.5, 34.0], [68.8, 32.0], [66.8, 30.0],
            [66.2, 27.5], [65.5, 25.5], [63.5, 24.8], [62.8, 23.5]
        ]
    },
    {
        "id": "plate_bnd_owen_fracture",
        "name": "Owen Fracture Zone & Murray Ridge",
        "shortName": "Owen Fracture Zone",
        "type": "Right-Lateral Oceanic Transform Fault",
        "plate_boundary": "Arabian Plate ↔ Indian Plate",
        "motion_type": "Dextral transform slip (3 mm/year)",
        "average_depth_m": 3800,
        "length_km": 1200,
        "color": "#0284c7",
        "glowPower": 0.35,
        "width": 3.5,
        "description": "Marine transform boundary separating the Arabian and Indian plates, linking the Makran margin to the Carlsberg Ridge.",
        "coordinates": [
            [62.8, 23.5], [61.2, 21.5], [59.8, 19.0], [58.2, 16.5],
            [57.0, 14.2], [57.2, 12.5]
        ]
    },
    {
        "id": "plate_bnd_carlsberg",
        "name": "Carlsberg Ridge & Sheba Ridge",
        "shortName": "Carlsberg Ridge",
        "type": "Divergent Mid-Ocean Spreading Center",
        "plate_boundary": "Indian Plate ↔ African (Somali) Plate",
        "motion_type": "Seafloor spreading (24 mm/year)",
        "average_depth_m": 3200,
        "length_km": 2800,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 4.0,
        "description": "Spreading ridge traversing the Arabian Sea from the Gulf of Aden to the Central Indian Ridge.",
        "coordinates": [
            [43.8, 11.8], [47.5, 12.2], [51.5, 12.0], [55.5, 10.5],
            [57.2, 12.5], [60.5, 7.8], [63.8, 5.0], [67.0, 2.2],
            [68.8, 0.2], [70.0, -2.0]
        ]
    },
    {
        "id": "plate_bnd_cir",
        "name": "Central Indian Ridge (CIR)",
        "shortName": "Central Indian Ridge",
        "type": "Divergent Mid-Ocean Ridge",
        "plate_boundary": "Indo-Australian Plate ↔ African (Somali) Plate",
        "motion_type": "Spreading (38 mm/year)",
        "average_depth_m": 3500,
        "length_km": 3600,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 4.0,
        "description": "North-South mid-ocean ridge terminating at the Rodrigues Triple Junction where three tectonic plates meet.",
        "coordinates": [
            [70.0, -2.0], [69.5, -5.5], [68.8, -9.0], [68.2, -13.0],
            [67.9, -17.5], [68.5, -21.0], [69.8, -24.5], [70.1, -25.6]
        ]
    },
    {
        "id": "plate_bnd_capricorn_diffuse",
        "name": "Central Indian Diffuse Oceanic Plate Boundary",
        "shortName": "Indo-Australian Diffuse Boundary",
        "type": "Diffuse Oceanic Deformation Zone",
        "plate_boundary": "Indian Plate ↔ Australian / Capricorn Plate",
        "motion_type": "Intraplate lithospheric buckling & transpressional shear (5 to 11 mm/year)",
        "average_depth_m": 4500,
        "length_km": 2800,
        "color": "#38bdf8",
        "glowPower": 0.35,
        "width": 3.2,
        "description": "Broad diffuse boundary where the Indian and Australian plates exhibit intraplate seismic deformation across the equatorial Indian Ocean.",
        "coordinates": [
            [70.0, -2.0], [75.0, -2.8], [80.5, -4.0], [86.0, -5.5],
            [90.0, -7.0], [94.5, -8.5], [99.5, -9.8], [105.8, -6.8]
        ]
    },

    # 2. ARABIAN PLATE
    {
        "id": "plate_bnd_red_sea",
        "name": "Red Sea Rift & Afar Triple Junction",
        "shortName": "Red Sea Rift",
        "type": "Divergent Continental / Oceanic Rift",
        "plate_boundary": "Arabian Plate ↔ African (Nubian) Plate",
        "motion_type": "Continental rifting to seafloor spreading (16 mm/year)",
        "average_depth_m": 1200,
        "length_km": 2200,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 3.8,
        "description": "Active rift splitting the Arabian Peninsula from Africa, originating at the Afar depression.",
        "coordinates": [
            [41.8, 11.5], [41.0, 14.0], [39.5, 17.0], [37.8, 20.5],
            [36.0, 24.0], [34.5, 27.2], [34.8, 29.0]
        ]
    },
    {
        "id": "plate_bnd_dead_sea",
        "name": "Dead Sea Transform System",
        "shortName": "Dead Sea Fault",
        "type": "Left-Lateral Continental Transform Fault",
        "plate_boundary": "Arabian Plate ↔ African (Sinai) Plate",
        "motion_type": "Sinistral strike-slip (4 to 5 mm/year)",
        "average_depth_m": 0,
        "length_km": 1000,
        "color": "#0284c7",
        "glowPower": 0.35,
        "width": 3.5,
        "description": "Connecting the northern Red Sea to the East Anatolian fault through the Jordan Valley.",
        "coordinates": [
            [34.8, 29.0], [35.2, 30.5], [35.5, 31.8], [35.8, 33.5],
            [36.4, 35.5], [37.0, 37.2]
        ]
    },
    {
        "id": "plate_bnd_zagros",
        "name": "Zagros Fold-and-Thrust Belt & Bitlis Suture",
        "shortName": "Zagros Thrust Belt",
        "type": "Continental Collision & Oblique Thrust",
        "plate_boundary": "Arabian Plate ↔ Eurasian Plate",
        "motion_type": "Continental collision (20 to 25 mm/year)",
        "average_depth_m": 0,
        "length_km": 2200,
        "color": "#0284c7",
        "glowPower": 0.4,
        "width": 4.0,
        "description": "Majestic collisional mountain belt created by the collision of the Arabian Plate into Eurasia, bordering Iran and Iraq.",
        "coordinates": [
            [37.0, 37.2], [41.5, 36.5], [45.5, 34.5], [49.5, 31.5],
            [53.0, 28.5], [56.2, 26.5], [58.8, 25.8], [62.8, 23.5]
        ]
    },

    # 3. AFRICAN & ANTARCTIC RIDGES (SWIR, SEIR, BOUVET)
    {
        "id": "plate_bnd_swir",
        "name": "Southwest Indian Ridge (SWIR)",
        "shortName": "Southwest Indian Ridge",
        "type": "Ultra-Slow Mid-Ocean Spreading Ridge",
        "plate_boundary": "African Plate ↔ Antarctic Plate",
        "motion_type": "Ultra-slow spreading (14 mm/year)",
        "average_depth_m": 4200,
        "length_km": 7700,
        "color": "#0ea5e9",
        "glowPower": 0.38,
        "width": 3.8,
        "description": "Continuous ridge system connecting the Rodrigues Triple Junction all the way to the Bouvet Triple Junction.",
        "coordinates": [
            [70.1, -25.6], [66.5, -28.5], [62.0, -32.0], [57.5, -35.2],
            [52.0, -38.5], [45.5, -42.0], [38.0, -45.5], [30.0, -48.5],
            [20.0, -52.0], [10.0, -53.5], [2.0, -54.2], [-0.5, -54.3]
        ]
    },
    {
        "id": "plate_bnd_seir",
        "name": "Southeast Indian Ridge (SEIR)",
        "shortName": "Southeast Indian Ridge",
        "type": "Intermediate-Fast Oceanic Spreading Ridge",
        "plate_boundary": "Australian Plate ↔ Antarctic Plate",
        "motion_type": "Intermediate spreading (65 mm/year)",
        "average_depth_m": 3400,
        "length_km": 6800,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 4.0,
        "description": "Major spreading axis between Australia and Antarctica, linking Rodrigues to the Macquarie Triple Junction.",
        "coordinates": [
            [70.1, -25.6], [74.0, -29.0], [78.5, -33.5], [84.0, -38.0],
            [90.5, -42.0], [98.0, -45.5], [106.0, -48.0], [115.0, -50.5],
            [125.0, -52.5], [135.0, -54.5], [145.0, -57.0], [155.0, -59.5],
            [161.0, -61.0]
        ]
    },
    {
        "id": "plate_bnd_ears",
        "name": "East African Rift System (EARS)",
        "shortName": "East African Rift",
        "type": "Continental Divergent Rift System",
        "plate_boundary": "Nubian (African) Plate ↔ Somali Plate",
        "motion_type": "Continental rifting (4 to 7 mm/year)",
        "average_depth_m": 800,
        "length_km": 3800,
        "color": "#0284c7",
        "glowPower": 0.35,
        "width": 3.2,
        "description": "Active continental rift system splitting Eastern Africa into the Nubian and Somali sub-plates.",
        "coordinates": [
            [41.8, 11.5], [39.5, 8.5], [37.2, 5.0], [36.2, 1.5],
            [35.8, -2.5], [34.8, -6.5], [33.8, -10.5], [35.0, -15.5],
            [35.5, -19.5]
        ]
    },

    # 4. AUSTRALIAN & SOUTHWEST PACIFIC
    {
        "id": "plate_bnd_new_guinea_solomons",
        "name": "New Guinea Trench & Solomon Arc",
        "shortName": "Solomon-New Guinea Trench",
        "type": "Complex Subduction & Collision Zone",
        "plate_boundary": "Australian Plate ↔ Pacific Plate",
        "motion_type": "Convergence & transpressional slip (90 mm/year)",
        "average_depth_m": 5000,
        "length_km": 3200,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 3.8,
        "description": "High-velocity convergent boundary through New Guinea, New Britain, and the Solomon Islands.",
        "coordinates": [
            [134.5, -3.5], [138.5, -2.5], [144.0, -3.5], [149.0, -5.5],
            [153.5, -6.8], [157.0, -8.2], [161.5, -10.5], [165.5, -12.5]
        ]
    },
    {
        "id": "plate_bnd_vanuatu_tonga",
        "name": "New Hebrides (Vanuatu) & Tonga-Kermadec Trenches",
        "shortName": "Tonga-Kermadec Trench",
        "type": "Ultra-Deep Ocean Subduction Megathrust",
        "plate_boundary": "Pacific Plate ↔ Australian Plate",
        "motion_type": "Rapid subduction (up to 240 mm/year)",
        "average_depth_m": 9000,
        "length_km": 4200,
        "color": "#0284c7",
        "glowPower": 0.45,
        "width": 4.2,
        "description": "One of Earth's fastest and deepest subduction trenches, reaching 10,882m depth in the Horizon Deep.",
        "coordinates": [
            [165.5, -12.5], [168.0, -16.5], [171.0, -20.5], [174.5, -22.5],
            [173.8, -16.0], [174.5, -21.0], [176.5, -27.0], [178.5, -32.5],
            [-179.8, -36.5], [178.5, -39.0]
        ]
    },
    {
        "id": "plate_bnd_new_zealand_macquarie",
        "name": "Alpine Fault & Macquarie Ridge Complex",
        "shortName": "Alpine Fault & Macquarie Ridge",
        "type": "Continental Strike-Slip & Subduction",
        "plate_boundary": "Pacific Plate ↔ Australian Plate",
        "motion_type": "Dextral transpressional slip (37 mm/year)",
        "average_depth_m": 2500,
        "length_km": 2800,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 3.8,
        "description": "Running across New Zealand's South Island and continuing south through the Macquarie Ridge to meet the SEIR.",
        "coordinates": [
            [178.5, -39.0], [175.5, -41.5], [171.5, -43.5], [168.5, -45.5],
            [166.0, -47.5], [163.5, -51.5], [161.5, -56.5], [161.0, -61.0]
        ]
    },

    # 5. MID-ATLANTIC RIDGE (ARCTIC TO BOUVET TRIPLE JUNCTION)
    {
        "id": "plate_bnd_mar_north",
        "name": "Mid-Atlantic Ridge (North Atlantic & Arctic Gakkel)",
        "shortName": "Mid-Atlantic Ridge North",
        "type": "Divergent Oceanic Spreading Ridge",
        "plate_boundary": "North American Plate ↔ Eurasian Plate",
        "motion_type": "Slow seafloor spreading (20 to 25 mm/year)",
        "average_depth_m": 2800,
        "length_km": 6500,
        "color": "#0ea5e9",
        "glowPower": 0.45,
        "width": 4.5,
        "description": "Extending from the Arctic Ocean Gakkel Ridge, across Iceland, through the Azores to the central Atlantic.",
        "coordinates": [
            [8.0, 84.0], [2.0, 80.0], [6.5, 74.0], [0.5, 71.0],
            [-11.5, 68.0], [-18.5, 64.5], [-26.0, 61.5], [-31.5, 57.5],
            [-34.5, 52.0], [-32.0, 45.0], [-30.0, 38.5], [-35.0, 32.0],
            [-41.0, 25.0], [-45.0, 18.0], [-43.0, 11.0]
        ]
    },
    {
        "id": "plate_bnd_mar_south",
        "name": "Mid-Atlantic Ridge (Equatorial & South Atlantic)",
        "shortName": "Mid-Atlantic Ridge South",
        "type": "Divergent Oceanic Spreading Ridge",
        "plate_boundary": "South American Plate ↔ African Plate",
        "motion_type": "Seafloor spreading (25 to 30 mm/year)",
        "average_depth_m": 3100,
        "length_km": 8200,
        "color": "#0ea5e9",
        "glowPower": 0.45,
        "width": 4.5,
        "description": "Bisecting the South Atlantic Ocean from the Romanche Trench past Ascension and Tristan da Cunha to the Bouvet Triple Junction.",
        "coordinates": [
            [-43.0, 11.0], [-34.0, 5.0], [-25.0, 1.0], [-18.0, -2.0],
            [-14.0, -8.0], [-13.0, -16.0], [-14.5, -24.5], [-15.5, -32.0],
            [-16.5, -38.5], [-14.0, -45.0], [-9.5, -50.0], [-4.0, -52.8],
            [-0.5, -54.3]
        ]
    },

    # 6. PACIFIC-ANTARCTIC & EAST PACIFIC RISE
    {
        "id": "plate_bnd_pacific_antarctic",
        "name": "Pacific-Antarctic Ridge",
        "shortName": "Pacific-Antarctic Ridge",
        "type": "Fast Oceanic Spreading Ridge",
        "plate_boundary": "Pacific Plate ↔ Antarctic Plate",
        "motion_type": "Intermediate-to-fast spreading (55 to 70 mm/year)",
        "average_depth_m": 3000,
        "length_km": 5800,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 4.0,
        "description": "Connecting the Macquarie Triple Junction southeast to the southern East Pacific Rise.",
        "coordinates": [
            [161.0, -61.0], [172.0, -63.5], [-178.0, -64.5], [-165.0, -63.5],
            [-152.0, -61.0], [-140.0, -57.5], [-130.0, -53.5], [-122.0, -48.0],
            [-116.0, -42.0], [-112.0, -35.0]
        ]
    },
    {
        "id": "plate_bnd_east_pacific_rise",
        "name": "East Pacific Rise (EPR)",
        "shortName": "East Pacific Rise",
        "type": "Ultra-Fast Oceanic Spreading Center",
        "plate_boundary": "Pacific Plate ↔ Nazca & Cocos Plates",
        "motion_type": "World's fastest seafloor spreading (80 to 160 mm/year)",
        "average_depth_m": 2700,
        "length_km": 7200,
        "color": "#0284c7",
        "glowPower": 0.45,
        "width": 4.5,
        "description": "Fast-spreading mid-ocean ridge running from the Gulf of California down to Easter Island and the southern Pacific.",
        "coordinates": [
            [-113.0, 29.5], [-110.0, 26.0], [-108.0, 23.0], [-106.5, 19.0],
            [-104.5, 13.0], [-103.0, 7.0], [-102.5, 2.0], [-105.0, -5.0],
            [-108.5, -13.0], [-112.5, -20.0], [-115.5, -27.0], [-112.0, -35.0]
        ]
    },

    # 7. NAZCA & COCOS PLATES (SOUTH & CENTRAL AMERICA)
    {
        "id": "plate_bnd_peru_chile_trench",
        "name": "Peru-Chile (Atacama) Subduction Trench",
        "shortName": "Peru-Chile Trench",
        "type": "Megathrust Subduction Zone",
        "plate_boundary": "Nazca Plate ↔ South American Plate",
        "motion_type": "Subduction convergence (65 to 78 mm/year)",
        "average_depth_m": 6000,
        "length_km": 6000,
        "color": "#0ea5e9",
        "glowPower": 0.45,
        "width": 4.5,
        "description": "Massive Pacific subduction zone flanking western South America, source of the largest recorded earthquake (1960 Valdivia Mw 9.5).",
        "coordinates": [
            [-79.5, 2.5], [-81.5, -3.5], [-81.8, -8.5], [-78.8, -14.0],
            [-75.2, -17.5], [-71.5, -22.0], [-71.2, -28.0], [-72.2, -34.5],
            [-74.5, -40.5], [-76.0, -46.5], [-75.5, -51.5], [-68.0, -56.5]
        ]
    },
    {
        "id": "plate_bnd_chile_rise",
        "name": "Chile Rise Spreading Center",
        "shortName": "Chile Rise",
        "type": "Divergent Spreading Ridge",
        "plate_boundary": "Nazca Plate ↔ Antarctic Plate",
        "motion_type": "Spreading (60 mm/year)",
        "average_depth_m": 3200,
        "length_km": 2800,
        "color": "#0284c7",
        "glowPower": 0.35,
        "width": 3.5,
        "description": "Connecting the Chile Triple Junction on the South American coast to the East Pacific Rise.",
        "coordinates": [
            [-76.0, -46.5], [-82.5, -44.0], [-90.0, -41.0], [-98.0, -38.5],
            [-106.0, -36.5], [-112.0, -35.0]
        ]
    },
    {
        "id": "plate_bnd_galapagos_rise",
        "name": "Galapagos Spreading Center",
        "shortName": "Galapagos Ridge",
        "type": "Divergent Spreading Ridge",
        "plate_boundary": "Cocos Plate ↔ Nazca Plate",
        "motion_type": "Spreading (55 mm/year)",
        "average_depth_m": 2600,
        "length_km": 2200,
        "color": "#0284c7",
        "glowPower": 0.35,
        "width": 3.2,
        "description": "East-west spreading axis dividing the Cocos and Nazca plates in the equatorial eastern Pacific.",
        "coordinates": [
            [-102.5, 2.0], [-97.0, 1.8], [-91.5, 1.2], [-86.0, 1.8],
            [-83.5, 3.5]
        ]
    },
    {
        "id": "plate_bnd_middle_america_trench",
        "name": "Middle America Subduction Trench",
        "shortName": "Middle America Trench",
        "type": "Convergent Megathrust Subduction",
        "plate_boundary": "Cocos / Rivera Plate ↔ North American / Caribbean Plates",
        "motion_type": "Subduction (60 to 85 mm/year)",
        "average_depth_m": 5500,
        "length_km": 3000,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 4.0,
        "description": "Subduction trench along the Pacific coast of Mexico and Central America.",
        "coordinates": [
            [-106.5, 19.5], [-104.0, 18.0], [-100.5, 16.0], [-96.0, 14.5],
            [-91.5, 13.0], [-87.0, 11.2], [-83.5, 8.5], [-82.5, 7.2]
        ]
    },

    # 8. CARIBBEAN & SCOTIA PLATES
    {
        "id": "plate_bnd_caribbean_north",
        "name": "Puerto Rico Trench & Cayman Trough",
        "shortName": "Puerto Rico Trench",
        "type": "Subduction & Strike-Slip Margin",
        "plate_boundary": "North American Plate ↔ Caribbean Plate",
        "motion_type": "Oblique convergence & strike-slip (20 mm/year)",
        "average_depth_m": 8400,
        "length_km": 3200,
        "color": "#0284c7",
        "glowPower": 0.4,
        "width": 3.8,
        "description": "Northern boundary of the Caribbean plate plunging to 8,376m in the Milwaukee Deep.",
        "coordinates": [
            [-89.5, 15.8], [-84.5, 17.5], [-79.0, 19.0], [-72.5, 19.8],
            [-66.0, 19.8], [-62.5, 18.2], [-60.8, 16.0], [-60.5, 13.5],
            [-61.5, 10.8]
        ]
    },
    {
        "id": "plate_bnd_caribbean_south",
        "name": "South Caribbean Deformed Belt",
        "shortName": "South Caribbean Fault",
        "type": "Transpressional Collision Margin",
        "plate_boundary": "Caribbean Plate ↔ South American Plate",
        "motion_type": "Dextral transpressional slip (15 mm/year)",
        "average_depth_m": 2200,
        "length_km": 2400,
        "color": "#0284c7",
        "glowPower": 0.35,
        "width": 3.2,
        "description": "Southern margin of the Caribbean plate running along the northern margin of Venezuela and Colombia.",
        "coordinates": [
            [-61.5, 10.8], [-66.0, 10.5], [-71.0, 11.5], [-75.0, 10.5],
            [-78.5, 9.0], [-82.5, 7.2]
        ]
    },
    {
        "id": "plate_bnd_scotia_arc",
        "name": "Scotia Arc & South Sandwich Trench",
        "shortName": "Scotia Arc & Sandwich Trench",
        "type": "Subduction Trench & Oceanic Transform Arc",
        "plate_boundary": "Scotia Plate ↔ South American & Antarctic Plates",
        "motion_type": "Subduction and transcurrent motion (20 mm/year)",
        "average_depth_m": 7000,
        "length_km": 4200,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 3.8,
        "description": "Horse-shoe shaped tectonic arc looping between South America and the Antarctic Peninsula, featuring the deep South Sandwich Trench.",
        "coordinates": [
            [-68.0, -56.5], [-60.0, -54.5], [-50.0, -54.0], [-38.0, -54.5],
            [-28.0, -56.0], [-25.0, -58.5], [-28.5, -61.5], [-38.0, -61.0],
            [-48.0, -61.5], [-56.5, -63.0]
        ]
    },

    # 9. NORTH AMERICA PACIFIC MARGIN & WESTERN PACIFIC
    {
        "id": "plate_bnd_san_andreas_cascadia",
        "name": "San Andreas Fault & Cascadia Subduction Zone",
        "shortName": "San Andreas & Cascadia",
        "type": "Continental Transform & Subduction Margin",
        "plate_boundary": "Pacific / Juan de Fuca Plates ↔ North American Plate",
        "motion_type": "Strike-slip & subduction (35 to 45 mm/year)",
        "average_depth_m": 1500,
        "length_km": 3600,
        "color": "#0ea5e9",
        "glowPower": 0.45,
        "width": 4.2,
        "description": "Right-lateral transform fault passing through California, linking to Cascadia subduction and Queen Charlotte Fault.",
        "coordinates": [
            [-113.0, 29.5], [-116.0, 32.5], [-119.5, 35.0], [-122.5, 37.5],
            [-124.5, 40.5], [-125.0, 44.5], [-126.5, 48.5], [-128.5, 51.5],
            [-133.0, 54.5], [-137.0, 58.0], [-142.0, 60.0]
        ]
    },
    {
        "id": "plate_bnd_aleutian_trench",
        "name": "Aleutian Megathrust Subduction Trench",
        "shortName": "Aleutian Trench",
        "type": "Oceanic Subduction Megathrust",
        "plate_boundary": "Pacific Plate ↔ North American Plate",
        "motion_type": "Convergence (60 to 75 mm/year)",
        "average_depth_m": 7200,
        "length_km": 3800,
        "color": "#0284c7",
        "glowPower": 0.45,
        "width": 4.2,
        "description": "Great volcanic subduction trench sweeping across the northern Pacific from the Gulf of Alaska to Kamchatka.",
        "coordinates": [
            [-142.0, 60.0], [-150.0, 57.0], [-160.0, 54.0], [-170.0, 52.0],
            [-180.0, 51.5], [172.0, 52.5], [163.0, 55.0]
        ]
    },
    {
        "id": "plate_bnd_kuril_japan_trench",
        "name": "Kuril-Kamchatka & Japan Trenches",
        "shortName": "Kuril & Japan Trench",
        "type": "Megathrust Oceanic Subduction Arc",
        "plate_boundary": "Pacific Plate ↔ Okhotsk / Eurasian Plates",
        "motion_type": "Rapid subduction (80 mm/year)",
        "average_depth_m": 7800,
        "length_km": 3200,
        "color": "#0ea5e9",
        "glowPower": 0.45,
        "width": 4.5,
        "description": "Source of massive megathrust earthquakes including the 2011 Tohoku Mw 9.1 disaster.",
        "coordinates": [
            [163.0, 55.0], [157.0, 50.0], [150.0, 45.0], [144.5, 40.5],
            [143.5, 36.5], [141.5, 34.0]
        ]
    },
    {
        "id": "plate_bnd_mariana_yap_trench",
        "name": "Izu-Bonin, Mariana & Yap Trenches",
        "shortName": "Mariana Trench Arc",
        "type": "Ultra-Deep Oceanic Subduction Zone",
        "plate_boundary": "Pacific Plate ↔ Philippine Sea Plate",
        "motion_type": "Subduction (40 to 60 mm/year)",
        "average_depth_m": 10500,
        "length_km": 3600,
        "color": "#0284c7",
        "glowPower": 0.45,
        "width": 4.2,
        "description": "Deepest trench system on Earth. Plunges to 10,994m at Challenger Deep.",
        "coordinates": [
            [141.5, 34.0], [141.0, 30.0], [142.5, 24.5], [146.0, 18.0],
            [143.5, 12.5], [140.5, 10.5], [137.5, 8.5], [134.5, -3.5]
        ]
    },
    {
        "id": "plate_bnd_philippine_ryukyu",
        "name": "Ryukyu & Philippine Subduction Trenches",
        "shortName": "Philippine Sea Trench",
        "type": "Oceanic Subduction Trench",
        "plate_boundary": "Philippine Sea Plate ↔ Eurasian Plate",
        "motion_type": "Subduction (65 to 80 mm/year)",
        "average_depth_m": 7500,
        "length_km": 3400,
        "color": "#0ea5e9",
        "glowPower": 0.4,
        "width": 3.8,
        "description": "Western boundary of the Philippine Sea Plate stretching from southern Japan through Taiwan to Mindanao.",
        "coordinates": [
            [132.5, 32.5], [128.5, 27.5], [124.0, 24.0], [122.0, 21.0],
            [124.0, 16.0], [126.0, 11.0], [127.0, 5.5], [128.5, 1.5],
            [134.5, -3.5]
        ]
    },

    # 10. MEDITERRANEAN & EURASIAN COLLISION ZONE
    {
        "id": "plate_bnd_mediterranean_azores",
        "name": "Azores-Gibraltar & Mediterranean Collision Arc",
        "shortName": "Mediterranean Plate Boundary",
        "type": "Transform & Continental Collision",
        "plate_boundary": "African Plate ↔ Eurasian Plate",
        "motion_type": "Convergence & transcurrent shear (5 mm/year)",
        "average_depth_m": 2500,
        "length_km": 4600,
        "color": "#0284c7",
        "glowPower": 0.4,
        "width": 3.8,
        "description": "Complex collision boundary closing the Mediterranean Sea, running from the Azores past Gibraltar, Calabria, and Crete into Anatolia.",
        "coordinates": [
            [-30.0, 38.5], [-20.0, 37.0], [-10.0, 36.5], [-5.5, 36.0],
            [1.5, 36.5], [9.5, 37.5], [15.5, 38.0], [21.5, 36.0],
            [26.5, 34.5], [32.0, 34.5], [37.0, 37.2]
        ]
    }
]

print(f"Total global plate boundaries: {len(GLOBAL_PLATE_BOUNDARIES)}")
total_coords = sum(len(b["coordinates"]) for b in GLOBAL_PLATE_BOUNDARIES)
print(f"Total coordinate points: {total_coords}")
