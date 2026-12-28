# Сцены тематических тестов
Авторские трёхмерные сцены (Blender/Cycles, `pip install bpy opencv-python`). Кадры, гербы и дизайн фильмов, сериалов и книг не используются.
`python3 north.py out/north.png` (также capital, sea, edge, night), `python3 props.py hearth out/hearth.png` (table, map, letter), затем `python3 grade.py out ../../themed`. Черновик: ключ `--draft`.

«Последний рейс» (`lastbus/`): авторский комикс, рисуется кодом (`pip install pycairo opencv-python`): `python3 lastbus/scenes.py ../../themed`. На рисунках только места, автобус № 29 и заражённые без лиц; персонажи, кадры и логотипы сериалов и комиксов не используются.

Набор coast (комикс): `python3 panels.py q01 pan/q01.png` (q01–q25, keys, motel, city, swamp, highway), контур и цвет делает `comic.py`; итог сохраняется как `themed/coast-<имя>.webp`, качество 80.

«One Night at Hogwarts» (`lantern/`, id themed-lantern-school): фоны — репродукции старых картин, все в общественном достоянии (авторы умерли больше ста лет назад), взяты с Wikimedia Commons. `python3 lantern/prepare.py <папка с исходниками> ../../themed` обрезает их и приводит к одному тёмному тону. Замок, герои, гербы, предметы и логотипы «Гарри Поттера» на картинках не используются, отсылки есть только в тексте.

| Сцена | Картина |
|---|---|
| boats | Иван Айвазовский, Passing Ship on a Moonlit Night, 1868 |
| school | Карл Фридрих Шинкель, Gotischer Dom am Wasser, 1813 (чёрно-белая репродукция, тонирована) |
| library | Карл Шпицвег, Der Bücherwurm, около 1850 (потолок сверху продолжен отражением) |
| glasshouse | Карл Блехен, Das Innere des Palmenhauses auf der Pfaueninsel, 1834 (фрагмент) |
| bottles | Джозеф Райт из Дерби, The Alchymist, 1771 |
| observatory | Герард Доу, Astronomer by Candlelight, конец 1650-х (фрагмент) |
| forest | Каспар Давид Фридрих, Abtei im Eichwald, 1809–1810 |
| sunrise | Каспар Давид Фридрих, Mondaufgang am Meer, 1822 |

«Dust and Neon» (`desert/`): фотографии с Wikimedia Commons (общественное достояние или CC0). `python3 desert/ink.py <папка с исходниками> ../../themed` превращает их в комикс: плоские тона, растр, тушь, палитра главы. Героев, кадров, предметов и логотипов Breaking Bad на картинках нет.

| Сцена | Файл на Commons |
|---|---|
| road | Open Road and Open Sky (Unsplash).jpg |
| motel | Ambassador Motel.jpg (название, рисунки и надписи вывески закрыты) |
| city | City lights from air at night 1.jpg |
| noon | Desert Empty Highway (Unsplash).jpg |
| night | Night Desert Drives (Unsplash).jpg |
| storm | Storm cloud over desert grassland and highway, Grant County, New Mexico.jpg |
| snow | Road in snowy forest (Unsplash).jpg |
| sunset | Sunset at Monument Valley (Unsplash).jpg |
