import json, re

RAW = json.load(open('contenuti2.json', encoding='utf-8'))['parole']

RUN = re.compile(r'V\. I tre momenti[^|]*|Pellegrinaggio e Professione di Fede|Porta Santa(?=\s*$)')

def dehyph(t):
    if not t:
        return t
    prev = None
    while prev != t:
        prev = t
        t = re.sub(r'([a-zà-ù’\'])- ([a-zà-ù])', r'\1\2', t)
    return t

def clean(t):
    if not t:
        return t
    t = t.replace('\u00ad', '')
    for k, v in TYPO.items():
        t = t.replace(k, v)
    t = RUN.sub('', t)
    t = re.sub(r'\s+', ' ', t).strip(' |')
    t = dehyph(t)
    t = t.replace('Ecco il richiamo alla soglia della Porta Santa. ', '')
    t = t.replace('Porta Santa', 'soglia')
    t = t.replace('Veglia di preghiera della', 'Veglia con i giovani della')
    t = t.replace('Veglia di preghiera', 'Veglia')
    t = re.sub(r'\s+([,.;:!?])', r'\1', t)
    return t.strip()

def clean_list(ls):
    out = []
    for x in ls:
        x = clean(x)
        if x and x not in out:
            out.append(x)
    return out


PR = {}
PR[1] = {
 'nome': 'Coraggio', 'tag': 'Il primo passo',
 'essenza': 'Non è assenza di paura: è il cuore che decide di muoversi lo stesso.',
 'orizzonte': [
  "Coraggio è il soffio vitale, lo slancio prima della corsa: la forza che lo starter lascia nelle gambe un attimo prima della partenza. Coraggio indica l’agire col cuore, il compiere il primo passo di un percorso, perché vuol dire portare in avanti, gettare il cuore oltre l’ostacolo, lasciarsi condurre dal desiderio e quindi dallo sguardo. È un atteggiamento che riguarda la prospettiva, il motivo che ti spinge a metterti in cammino: ha a che fare con le motivazioni che muovono la vita.",
  "Ogni cammino è la più grande metafora del cambiamento: ti metti in moto perché cambi la tua posizione iniziale, perché ti pensi in modo diverso. E per ripensarti rispetto a te stesso e agli altri ci vuole coraggio: lo fai quando capisci che la posizione in cui sei non ti basta più. La speranza comincia esattamente lì, in quel primo passo compiuto mentre le gambe tremano.",
 ],
}
PR[2] = {
 'nome': 'Abito', 'tag': 'Ciò che mostri',
 'essenza': 'L’abito rivela o nasconde: la domanda vera è di cosa hai bisogno per sentirti te stesso.',
 'orizzonte': [
  "Abito è quello che usiamo per definirci: la scelta accurata di una «maschera» che condiziona lo sguardo degli altri, il modo per nasconderci o per uscire allo scoperto. Sempre di più l’outfit esprime quello che sei, manifesta la tua unicità, e dice che il corpo non è qualcosa di aggiunto alla personalità: quello che siamo è definito anche dal modo in cui scegliamo di mostrarci.",
  "L’abito è il modo di comunicare con il mondo come siamo, e rivela come spesso le maschere — o il semplice voler apparire — indeboliscano la propria identità. È necessario spogliare questa dimensione dagli artifici che non danno ragione di sé, mantenendo quelli che diventano vie d’accesso per l’interiorità. L’essenziale non è ciò che devo mettermi addosso, ma ciò di cui devo rivestire la mia esistenza: cercare l’abito giusto implica il definire dove abito, il sentirmi a casa anche per strada, il riuscire a ritrovarmi nel mio essere pur trovandomi lontano da casa.",
 ],
}


