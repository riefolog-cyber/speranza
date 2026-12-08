import pymupdf, sys

d = pymupdf.open('Sussidio-CEI_integrale_online.pdf')
out = []
for pno in [11, 12, 13, 19, 20, 21, 22, 60, 61]:
    p = d[pno]
    out.append('### PAGINA %d' % (pno + 1))
    for b in p.get_text('blocks'):
        x0, y0, x1, y1, txt = b[0], b[1], b[2], b[3], b[4]
        out.append('%4d %4d %4d %4d | %s' % (x0, y0, x1, y1, ' '.join(txt.split())[:90]))
open('o3.txt', 'w', encoding='utf-8').write('\n'.join(out))
print('ok')
