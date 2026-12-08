/* Controllo di qualità dei contenuti in sito/dati.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const codice = fs.readFileSync(path.join(__dirname, '..', 'sito', 'dati.js'), 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(codice, sandbox);
const D = sandbox.window.SPERANZA;

const problemi = [];
const somma = (f) => D.parole.reduce((t, p) => t + f(p), 0);

D.parole.forEach((p) => {
  if (!p.orizzonte.length) problemi.push(p.n + ' senza orizzonte');
  if (!p.domande.length) problemi.push(p.n + ' senza domande');
  if (!p.bibbia.riferimento) problemi.push(p.n + ' senza riferimento biblico');
  if (!p.bibbia.citazione.length) problemi.push(p.n + ' senza testo biblico');
  p.musica.forEach((m) => {
    if (!m.analisi || m.analisi.length < 80) problemi.push(p.n + ' brano senza analisi: ' + m.titolo);
  });
  p.arte.concat(p.cinema).forEach((o) => {
    if (!o.titolo) problemi.push(p.n + ' opera senza titolo');
    if (o.testo.length < 40) problemi.push(p.n + ' opera con descrizione minima: ' + o.titolo);
  });
  p.libri.forEach((l) => {
    if (!l.autore || !l.titolo) problemi.push(p.n + ' libro incompleto');
  });
});

const vietati = ['Giubileo', 'giubilare', 'Porta Santa', 'indulgenz', 'Anno Santo', 'liturgi', 'sacrament'];
const testo = JSON.stringify(D);
const trovati = vietati.filter((v) => testo.indexOf(v) !== -1);

console.log('parole: ' + D.parole.length +
  ' · canzoni: ' + somma((p) => p.musica.length) +
  ' · libri: ' + somma((p) => p.libri.length) +
  ' · arte: ' + somma((p) => p.arte.length) +
  ' · film: ' + somma((p) => p.cinema.length) +
  ' · testimonianze: ' + somma((p) => (p.testimonianza.url ? 1 : 0)) +
  ' · laboratori: ' + somma((p) => (p.laboratorio ? 1 : 0)));
console.log('termini da rimuovere trovati: ' + (trovati.length ? trovati.join(', ') : 'nessuno'));
if (problemi.length) {
  console.log('anomalie (' + problemi.length + '):');
  problemi.forEach((x) => console.log(' - ' + x));
} else {
  console.log('anomalie: nessuna');
}
process.exit(problemi.length || trovati.length ? 1 : 0);
