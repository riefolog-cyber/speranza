import re, json, pymupdf

doc = pymupdf.open('Sussidio-CEI_integrale_online.pdf')

DROP = re.compile(r'^(Sussidio in preparazione|del Giubileo 2025|Pellegrini|Speranza|Indice|'
                  r'V\.\s*I tre momenti|Pellegrinaggio e Professione di Fede|Porta Santa|'
                  r'Riconciliazione$|Proposte liturgiche$|VI\.\s*Proposte liturgiche|'
                  r'Papa Francesco$|\d{1,3}$|di $|“$|”$|•$|\s*)$')

blocks = []
for pno in range(11, 149):
    for b in doc[pno].get_text('blocks'):
        x0, y0, x1, y1, txt = b[0], b[1], b[2], b[3], b[4]
        txt = txt.replace('\u00ad', '').strip('\n')
        blocks.append({'p': pno + 1, 'x': x0, 'y': y0, 'w': x1 - x0, 't': txt})

# ordina per pagina, colonna, y
blocks.sort(key=lambda b: (b['p'], 0 if b['x'] < 200 else 1, b['y']))

section_re = re.compile(r'^(\d{1,2})\.(\d{1,2})\.\s*(.+)$')
key_re = re.compile(r'^(\d{1,2})\.\s+([A-ZÀ-Ü][^\n]{1,40})$')

items = []   # (key, sec, block)
key = None
sec = None
for b in blocks:
    t = ' '.join(b['t'].split())
    if not t:
        continue
    if DROP.match(t) and len(t) < 60:
        continue
    m = section_re.match(t)
    if m and len(t) < 90:
        key = int(m.group(1)); sec = int(m.group(2)); continue
    m2 = key_re.match(t)
    if m2 and (sec is None or m2.group(1) != str(key)):
        key = int(m2.group(1)); sec = 0; continue
    if len(t) < 6:
        continue
    if key is None:
        continue
    b['t'] = t
    b['sec'] = sec
    items.append((key, sec, b))

print('blocchi utili:', len(items))
json.dump([{'key': k, 'sec': s, **b} for k, s, b in items],
          open('blocchi.json', 'w', encoding='utf-8'), ensure_ascii=False)
for k in range(1, 13):
    secs = sorted({s for kk, s, b in items if kk == k})
    print(k, secs)