PR[3] = {
 'nome': 'Senso e Con-senso', 'tag': 'Il cammino condiviso',
 'essenza': 'Il senso non si trova da soli: si riconosce nei passi di chi cammina accanto.',
 'orizzonte': [
  "Senso e con-senso: il senso della strada, come quello della vita, è di ri-trovare gli altri, di cercare vie da percorrere insieme, condividendo passi e ragioni per camminare. Nonostante le diverse provenienze e le differenze che ci distinguono, è possibile vivere una relazione piena, in cui ci si sappia accogliere reciprocamente e si trovino soluzioni che aiutino ciascuno a scorgere il proprio posto, la propria strada.",
  "È una questione di fede che fa passare dall’adesione personale a un progetto più grande, al riconoscere gli altri che si incontrano prima, davanti, accanto a noi. Il cammino implica sempre una scelta condivisibile e condivisa: il senso non si cerca in solitaria, impegna ad incontrare e a riconoscere l’altro nei volti e nelle vite di chi ci sta accanto. La speranza, del resto, è sempre una faccenda plurale: si tiene in piedi insieme.",
 ],
}
PR[4] = {
 'nome': 'Popolo', 'tag': 'Nessuno escluso',
 'essenza': 'La speranza non è mai un affare privato: è la promessa che tiene insieme un «noi».',
 'orizzonte': [
  "Popolo: siamo un popolo di viandanti, come Israele in cammino verso la terra promessa, come la prima comunità cristiana che, partendo dall’incontro con gli apostoli, si ritrova a pensarsi come un «noi», dove la chiamata di ciascuno è vissuta dentro un’appartenenza comune e reciproca.",
  "Essere in cammino come popolo significa bandire dalla nostra prassi ogni tipo di delega e impegnarsi in una costante pratica educativa, che aiuti tutti a crescere verso la meta della vita piena. L’essere popolo non esclude nessuno: «popolo» è un collettivo, è parola inclusiva, che si esprime al singolare ma dice il concetto di essere tanti in un intero, in un unico corpo.",
 ],
}
PR[5] = {
 'nome': 'Soglia', 'tag': 'Il varco',
 'essenza': 'Ogni passaggio decisivo chiede di stare un attimo sulla soglia: è lì che nasce il desiderio.',
 'orizzonte': [
  "Soglia è il luogo dell’agnizione, del riconoscimento, dell’attimo breve dell’esitazione che, una volta vinta, permette l’incontro. Vivere l’esperienza della soglia significa ammettere che la vita è costituita da passaggi: sono le risposte che diamo ai vari appelli della vita, che ci spingono a maturare il desiderio, la curiosità di scoprire noi stessi rispetto alla crescita e all’andare incontro al futuro.",
  "La soglia rappresenta un varco che può separarci dagli altri, dalle cose, dalle situazioni, per le paure che ci pervadono; ma quel confine, nel rispetto della libertà personale altrui, si può attraversare, divenendo un’occasione per celebrare l’incontro e incrociare la novità. Queste soglie suggeriscono al cuore di chi cresce chi e che cosa si vuole diventare, percependo i limiti e le fragilità non come porte sbarrate, ma come occasioni di arricchimento e maturazione.",
 ],
}

