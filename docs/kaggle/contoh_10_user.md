# Contoh 10 user — rekomendasi lagu baru

Skor S dari model **mlp-artist-emb (rata-rata 3 seed)**. Lagu diurutkan dari skor S tertinggi. Kelas asli dilihat dari berapa kali lagu diputar dalam 7 hari setelah pertama didengar.

Genre dan tahun diambil dari MusicBrainz (data luar, tidak dipakai model). Tanda (a) = genre diambil dari artis, karena lagunya sendiri tidak punya genre.

## 1. user_000065

- Artis favorit: Daedelus (187x), Bloc Party (175x), Death Cab For Cutie (166x), Jay Brannan (152x), Sufjan Stevens (146x)
- Genre favorit: –
- NDCG@3 = 0.579 | Precision@3 = 0.333 | AUC = 0.654

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | True Faith (The Morning Sun Remix/Edit) | New Order | – | – | belum dikenal | – | 1.083 | 1 | negative |
| 2 | Where Is My Mind? | Pixies | – | – | 196 | – | 0.932 | 4 | high |
| 3 | Succexy | Metric | – | – | 109 | – | 0.920 | 1 | negative |
| 4 | Rio | Hey Marseilles | – | – | belum dikenal | – | 0.870 | 1 | negative |
| 5 | No Love Lost | Lcd Soundsystem | – | – | 48 | – | 0.800 | 1 | negative |
| 6 | Quick And Painful (Hot Chip Remix) | Free Blood | – | – | belum dikenal | – | 0.786 | 1 | negative |
| 7 | Warm It Up | Girl Talk | – | – | 14 | – | 0.594 | 1 | negative |
| 8 | Up Tool | Perc & Fractal | – | – | belum dikenal | – | 0.580 | 1 | negative |
| 9 | Edm | The Orb | – | – | belum dikenal | – | 0.466 | 1 | negative |
| 10 | Violin Concerto In D Major | Ludwig Van Beethoven | – | – | 30 | – | 0.417 | 2 | low |
| 11 | Know Your Onion! (Of Montreal - Cover) | Of Montreal | – | – | belum dikenal | – | 0.415 | 1 | negative |
| 12 | Relax | Frankie Goes To Hollywood | – | – | belum dikenal | – | 0.371 | 1 | negative |
| 13 | Blue Skied An' Clear | Slowdive | – | – | belum dikenal | – | 0.258 | 1 | negative |
| 14 | Filthy | Saint Etienne | – | – | belum dikenal | – | 0.203 | 1 | negative |
| 15 | Come Dancing | The Kinks | – | – | belum dikenal | – | 0.134 | 1 | negative |

## 2. user_000072

- Artis favorit: Keane (433x), Sigur Rós (377x), Amy Winehouse (183x), Zucchero (132x), Nek (117x)
- Genre favorit: –
- NDCG@3 = 0.470 | Precision@3 = 0.333 | AUC = 0.364

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Turn | Travis | – | – | 7 | – | 1.978 | 1 | negative |
| 2 | Glorious | Andreas Johnson | – | – | belum dikenal | – | 1.795 | 15 | high |
| 3 | God Rest Ye Merry Gentlemen | The Ramsey Lewis Trio | – | – | belum dikenal | – | 1.642 | 1 | negative |
| 4 | Our Last Days As Children | Explosions In The Sky | – | – | 69 | – | 1.637 | 1 | negative |
| 5 | Dreams | The Cranberries | – | – | belum dikenal | – | 1.630 | 1 | negative |
| 6 | Waking Life | Schuyler Fisk & Dave Bassett | – | – | belum dikenal | – | 1.597 | 1 | negative |
| 7 | Do You Know | The Cranberries | – | – | belum dikenal | – | 1.578 | 1 | negative |
| 8 | Twenty One | The Cranberries | – | – | belum dikenal | – | 1.578 | 1 | negative |
| 9 | The Concept | The Cranberries | – | – | belum dikenal | – | 1.578 | 1 | negative |
| 10 | Bubble Toes | Jack Johnson | – | – | belum dikenal | – | 1.436 | 2 | low |
| 11 | Posters | Jack Johnson | – | – | belum dikenal | – | 1.436 | 2 | low |
| 12 | Built This Way | Samantha Ronson | – | – | belum dikenal | – | 1.348 | 1 | negative |
| 13 | Must Have Been Love | Roxette | – | – | belum dikenal | – | 1.141 | 1 | negative |
| 14 | The Voice Within | Christina Aguilera | – | – | belum dikenal | – | 0.793 | 1 | negative |
| 15 | Goodnight Goodnight | Maroon 5 | – | – | 293 | – | 0.585 | 3 | mid |

