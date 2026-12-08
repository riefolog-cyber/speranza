import json, sys

d = json.load(open('contenuti2.json', encoding='utf-8'))
out = []
a, b = int(sys.argv[1]), int(sys.argv[2])
for p in d['parole'][a:b]:
    out.append('===== %d' % p['n'])
    out.append('ORIZZONTE: ' + ' '.join(p['orizzonte']))
    out.append('DOMANDE: ' + ' || '.join(p['domande']))
    out.append('BIBBIA (' + p['bibbia']['riferimento'] + '): ' + ' | '.join(p['bibbia']['citazione']))
    out.append('TESTIMONIANZA: ' + ' | '.join(p['testimonianza']))
    out.append('PAPA: ' + ' | '.join(p['papa']))
    out.append('ARTE: ' + ' | '.join(p['arte']))
    out.append('CINEMA: ' + ' | '.join(p['cinema']))
    if 'laboratorio' in p:
        out.append('LAB: ' + json.dumps(p['laboratorio'], ensure_ascii=False)[:600])
open('dump_%d_%d.txt' % (a, b), 'w', encoding='utf-8').write('\n\n'.join(out))
print('ok')
