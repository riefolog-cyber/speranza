import io

p = 'app.js'
righe = open(p, encoding='utf-8').read().split('\n')

# individua il blocco "un minuto di silenzio" finito dentro collegaBarra
inizio = next(i for i, r in enumerate(righe) if 'Attività: un minuto di silenzio' in r) - 1
fine = next(i for i, r in enumerate(righe) if i > inizio and r.strip() == 'sezioni.forEach(function (s) {')

blocco = righe[inizio:fine]
# togli le righe vuote finali del blocco
while blocco and not blocco[-1].strip():
    blocco.pop()

del righe[inizio:fine]
while inizio < len(righe) and not righe[inizio].strip():
    del righe[inizio]

posizione = next(i for i, r in enumerate(righe) if r.startswith('  function collegaBarra() {'))
righe[posizione:posizione] = blocco + ['']

open(p, 'w', encoding='utf-8', newline='\n').write('\n'.join(righe))
print('blocco spostato:', len(blocco), 'righe, inserito prima di collegaBarra (indice', posizione, ')')
