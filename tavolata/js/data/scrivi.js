// I giochi in cui si scrive (js/games/scrivi.js), una carta per riga.
// Il dizionario: parola = il significato vero (corto, come lo scriverebbe uno di voi)
T.data.dizionario = T.righe(`
Acribia = precisione scrupolosa in un lavoro
Allampanato = alto e magrissimo
Ambage = giro di parole lungo e confuso
Abigeato = furto di bestiame
Abbiosciarsi = lasciarsi cadere senza forze
Anacoluto = frase che cambia costruzione a metà
Anodino = che calma il dolore
Apotropaico = che tiene lontana la sfortuna
Arzigogolo = ragionamento complicato e inutile
Azzimato = vestito con una cura esagerata
Babbuasso = persona sciocca, babbeo
Baiadera = danzatrice sacra dell'India
Baluginare = apparire e sparire in un attimo
Bargello = capo delle guardie nelle città medievali
Bolso = detto di un cavallo che respira a fatica
Brachilogia = il dire molto con pochissime parole
Bubbolare = il verso del gufo
Burbanza = arroganza, aria da padrone
Cachinno = risata sguaiata
Calepino = grosso vocabolario
Carabattola = oggetto di poco valore
Catafratto = coperto da un'armatura pesante
Cerulo = del colore del cielo
Cerusico = il chirurgo di una volta
Chiosare = spiegare un testo difficile con una nota
Claudicare = zoppicare
Coacervo = mucchio disordinato di cose diverse
Cogitabondo = immerso nei suoi pensieri
Concione = discorso solenne davanti a una folla
Crapula = il mangiare e bere senza misura
Crocidare = il verso del corvo
Deliquio = svenimento
Diuturno = che dura molto a lungo
Eburneo = bianco come l'avorio
Edace = che divora tutto
Efelide = lentiggine
Elzeviro = articolo di cultura sul giornale
Epistassi = il sangue dal naso
Esiziale = che porta rovina o morte
Facondia = facilità nel parlare bene
Fanfaluca = pezzetto di carta bruciata che vola in aria
Fedifrago = che tradisce i patti
Ferale = che annuncia una morte
Filugello = il baco da seta
Fimbria = la frangia in fondo a un vestito
Gaglioffo = furfante buono a nulla
Garrulo = che chiacchiera o cinguetta senza sosta
Ghiribizzo = idea improvvisa e stravagante
Gibigiana = riflesso di luce che balla sul muro
Gineceo = le stanze delle donne nella casa greca
Gloglottare = il verso del tacchino
Gualdrappa = drappo che copre la schiena del cavallo
Icastico = che dice tutto con poche parole efficaci
Ierofante = sacerdote dei misteri nell'antica Grecia
Imbelle = che non sa combattere
Improntitudine = sfacciataggine insistente
Inane = inutile, che non serve a niente
Indefesso = che non si stanca mai
Infingardo = pigro che evita ogni fatica
Inopia = grande povertà
Iperuranio = il luogo oltre il cielo dove Platone metteva le idee
Ircocervo = animale fantastico, mezzo capra e mezzo cervo
Lacerto = la parte muscolosa del braccio
Lapazza = pezzo di legno che rinforza l'albero di una nave
Lepido = spiritoso, arguto
Lutulento = pieno di fango
Mallo = la buccia verde della noce
Malmostoso = scontroso e di cattivo umore
Mefitico = che puzza in modo insopportabile
Mellifluo = che finge di essere dolce
Mendace = bugiardo
Micragnoso = molto tirchio
Moccolo = pezzetto di candela consumata
Nequizia = cattiveria, malvagità
Obnubilare = annebbiare la mente
Ondivago = che cambia idea di continuo
Onusto = carico, che porta un grande peso
Palafreno = cavallo da parata nel Medioevo
Palingenesi = rinascita, rinnovamento totale
Paupulare = il verso del pavone
Pedissequo = che copia senza metterci niente di suo
Pertugio = buco stretto
Petricore = l'odore della terra dopo la pioggia
Pispola = uccellino simile all'allodola
Pitale = vaso da notte
Pletora = quantità esagerata di qualcosa
Ponzare = pensare a lungo sforzandosi
Procella = tempesta in mare
Prodromo = segnale che qualcosa sta per arrivare
Prosapia = famiglia di antica nobiltà
Protervo = arrogante e ostinato
Quadrivio = incrocio di quattro strade
Rabberciare = aggiustare alla meglio
Rapsodo = cantore di poemi nella Grecia antica
Refolo = soffio leggero di vento
Rubizzo = rosso in viso e in buona salute
Rutilante = rosso acceso e splendente
Ruzzare = giocare rincorrendosi, come i cuccioli
Sbrendolo = pezzo di stoffa che penzola da un vestito
Sciamannato = trasandato, vestito male
Sesquipedale = lunghissimo, smisurato
Sicofante = chi fa la spia
Smargiasso = chi si vanta di imprese mai fatte
Solluchero = stato di grande piacere
Stambugio = stanzino buio e squallido
Stentoreo = detto di una voce molto forte
Strapuntino = sedile pieghevole di fortuna
Sussiego = aria di superiorità
Tanghero = persona rozza e maleducata
Tetragono = che resiste a tutto
Transeunte = che passa e non dura
Trasecolare = restare a bocca aperta
Trasumanare = andare oltre i limiti umani
Turibolo = il vaso dell'incenso in chiesa
Ubbia = paura senza motivo
Uggia = noia mista a malinconia
Usbergo = la parte dell'armatura che copre il petto
Uzzolo = voglia improvvisa, capriccio
Vanesio = vanitoso e un po' sciocco
Vaniloquio = discorso senza senso
Vellicare = fare il solletico
Verecondo = pieno di pudore
Vituperio = insulto pesante
Zigare = il verso del coniglio
Zirlare = il verso del tordo
Zuzzurellone = adulto che ha sempre voglia di giocare
`).map(x => x.split(' = '));