PR[6] = {
 'nome': 'Libertà e Responsabilità', 'tag': 'Essere risposta',
 'essenza': 'Liberi non è fare ciò che si vuole: è rispondere con la vita a una chiamata.',
 'orizzonte': [
  "Libertà è il sentiero che scegli di percorrere senza condizionamenti: la bellezza di attraversare la vita per una via inesplorata, inedita, che diviene la tua. È l’espressione di un’esistenza alta, capace di rispondere a una chiamata con la leggerezza che caratterizza il saggio; è l’atteggiamento di essere una risposta più che dare risposte, di esercitare il buono nell’essere compito.",
  "Si tratta di allenare il cuore e la volontà a essere liberi da sé stessi, da ogni sospetto di egoismo, dalla smania di possedere e di avere tutto sotto controllo, per aprirsi al bene da trovare attorno a sé. Solo dentro la logica dell’amore le norme della vita si possono leggere non come percorsi stringenti ma come indicazioni e segnali dentro cui trovare la propria forma originaria. L’attenzione educativa tra adulti, giovani e ragazzi sta nell’aiutare questi ultimi a trovare la propria posizione nel mondo, svincolandosi dalla tentazione che ci spinge a legarli.",
 ],
}
PR[7] = {
 'nome': 'Scoperta', 'tag': 'Meraviglia',
 'essenza': 'Chi si meraviglia crede che ci sia ancora qualcosa da trovare: la curiosità è una forma di speranza.',
 'orizzonte': [
  "Scoperta è l’ardore della curiosità che ti porta ad esplorare territori nuovi: la ricerca dell’inedito, l’abbandonare la certezza del conosciuto — non per rinnegarlo, ma per completarlo con la novità. È la bellezza che spinge il bambino a meravigliarsi del mondo, l’occasione di ardere per qualcosa di inaspettato.",
  "La scoperta è la trovata della mente e del cuore; scoperta sono tutte quelle aperture della vita che aiutano a trovare soluzioni, a scoprire vocazioni. Ogni scoperta si prepara attraverso lo studio, la ricerca, l’allenamento alla creatività e alla meraviglia: è l’esercizio di riconoscere Dio oltre me e, nello stesso tempo, dentro di me.",
 ],
}
PR[8] = {
 'nome': 'Gioia piena', 'tag': 'Fecondità',
 'essenza': 'La gioia piena non è euforia: è l’amore che si spende e porta frutto, anche nella fatica.',
 'orizzonte': [
  "Gioia piena è la garanzia dell’amore che si spende: la fecondità del chicco caduto nella terra buona, che muore per generare il nuovo frutto; la grazia del donarsi. La gioia è sempre a portata di mano, non è mai distante da te, ed è una storia di fecondità nonostante le avversità, le contraddizioni e le sconfitte in cui siamo immersi.",
  "La gioia è quotidiana, e non riguarda semplicemente il benessere psicofisico: accompagna le scelte anche nella fatica e nel sacrificio. È soprattutto la ragione del cuore che si sente leggero, che non appesantisce gli altri né se stesso, ma vive la semplicità e l’umiltà dell’essere dentro le cose.",
 ],
}
PR[9] = {
 'nome': 'Riscatto', 'tag': 'Ricominciare',
 'essenza': 'Non sei il tuo fallimento: sei la possibilità che ti viene offerta dopo di esso.',
 'orizzonte': [
  "Riscatto è il riconoscimento della propria fragilità, che non va combattuta ma accompagnata, lavata, come si cura una ferita. Ogni persona, in alcuni momenti della vita, incontra una svolta, l’esperienza del riscatto: quando ci si sente amati oltremisura e senza condizioni, e si smette di fermarsi a contemplare le proprie debolezze per riconoscere con verità le prigioni della vita e ciò che invece libera e salva.",
  "Solo un cuore libero si lascia prendere per mano e rimettere in piedi; solo nell’ottica del dono si comprende la gratuità di un incontro e di un amore a prescindere; solo nel sentirsi amati è possibile andare oltre sé stessi e riconoscere quei talenti che, diventati frutti, ci rendono belli, buoni e capaci. Sei fatto per amare e non per identificarti con il tuo fallimento: la tua vita è generativa nonostante le esperienze di «orfanezza» che potrai attraversare.",
 ],
}



