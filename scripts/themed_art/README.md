# Сцены тематических тестов
Авторские трёхмерные сцены (Blender/Cycles, `pip install bpy opencv-python`). Кадры, гербы и дизайн фильмов, сериалов и книг не используются.
Набор winter: `python3 north.py out/north.png` (также capital, sea, edge, night), `python3 props.py hearth out/hearth.png` (table, map, letter), затем `python3 grade.py out ../../themed`. Черновик: ключ `--draft`.
Набор coast (комикс): `python3 panels.py q01 pan/q01.png` (q01–q25, keys, motel, city, swamp, highway), контур и цвет делает `comic.py`; итог сохраняется как `themed/coast-<имя>.webp`, качество 80.