// Botta e risposta: si completa o si risponde, vince la risposta che piace di più
T.data.botta = T.righe(`
La cosa peggiore da dire al primo appuntamento
Il titolo del film sulla tua vita
Un regalo di Natale che nessuno vuole
La scusa perfetta per arrivare in ritardo
Il nome di una crociera da evitare
La cosa più strana da trovare nel frigo
Una nuova legge che farei domani
Il motto sullo stemma della nostra famiglia
Che cosa pensa il gatto quando ci guarda?
Il peggior nome per un ristorante
Un superpotere del tutto inutile
La prima cosa che dirò agli alieni
Il messaggio che non vorresti mandare al capo
Cosa c'è davvero nel polpettone della mensa?
Una frase da non dire mai in ascensore
Il segreto per vivere cento anni
Uno sport nuovo per le prossime Olimpiadi
Il peggior gusto di gelato possibile
Cosa fa Babbo Natale ad agosto?
Il nome di una squadra che perde sempre
Un corso serale che nessuno frequenterebbe
Cosa nasconde la nonna in soffitta?
La recensione a una stella di casa mia
La cosa che urlerei dalla finestra a mezzanotte
Un proverbio nuovo di zecca
Il peggior momento per ridere
Come finisce davvero la storia di Cenerentola?
Una cosa da non comprare mai usata
Il nome del mio cavallo da corsa
La clausola scritta in piccolo nel contratto
Un animale che non dovrebbe volare
La peggior canzone da mettere a un matrimonio
Cosa dicono le piante quando esci di casa?
Il titolo del giornale di domani
Il lavoro peggiore in un castello
Una cosa che la zia dice a ogni pranzo di Natale
Il cartello che manca all'entrata di casa nostra
Perché i calzini spariscono in lavatrice?
Il primo comandamento del divano
Un modo elegante per dire che sei in bolletta
Il regalo perfetto per chi ha già tutto
Un ingrediente che non va sulla pizza
Cosa scriverei sulla mia maglietta
Il gadget inutile che comprerebbero tutti
Come si chiama il mio pianeta?
Una bugia che dicono tutti i genitori
L'ultima cosa da fare prima di un esame
Il vero motivo per cui si sono estinti i dinosauri
Un nome d'arte per il più timido del tavolo
Cosa succede in ufficio quando nessuno guarda?
La domanda da non fare mai a un mago
Il peggior posto dove addormentarsi
Una nuova festa da mettere sul calendario
Il soprannome che mi darebbe un pirata
La password che userebbe mio nonno
Cosa c'è alla fine dell'arcobaleno?
Un consiglio terribile per chi si sposa
Il peggior souvenir da portare a casa
La cosa che un cane scriverebbe nel suo diario
Il nome di un profumo che non venderà mai
Un gioco da tavolo troppo noioso
La frase che chiude ogni litigata
Un motivo assurdo per chiamare i pompieri
Cosa direbbe il mio telefono se potesse parlare?
Il piatto forte del ristorante all'inferno
Una regola che manca nel galateo
La trama di una serie che dura una puntata
Il peggior travestimento per Carnevale
Cosa troverò nell'uovo di Pasqua più grande del mondo?
Il titolo di un libro che nessuno finirebbe
Come convincere un vampiro a non mordere
Un difetto che diventa un pregio
Il messaggio nella bottiglia arrivata in spiaggia
Una scusa per non fare i compiti nel 3000
Il peggior discorso per un brindisi
Una cosa che non dovrebbe avere le ruote
Il nome della mia isola deserta
Cosa pensa il pesce rosso tutto il giorno?
Un premio che vincerei di sicuro
La cosa meno romantica da dire al tramonto
Il vero lavoro di chi sta dietro al sipario
Una notizia che farebbe impazzire mia madre
Il nuovo gusto delle patatine
Il primo giorno di lavoro di un fantasma
Cosa manca davvero alla Torre di Pisa?
Un oggetto che meriterebbe le scuse
La peggior risposta a «ti amo»
Cosa c'è dentro la borsa della befana?
Una frase da scrivere sul biscotto della fortuna
Il peggior tatuaggio possibile
Se comandassi io, il lunedì sarebbe…
Il segreto dello chef è…
Non aprire quella porta: dentro c'è…
La vita è come una lasagna: …
Dottore, ho un problema: …
Caro Babbo Natale, quest'anno vorrei…
Ho litigato con il navigatore perché…
Ricetta della felicità: due uova, farina e…
Il mio alibi? Ero…
La mia ultima parola famosa: …
In casa mia è vietato…
Il drago non sputa più fuoco perché…
Ho vinto la lotteria e subito…
Se il mio cane fosse sindaco, …
Il treno è in ritardo a causa di…
Mi hanno bocciato all'esame di guida perché…
La luna, da vicino, sa di…
Il re è nudo, ma almeno…
Chi dorme non piglia pesci, ma…
Tanto va la gatta al lardo che…
Rosso di sera, …
A caval donato non si guarda…
Chi trova un amico…
Meglio un uovo oggi che…
Non c'è due senza…
Il segno più chiaro che sei invecchiato
La cosa più bella da fare quando salta la corrente
Una scusa per tenersi l'ultima fetta di torta
Il peggior posto dove dimenticare gli occhiali
Cosa scriverebbe un pinguino in una cartolina?
La medaglia che meriterei stasera
Il titolo della canzone dell'estate prossima
Un modo per far durare meno le riunioni
Il nome di battaglia della suocera
Cosa si dicono due semafori?
Il peggior regalo di compleanno per un bambino
L'annuncio che nessuno vuole sentire in aereo
Una cosa che i nostri nipoti non crederanno
Il monumento che faranno a me
La vera storia del panettone
Cosa fanno le statue dei musei di notte?
Il consiglio che darei a me stesso a dieci anni
Il peggior posto dove prendere il singhiozzo
Un nuovo segno zodiacale
La frase che non dice mai nessun idraulico
Una cosa piccola che mi fa arrabbiare tantissimo
Il mestiere del futuro
Cosa c'è sotto il letto?
La foto che non pubblicherei mai
Un'arma segreta contro le zanzare
La prima regola della nostra tavola
`);

