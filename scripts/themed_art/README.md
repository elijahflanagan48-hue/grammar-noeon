# Сцены тематических тестов
Авторские трёхмерные сцены (Blender/Cycles, `pip install bpy opencv-python`). Кадры, гербы и дизайн фильмов, сериалов и книг не используются.
`python3 north.py out/north.png` (также capital, sea, edge, night), `python3 props.py hearth out/hearth.png` (table, map, letter), затем `python3 grade.py out ../../themed`. Черновик: ключ `--draft`.

«Последний рейс» (`lastbus/`): авторский комикс, рисуется кодом (`pip install pycairo opencv-python`): `python3 lastbus/scenes.py ../../themed`. На рисунках только места, автобус № 29 и заражённые без лиц; персонажи, кадры и логотипы сериалов и комиксов не используются.

Набор coast (комикс): `python3 panels.py q01 pan/q01.png` (q01–q25, keys, motel, city, swamp, highway), контур и цвет делает `comic.py`; итог сохраняется как `themed/coast-<имя>.webp`, качество 80.

«The Lantern School» (`lantern/`): `python3 lantern/night.py <сцена> out/<сцена>.png` (boats, tree, library, glasshouse, bottles, observatory, whale, sunrise; черновик: `--draft`), затем `python3 lantern/oil.py out ../../themed`: мазки, лак, зерно холста. Школа в дереве над облаками придумана для этого теста; замок, герои, гербы, предметы и логотипы «Гарри Поттера» не используются.
