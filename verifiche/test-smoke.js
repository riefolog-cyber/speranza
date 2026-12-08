/* Verifica automatica dell'interfaccia con jsdom */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(path.join(__dirname, '..', 'sito', 'index.html'), 'utf8');
const dati = fs.readFileSync(path.join(__dirname, '..', 'sito', 'dati.js'), 'utf8');
const app = fs.readFileSync(path.join(__dirname, '..', 'sito', 'app.js'), 'utf8');

const dom = new JSDOM(html, {
  url: 'https://esempio.local/index.html',
  runScripts: 'outside-only',
  pretendToBeVisual: true
});
const { window } = dom;

const errori = [];
window.addEventListener('error', (e) => errori.push('window error: ' + e.message));

window.eval(dati);
window.eval(app);

const $ = (sel) => window.document.querySelector(sel);
const $$ = (sel) => Array.from(window.document.querySelectorAll(sel));
const prove = [];
function verifica(nome, condizione, extra) {
  prove.push({ nome, ok: !!condizione, extra: extra || '' });
}

// --- contenuti statici
verifica('intro: 3 blocchi', $$('#intro-griglia .intro-blocco').length === 3, String($$('#intro-griglia .intro-blocco').length));
verifica('non è: 4 voci', $$('#non-e .non-e-voce').length === 4);
verifica('come si usa: 3 passi', $$('#come .come-passo').length === 3);
verifica('chips movimenti: 4', $$('#chip-filtri .chip').length === 4);
verifica('carte: 12', $$('#movimenti .carta').length === 12, String($$('#movimenti .carta').length));
verifica('costellazione: 12 stelle', $$('#costellazione .stella').length === 12);
verifica('titoli movimenti: 3', $$('#movimenti .movimento').length === 3);

// --- bussola
verifica('bussola: prima domanda', !!$('.bussola-domanda'));
verifica('bussola: 4 opzioni', $$('.bussola-opzione').length === 4);
$$('.bussola-opzione')[0].click();

// --- pannello parola
$$('#movimenti .carta')[0].click();
verifica('pannello aperto', $('#pannello').hidden === false);
verifica('pannello: titolo Coraggio', $('#pannello-titolo') && $('#pannello-titolo').textContent === 'Coraggio');
const tabs = $$('.tab');
verifica('pannello: schede multiple', tabs.length >= 6, String(tabs.length));
verifica('pannello: badge presente', !!$('#badge-esplorata'));
$('#badge-esplorata').click();
verifica('progresso aggiornato', $('#progresso-num').textContent === '1/12', $('#progresso-num').textContent);

// tab musicale
const tabMusica = $$('.tab').find((t) => t.getAttribute('data-tab') === 'musica');
if (tabMusica) {
  tabMusica.click();
  verifica('tab musica: brani', $$('#tab-corpo details').length >= 2, String($$('#tab-corpo details').length));
} else {
  verifica('tab musica presente', false);
}

// navigazione successiva
$('#pannello-successiva').click();
verifica('parola successiva = Abito', $('#pannello-titolo').textContent === 'Abito', $('#pannello-titolo').textContent);
$('#pannello-chiudi').click();
verifica('pannello chiuso', $('#pannello').hidden === true);

// --- biblioteca
verifica('biblioteca: tab 4', $$('#biblio-tabs .chip').length === 4);
verifica('biblioteca: voci playlist', $$('#biblio-lista .biblio-voce').length >= 10, String($$('#biblio-lista .biblio-voce').length));
const tabLibri = $$('#biblio-tabs .chip').find((c) => c.getAttribute('data-biblio') === 'libri');
tabLibri.click();
verifica('biblioteca: voci libri', $$('#biblio-lista .biblio-voce').length >= 10, String($$('#biblio-lista .biblio-voce').length));

// --- ricerca
const cerca = $('#cerca');
cerca.value = 'coraggio';
cerca.dispatchEvent(new window.Event('input', { bubbles: true }));
verifica('ricerca filtra le carte', $$('#movimenti .carta').length === 1, String($$('#movimenti .carta').length));
cerca.value = '';
cerca.dispatchEvent(new window.Event('input', { bubbles: true }));

// --- diario
const area = $('#diario-testo');
area.value = 'Oggi la speranza ha la forma di una telefonata.';
area.dispatchEvent(new window.Event('input', { bubbles: true }));
verifica('domanda del diario', !!$('#diario-domanda .domanda'));

// --- tema
const tema = $('#tema');
tema.click();
verifica('tema alba', window.document.documentElement.getAttribute('data-tema') === 'alba');
tema.click();
verifica('tema notte', window.document.documentElement.getAttribute('data-tema') === 'notte');

// --- esito
const falliti = prove.filter((p) => !p.ok);
prove.forEach((p) => console.log((p.ok ? 'OK   ' : 'FAIL ') + p.nome + (p.extra ? ' → ' + p.extra : '')));
if (errori.length) {
  console.log('\nErrori runtime:');
  errori.forEach((e) => console.log(' - ' + e));
}
console.log('\nRisultato: ' + (prove.length - falliti.length) + '/' + prove.length + ' prove superate');
process.exit(falliti.length || errori.length ? 1 : 0);
