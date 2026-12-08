import json, re, io, sys

txt = open('estratto.txt', encoding='utf-8').read()

# rimuove marcatori pagina
txt = re.sub(r'===== PAGINA \d+ =====\n?', '', txt)

# taglia la parte liturgica (VI. Proposte liturgiche) -> da eliminare
cut = txt.rfind('VI. Proposte liturgiche')
if cut != -1:
    txt = txt[:cut]

lines = [l.rstrip() for l in txt.split('\n')]

# unisce righe spezzate in paragrafi: un paragrafo finisce quando la riga successiva
# inizia una nuova sezione nota o quando c'e' una riga vuota
section_re = re.compile(r'^(\d{1,2})\.(\d{1,2})\.\s*(.+)$')

paragraphs = []
buf = []
def flush():
    global buf
    s = ' '.join(x.strip() for x in buf).strip()
    if s:
        paragraphs.append(s)
    buf = []

for raw in lines:
    l = raw.strip()
    if not l:
        flush()
        continue
    m = section_re.match(l)
    if m:
        flush()
        paragraphs.append(('SECTION', m.group(1), m.group(2), m.group(3).strip()))
        continue
    # nuova parola chiave o heading numerato tipo "1. Coraggio"
    m2 = re.match(r'^(\d{1,2})\.\s+([A-ZÀ-Ü][^\n]{1,40})$', l)
    if m2 and not re.search(r'[.,;:]$', l):
        flush()
        paragraphs.append(('KEY', m2.group(1), m2.group(2).strip()))
        continue
    buf.append(l)
flush()

json.dump(paragraphs, open('paragrafi.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('paragrafi:', len(paragraphs))
print('sezioni:', sum(1 for p in paragraphs if isinstance(p, list) and p[0] == 'SECTION'))