PR[10] = {
 'nome': 'Coscienza', 'tag': 'Il silenzio che illumina',
 'essenza': 'Guardarsi dentro senza paura è ciò che rende possibile un passo nuovo.',
 'orizzonte': [
  "Coscienza è la capacità di fare silenzio e di guardarsi dentro: il momento di quiete nel frastuono del mondo, l’attimo in cui rileggi la tua storia e riconosci che non tutte le frecce sono andate a segno. È il momento in cui finalmente ti riconosci come un essere fragile.",
  "La coscienza è il ritornare a sé stessi per ritrovare la strada: non è solo il luogo per eccellenza dove si sviluppa il pensiero e l’agire morale, ma la consapevolezza di essere in relazione con il Padre, con gli altri e con sé stessi. La conoscenza ha a che fare con le verità — non con quelle «supreme», ma con il tuo io più vivo e più vero: sei vero perché vivo, sei vero per come vivi e sei vero se il tuo cuore è una sorgente di vita e di amore. La coscienza fa i conti con tutti quei bersagli mancati che chiamiamo peccato, ma anche con tutte le nostre spinte di felicità e pienezza che accompagnano il cammino.",
 ],
}
PR[11] = {
 'nome': 'Promessa', 'tag': 'Il futuro affidato',
 'essenza': 'Promettere è far crescere: scegliere oggi ciò che domani potrà fiorire.',
 'orizzonte': [
  "Promessa è la fedeltà: quella che si giurano gli innamorati ubriachi d’amore, quella che giura Dio, l’innamorato per eccellenza. È costruire oggi, anche senza risultati immediati, con la speranza che domani potrà essere migliore. Promessa è promittere, alla lettera «far crescere»: è dare la vita.",
  "Promessa è il vedersi sempre in avanti, è ammettere che la vita è un mistero — un segreto: Dio, gli altri, io stesso. Promessa vuol dire intendere la vita non come dominio, non come possesso, ma come futuro da incontrare. Gli sposi sono sempre promessi, si devono sempre cercare; anche il figlio, per i genitori, è sempre un segreto da accogliere, aspettare e accompagnare. Le stesse ferite che tradiscono la promessa, i passi falsi che ingombrano la strada, possono diventare vie: se vissute alla luce della promessa, anziché rallentare il cammino possono farlo riprendere.",
 ],
}
PR[12] = {
 'nome': 'Abbraccio', 'tag': 'Tu esisti',
 'essenza': 'L’abbraccio è il gesto più semplice e più radicale: dire all’altro che c’è.',
 'orizzonte': [
  "Abbraccio è il gesto che chiude un cammino e ne apre un altro: il naufragare dolce, la testimonianza di una presenza viva che accoglie, cura, lenisce. È il lasciar perdere la fatica del cammino e il perdersi nel tu, il raccontare con un gesto l’importanza dell’esserci dell’altro; è la rivelazione dell’altro che mi accoglie così come sono e che io accolgo così com’è: è dire «tu esisti».",
  "L’abbraccio non ingloba l’altro dentro le proprie visuali o condizioni, ma accoglie il tu come irriducibile all’io. Come l’abbraccio di Dio con il suo popolo ogni volta che ristabilisce l’alleanza, così questo gesto concreto e di vicinanza sostiene la volontà di ciascuno a migliorarsi, a emergere dalle proprie fragilità e pochezze. Ci si abbraccia perché ci si sente accompagnati nel cammino della vita: è il contatto con la grazia, che è Dio, ma che è anche l’altro per me.",
 ],
}


MOVIMENTI = [
 {'titolo': 'Mettersi in cammino', 'sottotitolo': 'Le parole del partire',
  'descrizione': 'Prima di sperare bisogna muoversi: il coraggio del primo passo, ciò che portiamo con noi, il senso da cercare insieme, la bellezza e la fatica di essere popolo.',
  'parole': [1, 2, 3, 4]},
 {'titolo': 'Attraversare la soglia', 'sottotitolo': 'Le parole del passaggio',
  'descrizione': 'Ogni crescita ha un varco: attraversarlo chiede libertà e responsabilità, la curiosità di scoprire e la capacità di lasciarsi sorprendere dalla gioia.',
  'parole': [5, 6, 7, 8]},
 {'titolo': 'Ricominciare', 'sottotitolo': 'Le parole della rinascita',
  'descrizione': 'Dopo il passaggio si torna cambiati: coscienza, riscatto, promessa e abbraccio sono le parole con cui la speranza entra nella vita di ogni giorno.',
  'parole': [9, 10, 11, 12]},
]