// Chi l'ha scritto?: domande su di voi, poi si indovina di chi è la risposta
T.data.firma = T.righe(`
La cosa più strana che hai mangiato
Il lavoro che sognavi da bambino
Una paura che non dici mai
Il cibo che mangeresti ogni giorno
La canzone che canti sotto la doccia
Un posto dove torneresti subito
La prima cosa che fai quando ti svegli
Un talento che nessuno conosce
Una cosa che non sai fare per niente
Il film che hai visto più volte
L'oggetto che salveresti da un incendio
La bugia più grossa che hai detto a scuola
Una cosa che ti fa ridere sempre
Il soprannome che avevi da piccolo
Un rumore che non sopporti
La vacanza peggiore della tua vita
Quello che faresti con un milione di euro
Il regalo più brutto che hai ricevuto
Una cosa che hai rotto e non hai mai confessato
Il personaggio famoso con cui ceneresti
L'ultima volta che hai pianto dal ridere
Una cosa che collezioni o collezionavi
Il tuo piatto forte in cucina
La materia che odiavi a scuola
Un'abitudine di cui ti vergogni un po'
Dove saresti adesso, se potessi scegliere?
La spesa più stupida che hai fatto
Una cosa che fai solo quando sei a casa da solo
L'animale che vorresti essere
Il tuo peggior difetto, detto con onestà
Un complimento che non dimentichi
La cosa che ti manca di più dell'infanzia
Il superpotere che sceglieresti
La serie o il cartone della tua infanzia
Un posto dove non metterai mai piede
La cosa più coraggiosa che hai fatto
Una parola che usi troppo spesso
L'ultima cosa che hai cercato su internet
La peggior figuraccia che ricordi
Un odore che ti riporta a casa
La cosa che ti fa perdere la pazienza
Il compleanno che ricordi meglio
Una cosa che impareresti domani, se potessi
Il tuo momento preferito della giornata
Un cibo che proprio non mandi giù
La cosa più vecchia che hai in casa
Una superstizione in cui credi, almeno un po'
Il primo ricordo che hai
La persona che ti fa ridere di più
Una cosa che hai imparato quest'anno
Lo sport che dovresti riprendere
Quello che ordini sempre in pizzeria
L'acquisto di cui vai più fiero
Il film che ti ha fatto piangere
La stagione che preferisci e perché
Un'app che dovresti cancellare
Il luogo dove ti sei perso
La cosa che rimandi sempre
Un sogno che fai spesso
Quello che vorresti trovare sotto l'albero
Il voto più basso che hai preso
Una moda che hai seguito e di cui ti penti
La frase che ripeteva sempre un tuo parente
La cosa che non presti a nessuno
Il viaggio che farai prima o poi
Un gioco a cui giocavi da bambino
Quello che diresti al te stesso di dieci anni fa
Una cosa che fai meglio di tutti qui
L'ora in cui vai a dormire davvero
La cosa più preziosa nel tuo portafoglio
Il lavoro che non faresti mai
Un profumo o un sapore del Natale
Il libro che non sei riuscito a finire
La gara o il premio che hai vinto
Una scusa che usi spesso
Il tuo peggior appuntamento
Una cosa che ti rilassa subito
L'insegnante che non dimentichi
La cosa più pazza che hai fatto per amore
Una decisione che rifaresti uguale
Cosa ti ha fatto arrabbiare questa settimana?
Un segreto che ormai puoi dire
Il cantante che non sopporti
La tua cena ideale: dove e con chi
La cosa più inutile che hai in casa
Il nome che avresti voluto avere
Un errore che ti ha insegnato qualcosa
Cosa fai per primo quando finisci di lavorare o studiare?
La città dove vivresti, se non qui
Il gesto più gentile che hai ricevuto
La notte più lunga della tua vita
Un oggetto che perdi sempre
Una cosa che credevi vera da piccolo
Il tuo rito prima di dormire
La cosa per cui spendi troppo
Quello che ti piace di più di stasera
Un posto segreto dove ti nascondevi
La foto più bella che hai nel telefono
Il messaggio che non hai mai mandato
Una promessa per l'anno nuovo
`);

// Due verità e una bugia: gli spunti per chi non sa cosa scrivere
T.data.spunti = T.righe(`
Un incidente buffo
Un posto dove sei stato
Una persona famosa che hai incontrato
Un animale che hai avuto
Una cosa che hai vinto
Un lavoro che hai fatto
Una cosa che hai mangiato
Una paura
Un talento
Un ricordo di scuola
Una cosa che hai perso
Un record personale
Un parente particolare
Una volta che ti sei fatto male
Una bugia che hai detto da piccolo
Uno sport che hai provato
Una notte strana
Un viaggio andato male
Un regalo assurdo
Una cosa che hai trovato per strada
Un concerto o una partita
Una coincidenza incredibile
Una cosa che non hai mai fatto
Un oggetto che hai costruito
`);
