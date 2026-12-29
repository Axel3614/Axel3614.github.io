// Il guastafeste (0.90.0; Among Us, dal vivo in giro per casa): stanze, compiti, ruoli, guasti e chi ha che cosa. I giochini dei compiti sono in
// games/guasta-compiti.js, i disegni in disegni/guasta.js
T.guasta = (() => {
  // in: come si dice «vai…». SOLITE: quelle accese di partenza
  const STANZE = { salotto: ['Salotto', 'in salotto'], cucina: ['Cucina', 'in cucina'], bagno: ['Bagno', 'in bagno'], camera: ['Camera', 'in camera'], corridoio: ['Corridoio', 'in corridoio'], ingresso: ['Ingresso', "all'ingresso"], cameretta: ['Cameretta', 'in cameretta'], studio: ['Studio', 'nello studio'], balcone: ['Balcone', 'sul balcone'], giardino: ['Giardino', 'in giardino'], garage: ['Garage', 'in garage'], cantina: ['Cantina', 'in cantina'] };
  const SOLITE = ['salotto', 'cucina', 'bagno', 'camera', 'corridoio'];
  // nome, stanze dove ha senso ('' = dappertutto), passi (due: si torna dopo, o si finisce in un'altra stanza)
  const COMPITI = {
    piatti: ['Lava i piatti', 'cucina bagno giardino'],
    candeline: ['Accendi le candeline', 'cucina salotto camera'],
    palloncini: ['Gonfia i palloncini', ''],
    lucine: ['Ripara le lucine', ''],
    spazzatura: ['Butta la spazzatura', 'cucina ingresso garage giardino cantina balcone'],
    musica: ['Trova la musica', 'salotto camera cameretta studio garage cantina'],
    tavola: ['Prepara la tavola', 'salotto cucina balcone giardino'],
    bibite: ['Riempi i bicchieri', 'cucina salotto balcone giardino cantina'],
    festone: ['Appendi il festone', ''],
    citofono: ['Il codice del cancello', 'ingresso corridoio garage giardino studio'],
    calzini: ['Appaia i calzini', 'camera cameretta bagno corridoio cantina'],
    zanzare: ['Scaccia le zanzare', ''],
    foto: ['Scatta la foto', ''],
    specchio: ['Pulisci lo specchio', 'bagno camera ingresso corridoio cameretta'],
    torta: ['Cuoci la torta', 'cucina', 2],
    regalo: ['Porta il regalo', '', 2],
    trombetta: ['Suona la trombetta', '']
  };
  const LUNGHI = ['torta', 'regalo'], ASPETTA = 30;   // la torta sta in forno mezzo minuto
  // chiave: [nome, da che parte sta (g: guastafeste), cosa fa, il tasto del potere, ogni quanti secondi]
  const RUOLI = {
    sitter: ['Baby-sitter', '', 'Quando vuoi, guardi chi si è addormentato', 'Guarda chi dorme', 40],
    tuttofare: ['Tuttofare', '', 'Una volta per giro aggiusti un guasto da dove sei', 'Aggiusta da qui', 0],
    urlo: ['Tromba umana', '', 'Se ti addormentano, il tuo telefono si mette a urlare', '', 0],
    segugio: ['Segugio', '', 'Scegli una persona: ti dice in che stanza ha fatto l\'ultimo compito', 'Segui qualcuno', 45],
    detective: ['Detective', '', 'Quando si trova qualcuno a nanna, ti arrivano dei nomi: uno è un guastafeste', '', 0],
    giudice: ['Giudice', '', 'Una volta in tutta la partita puoi annullare una votazione', '', 0],
    trasforma: ['Trasformista', 'g', 'Una volta per giro un tuo compito finto sembra vero: la barra sale', 'Il prossimo sembra vero', 0],
    felpato: ['Passo felpato', 'g', 'Chi tocchi si addormenta dopo 15 secondi: hai il tempo di allontanarti', '', 0],
    sonnambulo: ['Sonnambulo', 'g', 'Chi tocchi, dopo 40 secondi si alza e se ne va: chi lo trova più?', '', 0]
  };
  const ANGELO = ['Angelo custode', '', 'Dormi, ma puoi proteggere una persona per 30 secondi', 'Proteggi qualcuno', 60];
  const GUASTI = {
    luce: ['La luce', 'Salta la luce!', 'Riattacca il contatore'], arrosto: ['Il forno', "L'arrosto brucia!", 'Spegni il gas|Apri la finestra'],
    stereo: ['Lo stereo', 'Musica a tutto volume!', 'Abbassa lo stereo'], porte: ['Le porte', 'Porta bloccata', '']
  };
  const dove = (t, stanze) => { const v = COMPITI[t][1], l = v ? stanze.filter(s => v.split(' ').includes(s)) : stanze; return l; };
  // a ognuno i suoi compiti: uno uguale per tutti (chi mente su quello si scopre), al massimo uno lungo, stanze il più possibile diverse
  const assegna = (n, quanti, stanze, { sentono, corti } = {}) => {
    const buoni = Object.keys(COMPITI).filter(t => t !== 'trombetta' && dove(t, stanze).length && !(corti && LUNGHI.includes(t)));
    const uno = (t, usate) => { const l = dove(t, stanze), nuove = l.filter(s => !usate.includes(s)), s = T.pick(nuove.length ? nuove : l); return t === 'regalo' ? { t, s, s2: T.pick(stanze.filter(x => x !== s)) } : { t, s }; };
    const comune = sentono ? uno('trombetta', []) : uno(T.pick(buoni.filter(t => !LUNGHI.includes(t))), []);
    return Array.from({ length: n }, () => {
      const l = [comune], usate = [comune.s]; let mazzo = T.shuffle(buoni.filter(t => t !== comune.t)), lungo = false;
      while (l.length < quanti) {
        if (!mazzo.length) mazzo = T.shuffle(buoni.filter(t => !LUNGHI.includes(t)));   // case piccole e tanti compiti: qualcuno si ripete, in un'altra stanza
        const t = mazzo.pop(); if (LUNGHI.includes(t)) { if (lungo) continue; lungo = true; }
        const c = uno(t, usate); usate.push(c.s); l.push(c);
      }
      return T.shuffle(l);
    });
  };
  return { STANZE, SOLITE, COMPITI, LUNGHI, ASPETTA, RUOLI, ANGELO, GUASTI, dove, assegna };
})();