FIX_DOMANDE = {
 'Nel pellegrinaggio, l’abito, come l’equipaggiamento, deve essere un esercizio di essenzialità. Riesci a vivere nell’essenziale?':
   'Quando ti metti in viaggio, l’abito e l’equipaggiamento diventano un esercizio di essenzialità. Riesci a vivere nell’essenziale?',
 'Hai sperimentato il perdono dato o ricevuto? Come ti senti dopo aver vissuto il sacramento della riconciliazione?':
   'Hai sperimentato il perdono dato o ricevuto? Come ti sei sentito dopo?',
 'Ti senti amato oltremisura e oltremodo nel sacramento della riconciliazione? O lo vivi come un peso?':
   'Ti senti amato oltremisura, o fai fatica a credere di essere amato così?',
 'Ti piace viaggiare da solo? O piuttosto ritieni che i viaggi e più che mai i “pellegrinaggi” siano esperienze da condividere con altre persone?':
   'Ti piace viaggiare da solo o ritieni che i viaggi siano esperienze da condividere con altre persone?',
 '“Ci si abbraccia perché ci si sente accompagnati nel cammino della vita”: quali abbracci ti hanno restituito alla vita nel tuo cammino passato?':
   '«Ci si abbraccia perché ci si sente accompagnati nel cammino della vita»: quali abbracci ti hanno restituito alla vita?',
 '«Si vorrebbe essere un balsamo per molte ferite» (conclusione del Diario di Etty Hillesum): alla fine di questo pellegrinaggio ti torna in mente qualcuno per cui essere un balsamo che allevia le ferite?':
   '«Si vorrebbe essere un balsamo per molte ferite» (Etty Hillesum): in questo momento ti torna in mente qualcuno per cui essere un balsamo che allevia le ferite?',
}

MOV_OF = {}
for i, m in enumerate(MOVIMENTI):
    for p in m['parole']:
        MOV_OF[p] = i

MINOR = ['di', 'a', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra', 'il', 'lo', 'la', 'i',
         'gli', 'le', 'e', 'ed', 'o', 'al', 'alla', 'della', 'dei', 'del', 'nel', 'the',
         'of', 'to', 'and', 'my', 'un', 'una']
def title_it(s):
    s = re.sub(r'\s+', ' ', s).strip(' .')
    if s.isupper():
        words = s.lower().split(' ')
        out = []
        for i, w in enumerate(words):
            out.append(w if (i > 0 and w in MINOR) else w.capitalize())
        s = ' '.join(out)
    return s

def split_url(t):
    m = re.search(r'(https?://\S+)', t)
    if not m:
        return t.strip(' .'), ''
    return t[:m.start()].strip(' .'), m.group(1).strip(' .,')

def split_art(t):
    pat = re.compile(r'(?:^|(?<=[.;!?»”])\s)([A-ZÀ-Ü0-9][^.;!?]{2,240}?\b\d{3,4})\s')
    marks = list(pat.finditer(t))
    if not marks:
        return [{'titolo': '', 'testo': t}]
    out = []
    for i, m in enumerate(marks):
        end = marks[i + 1].start() if i + 1 < len(marks) else len(t)
        out.append({'titolo': m.group(1).strip(), 'testo': t[m.end():end].strip()})
    pre = t[:marks[0].start()].strip()
    if pre:
        out.insert(0, {'titolo': '', 'testo': pre})
    return out

def split_film(t):
    pat = re.compile(r'(?:^|(?<=\s))([A-ZÀ-Ü0-9][^.;]{2,90}?-\s*Regia di[^.;]{2,90}?\d{4})\s')
    marks = list(pat.finditer(t))
    if not marks:
        return [{'titolo': '', 'testo': t}]
    out = []
    for i, m in enumerate(marks):
        end = marks[i + 1].start() if i + 1 < len(marks) else len(t)
        out.append({'titolo': m.group(1).strip(), 'testo': t[m.end():end].strip()})
    pre = t[:marks[0].start()].strip()
    if pre:
        out.insert(0, {'titolo': '', 'testo': pre})
    return out

def split_libro(t):
    parti = [x.strip() for x in t.split(',')]
    anno = ''
    m = re.search(r'(\d{4})\.?$', parti[-1].strip())
    if m and len(parti) > 1:
        anno = m.group(1)
        resto = re.sub(r'\s*,?\s*\d{4}\.?\s*$', '', parti[-1]).strip()
        parti = parti[:-1] + ([resto] if resto else [])
    autore = parti[0] if parti else t
    titolo = ', '.join(parti[1:]) if len(parti) > 1 else ''
    return {'autore': autore.strip(' .'), 'titolo': titolo.strip(' .,'), 'anno': anno}

