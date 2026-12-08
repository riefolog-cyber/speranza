import json
b = json.load(open('blocchi.json', encoding='utf-8'))
sel = [x for x in b if x['key'] == 12 and x['sec'] == 9]
print('n=', len(sel))
for x in sel[:6] + sel[-6:]:
    print(x['p'], round(x['x']), round(x['y']), repr(' '.join(x['t'].split())[:60]))
pages = sorted({x['p'] for x in sel})
print('pagine:', pages)
