# Speranza · Dodici parole per abitare il futuro

[![Pubblica il sito su GitHub Pages](https://github.com/riefolog-cyber/speranza/actions/workflows/pubblica-pages.yml/badge.svg)](https://github.com/riefolog-cyber/speranza/actions/workflows/pubblica-pages.yml)

**🌐 Online: <https://riefolog-cyber.github.io/speranza/>**

Sito web interattivo a tema **speranza**, costruito rielaborando i contenuti del sussidio
per giovani *Pellegrini di speranza* (Conferenza Episcopale Italiana, 2024) e trasformandoli
in un percorso autonomo e generale sul tema.

**A cura del prof. Riefolo Giovanni, docente IRC al Ferraris Fermi di Verona**

## Come aprirlo

Nessuna installazione, nessun server: apri con un doppio clic

```
sito/index.html
```

Funziona anche offline (nessun font o script esterno, i dati sono in `sito/dati.js`).

## Cosa contiene

- **Hero** con il tema, la citazione del Salmo 27,14 e i numeri del percorso.
- **Che cosa è la speranza**: tre testi introduttivi, quattro voci «non è» (non ottimismo,
  non attesa passiva, non illusione, non solitaria) e i tre passi per usare il sito.
- **Bussola della speranza**: quiz di cinque domande che consiglia da quale parola ripartire.
- **Tre attività interattive**: il gioco *Speranza o illusione?* (dieci affermazioni da
  classificare, con spiegazione e punteggio), *Un minuto di silenzio* (respirazione guidata
  con cerchio animato e domanda finale) e *La mia costellazione* (si scelgono tre parole e
  nasce una mappa personale, salvabile nel diario).
- **Le dodici parole**: dodici schede in tre movimenti
  (Mettersi in cammino · Attraversare la soglia · Ricominciare), con ricerca, filtri,
  contatore delle parole esplorate e costellazione di avanzamento.
- **Pannello di una parola** con dieci stanze: Sguardo, Domande, Parola (testo biblico e
  commento), Testimonianza, Musica, Libri, Arte, Cinema, Laboratorio, Parola del Papa.
  Da qui si può eleggere la **parola guida**, che compare in copertina con una domanda del giorno.
- **Biblioteca, playlist e schermi**: 33 canzoni, 23 libri, 29 film e 28 opere d'arte
  raccolti e filtrabili.
- **Diario della speranza**: voci multiple con data, ora e **emozione** (fiducia, gratitudine,
  desiderio, fatica, paura), domanda del giorno, eliminazione delle singole voci ed
  esportazione in `.txt`.
- **Due atmosfere**: "notte" (predefinita) e "alba", con preferenza memorizzata.

Interazioni: cielo stellato animato su canvas, ricerca e filtri, quiz, tre attività (gioco,
respirazione guidata, costellazione personale), pannello laterale con schede, spunta delle
domande, parola guida in copertina, diario con emozioni, progresso salvato in `localStorage`,
tema chiaro/scuro, navigazione da tastiera (frecce per cambiare parola, `Esc` per chiudere),
link diretti `#parola-1` … `#parola-12`.

## Cosa è stato tolto

- **Tutta la sezione delle preghiere e delle celebrazioni** (schemi liturgici, riti
  penitenziali, formulari, orazioni, letture liturgiche).
- **Ogni riferimento puntuale al Giubileo 2025**: indizione, Periodo giubilare, Porta Santa,
  indulgenza, Anno Santo, date dell'anno giubilare, riferimenti a Roma come meta.
- Le domande e i testi che parlavano in modo tecnico di sacramento della riconciliazione
  sono stati riformulati in chiave umana (perdono dato e ricevuto).

Controllo automatico: nei dati finali le occorrenze di *Giubileo*, *giubilare*,
*Porta Santa*, *indulgenza*, *liturgia*, *sacramento* sono **zero**.

## Cosa è stato valorizzato

- Le **dodici parole-chiave** del sussidio, con i loro dieci livelli di approfondimento.
- **Orizzonti tematici** riscritti per essere leggibili fuori dal contesto giubilare,
  mantenendo le immagini originali (il cuore oltre l'ostacolo, il varco, il chicco di grano).
- **Testimonianze** con link ai materiali originali.
- **Musica** con titolo, artista, anno e l'analisi del testo (i testi delle canzoni non sono
  riprodotti integralmente per ragioni di diritti).
- **Libri, arte, cinema** con descrizioni e, dove presenti, brevi estratti.
- **Laboratori** di gruppo con obiettivo, premessa, azione, riflessione.
- Nuovi contenuti di raccordo: i tre movimenti, le quattro voci «non è», la bussola,
  il diario, la biblioteca.

## Struttura del progetto

```
sito/                     il sito (da aprire: index.html)
  index.html              struttura e sezioni
  stile.css               sistema grafico, due atmosfere, responsive, stampa
  app.js                  interazioni (nessuna dipendenza)
  dati.js                 contenuti in forma di dati (generato)
strumenti/                pipeline di estrazione e curatela dei contenuti
  parse.py                testo grezzo dal PDF
  extract2.py             blocchi con posizione (pagine a due colonne)
  build2.py               ricostruzione delle sezioni per parola
  curate.py               pulizia, de-giubileizzazione, testi curati, generazione di sito/dati.js
  estratto.txt, paragrafi.json, blocchi.json, contenuti2.json   passaggi intermedi
  build_contenuti.py, dump_*.py, check_*.py, valida*.py         strumenti di ispezione
verifiche/
  test-smoke.js           test dell'interfaccia con jsdom (24 controlli)
  controlla-css.js        controllo sintattico di stile.css con css-tree
  controlla-html.py       controllo di bilanciamento tag e id in index.html
  controlla-dati.js       controllo di qualità dei contenuti di dati.js
  package.json            dipendenze di sviluppo (jsdom, css-tree)
ux-evidence/finale-1440/  screenshot e report della verifica visiva (Chrome headless)
```

## Rigenerare i contenuti

Dalla cartella `strumenti/`:

```
python extract2.py     # PDF -> blocchi.json
python build2.py       # blocchi.json -> contenuti2.json
python curate.py       # contenuti2.json -> ../sito/dati.js
```

Dalla cartella `verifiche/`, dopo `npm install`:

```
npm test            # test dell'interfaccia (24 controlli)
npm run css         # controllo sintattico del foglio di stile
node controlla-dati.js   # controllo di qualità dei contenuti
python controlla-html.py # controllo della struttura HTML
```

## Pubblicare online

Il sito è composto solo da file statici (`sito/index.html`, `stile.css`, `app.js`, `dati.js`):
non serve alcun server, database o compilazione. Due strade possibili.

### GitHub Pages (consigliata)

Il repository è già configurato: **ogni `git push` su `main` ripubblica il sito**.

```
git add .
git commit -m "Descrizione della modifica"
git push
```

Il workflow `.github/workflows/pubblica-pages.yml` pubblica la sola cartella `sito/` a ogni
push su `main`; l'indirizzo è `https://riefolog-cyber.github.io/speranza/` (primo deploy:
1-2 minuti, poi pochi secondi).

Per un **dominio personalizzato**: **Settings → Pages → Custom domain** e un record `CNAME`
dal provider del dominio.

Per **rifare il repository da zero**:

1. Crea un repository pubblico e carica il progetto:

   ```
   git init
   git add .
   git commit -m "Percorso sulla speranza"
   git branch -M main
   git remote add origin https://github.com/UTENTE/REPO.git
   git push -u origin main
   ```

2. Nel repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Il progetto resta completo nel repository (pipeline in `strumenti/`, test in `verifiche/`), ma
online finisce solo il sito: nessun file di lavoro viene pubblicato. Tutti i collegamenti sono
relativi, quindi il sito funziona sia in radice sia in sottocartella (`/REPO/`).

### Render (static site)

1. Crea un account su Render e collega il repository GitHub (funziona anche con repo privati).
2. **New → Static Site**, imposta:
   - **Root Directory**: `sito`
   - **Build Command**: (vuoto)
   - **Publish Directory**: `.` (oppure `sito` se la root directory è il repository)
3. Deploy: ottieni un indirizzo `https://nome.onrender.com`, con HTTPS e CDN inclusi.

## Sviluppo locale

Per vedere il sito con un server locale (utile se in futuro aggiungerai `fetch` o moduli ES):

```
cd sito
python -m http.server 8000
```

poi apri `http://localhost:8000/`.

## Note

- I dati personali (parole esplorate, domande spuntate, diario, atmosfera) restano nel
  `localStorage` del browser: nessun dato viene inviato altrove.
- Il progetto è una rielaborazione editoriale a scopo divulgativo: le citazioni di opere,
  canzoni e film sono brevi e accompagnate dall'indicazione della fonte.