def strip_artefatti(t):
    t = re.sub(r'\s*(Papa Francesco, [A-ZÀ-Ü][^,]{2,40},\s*\d{4}|Dal \w+ di Papa Francesco[^|]*)\s*$', '', t)
    return t.strip(' |')

def tidy_works(entries):
    out = []
    pending = ''
    for e in entries:
        titolo = e['titolo'].strip()
        testo = re.sub(r'\s+', ' ', e['testo']).strip()
        if not titolo and re.search(r'\b\d{3,4}$', testo) and len(testo) < 120:
            titolo, testo = testo, ''
        if not titolo and not testo:
            continue
        if not titolo:
            if out:
                out[-1]['testo'] = (out[-1]['testo'] + ' ' + testo).strip()
            else:
                pending = (pending + ' ' + testo).strip()
            continue
        out.append({'titolo': titolo, 'testo': (pending + ' ' + testo).strip() if pending else testo})
        pending = ''
    return [e for e in out if len(e['testo']) > 20 or len(e['titolo']) > 3]

def tidy_papa(entries):
    out = []
    for e in entries:
        fonte, testo = e['fonte'], e['testo']
        nuovo = bool(fonte)
        if not fonte:
            m = re.match(r'^((?:Dal|Dalla|Dall’|Dai|Papa Francesco)\b.{5,320}?\b(?:19|20)\d{2})\s*[“«]?\s*', testo, re.S)
            if m:
                fonte, testo = m.group(1).strip(' .,'), testo[m.end():]
                nuovo = True
        fonte = re.sub(r'^(Dal|Dalla|Dall’)\s*', '', fonte).strip(' .,')
        testo = testo.strip()
        if not testo:
            continue
        if not nuovo and out:
            out[-1]['testo'] = (out[-1]['testo'] + ' ' + testo).strip()
        else:
            out.append({'fonte': fonte, 'testo': testo})
    return [e for e in out if len(e['testo']) > 40]

TYPO = {'Semplicitá': 'Semplicità', 'Libertá': 'Libertà', 'Bansky': 'Banksy',
        'Pharrel Williams': 'Pharrell Williams', 'Dalla Genesi (12, -6)': 'Dalla Genesi (12, 1-6)'}