## 3. user_000163

- Artis favorit: Duffy (278x), The Verve (120x), Oasis (118x), Camera Obscura (100x), Elbicho (72x)
- Genre favorit: –
- NDCG@3 = 0.000 | Precision@3 = 0.000 | AUC = 0.528

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Rebuild The Void With Flowers | Mute | – | – | belum dikenal | – | 1.177 | 1 | negative |
| 2 | Chasing Pavements | Adele | – | – | belum dikenal | – | 1.117 | 1 | negative |
| 3 | Tired | Adele | – | – | belum dikenal | – | 1.117 | 1 | negative |
| 4 | Pression | Javi Boss | – | – | belum dikenal | – | 1.089 | 2 | low |
| 5 | Bodh Gaya | Yuki Morita | – | – | belum dikenal | – | 1.034 | 1 | negative |
| 6 | I Know A Place | Petula Clark | – | – | belum dikenal | – | 0.918 | 1 | negative |
| 7 | Memory Stealer | The Outside Agency | – | – | 33 | – | 0.907 | 1 | negative |
| 8 | Day Of Judgement (Ophidian'S Mainstage Rmx) | Unnatural Selection & Cik | – | – | belum dikenal | – | 0.904 | 1 | negative |
| 9 | Having Fun | Dj Dione | – | – | 44 | – | 0.753 | 2 | low |
| 10 | En La Arena | La Media Luna | – | – | 58 | – | 0.652 | 3 | high |
| 11 | Could It Be I'M In Love | Minnie Riperton | – | – | belum dikenal | – | 0.316 | 1 | negative |
| 12 | Nightmare | Dover | – | – | belum dikenal | – | 0.313 | 1 | negative |
| 13 | Fantasy | Cilla Black | – | – | belum dikenal | – | 0.167 | 1 | negative |
| 14 | This Time I'M In It For Love | Cilla Black | – | – | belum dikenal | – | 0.167 | 1 | negative |
| 15 | Anyone Who Had A Heart | Cilla Black | – | – | belum dikenal | – | 0.146 | 1 | negative |

## 4. user_000435

- Artis favorit: Within Temptation (431x), Red Hot Chili Peppers (103x), Nelly Furtado (54x), Nightwish (40x), Mahogany (36x)
- Genre favorit: –
- NDCG@3 = 0.704 | Precision@3 = 0.667 | AUC = 0.740

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Flightless Bird, American Mouth | Iron & Wine | – | – | belum dikenal | – | 2.237 | 4 | high |
| 2 | Tak Jak Teraz Jest | Pidżama Porno | – | – | belum dikenal | – | 2.148 | 1 | negative |
| 3 | Full Moon | The Black Ghosts | – | – | belum dikenal | – | 2.035 | 4 | high |
| 4 | The Unforgiven | Apocalyptica | – | – | belum dikenal | – | 2.001 | 5 | high |
| 5 | Imaginations From The Other Side | Blind Guardian | – | – | 7 | – | 1.951 | 3 | low |
| 6 | Eyes On Fire | Blue Foundation | – | – | belum dikenal | – | 1.921 | 3 | low |
| 7 | The Unforgiven Ii | Metallica | – | – | belum dikenal | – | 1.724 | 4 | high |
| 8 | Orion | Metallica | – | – | belum dikenal | – | 1.724 | 2 | low |
| 9 | I Disappear | Metallica | – | – | belum dikenal | – | 1.724 | 1 | negative |
| 10 | Better Than You | Metallica | – | – | belum dikenal | – | 1.724 | 2 | low |
| 11 | Enter Sandman | Metallica | – | – | belum dikenal | – | 1.724 | 3 | low |
| 12 | My Lover'S Gone | Dido | – | – | belum dikenal | – | 1.693 | 1 | negative |
| 13 | Never Think | Robert Pattinson | – | – | belum dikenal | – | 1.611 | 3 | low |
| 14 | Khabar Nahi - Songshut.Com | Songshut.Com | – | – | belum dikenal | – | 1.278 | 1 | negative |
| 15 | Shut Up & Bounce - Songshut.Com | Songshut.Com | – | – | belum dikenal | – | 1.278 | 1 | negative |

## 5. user_000614

- Artis favorit: U2 (585x), Guns N' Roses (297x), Daniel Kehlmann (255x), Michael Ende (237x), Dave Matthews Band (143x)
- Genre favorit: –
- NDCG@3 = 0.078 | Precision@3 = 0.333 | AUC = 0.670

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | On Your Own | Blur | – | – | belum dikenal | – | 1.248 | 1 | negative |
| 2 | Cold Duck Time | Les Mccann & Eddie Harris | – | – | belum dikenal | – | 1.113 | 2 | low |
| 3 | Go And Say Goodbye | Buffalo Springfield | – | – | 109 | – | 1.063 | 1 | negative |
| 4 | Sex Born Poison (Feat. Buffalo Daughter) | Air | – | – | 110 | – | 1.041 | 1 | negative |
| 5 | Mayfair Song | Air | – | – | 110 | – | 1.041 | 2 | low |
| 6 | Don'T Be Light | Air | – | – | 110 | – | 0.992 | 1 | negative |
| 7 | Alpha Beta Gaga | Air | – | – | 110 | – | 0.992 | 2 | low |
| 8 | Afternoon Sister | Air | – | – | 110 | – | 0.992 | 2 | low |
| 9 | Mein Schwert | Die Fantastischen Vier | – | – | 121 | – | 0.967 | 1 | negative |
| 10 | La Bicicleta | Culcha Candela | – | – | 117 | – | 0.844 | 1 | negative |
| 11 | A Kind Of Magic | Queen | – | – | belum dikenal | – | 0.788 | 3 | high |
| 12 | Until The Day Is Done | R.E.M. | – | – | 67 | – | 0.759 | 1 | negative |
| 13 | Dead On Time | Queen | – | – | belum dikenal | – | 0.723 | 1 | negative |
| 14 | Footballer'S Wife | Amy Macdonald | – | – | 16 | – | 0.679 | 1 | negative |
| 15 | Gates Of Eden | Bob Dylan | – | – | 40 | – | 0.285 | 1 | negative |

## 6. user_000671

- Artis favorit: Kid Loco (543x), Sussie 4 (437x), Towa Tei (416x), Estelle (311x), Dragonette (278x)
- Genre favorit: –
- NDCG@3 = 0.542 | Precision@3 = 0.333 | AUC = 0.473

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Wonderous Muthafunkers Remix | Danny Clarke & Susu Bobien | – | – | belum dikenal | – | 2.153 | 13 | high |
| 2 | To Have And Not To Hold | Madonna | – | – | belum dikenal | – | 2.141 | 1 | negative |
| 3 | Music (Groove Armada 12" Mix) | Madonna | – | – | belum dikenal | – | 2.099 | 1 | negative |
| 4 | Rock The House | Gorillaz | – | – | belum dikenal | – | 2.073 | 1 | negative |
| 5 | November Has Come | Gorillaz | – | – | belum dikenal | – | 2.073 | 5 | mid |
| 6 | A Festa | Trüby Trio | – | – | belum dikenal | – | 2.057 | 4 | low |
| 7 | Two Sides | Toxique | – | – | belum dikenal | – | 2.056 | 1 | negative |
| 8 | Naked Sculpture | Toxique | – | – | belum dikenal | – | 2.056 | 1 | negative |
| 9 | Be Good | Toxique | – | – | belum dikenal | – | 2.056 | 1 | negative |
| 10 | Bakiri Ban (Dj Jorj Mix) | Havana Funk | – | – | belum dikenal | – | 2.045 | 17 | high |
| 11 | Crookers - Knobbers | Fatboy Slim | – | – | 82 | – | 1.985 | 3 | low |
| 12 | The Bpa - He'S Frank (Washing Up) | Fatboy Slim | – | – | 82 | – | 1.985 | 3 | low |
| 13 | Bossa For Jackie (Dedicated To Mrs. Kennedy) | Fantastic Plastic Machine | – | – | 63 | – | 1.796 | 2 | low |
| 14 | The Staunton Lick | Lemon Jelly | – | – | 57 | – | 1.262 | 1 | negative |
| 15 | Tune For Jack | Lemon Jelly | – | – | 57 | – | 1.228 | 1 | negative |

## 7. user_000700

- Artis favorit: Seabound (227x), 4Tune8 (221x), Scandy (65x), Pride And Fall (62x), Александр Загоринский (56x)
- Genre favorit: –
- NDCG@3 = 0.958 | Precision@3 = 0.667 | AUC = 0.760

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Force | And One | – | – | belum dikenal | – | 2.441 | 13 | high |
| 2 | Love You To The End | And One | – | – | belum dikenal | – | 2.441 | 16 | high |
| 3 | The Outpost | H-God | – | – | belum dikenal | – | 2.025 | 1 | negative |
| 4 | Der Tag An Dem Es Frösche Regnet | In Strict Confidence | – | – | 38 | – | 1.963 | 1 | negative |
| 5 | Herzattacke | In Strict Confidence | – | – | 38 | – | 1.963 | 1 | negative |
| 6 | The Sense Of Flesh | Spineflesh | – | – | belum dikenal | – | 1.932 | 1 | negative |
| 7 | Day 13 | Cue To Recall | – | – | belum dikenal | – | 1.645 | 2 | low |
| 8 | Problem № 55 | Cue To Recall | – | – | belum dikenal | – | 1.645 | 2 | low |
| 9 | Lust | Velvet Acid Christ | – | – | belum dikenal | – | 1.632 | 2 | low |
| 10 | Shelter (According To Combichrist) | Icon Of Coil | – | – | belum dikenal | – | 0.552 | 1 | negative |
| 11 | Tb Memory (Exclusive Track) | Icon Of Coil | – | – | belum dikenal | – | 0.552 | 1 | negative |
| 12 | Android | Icon Of Coil | – | – | belum dikenal | – | 0.399 | 1 | negative |
| 13 | Sleep:Less | Icon Of Coil | – | – | belum dikenal | – | 0.399 | 1 | negative |
| 14 | Repeat It (Apoptygma Berzerk Remix) | Icon Of Coil | – | – | belum dikenal | – | 0.399 | 1 | negative |
| 15 | Regret (Combichrist Remix) | Icon Of Coil | – | – | belum dikenal | – | 0.398 | 1 | negative |

## 8. user_000793

- Artis favorit: Deerhunter (954x), Atlas Sound (680x), The Radio Dept. (490x), Windy & Carl (276x), Jay Reatard (223x)
- Genre favorit: –
- NDCG@3 = 0.728 | Precision@3 = 1.000 | AUC = 1.000

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 02 | Fourcolor | – | – | belum dikenal | – | 1.413 | 2 | low |
| 2 | Sickbay | Loscil | – | – | 65 | – | 1.337 | 3 | high |
| 3 | Mur | Alva Noto + Ryuichi Sakamoto | – | – | belum dikenal | – | 1.335 | 2 | low |
| 4 | Girl With The Silver Eyes | Oren Ambarchi | – | – | 35 | – | 1.140 | 1 | negative |
| 5 | Model 25 - "We(D)Nesday" - Yah-Weh | Stockhausen - Singcircle (Rose) | – | – | 189 | – | 0.994 | 1 | negative |
| 6 | Quiet Drops | Goblin | – | – | 25 | – | 0.806 | 1 | negative |
| 7 | Rainbow Everywhere | Wavves | – | – | belum dikenal | – | 0.803 | 1 | negative |
| 8 | World | The Dead C | – | – | 192 | – | 0.692 | 1 | negative |
| 9 | Day Of The Antler [The Obsedioin Ocelot] Excerpt (1964) | La Monte Young | – | – | 183 | – | 0.672 | 1 | negative |
| 10 | Pinnochio'S Example | Harvey Milk | – | – | 112 | – | 0.664 | 1 | negative |
| 11 | Dating Cops | The Intelligence | – | – | belum dikenal | – | 0.503 | 1 | negative |
| 12 | Gibraltar | The Radio Dept. | – | – | 3 | – | 0.458 | 1 | negative |
| 13 | Pet Grief | The Radio Dept. | – | – | 3 | – | 0.458 | 1 | negative |
| 14 | I Wanted You To Feel The Same | The Radio Dept. | – | – | 3 | – | 0.458 | 1 | negative |
| 15 | What Will Give? | The Radio Dept. | – | – | 3 | – | 0.458 | 1 | negative |

## 9. user_000934

- Artis favorit: Dire Straits (351x), Arctic Monkeys (322x), Acda En De Munnik (302x), The Black Keys (169x), The Beatles (160x)
- Genre favorit: –
- NDCG@3 = 0.587 | Precision@3 = 0.333 | AUC = 0.519

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Surfing Drums | The Surfaris | – | – | belum dikenal | – | 2.211 | 4 | high |
| 2 | Cristo Redentor | Bobby Watson & Jack Walrath | – | – | belum dikenal | – | 1.783 | 1 | negative |
| 3 | Nostrand And Fulton | Freddie Hubbard & Woody Shaw | – | – | belum dikenal | – | 1.743 | 1 | negative |
| 4 | Holiday | Green Day | – | – | belum dikenal | – | 1.678 | 4 | high |
| 5 | Last Trip (In Flight) | Kasabian | – | – | belum dikenal | – | 1.676 | 2 | low |
| 6 | Un Poco Loco | Jacky Terrasson Trio | – | – | belum dikenal | – | 1.675 | 1 | negative |
| 7 | Love Revolution | Lenny Kravitz | – | – | 61 | – | 1.672 | 1 | negative |
| 8 | High Voltage | Eagles Of Death Metal | – | – | 83 | – | 1.565 | 1 | negative |
| 9 | Bring Your Fine Self Home | Albert Collins, Robert Cray And Johnny Copeland | – | – | belum dikenal | – | 1.560 | 1 | negative |
| 10 | Get Happy | J.J. Johnson | – | – | belum dikenal | – | 1.422 | 1 | negative |
| 11 | Cheese Cake | Dexter Gordon | – | – | belum dikenal | – | 1.346 | 2 | low |
| 12 | You Can Have It All | Kaiser Chiefs | – | – | 37 | – | 1.234 | 2 | low |
| 13 | Forty-Five Hundred Times | Status Quo | – | – | 171 | – | 1.067 | 1 | negative |
| 14 | Tribal Dawn | Dj Food | – | – | belum dikenal | – | 0.711 | 2 | low |
| 15 | Respectable | The Rolling Stones | – | – | 59 | – | 0.467 | 1 | negative |

## 10. user_000952

- Artis favorit: Pink Floyd (772x), The Lorn (361x), Kosmikud (210x), Porcupine Tree (199x), Radiohead (145x)
- Genre favorit: –
- NDCG@3 = 0.956 | Precision@3 = 0.667 | AUC = 0.962

| # | Lagu | Artis | Tahun | Genre | Artis favorit ke- | Cocok genre favorit? | Skor S | Diputar 7 hari | Kelas asli |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Mastermind | Mike Oldfield | – | – | belum dikenal | – | 2.286 | 5 | high |
| 2 | "Pildid Näituselt"- Jalutuskäik | Mussorgski | – | – | belum dikenal | – | 1.844 | 1 | negative |
| 3 | Everyday Is Like Sunday | Mr. Lawrence | – | – | belum dikenal | – | 1.779 | 3 | mid |
| 4 | Sometimes | Depeche Mode | – | – | 61 | – | 1.521 | 1 | negative |
| 5 | My Secret Garden | Depeche Mode | – | – | 61 | – | 1.521 | 1 | negative |
| 6 | But Not Tonight (Extended Mix) | Depeche Mode | – | – | 61 | – | 1.521 | 1 | negative |
| 7 | New Dress | Depeche Mode | – | – | 61 | – | 1.521 | 1 | negative |
| 8 | It Doesn'T Matter Two | Depeche Mode | – | – | 61 | – | 1.521 | 1 | negative |
| 9 | A Question Of Lust | Depeche Mode | – | – | 61 | – | 1.521 | 1 | negative |
| 10 | The Scars Have Passed The Land | The Lorn | – | – | 2 | – | 1.309 | 1 | negative |
| 11 | Idumea | The Lorn | – | – | 2 | – | 1.309 | 1 | negative |
| 12 | Pictures | System Of A Down | – | – | 65 | – | 1.106 | 1 | negative |
| 13 | Tchiribim Tchiribom | Avi Toledo & Co | – | – | belum dikenal | – | 0.861 | 1 | negative |
| 14 | The Frolic | Current 93 | – | – | belum dikenal | – | 0.831 | 1 | negative |
| 15 | This Carnival Is Dead And Gone | Current 93 | – | – | belum dikenal | – | 0.831 | 1 | negative |

