"""Run python3 scripts/build_catalog.py /path/to/branded.zip /path/to/survey.zip.
See README for the USDA FoodData Central releases and file format.
"""
import csv
import gzip
import io
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'public' / 'catalog'


def rows(archive, table):
    path = next(p for p in archive.namelist() if p.endswith('/' + table + '.csv'))
    with archive.open(path) as f:
        reader = csv.reader(io.TextIOWrapper(f, encoding='utf-8', newline=''))
        next(reader)
        yield from reader


def nutrients(archive, foods):
    fields = {'1008': 0, '1003': 1, '1005': 2, '1004': 3}
    if 'survey' in archive.namelist()[0]:
        fields = {'208': 0, '203': 1, '205': 2, '204': 3}
    for _, key, nutrient, value, *_ in rows(archive, 'food_nutrient'):
        if nutrient in fields and key in foods and value:
            foods[key][fields[nutrient]] = float(value)


def clean(s):
    return ' '.join(s.split()).replace('®', '').replace('™', '').strip()


def products(archive):
    foods = {}
    for r in rows(archive, 'branded_food'):
        key, brand, code, size, unit = r[0], clean(r[2] or r[1]), r[4], r[7], r[8].lower()
        if not code.isdigit() or not 8 <= len(code) <= 14 or r[16]:
            continue
        if unit not in ['g', 'ml'] or not size or not 0 < float(size) <= 3000:
            continue
        foods[key] = [None] * 4 + [code, brand, float(size), unit]
    nutrients(archive, foods)
    latest = {}
    for key, _, name, *_ in rows(archive, 'food'):
        if key not in foods:
            continue
        k, p, c, f, code, brand, size, unit = foods[key]
        if None in (k, p, c, f) or not 0 <= k <= 920 or not 0 <= p+c+f <= 110 or min(p,c,f) < 0:
            continue
        name = clean(name)
        if not name or len(name) > 180:
            continue
        if brand and not name.lower().startswith(brand.lower()):
            name = brand + ' · ' + name
        if name.isupper():
            name = name.title()
        values = [round(k * size / 100)] + [round(x * size / 100, 1) for x in (p,c,f)]
        line = '\t'.join([name, code, f'{size:g} {unit}', *(f'{n:g}' for n in values)])
        canon = code.lstrip('0')
        if canon not in latest or int(key) > latest[canon][0]:
            latest[canon] = (int(key), line)
    # A barcode lookup needs only one shard. Names are searched in a worker.
    for shard in range(32):
        lines = sorted(line for code, (_, line) in latest.items() if int(code or 0) % 32 == shard)
        (ROOT / f'usda-{shard}.gz').write_bytes(gzip.compress(('\n'.join(lines)+'\n').encode(), mtime=0))
    print('Products',len(latest))


def survey(archive):
    foods = {r[0]: [None]*4 + [clean(r[2])] for r in rows(archive, 'food')}
    nutrients(archive, foods)
    portions = {}
    for r in rows(archive, 'food_portion'):
        label, grams = clean(r[5]), float(r[7])
        if grams > 0 and label.startswith('1 ') and 'quantity' not in label.lower():
            portions.setdefault(r[1], []).append((int(r[2]), label, grams))
    with (ROOT / 'survey.tsv').open('w') as out:
        for key, (k,p,c,f,name) in foods.items():
            if None in (k,p,c,f):
                continue
            name = re.sub(', NFS$','',name)
            _, label, grams = min(portions.get(key, [(0, '100 g', 100)]))
            print(key, name, label, f'{grams:g}', k, p, c, f, sep='\t', file=out)


if __name__ == '__main__':
    ROOT.mkdir(parents=True, exist_ok=True)
    survey(zipfile.ZipFile(sys.argv[2]))
    products(zipfile.ZipFile(sys.argv[1]))