parole = []
for p in RAW:
    n = p['n']
    cur = PR[n]
    domande = []
    for d in clean_list(p['domande']):
        d = FIX_DOMANDE.get(d, d)
        if 'sacramento della riconciliazione' in d or 'pellegrinagg' in d.lower():
            continue
        if len(d) > 12 and d not in domande:
            domande.append(d)
    bib = p['bibbia']
    rif = clean(bib['riferimento'])
    com = clean_list(bib['commento'])
    if not rif and com and re.match(r'^(Dal|Dalla|Dagli|Dai)\b', com[0]) and len(com[0]) < 90:
        rif = com.pop(0)
    cit = clean_list(bib['citazione'])
    tit_test, url_test = split_url(clean(' | '.join(p['testimonianza'])))
    musica = []
    for m in p['musica']:
        t = title_it(clean(m['titolo']))
        if not t:
            continue
        if t.lower() in [x['titolo'].lower() for x in musica]:
            continue
        musica.append({'titolo': t, 'artista': clean(m['artista']).replace('Pharrel', 'Pharrell'),
                       'analisi': clean(m['analisi'])})
    libri = []
    for l in p['letteratura']:
        info = split_libro(clean(l['titolo']))
        if not info['autore']:
            continue
        libri.append({'autore': info['autore'], 'titolo': info['titolo'], 'anno': info['anno'],
                      'nota': clean(l.get('nota', '')), 'estratto': clean(l['estratto'])})
    arte = []
    for blocco in p['arte']:
        for e in split_art(clean(blocco)):
            if len(e['testo']) > 25:
                arte.append(e)
    arte = tidy_works(arte)
    film = []
    for blocco in p['cinema']:
        for e in split_film(clean(blocco)):
            if len(e['testo']) > 25:
                film.append(e)
    film = tidy_works(film)
    papa = []
    fonte_pend = ''
    for blocco in p['papa']:
        t = clean(blocco)
        if not t:
            continue
        if (len(t) < 95 and re.search(r'\d{4}', t) and ' | ' not in t
                and not re.match(r'^[“«]', t) and len(t.split()) < 16):
            fonte_pend = t
            continue
        if len(t) < 40:
            continue
        if ' | ' in t:
            fonte, _, testo = t.partition(' | ')
        else:
            fonte, testo = '', t
        fonte = re.sub(r'\s+', ' ', fonte).strip(' .') or fonte_pend
        testo = testo.strip(' .|')
        if len(testo) > 40:
            papa.append({'fonte': fonte, 'testo': testo})
        fonte_pend = ''
    papa = tidy_papa(papa)
    rif = TYPO.get(rif, rif)
    item = {
        'n': n, 'nome': cur['nome'], 'tag': cur['tag'], 'essenza': cur['essenza'],
        'movimento': MOV_OF[n], 'orizzonte': cur['orizzonte'],
        'domande': domande, 'bibbia': {'riferimento': rif, 'citazione': cit, 'commento': com},
        'testimonianza': {'titolo': tit_test, 'url': url_test},
        'musica': musica, 'libri': libri, 'arte': arte, 'cinema': film, 'papa': papa,
    }
    if 'laboratorio' in p:
        lab = {k: clean(v) for k, v in p['laboratorio'].items() if len(clean(v)) > 20}
        if lab:
            item['laboratorio'] = lab
    parole.append(item)

