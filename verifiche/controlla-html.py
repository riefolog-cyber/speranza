import re
import collections

html = open('../sito/index.html', encoding='utf-8').read()
for tag in ['section', 'div', 'main', 'aside', 'header', 'footer', 'figure', 'button', 'a', 'ul', 'li', 'p', 'article']:
    aperti = len(re.findall(r'<' + tag + r'[ >]', html))
    chiusi = len(re.findall(r'</' + tag + r'>', html))
    print('%-8s %3d/%3d %s' % (tag, aperti, chiusi, 'OK' if aperti == chiusi else 'DIFF'))

ids = re.findall(r'id="([^"]+)"', html)
dup = [k for k, v in collections.Counter(ids).items() if v > 1]
print('id duplicati:', dup or 'nessuno')
print('href interni senza target:', [h for h in re.findall(r'href="#([^"]+)"', html) if h not in ids] or 'nessuno')
