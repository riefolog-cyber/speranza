import json

src = open('dati.js', encoding='utf-8').read()
data = json.loads(src[src.index('{'):src.rindex(';')])
p12 = data['parole'][11]
out = ['PAPA 12: %d voci' % len(p12['papa'])]
for x in p12['papa'][:8]:
    out.append(' - fonte=%r len=%d testo=%r' % (x['fonte'][:60], len(x['testo']), x['testo'][:90]))
lens = sorted(len(x['testo']) for x in p12['papa'])
out.append('lunghezze: min=%d max=%d' % (lens[0], lens[-1]))
out.append('ARTE 3: ' + json.dumps(data['parole'][2]['arte'], ensure_ascii=False)[:1200])
out.append('LIBRI 4: ' + json.dumps(data['parole'][3]['libri'], ensure_ascii=False)[:300])
open('validazione2.txt', 'w', encoding='utf-8').write('\n'.join(out))
print('ok')