META = {
 'titolo': 'Speranza',
 'sottotitolo': 'Dodici parole per abitare il futuro',
 'claim': 'Un percorso interattivo tra coraggio, soglia e abbraccio',
 'citazione': {'testo': 'Spera nel Signore, sii forte, si rinsaldi il tuo cuore e spera nel Signore.',
               'fonte': 'Salmo 27,14'},
 'intro': [
  '«Tutti sperano. Nel cuore di ogni persona è racchiusa la speranza come desiderio e attesa del bene, pur non sapendo che cosa il domani porterà con sé» (Papa Francesco). La speranza non è ottimismo, non è la previsione che tutto andrà bene: è la tensione verso un bene che ancora non abbiamo e che però crediamo possibile. Per questo somiglia più a un muscolo che a un’emozione: si allena, si esercita, si perde e si ritrova.',
  'Il tempo che viviamo — incerto, veloce, attraversato da crisi, paure e disillusioni — è esattamente il tempo in cui la speranza diventa necessaria. La crisi della speranza è anche crisi di fiducia: nelle persone, nelle istituzioni, nel futuro stesso. Eppure la speranza non nasce dalle garanzie: nasce dall’incontro. Da qualcuno che ci crede prima che ci crediamo noi, da una promessa mantenuta, da una porta che si apre dove sembrava esserci un muro.',
  'Questo percorso raccoglie dodici parole che la speranza usa per farsi concreta. Non è un manuale e non chiede di essere letto dall’inizio alla fine: è una mappa. Puoi seguirla nell’ordine proposto — partire, attraversare, ricominciare — oppure aprire la parola che senti più vicina, o lasciarti orientare dalla bussola. Ogni parola offre uno sguardo, domande per la riflessione, un testo biblico, una testimonianza, una musica, un libro, un’opera d’arte, un film e un’attività da fare insieme.',
 ],
 'non_e': [
  {'titolo': 'Non è ottimismo',
   'testo': 'L’ottimismo dice che le cose andranno bene. La speranza dice che vale la pena camminare anche quando non lo sappiamo.'},
  {'titolo': 'Non è attesa passiva',
   'testo': 'Sperare non è stare fermi ad aspettare che accada qualcosa: è lavorare nel presente per un bene che ancora non si vede.'},
  {'titolo': 'Non è illusione',
   'testo': 'La speranza non ignora il dolore: lo attraversa, e rifiuta di credere che il dolore abbia l’ultima parola.'},
  {'titolo': 'Non è solitaria',
   'testo': 'Nessuno spera davvero da solo: la speranza si tiene in piedi nella forma del noi, nella cura che ci scambiamo.'},
 ],
 'come_si_usa': [
  {'passo': '01', 'titolo': 'Scegli una parola',
   'testo': 'Dodici parole, tre movimenti: mettersi in cammino, attraversare la soglia, ricominciare. Scegli quella che ti somiglia o lasciati guidare dalla bussola.'},
  {'passo': '02', 'titolo': 'Attraversala',
   'testo': 'Ogni parola ha dieci stanze: lo sguardo, le domande, il testo biblico, la testimonianza, la musica, i libri, l’arte, il cinema, la parola del Papa, il laboratorio.'},
  {'passo': '03', 'titolo': 'Tieni traccia',
   'testo': 'Segna le parole esplorate, scrivi nel diario: i tuoi appunti restano solo sul tuo dispositivo. Il percorso si costruisce passo dopo passo.'},
 ],
 'quiz': {
  'intro': 'Cinque domande per capire da dove ripartire. Non è un test: è una bussola.',
  'domande': [
   {'q': 'Che cosa ti tiene in movimento, adesso?',
    'opzioni': [['Un cambiamento che sento necessario', 1], ['Il desiderio di capire dove appartengo', 4],
                ['Qualcosa che sto scoprendo da poco', 7], ['La voglia di ricominciare da una ferita', 9]]},
   {'q': 'Quando pensi alla speranza, la immagini come…',
    'opzioni': [['Un salto da fare', 1], ['Una strada da condividere', 3],
                ['Una porta da aprire', 5], ['Una promessa mantenuta', 11]]},
   {'q': 'Che cosa ti pesa di più in questo momento?',
    'opzioni': [['Non riuscire a mostrarmi per quello che sono', 2], ['Sentirmi solo di fronte alle scelte', 4],
                ['La paura di sbagliare ancora', 9], ['Il rumore che non mi lascia pensare', 10]]},
   {'q': 'La tua idea di felicità assomiglia più a…',
    'opzioni': [['Un’attenzione a ciò che mi fa stare bene davvero', 8], ['L’esplorazione di qualcosa di nuovo', 7],
                ['La libertà di scegliere e di rispondere', 6], ['Il restare accanto a qualcuno', 12]]},
   {'q': 'Che cosa vorresti portarti a casa da questo percorso?',
    'opzioni': [['Più coraggio', 1], ['Un silenzio buono per guardarmi dentro', 10],
                ['Parole per fare promesse', 11], ['Un abbraccio che resta', 12]]},
  ],
 },
}

numeri = {'parole': len(parole),
          'musiche': sum(len(p['musica']) for p in parole),
          'libri': sum(len(p['libri']) for p in parole),
          'arte': sum(len(p['arte']) for p in parole),
          'film': sum(len(p['cinema']) for p in parole),
          'testimonianze': sum(1 for p in parole if p['testimonianza']['url'])}
META['numeri'] = numeri

dati = {'meta': META, 'movimenti': MOVIMENTI, 'parole': parole}

with open('../sito/dati.js', 'w', encoding='utf-8') as f:
    f.write('/* Dati del percorso "Speranza" - generati da curate.py */\n')
    f.write('window.SPERANZA = ')
    json.dump(dati, f, ensure_ascii=False, indent=1)
    f.write(';\n')

print('parole:', len(parole), '| numeri:', numeri)
for p in parole:
    print('%2d %-24s dom=%d mus=%d libri=%d arte=%d film=%d papa=%d lab=%s cit=%d com=%d' % (
        p['n'], p['nome'], len(p['domande']), len(p['musica']), len(p['libri']),
        len(p['arte']), len(p['cinema']), len(p['papa']), 'lab' if 'laboratorio' in p else '-',
        len(p['bibbia']['citazione']), len(p['bibbia']['commento'])))

