import json, re

src = open('dati.js', encoding='utf-8').read()
data = json.loads(src[src.index('{'):src.rindex(';')])
out = []
for p in data['parole']:
    out.append('===== %d %s' % (p['n'], p['nome']))
    out.append('  DOMANDE: ' + ' || '.join(p['domande']))
    out.append('  BIB ref=%r' % p['bibbia']['riferimento'])
    out.append('  TEST: %s -> %s' % (p['testimonianza']['titolo'][:70], p['testimonianza']['url']))
    out.append('  MUS: ' + ' ; '.join('%s - %s' % (m['titolo'], m['artista']) for m in p['musica']))
    out.append('  LIBRI: ' + ' ; '.join('%s | %s | %s' % (l['autore'], l['titolo'], l['anno']) for l in p['libri']))
    out.append('  ARTE: ' + ' ; '.join(a['titolo'][:60] for a in p['arte']))
    out.append('  FILM: ' + ' ; '.join(f['titolo'][:55] for f in p['cinema']))
    out.append('  PAPA n=%d: %s' % (len(p['papa']), ' || '.join('[' + x['fonte'][:40] + '] ' + x['testo'][:80] for x in p['papa'][:3])))
open('validazione.txt', 'w', encoding='utf-8').write('\n'.join(out))
print('ok')
