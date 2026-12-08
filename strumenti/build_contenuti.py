import re, json

raw = open('estratto.txt', encoding='utf-8').read()
raw = re.sub(r'===== PAGINA \d+ =====', '', raw)
raw = raw[:raw.rfind('VI. Proposte liturgiche')]

lines = [l.rstrip() for l in raw.split('\n')]
section_re = re.compile(r'^(\d{1,2})\.(\d{1,2})\.\s*(.+)$')
key_re = re.compile(r'^(\d{1,2})\.\s+([A-ZÀ-Ü][^\n]{1,40})$')
song_re = re.compile(r"^\s*([A-ZÀ-Ü0-9][A-ZÀ-Ü0-9'’\.\,\!\?\-\&\: ]{2,44})\s{1,6}\(([^()]{3,60})\)\s*$")

blocks = []
cur_key = None
cur_sec = None
buf = []
def flush():
    global buf
    if buf:
        blocks.append((cur_key, cur_sec, list(buf)))
        buf = []

for l in lines:
    s = l.strip()
    if not s:
        flush(); continue
    m = section_re.match(s)
    if m:
        flush(); cur_sec = (int(m.group(1)), int(m.group(2)), m.group(3).strip()); continue
    m2 = key_re.match(s)
    if m2:
        flush(); cur_key = int(m2.group(1)); cur_sec = None; continue
    buf.append(s)
flush()

def testo(ls):
    return re.sub(r'\s+', ' ', ' '.join(ls)).strip()

keys = {}
for k, sec, ls in blocks:
    if k is None or sec is None:
        continue
    keys.setdefault(k, {}).setdefault(sec[1], []).append(ls)

for k in keys:
    for sec in keys[k]:
        keys[k][sec] = [x for b in keys[k][sec] for x in b]


def bullets(ls):
    out = []
    for l in ls:
        for part in l.split('▪'):
            part = part.strip()
            if part:
                out.append(part)
    return [re.sub(r'\s+', ' ', x).strip() for x in out if x.strip()]


def musica(ls):
    txt = '\n'.join(ls)
    songs, cur = [], None
    for line in txt.split('\n'):
        m = song_re.match(line)
        if m:
            if cur:
                songs.append(cur)
            cur = {'titolo': m.group(1).strip(' .,'), 'artista': m.group(2).strip(), 'righe': []}
            continue
        if cur is not None:
            cur['righe'].append(line)
    if cur:
        songs.append(cur)
    out = []
    for s in songs:
        one = re.sub(r'\s+', ' ', ' '.join(s['righe']))
        idx = one.find('Analisi del testo')
        s['analisi'] = one[idx + len('Analisi del testo:'):].strip(' :') if idx != -1 else ''
        s['ante'] = one[:idx] if idx != -1 else one
        del s['righe']
        out.append(s)
    return out

def letterari(ls):
    txt = '\n'.join(ls)
    items, cur = [], None
    for line in txt.split('\n'):
        if (len(line) < 110 and re.search(r',\s*\d{4}\s*$', line)
                and line[0].isupper() and not line.startswith('“')):
            if cur:
                items.append(cur)
            cur = {'titolo': line.strip(), 'righe': []}
            continue
        if cur is not None:
            cur['righe'].append(line)
    if cur:
        items.append(cur)
    out = []
    for it in items:
        intro, estratto = [], []
        for l in it['righe']:
            if l.startswith('“') or l.startswith('"'):
                estratto.append(l)
            elif estratto:
                estratto.append(l)
            else:
                intro.append(l)
        it['intro'] = re.sub(r'\s+', ' ', ' '.join(intro)).strip()
        e = re.sub(r'\s+', ' ', ' '.join(estratto)).strip()
        it['estratto'] = (e[:700] + ' […]') if len(e) > 700 else e
        del it['righe']
        out.append(it)
    return out

LABELS = ['Obiettivo', 'Premessa', 'Azione', 'Riflessione']
def laboratorio(ls):
    txt = re.sub(r'\s+', ' ', ' '.join(ls))
    marks = []
    for lb in LABELS:
        m = re.search(lb + r'\s*:', txt)
        if m:
            marks.append((m.start(), lb, m.end()))
    marks.sort()
    res = {}
    for i, (st, lb, en) in enumerate(marks):
        end = marks[i + 1][0] if i + 1 < len(marks) else len(txt)
        res[lb.lower()] = txt[en:end].strip(' :')
    return res

out = {'parole': []}
for k in sorted(keys):
    d = keys[k]
    item = {'n': k}
    item['orizzonte'] = testo(d.get(1, []))
    item['domande'] = bullets(d.get(2, []))
    if d.get(3):
        ls = d[3]
        ref = ls[0] if re.match(r'^(Dal|Dalla)\b', ls[0], re.I) else ''
        item['bibbia'] = {'riferimento': ref, 'testo': testo(ls[1:]) if ref else testo(ls)}
    item['testimonianza'] = testo(d.get(4, []))
    item['musica'] = musica(d.get(5, []))
    item['letteratura'] = letterari(d.get(6, []))
    item['arte'] = testo(d.get(7, []))
    item['cinema'] = testo(d.get(8, []))
    item['papa'] = testo(d.get(9, []))
    if d.get(10):
        item['laboratorio'] = laboratorio(d[10])
    out['parole'].append(item)

json.dump(out, open('contenuti_raw.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

for p in out['parole']:
    print(p['n'], '| oriz', len(p['orizzonte']), '| dom', len(p['domande']),
          '| bib', len(p['bibbia']['testo']), '| test', len(p['testimonianza']),
          '| mus', [(s['titolo'][:16], len(s['analisi'])) for s in p['musica']],
          '| lett', [(l['titolo'][:24], len(l['estratto'])) for l in p['letteratura']],
          '| arte', len(p['arte']), '| cine', len(p['cinema']), '| papa', len(p['papa']),
          '| lab' if 'laboratorio' in p else '')
