import re, json

blocchi = json.load(open('blocchi.json', encoding='utf-8'))
song_re = re.compile(r"^\s*([A-ZÀ-Ü0-9][A-ZÀ-Ü0-9'’\.\,\!\?\-\&\: ]{2,44})\s*(\(([^()]{3,60})\))?\s*$")
year_re = re.compile(r'(\d{4})')

def lines(b):
    return [l.strip() for l in b['t'].split('\n') if l.strip()]

def prose(b):
    return re.sub(r'\s+', ' ', ' '.join(lines(b))).strip()

def poetry(b):
    return [l for l in lines(b)]

def is_song_header(ls, i):
    l = ls[i]
    if len(l) > 60:
        return None
    if '(' in l and l.endswith(')'):
        m = re.match(r"^(.{2,45}?)\s*\(([^()]{3,60})\)$", l)
        if m and m.group(1).strip().upper() == m.group(1).strip():
            return m.group(1).strip(' .,'), m.group(2).strip()
    if l.upper() == l and len(l) > 2 and re.match(r"^[A-ZÀ-Ü0-9]", l) and i + 1 < len(ls):
        nxt = ls[i + 1]
        m = re.match(r"^\(([^()]{3,60})\)$", nxt)
        if m:
            return l.strip(' .,'), m.group(1).strip()
    return None

def build_musica(bs):
    songs = []
    for b in bs:
        ls = lines(b)
        i = 0
        while i < len(ls):
            h = is_song_header(ls, i)
            if h:
                songs.append({'titolo': h[0], 'artista': h[1], 'righe': []})
                i += 1
                if '(' not in ls[i - 1]:
                    i += 1  # salta riga artista su riga separata
                continue
            if songs:
                songs[-1]['righe'].append(ls[i])
            i += 1
    out = []
    for s in songs:
        body = ' '.join(s['righe'])
        body = re.sub(r'\s+', ' ', body)
        idx = body.find('Analisi del testo')
        s['analisi'] = body[idx + len('Analisi del testo:'):].strip(' :') if idx != -1 else ''
        del s['righe']
        out.append(s)
    return out

def build_letterari(bs):
    items = []
    for b in bs:
        ls = lines(b)
        i = 0
        if ls and re.search(r',\s*\d{4}\s*[.\s]*$', ls[0]) and len(ls[0]) < 120:
            items.append({'titolo': ls[0]})
            rest = ls[1:]
        elif items:
            rest = ls
        else:
            continue
        it = items[-1]
        txt = ' '.join(rest) if b['x'] < 40 else ' '.join(rest)
        if txt.strip():
            it.setdefault('testo', [])
            it['testo'].append({'ind': b['x'] >= 40, 't': txt if b['x'] < 40 else rest})
    for it in items:
        parti = it.pop('testo', [])
        nota, estratto = [], []
        for p in parti:
            if p['ind']:
                estratto += (p['t'] if isinstance(p['t'], list) else [p['t']])
            else:
                nota.append(re.sub(r'\s+', ' ', p['t']))
        it['nota'] = ' '.join(nota).strip()
        e = ' '.join(estratto).strip()
        it['estratto'] = (e[:650] + ' […]') if len(e) > 650 else e
        if it['nota'] and len(it['nota']) > 900:
            it['nota'] = it['nota'][:900] + ' […]'
    return items


def build_domande(bs):
    q = []
    for b in bs:
        if b['x'] < 40:
            continue
        for line in lines(b):
            for part in line.split('▪'):
                part = part.strip()
                if not part:
                    continue
                q.append(part)
    out = []
    for x in q:
        x = re.sub(r'\s+', ' ', x).strip()
        if out and not re.search(r'[?.!]$', out[-1]):
            out[-1] = out[-1] + ' ' + x
        else:
            out.append(x)
    return out

def build_bibbia(bs):
    rif, cit, com = '', [], []
    for b in bs:
        if not rif and b['x'] < 60 and len(prose(b)) < 90 and re.match(r'^(Dal|Dalla|Dai)\b', prose(b)):
            rif = prose(b)
            continue
        if b['x'] >= 40:
            cit += lines(b)
        else:
            com.append(prose(b))
    return {'riferimento': rif, 'citazione': cit, 'commento': com}

LAB = ['Obiettivo', 'Premessa', 'Azione', 'Riflessione']
def build_lab(bs):
    txt = re.sub(r'\s+', ' ', ' '.join(prose(b) for b in bs))
    marks = []
    for lb in LAB:
        m = re.search(lb + r'\s*:', txt)
        if m:
            marks.append((m.start(), lb, m.end()))
    marks.sort()
    res = {}
    for i, (st, lb, en) in enumerate(marks):
        end = marks[i + 1][0] if i + 1 < len(marks) else len(txt)
        res[lb.lower()] = txt[en:end].strip(' :')
    return res

keys = {}
for b in blocchi:
    keys.setdefault(b['key'], {}).setdefault(b['sec'], []).append(b)

out = {'parole': []}
for k in sorted(keys):
    d = keys[k]
    it = {'n': k}
    it['orizzonte'] = [prose(b) for b in d.get(1, d.get(0, []))]
    it['domande'] = build_domande(d.get(2, []))
    it['bibbia'] = build_bibbia(d.get(3, []))
    it['testimonianza'] = [prose(b) for b in d.get(4, [])]
    it['musica'] = build_musica(d.get(5, []))
    it['letteratura'] = build_letterari(d.get(6, []))
    it['arte'] = [prose(b) for b in d.get(7, [])]
    it['cinema'] = [prose(b) for b in d.get(8, [])]
    it['papa'] = [prose(b) for b in d.get(9, [])]
    if d.get(10):
        it['laboratorio'] = build_lab(d[10])
    out['parole'].append(it)

json.dump(out, open('contenuti2.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for p in out['parole']:
    print(p['n'], 'oriz', sum(len(x) for x in p['orizzonte']),
          '| dom', len(p['domande']), '| cit', len(p['bibbia']['citazione']), len(p['bibbia']['commento']),
          '| mus', [(s['titolo'][:14], len(s['analisi'])) for s in p['musica']],
          '| lett', [(l['titolo'][:20], len(l.get('nota', '')), len(l['estratto'])) for l in p['letteratura']],
          '| arte', len(p['arte']), 'cine', len(p['cinema']), 'papa', len(p['papa']))
