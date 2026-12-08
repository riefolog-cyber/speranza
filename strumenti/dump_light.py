import json, sys

d = json.load(open('contenuti2.json', encoding='utf-8'))
out = []
a, b = int(sys.argv[1]), int(sys.argv[2])
for p in d['parole'][a:b]:
    out.append('===== %d' % p['n'])
    out.append('ORIZZONTE: ' + ' '.join(p['orizzonte']))
    out.append('DOMANDE: ' + ' || '.join(p['domande']))
    out.append('BIBBIA (' + p['bibbia']['riferimento'] + ')')
    out.append('TEST: ' + ' | '.join(p['testimonianza']))
    out.append('PAPA: ' + ' | '.join(p['papa'])[:900])
    out.append('MUS: ' + ' ; '.join('%s (%s)' % (m['titolo'], m['artista']) for m in p['musica']))
    out.append('LETT: ' + ' ; '.join(l['titolo'] for l in p['letteratura']))
open('light_%d_%d.txt' % (a, b), 'w', encoding='utf-8').write('\n\n'.join(out))
print('ok')
