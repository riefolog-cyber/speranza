import io

p = 'stile.css'
s = open(p, encoding='utf-8-sig').read()
fisso = s.encode('cp1252').decode('utf-8')
open(p, 'w', encoding='utf-8', newline='\n').write(fisso)

for f in ['index.html', 'app.js', 'dati.js', 'stile.css']:
    t = open(f, encoding='utf-8').read()
    sospetti = [c for c in t if ord(c) > 127]
    strano = [c for c in sospetti if c in 'ÂÃâ€']
    print(f, 'non-ascii:', len(sospetti), 'sospetti mojibake:', len(strano))
