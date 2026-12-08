/* Controllo sintattico del foglio di stile del sito (richiede css-tree) */
const fs = require('fs');
const path = require('path');
const csstree = require('css-tree');

const file = path.join(__dirname, '..', 'sito', 'stile.css');
const css = fs.readFileSync(file, 'utf8');
let errori = 0;
const ast = csstree.parse(css, {
  positions: true,
  onParseError(e) {
    errori++;
    console.log('ERRORE ' + e.message + ' (offset ' + e.offset + ')');
  }
});
let regole = 0;
csstree.walk(ast, { visit: 'Rule', enter() { regole++; } });
const graffe = [(css.match(/{/g) || []).length, (css.match(/}/g) || []).length];
console.log('regole: ' + regole + ' · graffe: ' + graffe[0] + '/' + graffe[1] + ' · errori: ' + errori);
process.exit(errori ? 1 : 0);
