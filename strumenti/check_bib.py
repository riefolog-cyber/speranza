import json

d = json.load(open('contenuti2.json', encoding='utf-8'))
out = []
for p in d['parole']:
    b = p['bibbia']
    out.append('#%d rif=%r cit=%d com=%s' % (p['n'], b['riferimento'],
               len(b['citazione']), [len(c) for c in b['commento']]))
    out.append('   cit0: ' + (b['citazione'][0][:120] if b['citazione'] else ''))
    out.append('   com0: ' + (b['commento'][0][:120] if b['commento'] else ''))
open('bib_check.txt', 'w', encoding='utf-8').write('\n'.join(out))
print('ok')
