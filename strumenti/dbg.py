import re
s = open('dati.js', encoding='utf-8').read()
i = s.find('Dal Discorso di Papa Francesco durante la Veglia')
frag = s[i:i + 260]
print(repr(frag))
m = re.match(r'^((?:Dal|Dalla|Dall\u2019|Dai)\s[^\u201c\u00ab]{5,320}?)\s*[\u201c\u00ab]', frag, re.S)
print('match:', bool(m), m.group(1) if m else '')
