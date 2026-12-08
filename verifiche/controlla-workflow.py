import yaml
import sys

percorso = r'.github\workflows\pubblica-pages.yml'
with open(percorso, encoding='utf-8') as f:
    dati = yaml.safe_load(f)

passi = dati['jobs']['pubblica']['steps']
chiave_on = 'on' if 'on' in dati else True
trigger = dati.get(chiave_on)
print('nome workflow:', dati['name'])
print('trigger:', list(trigger.keys()) if isinstance(trigger, dict) else trigger)
print('permessi:', dati['permissions'])
print('passi:', [p['uses'] for p in passi if 'uses' in p])
print('percorso artefatto:', [p['with']['path'] for p in passi if 'with' in p and 'path' in p['with']])
assert any(p.get('uses', '').startswith('actions/deploy-pages') for p in passi), 'manca deploy-pages'
print('YAML valido')
