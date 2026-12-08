/* =========================================================
   Speranza · Dodici parole per abitare il futuro
   Logica dell'interfaccia: nessuna dipendenza esterna.
   ========================================================= */
(function () {
  'use strict';

  var D = window.SPERANZA;
  if (!D) return;

  var META = D.meta;
  var PAROLE = D.parole;
  var MOVIMENTI = D.movimenti;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var store = {
    leggi: function (chiave, difetto) {
      try {
        var v = window.localStorage.getItem('speranza.' + chiave);
        return v === null ? difetto : JSON.parse(v);
      } catch (e) { return difetto; }
    },
    scrivi: function (chiave, valore) {
      try { window.localStorage.setItem('speranza.' + chiave, JSON.stringify(valore)); } catch (e) {}
    }
  };

  var stato = {
    esplorate: (store.leggi('esplorate', []) || []).filter(function (n) {
      return typeof n === 'number' && n >= 1 && n <= PAROLE.length;
    }),
    tema: store.leggi('tema', 'notte'),
    movimento: 'tutti',
    ricerca: '',
    parolaAperta: null,
    tabScelta: 'sguardo',
    trigger: null
  };

  function parola(n) {
    for (var i = 0; i < PAROLE.length; i++) if (PAROLE[i].n === n) return PAROLE[i];
    return null;
  }
  function esplorata(n) { return stato.esplorate.indexOf(n) !== -1; }
  function salvaEsplorate() { store.scrivi('esplorate', stato.esplorate); }

  /* ---------------------------------------------------------
     Atmosfera (notte / alba)
     --------------------------------------------------------- */
  function applicaTema(tema) {
    stato.tema = tema === 'alba' ? 'alba' : 'notte';
    document.documentElement.setAttribute('data-tema', stato.tema);
    var icona = $('#tema-icona');
    if (icona) icona.textContent = stato.tema === 'notte' ? '☾' : '☀';
    var bottone = $('#tema');
    if (bottone) bottone.setAttribute('aria-label', stato.tema === 'notte'
      ? 'Passa all\'atmosfera alba' : 'Passa all\'atmosfera notte');
    store.scrivi('tema', stato.tema);
    if (window.__cieloRidisegna) window.__cieloRidisegna();
  }

  /* ---------------------------------------------------------
     Cielo: stelle, bruma e scie luminose
     --------------------------------------------------------- */
  function avviaCielo() {
    var tela = $('#cielo');
    if (!tela) return;
    var ctx = tela.getContext && tela.getContext('2d');
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var stelle = [];
    var meteore = [];
    var larghezza = 0, altezza = 0;

    function dimensiona() {
      larghezza = tela.clientWidth;
      altezza = tela.clientHeight;
      tela.width = Math.round(larghezza * dpr);
      tela.height = Math.round(altezza * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      creaStelle();
    }

    function creaStelle() {
      var quante = Math.min(180, Math.round((larghezza * altezza) / 9000));
      stelle = [];
      for (var i = 0; i < quante; i++) {
        stelle.push({
          x: Math.random() * larghezza,
          y: Math.random() * altezza,
          r: Math.random() * 1.5 + 0.25,
          f: Math.random() * 0.02 + 0.004,
          p: Math.random() * Math.PI * 2,
          v: Math.random() * 0.06 + 0.01
        });
      }
    }

    var tempo = 0;
    var ridotto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function disegna() {
      tempo += 1;
      ctx.clearRect(0, 0, larghezza, altezza);
      var notte = document.documentElement.getAttribute('data-tema') !== 'alba';
      var colore = notte ? '237, 239, 255' : '60, 70, 110';
      for (var i = 0; i < stelle.length; i++) {
        var s = stelle[i];
        var luce = 0.35 + Math.sin(tempo * s.f + s.p) * 0.35;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + colore + ',' + Math.max(0.05, luce) + ')';
        ctx.fill();
        if (!ridotto) {
          s.y -= s.v;
          if (s.y < -2) s.y = altezza + 2;
        }
      }
      if (!ridotto) {
        if (Math.random() < 0.006 && meteore.length < 3) {
          meteore.push({
            x: Math.random() * larghezza * 0.8,
            y: Math.random() * altezza * 0.4,
            len: 90 + Math.random() * 90,
            vita: 1
          });
        }
        for (var m = meteore.length - 1; m >= 0; m--) {
          var t = meteore[m];
          t.x += 3.4;
          t.y += 1.7;
          t.vita -= 0.012;
          if (t.vita <= 0) { meteore.splice(m, 1); continue; }
          var grad = ctx.createLinearGradient(t.x - t.len, t.y - t.len / 2, t.x, t.y);
          grad.addColorStop(0, 'rgba(244, 199, 119, 0)');
          grad.addColorStop(1, 'rgba(244, 199, 119,' + (0.55 * t.vita) + ')');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(t.x - t.len, t.y - t.len / 2);
          ctx.lineTo(t.x, t.y);
          ctx.stroke();
        }
      }
      requestAnimationFrame(disegna);
    }

    window.__cieloRidisegna = creaStelle;
    var attesa = null;
    window.addEventListener('resize', function () {
      clearTimeout(attesa);
      attesa = setTimeout(dimensiona, 180);
    });
    dimensiona();
    disegna();
  }

  /* ---------------------------------------------------------
     Sezione "Che cosa è la speranza"
     --------------------------------------------------------- */
  function disegnaIntro() {
    var numeri = $('#numeri');
    if (numeri) {
      var n = META.numeri;
      var voci = [
        [n.parole, 'parole'],
        [n.musiche, 'brani musicali'],
        [n.libri, 'libri e testi'],
        [n.arte, 'opere d\'arte'],
        [n.film, 'film']
      ];
      numeri.innerHTML = voci.map(function (v) {
        return '<li><strong>' + v[0] + '</strong><span>' + esc(v[1]) + '</span></li>';
      }).join('');
    }
    var griglia = $('#intro-griglia');
    if (griglia) {
      griglia.innerHTML = META.intro.map(function (testo) {
        return '<article class="intro-blocco"><p>' + esc(testo) + '</p></article>';
      }).join('');
    }
    var nonE = $('#non-e');
    if (nonE) {
      nonE.innerHTML = META.non_e.map(function (v) {
        return '<article class="non-e-voce"><h3>' + esc(v.titolo) + '</h3><p>' + esc(v.testo) + '</p></article>';
      }).join('');
    }
    var come = $('#come');
    if (come) {
      come.innerHTML = META.come_si_usa.map(function (p) {
        return '<article class="come-passo"><span>' + esc(p.passo) + '</span>' +
               '<h3>' + esc(p.titolo) + '</h3><p>' + esc(p.testo) + '</p></article>';
      }).join('');
    }
  }

  /* ---------------------------------------------------------
     Bussola della speranza
     --------------------------------------------------------- */
  var bussola = { passo: 0, punti: {} };

  function avviaBussola() {
    var intro = $('#bussola-intro');
    if (intro) intro.textContent = META.quiz.intro;
    bussola.passo = 0;
    bussola.punti = {};
    disegnaBussola();
  }

  function disegnaBussola() {
    var corpo = $('#bussola-corpo');
    var passo = $('#bussola-passo');
    var barra = $('#bussola-barra');
    if (!corpo) return;
    var domande = META.quiz.domande;
    var totale = domande.length;

    if (bussola.passo >= totale) {
      var migliore = null;
      Object.keys(bussola.punti).forEach(function (chiave) {
        var punti = bussola.punti[chiave];
        if (!migliore || punti > migliore.punti) migliore = { n: parseInt(chiave, 10), punti: punti };
      });
      var p = migliore ? parola(migliore.n) : PAROLE[0];
      passo.textContent = 'La tua bussola';
      barra.style.width = '100%';
      corpo.innerHTML =
        '<div class="bussola-esito">' +
        '<p class="occhiello">Da qui puoi ripartire</p>' +
        '<p class="bussola-esito-parola">' + esc(p.nome) + '</p>' +
        '<p>' + esc(p.essenza) + '</p>' +
        '<div class="bussola-esito-azioni">' +
        '<button class="bottone bottone-pieno" type="button" data-apri="' + p.n + '">Apri la parola</button>' +
        '<button class="bottone" type="button" data-ricomincia>Rifai la bussola</button>' +
        '</div></div>';
      return;
    }

    var d = domande[bussola.passo];
    passo.textContent = 'Domanda ' + (bussola.passo + 1) + ' di ' + totale;
    barra.style.width = ((bussola.passo / totale) * 100) + '%';
    corpo.innerHTML =
      '<p class="bussola-domanda">' + esc(d.q) + '</p>' +
      '<div class="bussola-opzioni">' +
      d.opzioni.map(function (o, i) {
        return '<button class="bussola-opzione" type="button" data-opzione="' + i + '">' + esc(o[0]) + '</button>';
      }).join('') +
      '</div>';
  }

  function rispondi(indice) {
    var d = META.quiz.domande[bussola.passo];
    if (!d) return;
    var scelta = d.opzioni[indice];
    if (!scelta) return;
    var n = scelta[1];
    bussola.punti[n] = (bussola.punti[n] || 0) + 1;
    bussola.passo += 1;
    disegnaBussola();
  }

  function collegaBussola() {
    var corpo = $('#bussola-corpo');
    if (!corpo) return;
    corpo.addEventListener('click', function (e) {
      var opzione = e.target.closest('[data-opzione]');
      if (opzione) { rispondi(parseInt(opzione.getAttribute('data-opzione'), 10)); return; }
      if (e.target.closest('[data-ricomincia]')) { avviaBussola(); return; }
      var apri = e.target.closest('[data-apri]');
      if (apri) apriParola(parseInt(apri.getAttribute('data-apri'), 10));
    });
  }


  /* ---------------------------------------------------------
     Movimenti, carte, costellazione, filtri
     --------------------------------------------------------- */
  function stelleCostellazione() {
    var cassa = $('#costellazione');
    if (!cassa) return;
    cassa.innerHTML = PAROLE.map(function (p) {
      var fatta = esplorata(p.n);
      return '<span class="stella" data-fatta="' + fatta + '" title="' + esc(p.nome) + '">✦</span>';
    }).join('');
  }

  function disegnaChip() {
    var cassa = $('#chip-filtri');
    if (!cassa) return;
    var voci = [{ id: 'tutti', titolo: 'Tutti i movimenti' }].concat(
      MOVIMENTI.map(function (m, i) { return { id: String(i), titolo: m.titolo }; })
    );
    cassa.innerHTML = voci.map(function (v) {
      var attivo = String(stato.movimento) === v.id;
      return '<button class="chip" type="button" data-movimento="' + v.id + '" aria-pressed="' +
             attivo + '">' + esc(v.titolo) + '</button>';
    }).join('');
  }

  function cartaHTML(p) {
    var fatta = esplorata(p.n);
    return '<a class="carta" href="#parola-' + p.n + '" data-parola="' + p.n + '">' +
      '<span class="carta-numero">' + (p.n < 10 ? '0' + p.n : p.n) + ' / 12</span>' +
      '<h3 class="carta-nome">' + esc(p.nome) + '</h3>' +
      '<span class="carta-tag">' + esc(p.tag) + '</span>' +
      '<span class="carta-essenza">' + esc(p.essenza) + '</span>' +
      '<span class="carta-piede">' +
      '<span class="carta-stato" data-fatta="' + fatta + '">' + (fatta ? '✦ esplorata' : 'da esplorare') + '</span>' +
      '<span class="carta-apri">Apri →</span>' +
      '</span></a>';
  }

  function filtra(elenco) {
    var q = stato.ricerca.trim().toLowerCase();
    return elenco.filter(function (p) {
      if (stato.movimento !== 'tutti' && p.movimento !== parseInt(stato.movimento, 10)) return false;
      if (!q) return true;
      var mucchio = [p.nome, p.tag, p.essenza, p.orizzonte.join(' '), p.domande.join(' ')].join(' ').toLowerCase();
      return mucchio.indexOf(q) !== -1;
    });
  }

  function disegnaMovimenti() {
    var cassa = $('#movimenti');
    if (!cassa) return;
    var visibili = filtra(PAROLE);
    var html = '';
    MOVIMENTI.forEach(function (m, i) {
      var gruppo = visibili.filter(function (p) { return p.movimento === i; });
      if (!gruppo.length) return;
      html += '<section class="movimento">' +
        '<div class="movimento-testa">' +
        '<span class="movimento-numero">Movimento ' + (i + 1) + ' · ' + esc(m.sottotitolo) + '</span>' +
        '<h3>' + esc(m.titolo) + '</h3>' +
        '<p>' + esc(m.descrizione) + '</p>' +
        '</div><div class="carte">' + gruppo.map(cartaHTML).join('') + '</div></section>';
    });
    cassa.innerHTML = html;
    var vuoto = $('#nessun-risultato');
    if (vuoto) vuoto.hidden = visibili.length > 0;
  }

  /* ---------------------------------------------------------
     Progresso delle parole esplorate
     --------------------------------------------------------- */
  function aggiornaProgresso() {
    var totale = PAROLE.length;
    var fatte = stato.esplorate.length;
    var arco = $('#progresso-arco');
    var num = $('#progresso-num');
    var bottone = $('#progresso');
    var circonferenza = 113;
    if (arco) arco.style.strokeDashoffset = String(circonferenza - (fatte / totale) * circonferenza);
    if (num) num.textContent = fatte + '/' + totale;
    if (bottone) bottone.setAttribute('aria-label', 'Parole esplorate: ' + fatte + ' su ' + totale +
      '. Tocca per andare alle parole.');
    stelleCostellazione();
    disegnaMovimenti();
  }

  function segnaEsplorata(n, valore) {
    var posizione = stato.esplorate.indexOf(n);
    if (valore && posizione === -1) stato.esplorate.push(n);
    if (!valore && posizione !== -1) stato.esplorate.splice(posizione, 1);
    salvaEsplorate();
    aggiornaProgresso();
    if (stato.parolaAperta === n) aggiornaBadgePannello();
  }

  function aggiornaBadgePannello() {
    var badge = $('#badge-esplorata');
    if (!badge || stato.parolaAperta == null) return;
    var fatta = esplorata(stato.parolaAperta);
    badge.setAttribute('data-fatta', String(fatta));
    badge.textContent = fatta ? '✦ esplorata' : 'Segna come esplorata';
    badge.setAttribute('aria-pressed', String(fatta));
  }


  /* ---------------------------------------------------------
     Pannello di una parola
     --------------------------------------------------------- */
  var domandeFatte = store.leggi('domande', {}) || {};

  function bloccoParagrafi(paragrafi) {
    return '<div class="blocco-testo">' + paragrafi.map(function (t) {
      return '<p>' + esc(t) + '</p>';
    }).join('') + '</div>';
  }

  function tabDomande(p) {
    var fatte = domandeFatte[p.n] || [];
    return '<ul class="elenco-domande">' + p.domande.map(function (d, i) {
      var fatta = fatte.indexOf(i) !== -1;
      return '<li tabindex="0" role="checkbox" aria-checked="' + fatta + '" data-domanda="' + i +
        '" data-fatta="' + fatta + '"><span class="segno" aria-hidden="true">✓</span><span>' + esc(d) + '</span></li>';
    }).join('') + '</ul><p class="vuoto">Tocca una domanda per tenerla con te.</p>';
  }

  function tabParola(p) {
    var b = p.bibbia;
    var html = '';
    if (b.citazione.length) {
      html += '<figure class="citazione">' +
        (b.riferimento ? '<span class="citazione-riferimento">' + esc(b.riferimento) + '</span>' : '') +
        b.citazione.map(function (c) { return '<p>' + esc(c) + '</p>'; }).join('') +
        '</figure>';
    }
    if (b.commento.length) {
      html += bloccoParagrafi(b.commento);
    }
    return html || '<p class="vuoto">Nessun testo disponibile.</p>';
  }

  function tabTestimonianza(p) {
    var t = p.testimonianza;
    if (!t.url) return '<p class="vuoto">Nessuna testimonianza per questa parola.</p>';
    var dominio = t.url.replace(/^https?:\/\//, '').split('/')[0];
    return '<article class="scheda">' +
      '<h4 class="scheda-testa">' + esc(t.titolo) + '</h4>' +
      '<p class="scheda-riga">' + esc(dominio) + '</p>' +
      '<p>Una storia da ascoltare: apre in una nuova scheda il video o l\'articolo originale.</p>' +
      '<a class="scheda-azione" href="' + esc(t.url) + '" target="_blank" rel="noopener">Guarda la testimonianza →</a>' +
      '</article>';
  }

  function tabMusica(p) {
    if (!p.musica.length) return '<p class="vuoto">Nessun brano per questa parola.</p>';
    return p.musica.map(function (m) {
      var corpo = m.analisi ? '<p>' + esc(m.analisi) + '</p>' : '';
      return '<details class="scheda-dettagli"><summary>' + esc(m.titolo) +
        '<span class="scheda-riga">' + esc(m.artista) + '</span></summary>' +
        '<div class="dettagli-corpo">' + (corpo || '<p class="vuoto">Ascolta il brano e prova a scrivere tu l\'analisi.</p>') +
        '</div></details>';
    }).join('');
  }

  function tabLibri(p) {
    if (!p.libri.length) return '<p class="vuoto">Nessun libro per questa parola.</p>';
    return p.libri.map(function (l) {
      var corpo = '';
      if (l.nota) corpo += '<p>' + esc(l.nota) + '</p>';
      if (l.estratto) corpo += '<p><em>' + esc(l.estratto) + '</em></p>';
      return '<details class="scheda-dettagli"><summary>' + esc(l.titolo || l.autore) +
        '<span class="scheda-riga">' + esc(l.autore) + (l.anno ? ' · ' + esc(l.anno) : '') + '</span></summary>' +
        '<div class="dettagli-corpo">' + (corpo || '<p class="vuoto">Un titolo da cercare in biblioteca.</p>') +
        '</div></details>';
    }).join('');
  }

  function tabOpere(elenco, vuoto) {
    if (!elenco.length) return '<p class="vuoto">' + esc(vuoto) + '</p>';
    return elenco.map(function (o) {
      return '<article class="scheda">' +
        (o.titolo ? '<h4 class="scheda-testa">' + esc(o.titolo) + '</h4>' : '') +
        '<p>' + esc(o.testo) + '</p></article>';
    }).join('');
  }

  function tabLaboratorio(p) {
    var lab = p.laboratorio;
    if (!lab) return '<p class="vuoto">Nessuna attività per questa parola.</p>';
    var etichette = { obiettivo: 'Obiettivo', premessa: 'Premessa', azione: 'Azione', riflessione: 'Riflessione' };
    return Object.keys(etichette).filter(function (k) { return lab[k]; }).map(function (k) {
      return '<div class="scheda lab-blocco">' +
        '<p class="lab-etichetta">' + etichette[k] + '</p>' +
        '<p>' + esc(lab[k]) + '</p></div>';
    }).join('');
  }

  function tabPapa(p) {
    if (!p.papa.length) return '<p class="vuoto">Nessun testo per questa parola.</p>';
    return p.papa.map(function (q) {
      return '<figure class="citazione">' +
        (q.fonte ? '<span class="citazione-riferimento">' + esc(q.fonte) + '</span>' : '') +
        '<p>«' + esc(q.testo) + '»</p></figure>';
    }).join('');
  }

  function tabsPerParola(p) {
    var tabs = [{ id: 'sguardo', label: 'Sguardo', html: bloccoParagrafi(p.orizzonte) }];
    if (p.domande.length) tabs.push({ id: 'domande', label: 'Domande', html: tabDomande(p) });
    if (p.bibbia.citazione.length || p.bibbia.commento.length) tabs.push({ id: 'parola', label: 'Parola', html: tabParola(p) });
    if (p.testimonianza.url) tabs.push({ id: 'testimonianza', label: 'Testimonianza', html: tabTestimonianza(p) });
    if (p.musica.length) tabs.push({ id: 'musica', label: 'Musica', html: tabMusica(p) });
    if (p.libri.length) tabs.push({ id: 'libri', label: 'Libri', html: tabLibri(p) });
    if (p.arte.length) tabs.push({ id: 'arte', label: 'Arte', html: tabOpere(p.arte, 'Nessuna opera per questa parola.') });
    if (p.cinema.length) tabs.push({ id: 'cinema', label: 'Cinema', html: tabOpere(p.cinema, 'Nessun film per questa parola.') });
    if (p.laboratorio) tabs.push({ id: 'laboratorio', label: 'Laboratorio', html: tabLaboratorio(p) });
    if (p.papa.length) tabs.push({ id: 'papa', label: 'Parola del Papa', html: tabPapa(p) });
    return tabs;
  }


  function apriParola(n, senzaStoria) {
    var p = parola(n);
    if (!p) return;
    if (stato.parolaAperta == null) {
      stato.trigger = document.activeElement;
    }
    stato.parolaAperta = n;
    stato.tabScelta = 'sguardo';
    var pannello = $('#pannello');
    var velo = $('#velo');
    var corpo = $('#pannello-corpo');
    if (!pannello || !corpo) return;

    var fatta = esplorata(n);
    corpo.innerHTML =
      '<header class="parola-testa">' +
      '<p class="parola-numero">Parola ' + (n < 10 ? '0' + n : n) + ' di 12 · ' +
      esc(MOVIMENTI[p.movimento].titolo) + '</p>' +
      '<h2 class="parola-nome" id="pannello-titolo" tabindex="-1">' + esc(p.nome) + '</h2>' +
      '<p class="parola-tag">' + esc(p.tag) + '</p>' +
      '<p class="parola-essenza">' + esc(p.essenza) + '</p>' +
      '<div class="parola-azioni">' +
      '<button class="badge" id="badge-esplorata" type="button" data-fatta="' + fatta +
      '" aria-pressed="' + fatta + '">' + (fatta ? '✦ esplorata' : 'Segna come esplorata') + '</button>' +
      '<button class="bottone bottone-minuto" type="button" id="pannello-guida" aria-pressed="false">Scegli come parola guida</button>' +
      '<button class="bottone bottone-minuto" type="button" id="pannello-diario">Scrivi nel diario</button>' +
      '</div></header>' +
      '<div class="tabs" role="tablist" aria-label="Stanze della parola"></div>' +
      '<div id="tab-corpo"></div>';

    var tabs = tabsPerParola(p);
    var barraTab = $('.tabs', corpo);
    barraTab.innerHTML = tabs.map(function (t, i) {
      return '<button class="tab" type="button" role="tab" data-tab="' + t.id + '" aria-selected="' +
        (i === 0) + '">' + esc(t.label) + '</button>';
    }).join('');
    disegnaTab(tabs, 'sguardo');
    aggiornaBottoneGuida();

    velo.hidden = false;
    pannello.hidden = false;
    document.body.style.overflow = 'hidden';
    var titolo = $('#pannello-titolo');
    if (titolo) titolo.focus({ preventScroll: true });
    var chiudi = $('#pannello-chiudi');
    if (chiudi) chiudi.focus({ preventScroll: true });
    if (!senzaStoria) {
      try { history.replaceState(null, '', '#parola-' + n); } catch (e) { }
    }
  }

  function disegnaTab(tabs, id) {
    var cassa = $('#tab-corpo');
    if (!cassa) return;
    var scelta = null;
    tabs.forEach(function (t) { if (t.id === id) scelta = t; });
    if (!scelta) scelta = tabs[0];
    stato.tabScelta = scelta.id;
    cassa.innerHTML = '<div class="tab-pannello">' + scelta.html + '</div>';
    $$('.tab').forEach(function (b) {
      b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === scelta.id));
    });
  }

  function chiudiParola(senzaStoria) {
    var pannello = $('#pannello');
    var velo = $('#velo');
    if (pannello) pannello.hidden = true;
    if (velo) velo.hidden = true;
    document.body.style.overflow = '';
    stato.parolaAperta = null;
    if (!senzaStoria) {
      try { history.replaceState(null, '', '#parole'); } catch (e) { }
    }
    var ritorno = stato.trigger;
    stato.trigger = null;
    if (ritorno && ritorno.focus) {
      try { ritorno.focus({ preventScroll: true }); } catch (e) { }
    }
  }

  function navigaParola(direzione) {
    if (stato.parolaAperta == null) return;
    var n = stato.parolaAperta + direzione;
    if (n < 1) n = PAROLE.length;
    if (n > PAROLE.length) n = 1;
    apriParola(n);
  }

  function collegaPannello() {
    var corpo = $('#pannello-corpo');
    var velo = $('#velo');
    if (velo) velo.addEventListener('click', function () { chiudiParola(); });
    var chiudi = $('#pannello-chiudi');
    if (chiudi) chiudi.addEventListener('click', function () { chiudiParola(); });
    var prec = $('#pannello-precedente');
    if (prec) prec.addEventListener('click', function () { navigaParola(-1); });
    var succ = $('#pannello-successiva');
    if (succ) succ.addEventListener('click', function () { navigaParola(1); });

    if (corpo) {
      corpo.addEventListener('click', function (e) {
        var tab = e.target.closest('[data-tab]');
        if (tab && stato.parolaAperta != null) {
          var p = parola(stato.parolaAperta);
          disegnaTab(tabsPerParola(p), tab.getAttribute('data-tab'));
          return;
        }
        var badge = e.target.closest('#badge-esplorata');
        if (badge && stato.parolaAperta != null) {
          segnaEsplorata(stato.parolaAperta, !esplorata(stato.parolaAperta));
          return;
        }
        var voce = e.target.closest('[data-domanda]');
        if (voce && stato.parolaAperta != null) {
          var indice = parseInt(voce.getAttribute('data-domanda'), 10);
          var elenco = domandeFatte[stato.parolaAperta] || [];
          var pos = elenco.indexOf(indice);
          if (pos === -1) elenco.push(indice); else elenco.splice(pos, 1);
          domandeFatte[stato.parolaAperta] = elenco;
          store.scrivi('domande', domandeFatte);
          voce.setAttribute('data-fatta', String(pos === -1));
          voce.setAttribute('aria-checked', String(pos === -1));
          return;
        }
        if (e.target.closest('#pannello-guida') && stato.parolaAperta != null) {
          impostaGuida(stato.parolaAperta);
          return;
        }
        if (e.target.closest('#pannello-diario')) {
          var area = $('#diario-testo');
          if (area) {
            chiudiParola();
            var sezione = $('#diario');
            if (sezione) sezione.scrollIntoView({ behavior: 'smooth', block: 'start' });
            setTimeout(function () { area.focus({ preventScroll: true }); }, 420);
          }
        }
      });

      corpo.addEventListener('keydown', function (e) {
        var voce = e.target.closest('[data-domanda]');
        if (voce && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          voce.click();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      var aperto = stato.parolaAperta != null;
      if (!aperto) return;
      var dentroCampo = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
      if (e.key === 'Escape') { chiudiParola(); return; }
      if (dentroCampo) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); navigaParola(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); navigaParola(1); }
    });
  }


  /* ---------------------------------------------------------
     Biblioteca: canzoni, libri, film, arte
     --------------------------------------------------------- */
  var biblio = { tipo: 'musica', filtro: '' };

  function raccogli(tipo) {
    var voci = [];
    PAROLE.forEach(function (p) {
      if (tipo === 'musica') {
        p.musica.forEach(function (m) {
          voci.push({ tipo: 'Canzone', titolo: m.titolo, autore: m.artista, parola: p.n, parolaNome: p.nome });
        });
      } else if (tipo === 'libri') {
        p.libri.forEach(function (l) {
          voci.push({ tipo: 'Libro', titolo: l.titolo || l.autore, autore: l.anno ? l.autore + ' · ' + l.anno : l.autore, parola: p.n, parolaNome: p.nome });
        });
      } else if (tipo === 'cinema') {
        p.cinema.forEach(function (f) {
          voci.push({ tipo: 'Film', titolo: f.titolo, autore: '', parola: p.n, parolaNome: p.nome });
        });
      } else {
        p.arte.forEach(function (a) {
          voci.push({ tipo: 'Opera', titolo: a.titolo, autore: '', parola: p.n, parolaNome: p.nome });
        });
      }
    });
    return voci;
  }

  var TIPI = [
    { id: 'musica', titolo: 'Playlist' },
    { id: 'libri', titolo: 'Libri' },
    { id: 'cinema', titolo: 'Film' },
    { id: 'arte', titolo: 'Arte' }
  ];

  function disegnaBiblioTabs() {
    var cassa = $('#biblio-tabs');
    if (!cassa) return;
    cassa.innerHTML = TIPI.map(function (t) {
      var quante = raccogli(t.id).length;
      return '<button class="chip" type="button" role="tab" data-biblio="' + t.id + '" aria-pressed="' +
        (biblio.tipo === t.id) + '">' + esc(t.titolo) + ' · ' + quante + '</button>';
    }).join('');
  }

  function disegnaBiblio() {
    var cassa = $('#biblio-lista');
    if (!cassa) return;
    var q = biblio.filtro.trim().toLowerCase();
    var voci = raccogli(biblio.tipo).filter(function (v) {
      if (!q) return true;
      return (v.titolo + ' ' + v.autore + ' ' + v.parolaNome).toLowerCase().indexOf(q) !== -1;
    });
    if (!voci.length) {
      cassa.innerHTML = '<p class="nessun-risultato">Nessuna opera trovata con questo filtro.</p>';
      return;
    }
    cassa.innerHTML = voci.map(function (v) {
      return '<button class="biblio-voce" type="button" data-parola="' + v.parola + '">' +
        '<span class="biblio-tipo">' + esc(v.tipo) + '</span>' +
        '<span class="biblio-titolo">' + esc(v.titolo || 'Senza titolo') + '</span>' +
        (v.autore ? '<span class="biblio-autore">' + esc(v.autore) + '</span>' : '') +
        '<span class="biblio-parola">' + esc(v.parolaNome) + '</span>' +
        '</button>';
    }).join('');
  }

  function collegaBiblio() {
    var tabs = $('#biblio-tabs');
    if (tabs) {
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest('[data-biblio]');
        if (!b) return;
        biblio.tipo = b.getAttribute('data-biblio');
        disegnaBiblioTabs();
        disegnaBiblio();
      });
    }
    var filtro = $('#biblio-filtro');
    if (filtro) {
      filtro.addEventListener('input', function () {
        biblio.filtro = filtro.value;
        disegnaBiblio();
      });
    }
    var lista = $('#biblio-lista');
    if (lista) {
      lista.addEventListener('click', function (e) {
        var voce = e.target.closest('[data-parola]');
        if (voce) apriParola(parseInt(voce.getAttribute('data-parola'), 10));
      });
    }
    var copia = $('#copia-lista');
    if (copia) {
      copia.addEventListener('click', function () {
        var righe = raccogli(biblio.tipo).map(function (v) {
          return '• ' + (v.titolo || '') + (v.autore ? ' — ' + v.autore : '') + ' (' + v.parolaNome + ')';
        });
        var testo = 'Speranza · ' + (TIPI.filter(function (t) { return t.id === biblio.tipo; })[0] || {}).titolo + '\n' + righe.join('\n');
        copiaTesto(testo, copia);
      });
    }
  }

  function copiaTesto(testo, bottone) {
    var etichetta = bottone ? bottone.textContent : '';
    function fatto(ok) {
      if (!bottone) return;
      bottone.textContent = ok ? 'Copiato ✓' : 'Copia non riuscita';
      setTimeout(function () { bottone.textContent = etichetta; }, 2200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(testo).then(function () { fatto(true); }, function () { fatto(false); });
      return;
    }
    try {
      var area = document.createElement('textarea');
      area.value = testo;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(area);
      fatto(ok);
    } catch (e) { fatto(false); }
  }


  /* ---------------------------------------------------------
     Diario della speranza
     --------------------------------------------------------- */
  var indiceDomanda = 0;

  function tutteLeDomande() {
    var elenco = [];
    PAROLE.forEach(function (p) {
      p.domande.forEach(function (d) { elenco.push({ testo: d, parola: p }); });
    });
    return elenco;
  }

  function disegnaDomanda() {
    var cassa = $('#diario-domanda');
    if (!cassa) return;
    var elenco = tutteLeDomande();
    if (!elenco.length) { cassa.innerHTML = ''; return; }
    var oggi = new Date();
    var seme = oggi.getFullYear() * 372 + oggi.getMonth() * 31 + oggi.getDate();
    indiceDomanda = (seme + indiceDomanda) % elenco.length;
    var voce = elenco[indiceDomanda];
    cassa.innerHTML =
      '<p class="occhiello">Domanda del giorno</p>' +
      '<p class="domanda">' + esc(voce.testo) + '</p>' +
      '<p class="scheda-riga">dalla parola «' + esc(voce.parola.nome) + '»</p>' +
      '<button type="button" id="altra-domanda">Un\'altra domanda</button>';
  }

  var EMOZIONI = [
    { id: 'fiducia', etichetta: 'Fiducia', segno: '✧' },
    { id: 'gratitudine', etichetta: 'Gratitudine', segno: '✷' },
    { id: 'desiderio', etichetta: 'Desiderio', segno: '✦' },
    { id: 'fatica', etichetta: 'Fatica', segno: '○' },
    { id: 'paura', etichetta: 'Paura', segno: '△' }
  ];

  var vociDiario = caricaVoci();
  var emozioneScelta = '';

  function caricaVoci() {
    var voci = store.leggi('diarioVoci', null);
    if (!voci) {
      var vecchio = store.leggi('diario', '');
      voci = [];
      if (typeof vecchio === 'string' && vecchio.trim()) {
        voci.push({ ts: Date.now(), emozione: '', testo: vecchio.trim() });
        store.scrivi('diarioVoci', voci);
      }
    }
    if (!Array.isArray(voci)) voci = [];
    return voci.filter(function (v) {
      return v && typeof v.testo === 'string' && v.testo.trim();
    });
  }

  function dataVoce(ts) {
    var d = new Date(ts);
    var mesi = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
    return d.getDate() + ' ' + mesi[d.getMonth()] + ' ' + d.getFullYear() +
      ' · ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function emozioneDi(id) {
    for (var i = 0; i < EMOZIONI.length; i++) if (EMOZIONI[i].id === id) return EMOZIONI[i];
    return null;
  }

  function disegnaEmozioni() {
    var cassa = $('#diario-emozioni');
    if (!cassa) return;
    cassa.innerHTML = EMOZIONI.map(function (e) {
      var attiva = emozioneScelta === e.id;
      return '<button class="emozione" type="button" data-emozione="' + e.id +
        '" aria-pressed="' + attiva + '"><span aria-hidden="true">' + e.segno + '</span>' +
        esc(e.etichetta) + '</button>';
    }).join('');
  }

  function disegnaVoci() {
    var cassa = $('#diario-voci');
    if (!cassa) return;
    if (!vociDiario.length) {
      cassa.innerHTML = '<p class="vuoto">Ancora nessuna voce: la prima può essere una frase di poche parole.</p>';
      return;
    }
    cassa.innerHTML = '<p class="occhiello">Le tue voci · ' + vociDiario.length + '</p>' +
      vociDiario.slice(0, 60).map(function (v, i) {
        var e = emozioneDi(v.emozione);
        return '<article class="voce">' +
          '<div class="voce-testa">' +
          '<span class="voce-data">' + esc(dataVoce(v.ts)) + '</span>' +
          (e ? '<span class="voce-emozione">' + e.segno + ' ' + esc(e.etichetta) + '</span>' : '') +
          '<button class="voce-elimina" type="button" data-elimina="' + i +
          '" aria-label="Elimina questa voce">✕</button>' +
          '</div><p>' + esc(v.testo).replace(/\n/g, '<br>') + '</p></article>';
      }).join('');
  }

  function aggiungiVoce(testo, emozione) {
    if (!testo || !testo.trim()) return false;
    vociDiario.unshift({ ts: Date.now(), emozione: emozione || '', testo: testo.trim() });
    store.scrivi('diarioVoci', vociDiario);
    disegnaVoci();
    return true;
  }

  function testoDiario() {
    if (!vociDiario.length) return '';
    var righe = ['Speranza · Diario', 'Esportato il ' + new Date().toLocaleString('it-IT'), ''];
    vociDiario.slice().reverse().forEach(function (v) {
      var e = emozioneDi(v.emozione);
      righe.push('— ' + dataVoce(v.ts) + (e ? ' · ' + e.etichetta : ''));
      righe.push(v.testo);
      righe.push('');
    });
    return righe.join('\n');
  }
  function collegaDiario() {
    var area = $('#diario-testo');
    var statoTesto = $('#diario-stato');

    disegnaEmozioni();
    disegnaVoci();

    var cassaEmozioni = $('#diario-emozioni');
    if (cassaEmozioni) {
      cassaEmozioni.addEventListener('click', function (e) {
        var b = e.target.closest('[data-emozione]');
        if (!b) return;
        var id = b.getAttribute('data-emozione');
        emozioneScelta = emozioneScelta === id ? '' : id;
        disegnaEmozioni();
      });
    }

    var domandaCassa = $('#diario-domanda');
    if (domandaCassa) {
      domandaCassa.addEventListener('click', function (e) {
        if (e.target.id === 'altra-domanda') { indiceDomanda += 1; disegnaDomanda(); }
      });
    }

    var aggiungi = $('#diario-aggiungi');
    if (aggiungi) {
      aggiungi.addEventListener('click', function () {
        var testo = area ? area.value : '';
        if (!testo.trim()) {
          if (statoTesto) statoTesto.textContent = 'Scrivi almeno una frase';
          if (area) area.focus();
          return;
        }
        aggiungiVoce(testo, emozioneScelta);
        if (area) { area.value = ''; area.focus(); }
        emozioneScelta = '';
        disegnaEmozioni();
        if (statoTesto) {
          statoTesto.textContent = 'Voce aggiunta alle ' +
            ('0' + new Date().getHours()).slice(-2) + ':' + ('0' + new Date().getMinutes()).slice(-2);
        }
      });
    }

    var vociCassa = $('#diario-voci');
    if (vociCassa) {
      vociCassa.addEventListener('click', function (e) {
        var b = e.target.closest('[data-elimina]');
        if (!b) return;
        if (!window.confirm('Eliminare questa voce?')) return;
        vociDiario.splice(parseInt(b.getAttribute('data-elimina'), 10), 1);
        store.scrivi('diarioVoci', vociDiario);
        disegnaVoci();
      });
    }

    var scarica = $('#diario-scarica');
    if (scarica) {
      scarica.addEventListener('click', function () {
        var testo = testoDiario();
        if (!testo) {
          scarica.textContent = 'Diario vuoto';
          setTimeout(function () { scarica.textContent = 'Scarica'; }, 2000);
          return;
        }
        var blob = new Blob([testo], { type: 'text/plain;charset=utf-8' });
        var link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'diario-speranza.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(function () { URL.revokeObjectURL(link.href); }, 1500);
      });
    }

    var svuota = $('#diario-svuota');
    if (svuota) {
      svuota.addEventListener('click', function () {
        if (!vociDiario.length) {
          if (statoTesto) statoTesto.textContent = 'Il diario è già vuoto';
          return;
        }
        if (!window.confirm('Vuoi cancellare tutte le voci? L\'operazione non si può annullare.')) return;
        vociDiario = [];
        store.scrivi('diarioVoci', vociDiario);
        disegnaVoci();
        if (statoTesto) statoTesto.textContent = 'Diario svuotato';
      });
    }
  }



  /* ---------------------------------------------------------
     Parola guida del percorso
     --------------------------------------------------------- */
  var guidaN = store.leggi('guida', 0) || 0;

  function disegnaGuida() {
    var cassa = $('#guida');
    if (!cassa) return;
    var p = guidaN ? parola(guidaN) : null;
    if (!p) {
      cassa.hidden = true;
      cassa.innerHTML = '';
      return;
    }
    var oggi = new Date();
    var seme = oggi.getFullYear() * 372 + oggi.getMonth() * 31 + oggi.getDate();
    var domanda = p.domande.length ? p.domande[seme % p.domande.length] : '';
    var attiva = stato.parolaAperta === p.n;
    cassa.hidden = false;
    cassa.innerHTML =
      '<p class="guida-etichetta">La tua parola guida</p>' +
      '<p class="guida-parola">' + esc(p.nome) + '</p>' +
      '<p class="guida-essenza">' + esc(p.essenza) + '</p>' +
      (domanda ? '<p class="guida-domanda">' + esc(domanda) + '</p>' : '') +
      '<div class="guida-azioni">' +
      '<a class="bottone bottone-minuto" href="#parola-' + p.n + '">Apri la parola</a>' +
      '<button class="bottone bottone-minuto" type="button" id="guida-togli">Togli</button>' +
      '</div>';
    void attiva;
  }

  function impostaGuida(n) {
    guidaN = (guidaN === n) ? 0 : n;
    store.scrivi('guida', guidaN);
    disegnaGuida();
    aggiornaBottoneGuida();
  }

  function aggiornaBottoneGuida() {
    var b = $('#pannello-guida');
    if (!b || stato.parolaAperta == null) return;
    var attiva = guidaN === stato.parolaAperta;
    b.textContent = attiva ? '✦ è la tua parola guida' : 'Scegli come parola guida';
    b.setAttribute('aria-pressed', String(attiva));
  }

  function collegaGuida() {
    var cassa = $('#guida');
    if (cassa) {
      cassa.addEventListener('click', function (e) {
        if (e.target.id === 'guida-togli') { impostaGuida(guidaN); }
      });
    }
  }

  /* ---------------------------------------------------------
     Attività interattive: gioco, respiro, costellazione
     --------------------------------------------------------- */
  var ATTIVITA = [
    { id: 'gioco', titolo: 'Speranza o illusione?', sottotitolo: 'Dieci affermazioni da smascherare' },
    { id: 'respiro', titolo: 'Un minuto di silenzio', sottotitolo: 'Respirazione guidata' },
    { id: 'costellazione', titolo: 'La mia costellazione', sottotitolo: 'Tre parole per adesso' }
  ];
  var attivitaScelta = 'gioco';

  var GIOCO = [
    { testo: '«Vedrai che andrà tutto bene: non pensarci.»', speranza: false,
      perche: 'È ottimismo: rassicura e basta, senza guardare in faccia la realtà.' },
    { testo: '«Non so come finirà, ma vale la pena provarci.»', speranza: true,
      perche: 'Speranza: non chiede garanzie, chiede di muoversi.' },
    { testo: '«Aspetto che qualcuno sistemi le cose.»', speranza: false,
      perche: 'È attesa passiva: la speranza non delega, si fa carico di un passo.' },
    { testo: '«So che c\'è una possibilità e voglio costruirla oggi.»', speranza: true,
      perche: 'Speranza operosa: il futuro si prepara nel presente.' },
    { testo: '«Se lo desidero abbastanza, accadrà.»', speranza: false,
      perche: 'È illusione: confonde il desiderio con una garanzia.' },
    { testo: '«Il dolore c\'è, e non avrà l\'ultima parola.»', speranza: true,
      perche: 'Speranza: attraversa il dolore senza esserne schiacciata.' },
    { testo: '«Sperare è chiudere gli occhi davanti ai problemi.»', speranza: false,
      perche: 'È illusione: la speranza è l\'opposto della fuga.' },
    { testo: '«Non spero da solo: qualcuno cammina con me.»', speranza: true,
      perche: 'La speranza è plurale: si tiene in piedi insieme.' },
    { testo: '«Se non ho garanzie, non vale la pena muoversi.»', speranza: false,
      perche: 'È la pretesa di garanzia: la speranza convive con l\'incertezza.' },
    { testo: '«Posso fare un passo piccolo, anche senza sapere tutto.»', speranza: true,
      perche: 'Speranza: il passo possibile, non quello perfetto.' }
  ];
  var gioco = { i: 0, giuste: 0, scelto: null, finito: false };

  function disegnaAttivitaTabs() {
    var cassa = $('#attivita-tabs');
    if (!cassa) return;
    cassa.innerHTML = ATTIVITA.map(function (a) {
      var attiva = attivitaScelta === a.id;
      return '<button class="attivita-tab" type="button" role="tab" data-attivita="' + a.id +
        '" aria-selected="' + attiva + '"><span class="attivita-titolo">' + esc(a.titolo) +
        '</span><span class="attivita-sotto">' + esc(a.sottotitolo) + '</span></button>';
    }).join('');
  }

  function disegnaAttivita() {
    var cassa = $('#attivita-corpo');
    if (!cassa) return;
    if (attivitaScelta === 'gioco') {
      cassa.innerHTML = '<div class="gioco">' +
        '<div class="gioco-barra"><span id="gioco-passo">Affermazione 1 di 10</span>' +
        '<span class="gioco-progresso"><span id="gioco-barra"></span></span>' +
        '<span id="gioco-punti">0 punti</span></div><div id="gioco-area"></div></div>';
      aggiornaGioco();
    } else if (attivitaScelta === 'respiro') {
      cassa.innerHTML = respiroHTML();
      aggiornaRespiro();
    } else {
      cassa.innerHTML = costellazioneHTML();
      disegnaCostellazione();
    }
    disegnaAttivitaTabs();
  }
  function aggiornaGioco() {
    var area = $('#gioco-area');
    if (!area) return;
    var passo = $('#gioco-passo');
    var punti = $('#gioco-punti');
    var barra = $('#gioco-barra');
    if (passo) passo.textContent = gioco.finito ? 'Risultato' : 'Affermazione ' + (gioco.i + 1) + ' di ' + GIOCO.length;
    if (punti) punti.textContent = gioco.giuste + (gioco.giuste === 1 ? ' punto' : ' punti');
    if (barra) {
      var risposte = gioco.finito ? GIOCO.length : gioco.i + (gioco.scelto !== null ? 1 : 0);
      barra.style.width = (risposte / GIOCO.length * 100) + '%';
    }

    if (gioco.finito) {
      var messaggio;
      if (gioco.giuste >= 9) messaggio = 'Occhio fino: distingui bene la speranza dalle sue imitazioni.';
      else if (gioco.giuste >= 6) messaggio = 'Buona strada: qualche trappola ti sfugge ancora.';
      else if (gioco.giuste >= 3) messaggio = 'La speranza ha più volti di quanto sembri: rileggi le spiegazioni.';
      else messaggio = 'Quasi tutto sembra speranza, quasi niente lo è: ricomincia e guarda le differenze.';
      area.innerHTML = '<div class="gioco-esito">' +
        '<p class="gioco-punteggio">' + gioco.giuste + ' / ' + GIOCO.length + '</p>' +
        '<p>' + esc(messaggio) + '</p>' +
        '<div class="gioco-azioni">' +
        '<button class="bottone bottone-pieno" type="button" data-gioco="ricomincia">Gioca ancora</button>' +
        '<a class="bottone" href="#speranza">Rileggi le quattro trappole</a>' +
        '</div></div>';
      return;
    }

    var q = GIOCO[gioco.i];
    var html = '<p class="gioco-frase">' + esc(q.testo) + '</p>';
    if (gioco.scelto === null) {
      html += '<div class="gioco-scelte">' +
        '<button class="bottone bottone-pieno" type="button" data-gioco="si">È speranza</button>' +
        '<button class="bottone" type="button" data-gioco="no">Non è speranza</button></div>';
    } else {
      var giusto = gioco.scelto === q.speranza;
      html += '<div class="gioco-feedback" data-esito="' + (giusto ? 'giusto' : 'sbagliato') + '">' +
        '<p class="gioco-verdetto">' + (giusto ? 'Esatto' : 'Non proprio') + '</p>' +
        '<p>' + esc(q.perche) + '</p></div>' +
        '<div class="gioco-azioni"><button class="bottone bottone-pieno" type="button" data-gioco="avanti">' +
        (gioco.i + 1 === GIOCO.length ? 'Vedi il risultato' : 'Affermazione successiva') +
        '</button></div>';
    }
    area.innerHTML = html;
  }

  function rispondiGioco(scelta) {
    if (gioco.scelto !== null || gioco.finito) return;
    gioco.scelto = scelta;
    if (scelta === GIOCO[gioco.i].speranza) gioco.giuste += 1;
    aggiornaGioco();
  }

  function avantiGioco() {
    if (gioco.i + 1 >= GIOCO.length) gioco.finito = true;
    else { gioco.i += 1; gioco.scelto = null; }
    aggiornaGioco();
  }

  function ricominciaGioco() {
    gioco = { i: 0, giuste: 0, scelto: null, finito: false };
    aggiornaGioco();
  }



  /* ---------------------------------------------------------
     Attività: un minuto di silenzio
     --------------------------------------------------------- */
  var respiro = { attivo: false, inizio: 0, timer: null };

  function respiroHTML() {
    return '<div class="respiro" id="respiro">' +
      '<div class="respiro-cerchio"><span class="respiro-fase" id="respiro-fase">Pronto</span></div>' +
      '<div class="respiro-dati">' +
      '<p class="respiro-testo">Un minuto per rallentare: il cerchio si allarga quando inspiri, si stringe quando espiri. Come la speranza: prende e restituisce.</p>' +
      '<p class="respiro-tempo"><span id="respiro-tempo">60</span> secondi</p>' +
      '<div class="gioco-azioni">' +
      '<button class="bottone bottone-pieno" type="button" id="respiro-avvia">Inizia</button>' +
      '<button class="bottone" type="button" id="respiro-stop" hidden>Interrompi</button>' +
      '</div></div></div><div id="respiro-esito"></div>';
  }

  function aggiornaRespiro() {
    var cornice = $('#respiro');
    var fase = $('#respiro-fase');
    var tempo = $('#respiro-tempo');
    var avvia = $('#respiro-avvia');
    var stop = $('#respiro-stop');
    if (!cornice) return;

    if (!respiro.attivo) {
      cornice.classList.remove('attivo');
      if (fase) fase.textContent = 'Pronto';
      if (tempo) tempo.textContent = '60';
      if (avvia) { avvia.textContent = 'Inizia'; avvia.hidden = false; }
      if (stop) stop.hidden = true;
      return;
    }

    cornice.classList.add('attivo');
    if (avvia) avvia.hidden = true;
    if (stop) stop.hidden = false;
    if (tempo) tempo.textContent = String(Math.max(0, Math.ceil(60 - (Date.now() - respiro.inizio) / 1000)));
  }

  function cicloRespiro() {
    var passato = (Date.now() - respiro.inizio) / 1000;
    if (passato >= 60) { fineRespiro(); return; }
    var fase = $('#respiro-fase');
    var pos = passato % 12;
    if (fase) {
      if (pos < 4) fase.textContent = 'Inspira';
      else if (pos < 6) fase.textContent = 'Trattieni';
      else fase.textContent = 'Espira';
    }
    var tempo = $('#respiro-tempo');
    if (tempo) tempo.textContent = String(Math.max(0, Math.ceil(60 - passato)));
  }

  function avviaRespiro() {
    if (respiro.attivo) return;
    respiro.attivo = true;
    respiro.inizio = Date.now();
    clearInterval(respiro.timer);
    respiro.timer = setInterval(cicloRespiro, 120);
    aggiornaRespiro();
  }

  function interrompiRespiro(silenzioso) {
    respiro.attivo = false;
    clearInterval(respiro.timer);
    respiro.timer = null;
    aggiornaRespiro();
    var esito = $('#respiro-esito');
    if (!silenzioso && esito) esito.innerHTML = '';
  }

  function fineRespiro() {
    interrompiRespiro(true);
    var elenco = tutteLeDomande();
    var voce = elenco[Math.floor(Math.random() * elenco.length)];
    var esito = $('#respiro-esito');
    if (!esito || !voce) return;
    esito.innerHTML = '<div class="respiro-esito">' +
      '<p class="occhiello">Un minuto è passato</p>' +
      '<p class="gioco-frase">' + esc(voce.testo) + '</p>' +
      '<p class="scheda-riga">dalla parola «' + esc(voce.parola.nome) + '»</p>' +
      '<div class="gioco-azioni">' +
      '<button class="bottone bottone-pieno" type="button" data-vai-al-diario>Scrivi nel diario</button>' +
      '<button class="bottone" type="button" data-respiro-ancora>Un altro minuto</button>' +
      '</div></div>';
  }

  /* ---------------------------------------------------------
     Attività: la mia costellazione
     --------------------------------------------------------- */
  var POSTI = [
    [70, 232], [150, 268], [240, 244], [322, 268], [404, 238], [486, 268], [556, 228],
    [548, 140], [466, 108], [368, 138], [268, 108], [168, 140]
  ];
  var scelteCost = [];

  function costellazioneHTML() {
    return '<p class="attivita-nota">Scegli fino a tre parole che senti vicine adesso: la costellazione che ne nasce è la tua mappa di oggi.</p>' +
      '<div class="cost-scelte" id="cost-scelte"></div>' +
      '<div class="cost-tela" id="cost-tela"></div>' +
      '<div class="cost-esito" id="cost-esito"></div>';
  }

  function fraseCostellazione() {
    var nomi = scelteCost.map(function (n) { return parola(n).nome; });
    if (!nomi.length) return '';
    if (nomi.length === 1) return 'Oggi la mia speranza ha il volto di ' + nomi[0] + '.';
    if (nomi.length === 2) return 'Oggi cammino con ' + nomi[0] + ' e ' + nomi[1] + '.';
    return 'Oggi la mia speranza parte da ' + nomi[0] + ', attraversa ' + nomi[1] +
      ' e si affida a ' + nomi[2] + '.';
  }

  function disegnaCostellazione() {
    var scelte = $('#cost-scelte');
    var tela = $('#cost-tela');
    var esito = $('#cost-esito');
    if (!scelte || !tela || !esito) return;

    scelte.innerHTML = PAROLE.map(function (p) {
      var attiva = scelteCost.indexOf(p.n) !== -1;
      return '<button class="cost-parola" type="button" data-cost="' + p.n + '" aria-pressed="' +
        attiva + '">' + (p.n < 10 ? '0' + p.n : p.n) + ' · ' + esc(p.nome) + '</button>';
    }).join('');

    var pezzi = ['<svg viewBox="0 0 600 320" role="img" aria-label="Costellazione delle parole scelte">'];
    PAROLE.forEach(function (p, i) {
      var xy = POSTI[i];
      var scelta = scelteCost.indexOf(p.n) !== -1;
      pezzi.push('<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="' + (scelta ? 6 : 3) +
        '" class="cost-punto" data-scelta="' + scelta + '"></circle>');
      if (scelta) {
        pezzi.push('<text x="' + xy[0] + '" y="' + (xy[1] + 22) +
          '" class="cost-etichetta" text-anchor="middle">' + esc(p.nome) + '</text>');
      }
    });
    for (var i = 1; i < scelteCost.length; i++) {
      var a = POSTI[scelteCost[i - 1] - 1];
      var b = POSTI[scelteCost[i] - 1];
      pezzi.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] +
        '" class="cost-linea"></line>');
    }
    pezzi.push('</svg>');
    tela.innerHTML = pezzi.join('');

    if (!scelteCost.length) {
      esito.innerHTML = '<p class="vuoto">Nessuna parola scelta: la costellazione compare qui.</p>';
      return;
    }
    esito.innerHTML = '<p class="cost-frase">' + esc(fraseCostellazione()) + '</p>' +
      '<ul class="cost-essenze">' + scelteCost.map(function (n) {
        var p = parola(n);
        return '<li><strong>' + esc(p.nome) + '</strong> — ' + esc(p.essenza) + '</li>';
      }).join('') + '</ul>' +
      '<div class="gioco-azioni">' +
      '<button class="bottone bottone-pieno" type="button" id="cost-salva">Salva nel diario</button>' +
      '<button class="bottone" type="button" id="cost-copia">Copia</button>' +
      '<button class="bottone" type="button" id="cost-ricomincia">Ricomincia</button>' +
      '</div>';
  }

  function scegliParolaCost(n) {
    var pos = scelteCost.indexOf(n);
    if (pos !== -1) scelteCost.splice(pos, 1);
    else if (scelteCost.length >= 3) { scelteCost.shift(); scelteCost.push(n); }
    else scelteCost.push(n);
    disegnaCostellazione();
  }


  function collegaAttivita() {
    var tabs = $('#attivita-tabs');
    if (tabs) {
      tabs.addEventListener('click', function (e) {
        var b = e.target.closest('[data-attivita]');
        if (!b) return;
        var id = b.getAttribute('data-attivita');
        if (id === attivitaScelta) return;
        interrompiRespiro(true);
        attivitaScelta = id;
        disegnaAttivita();
      });
    }

    var corpo = $('#attivita-corpo');
    if (!corpo) return;
    corpo.addEventListener('click', function (e) {
      var g = e.target.closest('[data-gioco]');
      if (g) {
        var azione = g.getAttribute('data-gioco');
        if (azione === 'si') rispondiGioco(true);
        else if (azione === 'no') rispondiGioco(false);
        else if (azione === 'avanti') avantiGioco();
        else if (azione === 'ricomincia') ricominciaGioco();
        return;
      }
      if (e.target.closest('#respiro-avvia')) { avviaRespiro(); return; }
      if (e.target.closest('#respiro-stop')) { interrompiRespiro(); return; }
      if (e.target.closest('[data-respiro-ancora]')) { avviaRespiro(); aggiornaRespiro(); return; }
      if (e.target.closest('[data-vai-al-diario]')) {
        var sezione = $('#diario');
        var area = $('#diario-testo');
        if (sezione) sezione.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (area) setTimeout(function () { area.focus({ preventScroll: true }); }, 420);
        return;
      }
      var c = e.target.closest('[data-cost]');
      if (c) { scegliParolaCost(parseInt(c.getAttribute('data-cost'), 10)); return; }
      if (e.target.closest('#cost-salva')) {
        var frase = fraseCostellazione();
        var bottoneSalva = $('#cost-salva');
        if (frase && aggiungiVoce(frase, 'desiderio')) {
          var statoTesto = $('#diario-stato');
          if (statoTesto) statoTesto.textContent = 'Costellazione salvata nel diario';
          if (bottoneSalva) {
            bottoneSalva.textContent = 'Salvata ✓';
            setTimeout(function () { bottoneSalva.textContent = 'Salva nel diario'; }, 2200);
          }
        }
        return;
      }
      if (e.target.closest('#cost-copia')) {
        copiaTesto(fraseCostellazione(), e.target.closest('#cost-copia'));
        return;
      }
      if (e.target.closest('#cost-ricomincia')) {
        scelteCost = [];
        disegnaCostellazione();
      }
    });
  }


  function collegaBarra() {
    var barra = $('#barra');
    var avanzamento = $('#avanzamento');
    var sezioni = $$('main section[id]');
    var linkNav = $$('.nav a');

    function misura() {
      var y = window.scrollY || window.pageYOffset;
      if (barra) barra.classList.toggle('solida', y > 40);
      if (avanzamento) {
        var altezza = document.documentElement.scrollHeight - window.innerHeight;
        var quota = altezza > 0 ? Math.min(1, y / altezza) : 0;
        avanzamento.style.width = (quota * 100) + '%';
      }
      var corrente = null;
      sezioni.forEach(function (s) {
        if (s.getBoundingClientRect().top <= 140) corrente = s.id;
      });
      linkNav.forEach(function (a) {
        var attivo = a.getAttribute('href') === '#' + corrente;
        if (attivo) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }

    window.addEventListener('scroll', misura, { passive: true });
    window.addEventListener('resize', misura);
    misura();
  }

  function collegaParole() {
    var cassa = $('#movimenti');
    if (cassa) {
      cassa.addEventListener('click', function (e) {
        var carta = e.target.closest('[data-parola]');
        if (carta) apriParola(parseInt(carta.getAttribute('data-parola'), 10));
      });
    }
    var chips = $('#chip-filtri');
    if (chips) {
      chips.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-movimento]');
        if (!chip) return;
        stato.movimento = chip.getAttribute('data-movimento');
        disegnaChip();
        disegnaMovimenti();
      });
    }
    var cerca = $('#cerca');
    if (cerca) {
      cerca.addEventListener('input', function () {
        stato.ricerca = cerca.value;
        disegnaMovimenti();
      });
    }
    var prog = $('#progresso');
    if (prog) {
      prog.addEventListener('click', function () {
        var sezione = $('#parole');
        if (sezione) sezione.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    var tema = $('#tema');
    if (tema) {
      tema.addEventListener('click', function () {
        applicaTema(stato.tema === 'notte' ? 'alba' : 'notte');
      });
    }
  }


  /* ---------------------------------------------------------
     Collegamenti profondi (#parola-3) e avvio
     --------------------------------------------------------- */
  function leggiIndirizzo() {
    var m = /^#parola-(\d+)$/.exec(window.location.hash || '');
    if (m) {
      var n = parseInt(m[1], 10);
      if (parola(n)) { apriParola(n, true); return; }
    }
    if (stato.parolaAperta != null) chiudiParola(true);
  }

  function avvia() {
    applicaTema(stato.tema);
    disegnaIntro();
    avviaBussola();
    disegnaAttivita();
    disegnaChip();
    disegnaMovimenti();
    aggiornaProgresso();
    disegnaBiblioTabs();
    disegnaBiblio();
    disegnaDomanda();
    disegnaGuida();
    collegaBussola();
    collegaAttivita();
    collegaPannello();
    collegaBiblio();
    collegaDiario();
    collegaGuida();
    collegaParole();
    collegaBarra();
    avviaCielo();
    leggiIndirizzo();
    window.addEventListener('hashchange', leggiIndirizzo);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', avvia);
  } else {
    avvia();
  }
})();
