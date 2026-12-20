{
// I ruoli di Lupi, uno per riga: chiave|disegno|nome|"era …"|cosa fa (lo legge
// chi lo riceve e chi sceglie i ruoli). Cosa succede davvero è in
// games/lupi.js: testo e regola si cambiano insieme. p: da che parte sta (v
// villaggio, l lupo, a aiuta i lupi, s gioca da solo).
const ruoli = T.data.ruoli = {};
const gruppo = (titolo, p, t) => [titolo, T.righe(t).map(x => {
  const [id, em, nome, un, fa] = x.split('|');
  ruoli[id] = { p, em, nome, un, fa };
  return id;
})];
gruppo('', 'v', 'abitante|🏡|Abitante|un abitante|Niente poteri: ascolta, sospetta e vota bene. Il villaggio conta su di te.');
gruppo('', 'l', 'lupo|🐺|Lupo|un lupo|Di notte, con gli altri lupi, scegli chi eliminare. Di giorno fingi di essere un abitante.');
// i gruppi da cui si scelgono, nelle impostazioni
T.data.ruoliGruppi = [
  gruppo('Villaggio: si svegliano di notte', 'v', `
    veggente|🔮|Veggente|il veggente|Ogni notte indichi una persona: il narratore ti dice se è un lupo.
    medico|💊|Medico|il medico|Ogni notte salvi una persona, anche te. Non la stessa due notti di fila.
    strega|🧪|Strega|la strega|Hai due pozioni, una volta sola ciascuna: una salva chi hanno scelto i lupi, l'altra elimina chi vuoi tu.
    cupido|💘|Cupido|Cupido|La prima notte fai innamorare due persone, anche te. Se una esce, esce anche l'altra. Se restano le ultime due, vincono loro.
    guardia|🛡️|Guardia del corpo|la guardia del corpo|Ogni notte proteggi un'altra persona: i colpi li prendi tu. Al primo resisti, al secondo esci.
    signora|💃|Signora in rosso|la signora in rosso|Ogni notte puoi dormire da qualcuno: a casa tua i lupi non ti trovano. Ma se vai da un lupo, o da chi esce quella notte, esci anche tu.
    nonna|👵|Nonna brontolona|la nonna brontolona|Ogni notte zittisci una persona: il giorno dopo non parla e non vota. Non la stessa due notti di fila.
    investigatore|🔎|Investigatore|l'investigatore|Ogni notte indichi due persone: il narratore ti dice se stanno dalla stessa parte.
    aura|✨|Veggente dell'aura|il veggente dell'aura|Ogni notte indichi una persona: il narratore ti dice se ha un ruolo speciale. Quale, non lo sai.
    guardiacaccia|🐾|Guardiacaccia|il guardiacaccia|Di notte metti una trappola a casa di qualcuno, anche tua. Dalla notte dopo, se i lupi vanno lì, esce uno di loro.
    vigilante|🦸|Vigilante|il vigilante|Una volta sola, di notte, elimini chi vuoi. Se era del villaggio, esci anche tu.
    tiratore|🏹|Tiratore scelto|il tiratore scelto|Ogni notte prendi di mira una persona, o tiri a quella che avevi di mira. Hai due frecce: se è del villaggio, esci tu.
    dispettoso|😈|Dispettoso|il dispettoso|Una volta sola, di notte, decidi che il giorno dopo si vota due volte.
    medium|👻|Medium|il medium|Una volta sola, di notte, riporti in gioco chi è fuori: torna come semplice abitante.
    ladro|⚰️|Ladro di tombe|il ladro di tombe|Sulla tua carta c'è un nome: quando quella persona esce, prendi il suo ruolo.
    inquisitore|📜|Inquisitore|l'inquisitore|Ogni notte indichi una persona: se è nella setta, esce.`),
  gruppo('Villaggio: di notte dormono', 'v', `
    cacciatore|🎯|Cacciatore|il cacciatore|Se esci, di notte o di giorno, prima di andartene porti con te chi vuoi.
    sindaco|🏛️|Sindaco|il sindaco|Di giorno, quando vuoi, dici a tutti chi sei: da lì il tuo voto vale doppio.
    principe|👑|Principe|il principe|La prima volta che il villaggio ti vota fuori, sveli chi sei e resti.
    gemello|👥|Gemello|uno dei gemelli|Siete in due, vi conoscete e siete tutti e due del villaggio: di uno ti puoi fidare.
    pistolero|🤠|Pistolero|il pistolero|Di giorno puoi sparare a chi vuoi: hai due colpi, uno al giorno. Dal primo, però, tutti sanno chi sei.
    sacerdote|⛪|Sacerdote|il sacerdote|Una volta sola, di giorno, lanci l'acqua santa a una persona: se è un lupo esce, se no esci tu.
    pacifista|🕊️|Pacifista|il pacifista|Una volta sola, di giorno, fai svelare il ruolo di una persona. Quel giorno non si vota.
    apprendista|🎓|Apprendista veggente|l'apprendista veggente|Se il veggente esce, da quel momento il veggente sei tu.
    tosto|💪|Tipo tosto|il tipo tosto|Se i lupi ti scelgono non esci subito: resisti ancora un giorno, poi la notte dopo esci.
    saggio|🦉|Saggio|il saggio|La prima volta che i lupi ti scelgono, resisti. Ma se il villaggio ti vota fuori, tutti i suoi poteri spariscono.
    scienziato|💥|Scienziato pazzo|lo scienziato pazzo|Se esci, il laboratorio salta in aria: escono anche le due persone sedute accanto a te.
    ubriaco|🍺|Ubriaco|l'ubriaco|Per tutta la partita non puoi parlare: solo gesti e versi.
    tonto|🤪|Tonto|il tonto|Se il villaggio ti vota fuori, sveli chi sei e resti. Ma da lì non voti più.
    licantropo|🌕|Licantropo|il licantropo|Sei del villaggio. Ma se i lupi ti scelgono, invece di uscire diventi un lupo.
    presidente|🎩|Presidente|il presidente|Tutti sanno chi sei, e se esci il villaggio ha perso. Per fortuna c'è sempre una guardia del corpo.`),
  gruppo('Lupi speciali, al posto di un lupo', 'l', `
    capobranco|🥇|Capobranco|il capobranco|Scegli con gli altri lupi chi eliminare. Se non siete d'accordo, decidi tu.
    cucciolo|🐶|Cucciolo|il cucciolo|Sei un lupo come gli altri. Se esci, la notte dopo i lupi si vendicano: scelgono due persone.
    gatto|😼|Gatto mammone|il gatto mammone|Stai con i lupi. Una volta sola, la persona che avete scelto non esce: diventa un lupo.
    lupoveggente|👀|Lupo veggente|il lupo veggente|Sei un lupo. Ogni notte indichi una persona e il narratore ti mostra il suo ruolo.
    incubo|😱|Lupo dell'incubo|il lupo dell'incubo|Sei un lupo. Due volte in tutta la partita mandi un incubo a una persona: quella notte il suo potere non funziona.
    ombra|🌘|Lupo dell'ombra|il lupo dell'ombra|Sei un lupo. Una volta sola fai calare il buio: il giorno dopo si vota a occhi chiusi e i voti dei lupi valgono doppio.
    solitario|🏔️|Lupo solitario|il lupo solitario|Di notte scegli con gli altri lupi, ma vinci solo se resti l'ultimo lupo.
    stregone|🧙|Stregone|lo stregone|Sei dalla parte dei lupi, ma non sai chi sono. Ogni notte indichi una persona: il narratore ti dice se è il veggente.`),
  gruppo('Da soli contro tutti', 's', `
    giullare|🤡|Giullare|il giullare|Vinci da solo se il villaggio ti vota fuori: fatti sospettare!
    taglie|💰|Cacciatore di taglie|il cacciatore di taglie|Sulla tua carta c'è un nome: vinci da solo se il villaggio vota fuori quella persona. Se esce in un altro modo, diventi un abitante.
    assassino|🔪|Assassino|l'assassino|Sei solo contro tutti. Ogni notte elimini una persona, e i lupi non possono eliminarti. Vinci se resti alla fine.
    piromane|🔥|Piromane|il piromane|Sei solo contro tutti. Ogni notte versi la benzina a casa di una o due persone, oppure accendi: escono tutte insieme.
    setta|🕯️|Capo della setta|il capo della setta|Ogni notte fai entrare una persona nella setta, senza che lo sappia. Vinci se chi resta in gioco è tutto nella setta.`)
];
ruoli.stregone.p = 'a';
}
