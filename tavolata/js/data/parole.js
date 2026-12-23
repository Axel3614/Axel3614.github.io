// Le parole di Impostore, Il falsario, Scarabocchi, Chi sono e Mimo: di uso
// comune, alla portata di chiunque (anche della mamma). Le cose da appassionati
// stanno in categorie a parte, spente all'inizio (SPENTE in core.js).
// - Ogni riga è un gruppo di parole che si somigliano: in Undercover l'impostore
//   ne riceve un'altra della stessa riga.
// - Fra parentesi i due indizi dell'impostore (ne vede uno). GENERICI: devono
//   andare bene anche per altre cose. Cotoletta → Milano sì, pappagallo → piume
//   colorate no, farmacista → medicine no.
// Controllo: node prove/copertura.cjs
{
const PAROLE = {
  'Cibo': `
    Pizza (Napoli, sabato sera) | Focaccia (Genova, merenda) | Piadina (Romagna, spiaggia)
    Lasagna (domenica, nonna) | Cannelloni (ripieno, Natale) | Parmigiana (strati, estate)
    Carbonara (Roma, turisti) | Amatriciana (Lazio, macchia) | Pasta al pesto (Liguria, verde)
    Spaghetti (Italia, schizzi) | Gnocchi (giovedì, nonna) | Ravioli (sorpresa, brodo) | Tortellini (Bologna, Natale)
    Risotto (Milano, pazienza) | Minestrone (capricci, inverno) | Zuppa (cucchiaio, mosca)
    Hamburger (America, salsa) | Hot dog (stadio, America) | Kebab (notte, strada) | Panino (gita, fretta)
    Patatine fritte (bambini, dita) | Pop corn (cinema, rumore) | Noccioline (aperitivo, elefante)
    Sushi (Giappone, moda) | Involtini primavera (Cina, antipasto)
    Cotoletta (Milano, bambini) | Bistecca (Firenze, palestra) | Pollo arrosto (domenica, mani) | Polpette (nonna, avanzi)
    Uovo (Pasqua, colazione) | Frittata (avanzi, pic-nic) | Toast (fretta, bar)
    Mozzarella (Campania, estate) | Parmigiano (Emilia, topo) | Gorgonzola (puzza, coraggio)
    Prosciutto (Parma, estate) | Salame (merenda, cantina) | Mortadella (Bologna, rosa)
    Ketchup (America, macchia) | Maionese (frigorifero, tubetto) | Aceto (pulizie, smorfia)
    Pane (briciole, mattina presto) | Grissini (ristorante, attesa) | Crackers (merenda, briciole)
    Cornetto (bar, mattina) | Biscotti (nonna, colazione) | Pancake (America, domenica mattina) | Ciambella (poliziotto, luna park)
    Nutella (di nascosto, cucchiaio) | Marmellata (nonna, colazione) | Miele (tosse, orso)
    Gelato (passeggiata, estate) | Ghiacciolo (bambini, estate) | Frullato (palestra, rumore)
    Tiramisù (ristorante, energia) | Panna cotta (ristorante, bianco) | Budino (tremare, bambini) | Crostata (nonna, forno)
    Cioccolato (tristezza, San Valentino) | Caramella (nonna, dentista) | Gomma da masticare (scarpa, alito) | Zucchero filato (luna park, dita)
    Caffè (pausa, Napoli) | Tè (Inghilterra, influenza) | Cioccolata calda (neve, coperta) | Camomilla (nonna, nervoso)
    Vino (Toscana, tavola) | Birra (Germania, partita) | Spritz (Venezia, tramonto)
    Coca-Cola (America, rutto) | Aranciata (bambini, compleanno) | Acqua frizzante (ristorante, solletico)
    Polenta (Nord, inverno) | Purè (morbido, contorno)
    Tagliatelle (Bologna, ragù) | Orecchiette (Puglia, cime di rapa)
    Salsiccia (griglia, sagra) | Würstel (Germania, crauti) | Costine (barbecue, salsa)
    Spezzatino (pentola, patate) | Bollito (Piemonte, salsa verde)
    Cozze (scoglio, nero) | Vongole (sabbia, guscio)
    Calamari fritti (anelli, limone) | Gamberi (cocktail, rosa) | Aragosta (ricchi, chele)
    Tonno (scatoletta, insalata) | Salmone (Norvegia, rosa) | Acciughe (sale, Liguria)
    Ricotta (morbida, pecora) | Pecorino (Sardegna, grattugia) | Emmental (buchi, Svizzera)
    Cereali (tazza, pubblicità) | Fette biscottate (briciole, dieta) | Yogurt (vasetto, frigo) | Merendina (ricreazione, zaino)
    Babà (rum, spugna) | Sfogliatella (Napoli, croccante) | Maritozzo (Roma, panna)
    Strudel (Trentino, cannella) | Torta di mele (merenda, forno) | Cheesecake (formaggio, frigo)
    Pasticcini (domenica, vassoio) | Bignè (crema, pasticceria)
    Chiacchiere (Carnevale, zucchero a velo) | Frittelle (uvetta, olio)
    Olio (frantoio, padella) | Sale (mare, pressione) | Pepe (starnuto, macinino) | Senape (gialla, Germania)
    Spremuta (vitamine, mattina) | Succo di frutta (cannuccia, merenda) | Limonata (picnic, bicchiere)
    Mojito (menta, Cuba) | Sangria (caraffa, vacanza) | Limoncello (Sorrento, digestivo)
    Cappuccino (schiuma, bar) | Latte (bianco, biberon)
    Supplì (Roma, filante) | Crocchette (patate, impanate) | Olive ascolane (Marche, ripiene)
    Paella (Valencia, riso) | Tacos (piccante, mais) | Ramen (brodo, bacchette) | Curry (spezie, giallo)
    Calzone (ripieno, mezzaluna) | Panzerotto (Puglia, fritto)
    Brodo (dado, inverno) | Pastina (stelline, malato)
    Tramezzino (triangolo, bar) | Bruschetta (antipasto, tostata)
    Lecca-lecca (bastoncino, colori) | Marshmallow (falò, morbido) | Liquirizia (nera, radice)`,

  'Frutta e verdura': `
    Mela (Biancaneve, dottore) | Pera (contadino, formaggio) | Uva (settembre, Capodanno)
    Fragola (maggio, San Valentino) | Ciliegia (orecchio, coppia)
    Banana (tennis, scivolare) | Ananas (pizza, Hawaii) | Cocco (spiaggia, isola deserta)
    Limone (tequila, smorfia) | Arancia (influenza, Natale) | Mandarino (dicembre, dita)
    Anguria (Ferragosto, spiaggia) | Melone (antipasto, estate)
    Pomodoro (rosso, estate) | Peperone (griglia, digestione) | Melanzana (estate, emoji) | Zucchina (orto, verde) | Carciofo (spine, Roma)
    Patata (Germania, sacco) | Carota (vista, abbronzatura) | Zucca (Halloween, carrozza)
    Cipolla (lacrime, alito) | Aglio (vampiro, alito) | Peperoncino (Calabria, sudore)
    Insalata (dieta, ospedale) | Lenticchie (soldi, Capodanno) | Piselli (principessa, freezer) | Fagioli (rumori, cowboy)
    Noce (scoiattolo, cervello) | Castagna (autunno, strada) | Oliva (aperitivo, pace)
    Pesca (sciroppo, luglio) | Albicocca (nocciolo, arancione) | Prugna (secca, viola)
    Kiwi (Nuova Zelanda, peloso) | Mango (tropici, succo) | Avocado (guacamole, nocciolo)
    Fico (agosto, foglia) | Dattero (Natale, Arabia) | Melagrana (chicchi, rubino)
    Mirtillo (blu, muffin) | Lampone (rosso, spine) | Mora (rovo, nera)
    Pompelmo (amaro, colazione) | Lime (verde, cocktail) | Cedro (Calabria, candito)
    Spinaci (Braccio di Ferro, verde) | Broccoli (vapore, alberelli) | Cavolfiore (bianco, puzza)
    Asparagi (primavera, punte) | Sedano (soffritto, gambo) | Radicchio (Treviso, amaro)
    Ceci (farinata, minestra) | Fave (maggio, pecorino)
    Riso (chicchi, sposi) | Mais (pannocchia, giallo) | Grano (spighe, farina)
    Cetriolo (maschera, verde) | Rucola (bresaola, foglie)
    Nocciola (Piemonte, crema) | Pinoli (pigna, pesto)`,

  'Animali': `
    Gatto (divano, strega) | Cane (parco, passeggiata)
    Criceto (cameretta, regalo) | Coniglio (mago, Pasqua) | Topo (cantina, urlo)
    Leone (re, circo) | Tigre (India, circo) | Leopardo (moda, velocità)
    Giraffa (savana, torcicollo) | Elefante (memoria, circo) | Ippopotamo (fango, Africa) | Rinoceronte (Africa, carro armato) | Zebra (strada, pigiama)
    Pinguino (cameriere, ghiaccio) | Orso polare (ghiaccio, solitudine) | Foca (circo, applauso)
    Delfino (tatuaggio, spettacolo) | Squalo (estate, film) | Balena (Pinocchio, spruzzo) | Polpo (abbraccio, scoglio)
    Coccodrillo (lacrime, borsa) | Serpente (paradiso, paura) | Tartaruga (cent'anni, insalata) | Lucertola (muro, sole) | Rana (principe, stagno)
    Scimmia (albero, dispetti) | Gorilla (guardia, petto) | Panda (Cina, abbraccio) | Koala (Australia, sonno) | Canguro (Australia, boxe)
    Cavallo (principe, corsa) | Asino (presepe, testardo) | Toro (Spagna, oroscopo) | Mucca (montagna, campana)
    Maiale (salvadanaio, fango) | Pecora (sonno, pastore) | Capra (montagna, insulto)
    Gallina (cortile, stupida) | Gallo (alba, Francia) | Papera (stagno, vasca da bagno) | Cigno (lago, eleganza)
    Piccione (piazza, statua) | Pappagallo (pirata, gabbia) | Aquila (montagna, Roma) | Gufo (notte, Harry Potter) | Pavone (vanità, giardino)
    Volpe (favola, pelliccia) | Lupo (luna, fiaba) | Orso (montagna, abbraccio) | Cervo (bosco, Natale) | Scoiattolo (parco, provviste)
    Zanzara (notte, estate) | Mosca (zuppa, fastidio) | Ape (fiore, paura) | Formica (pic-nic, fila) | Farfalla (pancia, primavera)
    Ragno (angolo, paura) | Scarafaggio (cucina, ciabatta) | Lumaca (pioggia, lattuga)
    Cammello (gobba, carovana) | Lama (Perù, sputo)
    Pipistrello (ultrasuoni, appeso) | Civetta (occhi, malaugurio)
    Fenicottero (una zampa, gamberetti) | Struzzo (sabbia, uova) | Cicogna (neonati, campanile)
    Rondine (primavera, nido) | Passero (briciole, cinguettio) | Corvo (nero, gracchiare)
    Gabbiano (molo, urla) | Pellicano (becco, pesci)
    Tucano (becco, tropici) | Colibrì (piccolissimo, fiori)
    Pesce rosso (boccia, memoria) | Pesce palla (gonfiarsi, spine) | Cavalluccio marino (coda, papà)
    Orca (bianco e nero, assassina) | Tricheco (zanne, ghiaccio) | Lontra (galleggiare, sasso)
    Coccinella (puntini, fortuna) | Lucciola (luce, giugno) | Calabrone (ronzio, grosso)
    Cavalletta (salto, verde) | Grillo (cri cri, campagna)
    Bruco (foglie, bozzolo) | Verme (terra, amo)
    Tacchino (Ringraziamento, novembre) | Oca (piumino, starnazzare) | Pulcino (giallo, pio pio)
    Mulo (testardo, carico) | Pony (piccolo, criniera)
    Ghepardo (velocità, macchie) | Iena (risata, avanzi)
    Bufalo (corna, fango) | Bisonte (prateria, mandria) | Alce (Canada, palchi)
    Lince (vista, orecchie) | Puma (agile, scarpe) | Giaguaro (macchie, foresta)
    Riccio (spine, letargo) | Talpa (cieca, tana) | Cinghiale (zanne, caccia)
    Procione (mascherina, spazzatura) | Puzzola (odore, strisce)
    Bradipo (lento, ramo) | Armadillo (corazza, palla)
    Camaleonte (colori, mimetizzarsi) | Iguana (squame, terrario) | Geco (soffitto, zampette)
    Cobra (incantatore, veleno) | Pitone (stritolare, gigante)
    Scorpione (pungiglione, oroscopo) | Millepiedi (zampe, terra)`,

  'In casa': `
    Divano (pisolino, serie TV) | Poltrona (nonno, lettura) | Sedia (vestiti, ufficio) | Letto (domenica, pigrizia) | Sgabello (bar, piano)
    Tavolo (famiglia, ping pong) | Scrivania (compiti, ufficio) | Comodino (notte, sveglia) | Cassetto (segreti, calzini) | Armadio (mostri, disordine)
    Cuscino (lotta, abbraccio) | Coperta (inverno, divano) | Materasso (soldi, schiena) | Lenzuolo (fantasma, hotel)
    Specchio (sfortuna, vanità) | Quadro (chiodo, museo) | Tenda (vento, nascondino) | Finestra (aria, vicini) | Porta (chiave, sbattere)
    Frigorifero (mezzanotte, calamite) | Forno (torta, domenica) | Microonde (fretta, avanzi) | Lavastoviglie (dopo cena, litigio) | Lavatrice (calzini, rumore)
    Doccia (cantare, mattina) | Vasca da bagno (relax, candele) | Lavandino (goccia, mani) | Water (giornale, telefono) | Bidet (Italia, francesi)
    Carta igienica (panico, supermercato) | Spazzolino (viaggio, mattina) | Sapone (scivolare, bolle) | Phon (rumore, parrucchiere)
    Scopa (strega, pavimento) | Aspirapolvere (gatto, sabato mattina) | Ferro da stiro (camicia, noia) | Spugna (piatti, mare) | Secchio (mare, pulizie)
    Lampada (genio, lettura) | Candela (blackout, romantico) | Lampadina (idea, fumetti) | Camino (Babbo Natale, montagna)
    Telecomando (potere, divano) | Citofono (scherzo, pizza) | Chiavi (tasca, panico) | Sveglia (lunedì, odio)
    Tappeto (Aladino, polvere) | Termosifone (inverno, calzini) | Ventilatore (estate, notte) | Condizionatore (agosto, litigio)
    Ascensore (silenzio, vicini) | Scale (fiatone, principessa) | Balcone (Romeo e Giulietta, piante) | Cantina (buio, vino) | Soffitta (polvere, ricordi)
    Forchetta (tavola, spaghetti) | Coltello (cuoco, film giallo) | Cucchiaio (minestra, gelato) | Padella (litigio, cucina) | Pentola (arcobaleno, acqua)
    Bicchiere (brindisi, ottimismo) | Tazza (colazione, ufficio) | Piatto (Grecia, lavello) | Bottiglia (messaggio, brindisi) | Tovaglia (macchia, pic-nic)
    Mensola (muro, soprammobili) | Libreria (scaffali, polvere) | Credenza (soggiorno, porcellane)
    Appendiabiti (ingresso, giacche) | Gruccia (gancio, camicie)
    Piumone (inverno, matrimoniale) | Trapunta (cucita, quadrati)
    Shampoo (forfora, flacone) | Bagnoschiuma (bolle, profumo) | Dentifricio (tubetto, menta)
    Asciugamano (telo, appeso) | Tappetino (scivolare, bagno)
    Pettine (nodi, tasca) | Spazzola (setole, piega)
    Mestolo (minestra, cucina) | Colino (pasta, buchi) | Grattugia (formaggio, scaglie)
    Cavatappi (sughero, cena) | Apriscatole (latta, coltellino)
    Mattarello (sfoglia, farina) | Tagliere (legno, salumi)
    Moka (fornello, gorgoglio) | Bollitore (fischio, acqua calda)
    Tostapane (fette, scatto) | Frullatore (lame, smoothie)
    Cornice (foto, chiodo) | Poster (cameretta, puntine)
    Vaso (fiori, cocci) | Pianta (annaffiare, terriccio)
    Stufa (legna, pellet) | Borsa dell'acqua calda (inverno, gomma)
    Zerbino (benvenuto, fango) | Campanello (din don, ospiti) | Spioncino (buco, sbirciare)
    Persiana (legno, verde) | Tapparella (cinghia, buio)
    Cuccia (osso, giardino) | Lettiera (sabbia, puzza) | Gabbia (uccellino, sbarre)
    Culla (neonato, dondolare) | Seggiolone (pappa, bambino)
    Stendino (mollette, bucato) | Asse da stiro (pieghevole, camicie)
    Pattumiera (pedale, differenziata) | Straccio (pavimento, polvere) | Paletta (polvere, briciole)`,

  'Mestieri': `
    Medico (attesa, calligrafia) | Infermiere (notte, pazienza) | Dentista (paura, bambini) | Veterinario (cucciolo, campagna) | Farmacista (camice, ricetta) | Chirurgo (serie TV, maschera)
    Pompiere (gatto, eroe) | Poliziotto (ciambella, sirena) | Carabiniere (barzelletta, strada) | Soldato (guerra, marcia) | Guardia del corpo (occhiali da sole, famosi) | Bagnino (estate, muscoli)
    Cuoco (televisione, urla) | Pizzaiolo (Napoli, acrobazie) | Fornaio (notte, profumo) | Pasticciere (zucchero, vetrina) | Gelataio (estate, piazza) | Macellaio (sangue, grembiule)
    Cameriere (mancia, equilibrio) | Barista (segreti, mattina)
    Parrucchiere (pettegolezzi, specchio) | Estetista (dolore, pettegolezzi) | Sarto (matrimonio, metro)
    Meccanico (unto, conto) | Idraulico (allagamento, conto) | Elettricista (scossa, buio) | Muratore (radio, sole) | Imbianchino (scala, giornali) | Falegname (Pinocchio, dita)
    Avvocato (parole, film americano) | Giudice (talent, silenzio) | Notaio (firma, casa nuova) | Commercialista (tasse, numeri) | Architetto (matita, casa)
    Pilota (velocità, cielo) | Hostess (sorriso, viaggio) | Astronauta (silenzio, bambini) | Tassista (chiacchiere, aeroporto) | Camionista (autostrada, notte) | Marinaio (tatuaggio, porto) | Postino (cane, bicicletta)
    Contadino (alba, stivali) | Pescatore (pazienza, alba) | Giardiniere (forbici, villa) | Pastore (montagna, presepe) | Cowboy (America, polvere)
    Attore (Oscar, finzione) | Cantante (Sanremo, doccia) | Ballerina (specchio, carillon) | Modella (dieta, Milano) | Mago (cappello, bambini) | Pagliaccio (circo, paura)
    Fotografo (matrimonio, sorriso) | Pittore (Parigi, disordine) | Scrittore (solitudine, caffè) | Giornalista (domande, fretta)
    Influencer (regali, vacanza) | Programmatore (notte, caffè)
    Calciatore (soldi, tatuaggi) | Arbitro (insulti, corsa) | Allenatore (panchina, urla)
    Ladro (notte, calza) | Spia (James Bond, segreti) | Detective (Londra, impermeabile)
    Maestra (elementari, gessetto) | Babysitter (genitori, sera)
    Ingegnere (calcoli, ponti) | Geometra (misure, catasto)
    Scienziato (laboratorio, esperimento) | Archeologo (scavi, anfore) | Astronomo (telescopio, stelle)
    Cassiere (scontrino, resto) | Commesso (negozio, vetrina) | Magazziniere (scatoloni, muletto)
    Segretaria (agenda, appuntamenti) | Centralinista (attesa, chiamate)
    Vigile (multa, incrocio) | Guardia giurata (pistola, sorveglianza)
    Prete (messa, tonaca) | Suora (convento, velo) | Frate (saio, convento)
    Salumiere (affettatrice, etto) | Pescivendolo (banco, ghiaccio) | Fruttivendolo (cassette, banco)
    Benzinaio (pieno, self service) | Gommista (pneumatici, cric)
    Netturbino (spazzatura, alba) | Spazzacamino (fuliggine, tetto)
    Fabbro (ferro, serrature) | Vetraio (Murano, soffiare) | Orafo (oro, gioielli)
    Regista (ciak, set) | Doppiatore (voce, cartoni)
    Scultore (marmo, scalpello) | Stilista (sfilate, tessuti)
    Presentatore (studio, quiz) | Comico (barzellette, palco) | Youtuber (video, iscritti)
    Controllore (biglietti, multa) | Macchinista (locomotiva, binari)
    Fattorino (pacchi, furgone) | Rider (bici, cena)
    Maggiordomo (villa, vassoio) | Badante (anziani, assistenza)
    Allevatore (stalla, mungere) | Apicoltore (arnie, tuta)
    Pediatra (vaccini, peso) | Oculista (lettere, vista) | Ostetrica (parto, neonato)
    Bibliotecaria (prestito, schedario) | Libraio (novità, scaffali)
    Agente immobiliare (appartamenti, provvigione) | Banchiere (mutuo, sportello)
    Sindaco (fascia, comune) | Politico (elezioni, promesse)
    Barbiere (rasoio, schiuma) | Tatuatore (aghi, inchiostro)
    Animatore (villaggio, balli) | Guida turistica (ombrello, gruppo)`,

  'Luoghi': `
    Ospedale (attesa, fiori) | Farmacia (scontrino, notte) | Cimitero (silenzio, fiori)
    Asilo (pianti, girotondo) | Università (caffè, affitto) | Biblioteca (silenzio, polvere)
    Aeroporto (abbracci, attesa) | Stazione (ritardo, abbracci) | Porto (gabbiani, partenza) | Autogrill (viaggio, panino) | Parcheggio (pazienza, multa)
    Supermercato (offerta, fila) | Centro commerciale (sabato, aria condizionata) | Mercato (urla, mattina) | Edicola (figurine, nonno) | Gioielleria (San Valentino, rapina)
    Banca (rapina, fila) | Ufficio postale (numerino, nonna) | Municipio (matrimonio, sindaco) | Tribunale (verità, film americano) | Ufficio (lunedì, caffè)
    Discoteca (notte, sudore) | Pub (Irlanda, chiacchiere) | Bar (mattina, giornale) | Casinò (Las Vegas, sfortuna)
    Ristorante (anniversario, conto) | Pizzeria (compleanno, sabato) | Fast food (autostrada, fretta) | Gelateria (passeggiata, fila)
    Palestra (gennaio, specchio) | Piscina (ciabatte, caldo) | Stadio (cori, domenica) | Terme (relax, accappatoio)
    Cinema (buio, appuntamento) | Teatro (applausi, velluto) | Museo (gita, noia) | Circo (bambini, equilibrio) | Zoo (domenica, tristezza) | Luna park (vertigini, estate) | Acquario (blu, gita)
    Chiesa (domenica, matrimonio) | Castello (fantasma, principessa) | Prigione (fuga, righe)
    Hotel (colazione, saponette) | Campeggio (zanzare, chitarra) | Agriturismo (Toscana, mangiare troppo)
    Fattoria (odore, alba) | Cantiere (pensionati, rumore) | Faro (tempesta, solitudine) | Miniera (buio, nani) | Labirinto (siepe, panico)
    Parco giochi (ginocchia, nonni) | Piazza (piccioni, mercato) | Ponte (lucchetti, fiume) | Semaforo (pazienza, clacson) | Rotonda (precedenza, panico)
    Panetteria (profumo, mattino) | Macelleria (bancone, carne) | Pescheria (ghiaccio, odore) | Pasticceria (vetrina, vassoi)
    Ferramenta (viti, attrezzi) | Tabaccheria (sigarette, gratta e vinci) | Profumeria (boccette, regali) | Lavanderia (gettoni, panni)
    Autolavaggio (spazzoloni, schiuma) | Officina (olio, ponte sollevatore)
    Caserma (soldati, branda) | Commissariato (denuncia, divise)
    Ambasciata (passaporto, bandiera) | Dogana (confine, controlli)
    Lido (ombrelloni, lettini) | Chiosco (bibite, panini)
    Sagra (paese, stand) | Fiera (bancarelle, padiglioni) | Mercatino di Natale (casette, vin brulé)
    Rifugio (sentiero, alta quota) | Baita (legno, Alpi)
    Villa (giardino, cancello) | Grattacielo (piani, vetrate) | Condominio (riunione, amministratore) | Monolocale (piccolo, studenti)
    Liceo (maturità, versioni) | Collegio (divisa, dormitorio)
    Convento (chiostro, clausura) | Monastero (preghiera, campane)
    Planetario (stelle, cupola) | Osservatorio (telescopio, cielo)
    Sala giochi (gettoni, flipper) | Escape room (lucchetti, enigmi)
    Acquapark (scivoli, onde artificiali) | Parco avventura (funi, imbrago)
    Casa di riposo (anziani, ospiti) | Orfanotrofio (adozione, istituto)
    Spa (massaggi, relax) | Sauna (vapore, Finlandia)
    Vicolo (stretto, gatti) | Viale (alberi, passeggio)
    Casello (pedaggio, autostrada) | Incrocio (precedenza, stop)`,

  'Nel mondo': `
    Roma (gatti, traffico) | Milano (nebbia, moda) | Napoli (caffè, scaramanzia) | Venezia (carnevale, innamorati) | Firenze (arte, bistecca)
    Parigi (innamorati, profumo) | Londra (pioggia, autobus) | New York (film, taxi) | Las Vegas (matrimonio, neon) | Hollywood (collina, sogni) | Tokyo (folla, luci)
    Torre Eiffel (proposta, ferro) | Torre di Pisa (foto, errore) | Colosseo (gatti, turisti) | Big Ben (puntualità, Peter Pan) | Statua della Libertà (nave, corona) | Piramidi (mistero, sabbia) | Muraglia Cinese (soldati, spazio) | Vaticano (guardie, colonne)
    Spagna (notte, toro) | Francia (profumo, rivalità) | Germania (birra, puntualità) | Inghilterra (tè, regina) | Svizzera (cioccolato, soldi) | Grecia (isole, filosofia) | Russia (freddo, spie)
    Giappone (gentilezza, treni) | Cina (folla, drago) | India (spezie, traffico) | Egitto (gatti, crociera) | Australia (lontano, surf)
    Stati Uniti (hamburger, grattacielo) | Brasile (carnevale, pallone) | Messico (siesta, piccante) | Argentina (bistecca, papa)
    Polo Nord (Babbo Natale, orsi) | Everest (fila, bandierina) | Cascate del Niagara (matrimonio, rumore) | Grand Canyon (America, vertigini) | Amazzonia (zanzare, pappagalli) | Hawaii (fiori, vulcano)
    Torino (Mole, Piemonte) | Bologna (portici, torri) | Genova (Lanterna, pesto) | Verona (Giulietta, Arena)
    Pompei (scavi, Vesuvio) | Capri (Faraglioni, yacht) | Amalfi (costiera, limoni)
    Sardegna (nuraghi, Costa Smeralda) | Puglia (trulli, orecchiette) | Toscana (cipressi, Chianti)
    Portogallo (fado, Lisbona) | Olanda (mulini, formaggio)
    Irlanda (trifoglio, verde) | Norvegia (fiordi, vichinghi) | Svezia (Stoccolma, Nobel)
    Austria (Vienna, Sacher) | Belgio (Bruxelles, waffle)
    Turchia (Istanbul, bazar) | Marocco (Marrakech, tajine)
    Islanda (geyser, ghiacciai) | Finlandia (laghi, Lapponia)
    Canada (acero, Toronto) | Alaska (gelo, igloo)
    Cuba (sigari, Avana) | Giamaica (reggae, Bob Marley) | Perù (Machu Picchu, Ande)
    Thailandia (Bangkok, massaggi) | Corea (K-pop, Seul) | Vietnam (risaie, guerra)
    Dubai (grattacieli, sceicchi) | Maldive (atolli, palafitte)
    Kenya (safari, savana) | Sudafrica (Mandela, Città del Capo) | Madagascar (lemuri, baobab)
    Sagrada Familia (Barcellona, Gaudí) | Acropoli (Atene, colonne)
    Cristo Redentore (Rio, braccia aperte) | Taj Mahal (marmo, amore) | Stonehenge (pietre, druidi)
    Fontana di Trevi (monetine, desiderio) | Ponte di Rialto (Canal Grande, negozi) | Duomo di Milano (Madonnina, guglie)
    Sahara (dune, oasi) | Polo Sud (Antartide, esploratori)
    Monte Bianco (Alpi, Courmayeur) | Dolomiti (Cortina, Trentino)
    Mar Rosso (Sharm, immersioni) | Caraibi (spiagge bianche, rum)`,

  'Sport e giochi': `
    Calcio (domenica, urla) | Basket (America, altezza) | Pallavolo (spiaggia, scuola) | Rugby (fango, abbraccio) | Baseball (America, guanto)
    Tennis (silenzio, erba) | Padel (moda, amici) | Ping pong (Cina, garage) | Racchettoni (spiaggia, fastidio) | Golf (ricchi, silenzio)
    Nuoto (spalle, mattina presto) | Tuffi (coraggio, panciata) | Surf (California, equilibrio)
    Sci (montagna, gesso) | Snowboard (inverno, cadute) | Pattinaggio (coppia, cadute)
    Boxe (Rocky, naso) | Karate (urlo, film) | Scherma (medaglia, maschera) | Wrestling (finzione, costume) | Sumo (Giappone, pannolone)
    Ciclismo (salita, maggio) | Maratona (New York, crampi) | Formula 1 (domenica, Monte Carlo) | MotoGP (rumore, ginocchio) | Equitazione (campagna, eleganza)
    Yoga (respiro, silenzio) | Danza classica (specchio, disciplina) | Ginnastica artistica (medaglia, equilibrio) | Arrampicata (vertigini, dita) | Paracadutismo (coraggio, urlo)
    Bowling (scarpe, compleanno) | Biliardo (bar, fumo) | Freccette (pub, precisione) | Tiro con l'arco (Robin Hood, concentrazione) | Calcio balilla (oratorio, bar)
    Scacchi (silenzio, regina) | Dama (nonno, mangiare) | Monopoli (litigi, soldi finti) | Briscola (nonni, bar) | Poker (bugia, occhiali da sole) | Tombola (nonna, fagioli)
    Nascondino (buio, infanzia) | Mosca cieca (compleanno, buio) | Palla avvelenata (scuola, vendetta) | Tiro alla fune (squadra, mani) | Ruba bandiera (campeggio, corsa)
    Puzzle (pazienza, pioggia) | Cruciverba (ombrellone, penna) | Cubo di Rubik (colori, genio) | Yo-yo (anni Novanta, dieta) | Domino (fila, cadere)
    Altalena (parco, spinta) | Scivolo (parco, sedere) | Aquilone (vento, spiaggia) | Girotondo (asilo, cadere)
    Pallanuoto (calottina, Settebello) | Canottaggio (remi, regata) | Windsurf (tavola, vela)
    Hockey (ghiaccio, disco) | Curling (scopette, pietra) | Bob (discesa, budello)
    Judo (kimono, tatami) | Taekwondo (calci, caschetto)
    Salto in alto (asticella, Fosbury) | Salto in lungo (sabbia, buca) | Salto con l'asta (pertica, volo)
    Staffetta (testimone, quattro) | Corsa a ostacoli (barriere, salto)
    Rally (sterrato, copilota) | Motocross (fango, salti) | Go-kart (pista, festa di compleanno)
    Jogging (parco, fiatone) | Trekking (sentiero, scarponi)
    Pilates (tappetino, respirazione) | Zumba (musica latina, coreografia) | Spinning (bici ferma, sudore) | Sollevamento pesi (bilanciere, panca)
    Badminton (volano, racchetta) | Squash (muro, pallina)
    Burraco (pinelle, canasta) | Rubamazzo (mazzetto, facile) | Sette e mezzo (sballare, mazziere)
    Backgammon (pedine, dadi) | Shanghai (bastoncini, mano ferma)
    Battaglia navale (affondato, colpito) | Tris (crocette, cerchi) | Impiccato (lettere, forca) | Nomi cose città (lettera, colonne)
    Campana (gesso, saltelli) | Un due tre stella (immobili, muro) | Strega comanda colore (toccare, inseguire)
    Trottola (girare, punta) | Biglie (pista, vetro) | Fionda (elastico, sassi)
    Peluche (orsetto, morbido) | Bambola (vestitini, porcellana) | Macchinine (pista, collezione) | Costruzioni (mattoncini, torre)
    Hula hoop (fianchi, cerchio) | Salto della corda (filastrocca, ritmo)`,

  'Vestiti': `
    Maglietta (concerto, estate) | Canottiera (nonno, sudore) | Camicia (ufficio, stirare) | Felpa (divano, adolescente) | Maglione (nonna, prurito)
    Giubbotto (inverno, moto) | Cappotto (inverno, eleganza) | Impermeabile (detective, pioggia) | Pelliccia (ricchi, polemica)
    Jeans (America, lavatrice) | Pantaloncini (estate, calcio) | Leggings (palestra, comodità) | Tuta (domenica, pigrizia) | Gonna (Scozia, vento) | Minigonna (anni Sessanta, freddo)
    Vestito da sposa (lacrime, una volta sola) | Smoking (James Bond, pinguino) | Giacca (colloquio, matrimonio) | Cravatta (colloquio, soffocare) | Papillon (cameriere, cerimonia)
    Calzini (Natale, buchi) | Collant (freddo, rapina) | Mutande (cassetto, supereroe) | Reggiseno (gancio, sollievo) | Costume da bagno (maggio, vergogna)
    Pigiama (influenza, domenica) | Accappatoio (hotel, bagnato) | Vestaglia (nonna, mattina) | Grembiule (cucina, infanzia)
    Scarpe da ginnastica (palestra, puzza) | Tacchi alti (equilibrio, matrimonio) | Stivali (cowboy, gatto) | Ciabatte (mamma, casa) | Infradito (spiaggia, rumore) | Sandali (turisti, estate)
    Cappello (mago, sole) | Berretto di lana (neve, orecchie) | Casco (sicurezza, capelli) | Corona (principessa, dentista) | Parrucca (carnevale, giudice)
    Occhiali (secchione, naso) | Occhiali da sole (star, spiaggia) | Sciarpa (tifosi, nonna) | Guanti (ladro, neve) | Cintura (abbuffata, cowboy)
    Borsa (mistero, donna) | Portafoglio (tasca, vuoto) | Marsupio (canguro, anni Novanta) | Ombrello (dimenticare, autobus) | Valigia (viaggio, bilancia)
    Orologio (ritardo, regalo) | Anello (proposta, dito) | Collana (regalo, nodo) | Orecchini (coppia, buco) | Bottone (sarto, pancia)
    Bikini (due pezzi, tintarella) | Pareo (telo, fianchi)
    Boxer (elastico, cassetto) | Body (neonato, automatici)
    Gilet (smanicato, panciotto) | Cardigan (lana, aperto) | Dolcevita (collo alto, inverno) | Piumino (inverno, cappuccio)
    Salopette (bretelle, tascone) | Bermuda (vacanze, fiori)
    Kimono (geisha, seta) | Kilt (Scozia, quadri) | Sombrero (mariachi, tesa larga)
    Cappellino (visiera, rapper) | Cilindro (frac, Ottocento) | Bandana (testa, nodo) | Basco (baguette, inclinato)
    Mocassini (senza lacci, nappine) | Scarponi (fango, suola) | Zoccoli (legno, infermieri)
    Bracciale (polso, ciondoli) | Spilla (appuntata, gioiello) | Piercing (buco, metallo)
    Trolley (rotelle, cabina) | Beauty case (trucchi, viaggio)
    Paraorecchie (inverno, pelo) | Passamontagna (rapinatore, buchi)
    Divisa (gradi, stemma) | Toga (romani, aula) | Camice (bianco, laboratorio)
    Foulard (seta, collo) | Fazzoletto (tasca, ricamato)`,

  'Scuola': `
    Zaino (schiena, montagna) | Astuccio (settembre, cerniera)
    Penna (mordere, firma) | Matita (orecchio, errore) | Gomma (errore, briciole) | Temperino (cestino, briciole) | Evidenziatore (giallo, esame) | Pennarello (macchie, dita)
    Righello (precisione, spada) | Compasso (geometria, puntura) | Forbici (barbiere, bambini) | Colla (dita, lavoretti) | Calcolatrice (tasse, pigrizia)
    Quaderno (settembre, orecchie) | Libro (comodino, polvere) | Diario (segreti, adolescenza) | Vocabolario (peso, latino) | Mappamondo (viaggio, polvere)
    Lavagna (paura, nero) | Banco (vicino, scritte) | Cattedra (mela, paura) | Cestino (canestro, angolo) | Registro (assenza, suspense)
    Interrogazione (sudore, sguardo basso) | Compito in classe (silenzio, copiare) | Pagella (firma, urla) | Bocciatura (estate, vergogna) | Esame (notte, sudore) | Laurea (coriandoli, parenti)
    Ricreazione (corsa, merenda) | Campanella (liberazione, corsa) | Gita scolastica (autobus, notte) | Mensa (odore, vassoio) | Recita (genitori, costume) | Compiti delle vacanze (agosto, senso di colpa)
    Professore (occhiali, vacanze) | Preside (paura, corridoio) | Bidello (corridoio, pettegolezzi) | Compagno di banco (chiacchiere, copiare) | Secchione (occhiali, mano alzata) | Supplente (confusione, festa)
    Matematica (incubo, lavagna) | Storia (nonno, date) | Geografia (viaggio, fiumi) | Latino (morte, Roma) | Inglese (viaggio, canzoni) | Ginnastica (tuta, spogliatoio)
    Squadretta (triangolo, disegno tecnico) | Goniometro (gradi, angoli)
    Pastelli (colori, cera) | Acquerelli (pennello, sfumature) | Tempere (barattolini, dita)
    Cartellina (elastico, disegni) | Raccoglitore (buchi, fogli)
    Scotch (nastro, trasparente) | Pinzatrice (punti metallici, fogli) | Graffetta (fermare, metallo)
    Italiano (grammatica, poesie) | Scienze (esperimenti, corpo umano) | Arte (disegno, museo)
    Filosofia (Socrate, liceo) | Fisica (formule, gravità) | Chimica (provette, tavola periodica) | Informatica (laboratorio, codice)
    Maturità (notte prima, tesina) | Promozione (giugno, sollievo)
    Assemblea d'istituto (rappresentanti, aula magna) | Occupazione (protesta, sacchi a pelo)
    Nota (firma, genitori) | Sospensione (comportamento, casa) | Giustificazione (libretto, assenza)
    Bigliettino (copiare, tasca) | Suggerimento (bisbigliare, aiuto)
    Rappresentante di classe (elezioni, assemblea) | Capoclasse (lista, nomi)
    Ripetente (bocciato, grande) | Bullo (prepotente, scherzi)
    Laboratorio (provette, microscopio) | Aula magna (assemblea, palco)
    Abaco (palline, contare) | Tabelline (memoria, filastrocca)
    Dettato (errori, ascoltare) | Tema (traccia, foglio protocollo) | Riassunto (breve, capitolo)`,

  'Tecnologia': `
    Telefono (tasca, dipendenza) | Tablet (ristorante, bambini) | Computer (ufficio, occhi stanchi) | Televisione (nonni, sera) | Radio (macchina, mattina) | Smartwatch (passi, regalo)
    Tastiera (dita, briciole) | Mouse (tappetino, ufficio) | Stampante (nervoso, ufficio) | Webcam (riunione, capelli) | Chiavetta USB (tasca, al contrario)
    Cuffie (autobus, nodi) | Microfono (concerto, timidezza) | Cassa bluetooth (spiaggia, vicini) | Antenna (tetto, piccioni)
    Caricabatterie (prestito, panico) | Powerbank (viaggio, salvezza) | Batteria scarica (panico, uscita) | Presa elettrica (muro, pericolo) | Prolunga (inciampare, giardino)
    Wi-Fi (hotel, vicino di casa) | Password (dimenticare, compleanno) | Notifica (ansia, cena) | Codice QR (menù, biglietto) | Navigatore (litigio, rotonda)
    Emoji (malinteso, cuore) | Selfie (monumento, labbra) | Screenshot (prova, pettegolezzo) | Messaggio vocale (pigrizia, lunghissimo) | Videochiamata (nonna, pigiama) | Gruppo WhatsApp (compleanno, mamme) | Storia di Instagram (cibo, ex)
    Robot (futuro, pulizie) | Drone (matrimonio, spia) | Telecamera (banca, sorriso) | Fotocamera (turista, posa) | Intelligenza artificiale (compiti, futuro)
    Joystick (nervoso, fratello) | Console (Natale, fratello) | Videogioco (notte, mamma)
    Portatile (pieghevole, viaggio) | E-reader (libri digitali, schermo)
    Monitor (pollici, pixel) | Proiettore (telo, presentazione)
    Google (ricerca, motore) | Wikipedia (enciclopedia, ricerca) | YouTube (video, canale)
    Email (chiocciola, posta) | SMS (caratteri, vecchio) | Spam (pubblicità, indesiderata)
    TikTok (balletti, scroll) | Like (cuore, pollice) | Hashtag (cancelletto, tendenza) | Follower (profilo, seguaci)
    Meme (risate, immagine) | GIF (animata, loop) | Sticker (adesivo, chat)
    Cavo (attorcigliato, groviglio) | Adattatore (spina, estero)
    Hard disk (backup, gigabyte) | Cloud (online, archivio)
    Lettore CD (dischetto, anni 90) | Walkman (cassette, cuffiette) | Videoregistratore (VHS, cassette)
    Floppy disk (salvataggio, icona) | Fax (carta, fischio) | Cabina telefonica (gettoni, vetro)
    Assistente vocale (comandi, casa) | Robot aspirapolvere (pavimento, ostacoli)
    Antivirus (protezione, scansione) | Aggiornamento (riavvio, attesa)
    App (icona, store) | Netflix (serie tv, abbonamento) | Spotify (playlist, canzoni)
    Bancomat (contanti, PIN) | Carta di credito (acquisti, firma) | POS (scontrino, cassa)
    Satellite (orbita, spazio) | Parabola (tetto, canali)
    Realtà virtuale (visore, mondo finto) | Ologramma (3D, luce)`,

  'Feste': `
    Albero di Natale (gatto, soffitta) | Presepe (Napoli, muschio) | Calendario dell'avvento (dicembre, finestrelle) | Ghirlanda (porta, dicembre) | Stella cometa (viaggio, capanna)
    Babbo Natale (bugia, centro commerciale) | Befana (gennaio, calze) | Renna (cielo, freddo) | Pupazzo di neve (carota, guanti)
    Panettone (dicembre, litigio) | Pandoro (Verona, neve) | Torrone (denti, nonna) | Uovo di Pasqua (sorpresa, delusione) | Colomba (pace, primavera)
    Regalo (sorpresa, carta) | Biglietto d'auguri (soldi, nonna) | Festa a sorpresa (buio, segreto) | Torta di compleanno (desiderio, foto) | Candeline (desiderio, età) | Palloncino (bambini, ago)
    Capodanno (promesse, botti) | Fuochi d'artificio (cane, cielo) | Spumante (botto, podio) | Brindisi (discorso, bicchiere) | Cenone (bottoni, parenti) | Trenino (imbarazzo, mezzanotte)
    Natale (parenti, neve) | Carnevale (Venezia, scherzo) | Halloween (ottobre, caramelle) | Ferragosto (traffico, griglia) | San Valentino (rose, single) | Pasqua (primavera, agnello)
    Coriandoli (aspirapolvere, bambini) | Stelle filanti (soffiare, capelli) | Maschera (segreto, Zorro)
    Matrimonio (lacrime, riso) | Addio al celibato (amici, segreto) | Bomboniera (polvere, confetti) | Bouquet (lancio, single) | Luna di miele (Maldive, aereo)
    Karaoke (vergogna, Giappone) | Ballo di gruppo (villaggio, estate) | Grigliata (fumo, amici) | Pic-nic (formiche, coperta) | Caccia al tesoro (indizi, corsa)
    Battesimo (acquasanta, neonato) | Comunione (ostia, vestito bianco) | Cresima (vescovo, padrino)
    Diciottesimo (maggiorenne, patente) | Anniversario (coppia, fiori) | Onomastico (santo, calendario)
    Vigilia (pesce, mezzanotte) | Santo Stefano (avanzi, parenti) | Epifania (calza, carbone)
    Vischio (appeso, bacche) | Agrifoglio (spine, rosso) | Stella di Natale (pianta, rossa)
    Zampone (Modena, gelatina) | Cotechino (Modena, fette)
    Struffoli (palline, glassa) | Panforte (Siena, spezie)
    Conto alla rovescia (mezzanotte, secondi) | Botti (petardi, cani) | Mutande rosse (fortuna, intimo)
    Carro allegorico (sfilata, Viareggio) | Arlecchino (rombi, Bergamo) | Pulcinella (camicione, Campania)
    Dolcetto o scherzetto (porta a porta, caramelle) | Travestimento (costume, trucco)
    Pasquetta (scampagnata, lunedì) | Domenica delle Palme (ulivo, processione)
    Fedi (anulare, oro) | Velo da sposa (pizzo, strascico) | Confetti (bianchi, sacchetto)
    Fidanzamento (proposta, diamante) | Testimoni (firma, sposi) | Suocera (critiche, pranzo)
    Pignatta (bastone, benda) | Pigiama party (sacco a pelo, amiche) | Baby shower (pancione, regali)
    Falò (legna, scintille) | Lanterne volanti (cielo, carta) | Notte di San Lorenzo (agosto, desideri)`,

  'Natura e mare': `
    Sole (occhiali, vacanza) | Luna (lupi, innamorati) | Stella cadente (desiderio, agosto) | Arcobaleno (tesoro, pioggia) | Nuvola (fantasia, pigrizia)
    Pioggia (divano, Londra) | Temporale (cane, coperta) | Fulmine (Zeus, albero) | Neve (silenzio, scuola chiusa) | Grandine (macchina, estate) | Nebbia (Milano, paura) | Vento (capelli, Trieste)
    Tornado (America, film) | Terremoto (lampadario, paura) | Vulcano (rabbia, Islanda) | Valanga (montagna, silenzio)
    Mare (infinito, agosto) | Spiaggia (folla, agosto) | Onda (tatuaggio, tavola) | Scoglio (tuffo, piedi) | Isola (naufrago, vacanza)
    Conchiglia (orecchio, ricordo) | Stella marina (ricordo, cinque) | Medusa (urlo, gelatina) | Granchio (dita, scogli) | Riccio di mare (piede, spine) | Corallo (souvenir, rosso)
    Ombrellone (prima fila, vento) | Crema solare (schiena, naso) | Castello di sabbia (bambini, marea) | Salvagente (nave, pancia) | Materassino (corrente, polmoni)
    Montagna (fiatone, silenzio) | Grotta (buio, preistoria) | Cascata (foto, rumore) | Lago (cigno, tranquillità) | Fiume (ponte, barca)
    Deserto (sete, cammello) | Giungla (Tarzan, scimmie) | Bosco (lupo, briciole) | Prato (pic-nic, allergia)
    Albero (ombra, scoiattolo) | Palma (isola, California) | Cactus (dito, deserto) | Quadrifoglio (fortuna, Irlanda) | Foglia (autunno, vento) | Fungo (pioggia, bosco)
    Rosa (dito, San Valentino) | Girasole (Van Gogh, estate) | Margherita (pizza, amore) | Tulipano (Olanda, primavera)
    Tramonto (foto, innamorati) | Alba (pescatore, discoteca) | Eclissi (occhiali, buio) | Aurora boreale (freddo, verde)
    Iceberg (punta, galleggiare) | Ghiacciaio (alta quota, sciogliersi)
    Collina (vigneti, dolce) | Valle (eco, pendii) | Pianura (piatta, Padana)
    Duna (sabbia, collinetta) | Oasi (miraggio, pozzo)
    Palude (fango, canne) | Stagno (ninfee, anatre)
    Tuono (boato, lampo) | Uragano (devastazione, categoria) | Alluvione (fango, allagamento)
    Siccità (crepe, terra secca) | Afa (umido, luglio)
    Gelo (brina, inverno) | Rugiada (mattino, gocce)
    Costellazione (Orsa Maggiore, zodiaco) | Via Lattea (galassia, stelle)
    Pianeta (orbita, Saturno) | Meteorite (cratere, impatto) | Buco nero (gravità, spazio)
    Marea (alta, bassa) | Corrente (risucchio, bandiera rossa) | Alga (scivolosa, verde)
    Baia (riparata, barche) | Golfo (insenatura, panorama) | Penisola (stivale, tre lati) | Arcipelago (isole, Eolie)
    Molo (barche, pescatori) | Lungomare (passeggiata, sera)
    Lettino (sdraio, stabilimento) | Pinne (sub, piedi) | Secchiello (formine, sabbia)
    Orchidea (vaso, elegante) | Lavanda (Provenza, profumo) | Gelsomino (bianco, profumo)
    Papavero (rosso, campi) | Dente di leone (soffione, giallo)
    Edera (rampicante, muro) | Muschio (pietre, umido) | Felce (ombra, sottobosco)
    Quercia (ghiande, legno) | Pino (pigne, resina) | Abete (aghi, alto) | Salice (piangente, rami)
    Sorgente (acqua fresca, fonte) | Ruscello (gorgoglio, sassi) | Torrente (impetuoso, sassi)`,

  'Mezzi': `
    Automobile (patente, traffico) | Taxi (New York, fretta) | Limousine (Hollywood, matrimonio) | Camper (libertà, lumaca)
    Camion (autostrada, notte) | Ambulanza (sirena, corsia) | Trattore (campagna, lentezza) | Ruspa (cantiere, bambini)
    Autobus (ritardo, studenti) | Pullman (gita, mal di stomaco) | Tram (Milano, campanello) | Metropolitana (folla, Londra) | Treno (finestrino, sciopero)
    Motorino (adolescenza, casco) | Motocicletta (libertà, rumore) | Vespa (Roma, estate) | Bicicletta (infanzia, catena) | Monopattino (marciapiede, multa) | Skateboard (America, cadute) | Pattini (ginocchia, ghiaccio) | Triciclo (asilo, cortile)
    Aereo (nuvole, applauso) | Elicottero (rumore, ricchi) | Mongolfiera (anniversario, vento) | Paracadute (coraggio, corda) | Razzo (Luna, fumo) | Astronave (alieni, futuro)
    Nave da crociera (buffet, iceberg) | Barca a vela (vento, ricchi) | Motoscafo (velocità, ricchi) | Traghetto (isola, gabbiani) | Sottomarino (Beatles, silenzio)
    Gondola (turisti, innamorati) | Pedalò (scivolo, polpacci) | Canoa (fiume, braccia) | Zattera (naufrago, tronchi)
    Carrozza (principessa, cavalli) | Slitta (cani, neve) | Funivia (vertigini, sci) | Passeggino (nonni, marciapiede) | Carrello della spesa (moneta, ruota storta) | Carriola (giardino, mattoni)
    Auto della polizia (sirena, lampeggiante) | Camion dei pompieri (scala, idrante) | Carro attrezzi (guasto, gancio)
    Furgone (consegne, traslochi) | Pick-up (cassone, campagna) | Fuoristrada (fango, 4x4)
    Cabriolet (tettuccio, capelli al vento) | Utilitaria (piccola, città) | Maggiolino (hippie, tondo)
    Scuolabus (giallo, studenti) | Navetta (gratuita, collegamento) | Filobus (fili, elettrico)
    Frecciarossa (alta velocità, prima classe) | Locomotiva (fumo, carbone) | Vagone letto (cuccette, viaggio lungo)
    Tandem (due posti, coppia) | Risciò (turisti, pedali) | Monociclo (equilibrio, una ruota) | Hoverboard (equilibrio, ruote)
    Quad (sterrato, quattro ruote) | Moto d'acqua (schizzi, onde) | Motoslitta (cingoli, ghiaccio)
    Aliante (planare, correnti) | Deltaplano (ali, decollo) | Dirigibile (zeppelin, gas)
    Jet privato (lusso, vip) | Idrovolante (galleggianti, ammaraggio)
    Yacht (miliardari, Montecarlo) | Gommone (gonfiabile, motore fuoribordo) | Peschereccio (reti, gabbiani)
    Galeone (pirati, cannoni) | Transatlantico (oceano, emigranti) | Portaerei (marina, pista)
    Kayak (pagaia, rapide) | Sup (tavola, in piedi)
    Seggiovia (sciatori, sbarra) | Skilift (piattello, piste) | Scala mobile (gradini, salire)
    Calesse (redini, turisti) | Diligenza (Far West, assalto)`,

  'Film e cartoni': `
    Topolino (guanti, cane) | Paperino (sfortuna, rabbia) | Bugs Bunny (dottore, dispetti) | Tom e Jerry (inseguimento, formaggio) | La Pantera Rosa (diamante, silenzio) | Scooby-Doo (mistero, panino)
    Il Re Leone (Africa, lacrime) | Bambi (bosco, lacrime) | La Sirenetta (voce, forchetta) | Aladdin (desideri, scimmia) | Frozen (sorelle, canzone) | Dumbo (circo, volare) | La Bella e la Bestia (biblioteca, rosa) | Peter Pan (ombra, finestra) | Alice nel Paese delle Meraviglie (ritardo, coniglio) | Mary Poppins (ombrello, zucchero)
    Shrek (cipolla, palude) | Toy Story (cameretta, amicizia) | Alla ricerca di Nemo (papà, Australia) | Cars (deserto, rosso) | Minions (banana, cattivo) | Kung Fu Panda (ravioli, Cina) | L'era glaciale (scoiattolo, freddo) | Gli Incredibili (famiglia, costume) | Ratatouille (Parigi, cucina) | Up (nonno, lacrime) | Inside Out (adolescenza, lacrime)
    I Simpson (divano, America) | Peppa Pig (fango, Inghilterra) | SpongeBob (mare, panino) | Winnie the Pooh (miele, amici) | Masha e Orso (Russia, pazienza) | I Puffi (bosco, funghi)
    Titanic (violini, freddo) | Harry Potter (occhiali, treno) | Star Wars (padre, spazio) | Il Signore degli Anelli (viaggio, vulcano) | Jurassic Park (isola, pioggia) | Indiana Jones (cappello, serpenti) | Ritorno al futuro (macchina, orologio) | E.T. (bicicletta, telefono) | Pirati dei Caraibi (rum, tesoro) | Avatar (blu, natura) | Matrix (pillola, occhiali da sole)
    James Bond (martini, smoking) | Sherlock Holmes (Londra, pipa) | Zorro (mantello, cavallo) | Tarzan (urlo, scimmie) | Rocky (scale, sudore) | Il Gladiatore (Roma, sangue) | Forrest Gump (cioccolatini, corsa) | King Kong (grattacielo, amore)
    Spider-Man (New York, zia) | Batman (notte, maggiordomo) | Superman (mutande, giornale) | Hulk (rabbia, scienziato) | Wonder Woman (verità, isola)
    Mamma, ho perso l'aereo (Natale, ladri) | Il Grinch (dispetti, neve) | Ghostbusters (New York, zaino) | La vita è bella (gioco, lacrime) | Fantozzi (ufficio, sfortuna) | Barbie (bionda, plastica) | Grease (estate, giacca di pelle) | Dirty Dancing (vacanza, anguria)
    Mulan (guerriera, Mushu) | Pocahontas (nativi americani, colori del vento) | Hercules (dei, forza) | Oceania (Maui, navigare)
    Il libro della giungla (Mowgli, Baloo) | La carica dei 101 (dalmata, Crudelia) | Lilli e il vagabondo (cagnolini, spaghettata)
    Monsters & Co. (mostri, urla) | Cattivissimo me (Gru, bambine adottate)
    Wall-E (robottino, spazzatura) | Zootropolis (coniglietta, poliziotta)
    Shining (ascia, gemelle) | Lo squalo (pinna, Spielberg) | Scream (urlo, telefonata)
    Terminator (cyborg, tornerò) | Rambo (fascia, mitra) | Mission: Impossible (agente, autodistruzione) | Top Gun (jet, Maverick)
    Pretty Woman (Julia Roberts, shopping) | Notting Hill (Hugh Grant, attrice famosa) | Mamma mia! (ABBA, isola greca) | Il diavolo veste Prada (moda, capo)
    Il Padrino (mafia, Corleone) | Via col vento (Rossella, guerra) | Il mago di Oz (scarpette rosse, uomo di latta)
    Tre uomini e una gamba (Aldo Giovanni e Giacomo, viaggio) | Benvenuti al Sud (Bisio, trasferimento) | Il ciclone (Pieraccioni, ballerine) | Vacanze di Natale (cinepanettone, Cortina)
    Amici miei (supercazzola, scherzi) | Il marchese del Grillo (nobile romano, scherzi) | Perfetti sconosciuti (cena, cellulari) | Nuovo Cinema Paradiso (proiezionista, Oscar)
    Gli Antenati (preistoria, Fred) | Lupo Alberto (Marta, McKenzie) | Pippi Calzelunghe (trecce, forza) | Barbapapà (forme, famiglia)
    Paw Patrol (cuccioli, missioni) | Pingu (plastilina, ghiaccio)
    Iron Man (armatura, miliardario) | Capitan America (scudo, stelle) | Thor (martello, Asgard) | Wolverine (artigli, X-Men)
    Joker (risata, cerone) | Darth Vader (respiro, padre) | Voldemort (senza naso, maghi) | Capitan Uncino (tic tac, mano)
    Hunger Games (arena, arco) | Twilight (vampiri, licantropi) | Il Trono di Spade (draghi, inverno) | Narnia (fauno, guardaroba)
    La casa di carta (maschere, rapina) | Stranger Things (anni 80, Sottosopra) | Squid Game (tuta verde, giochi) | Friends (Central Perk, sei amici)
    Don Matteo (Terence Hill, Gubbio) | Il commissario Montalbano (Vigata, Zingaretti) | Gomorra (camorra, Scampia) | Un medico in famiglia (nonno Libero, Lele)`,

  'Personaggi famosi': `
    Leonardo da Vinci (mistero, barba) | Michelangelo (soffitto, marmo) | Van Gogh (campi, follia) | Picasso (Spagna, confusione)
    Dante Alighieri (viaggio, naso) | Alessandro Manzoni (scuola, peste) | Giacomo Leopardi (finestra, tristezza) | William Shakespeare (teschio, amore) | Agatha Christie (treno, veleno)
    Giulio Cesare (coltello, Egitto) | Cleopatra (naso, latte) | Nerone (fuoco, Roma) | Napoleone (isola, cavallo) | Giuseppe Garibaldi (barba, piazza) | Cristoforo Colombo (uovo, errore) | Marco Polo (viaggio, spaghetti)
    Albert Einstein (lingua, capelli) | Isaac Newton (albero, testa) | Galileo Galilei (Pisa, stelle) | Archimede (vasca da bagno, urlo)
    Charlie Chaplin (bastone, silenzio) | Marilyn Monroe (vento, bionda) | Totò (Napoli, principe) | Roberto Benigni (Oscar, Toscana) | Sophia Loren (Napoli, Oscar) | Leonardo DiCaprio (nave, Oscar) | Johnny Depp (pirata, cappello)
    Elvis Presley (ciuffo, bacino) | Michael Jackson (guanto, luna) | Freddie Mercury (baffi, stadio) | John Lennon (pace, occhiali) | Lady Gaga (stranezza, cappello) | Vasco Rossi (berretto, Modena) | Laura Pausini (Romagna, solitudine) | Raffaella Carrà (ballo, ombelico)
    Mozart (parrucca, bambino) | Beethoven (capelli, silenzio) | Luciano Pavarotti (fazzoletto, barba) | Andrea Bocelli (Toscana, matrimonio)
    Diego Maradona (Napoli, mano) | Cristiano Ronaldo (urlo, addominali) | Lionel Messi (Argentina, timidezza) | Francesco Totti (Roma, barzellette) | Roberto Baggio (rigore, America)
    Valentino Rossi (giallo, rumore) | Usain Bolt (Giamaica, fulmine) | Muhammad Ali (farfalla, poesia) | Jannik Sinner (montagna, silenzio)
    Il Papa (finestra, bianco) | La Regina Elisabetta (cappello, cani) | Gandhi (India, digiuno) | Madre Teresa di Calcutta (India, bontà) | San Francesco (lupo, povertà)
    Walt Disney (castello, infanzia) | Steve Jobs (garage, maglione nero) | Coco Chanel (profumo, nero) | Giorgio Armani (Milano, eleganza) | Enzo Ferrari (occhiali scuri, velocità)
    Gerry Scotti (quiz, zio) | Alberto Angela (notte, piramidi) | Maria De Filippi (scale, lettera) | Fiorello (radio, battute) | Antonella Clerici (cucina, risata)
    Adriano Celentano (Molleggiato, Azzurro) | Mina (Cremona, tigre) | Domenico Modugno (Volare, Nel blu dipinto di blu)
    Gianni Morandi (eterno ragazzo, Fatti mandare dalla mamma) | Al Bano (Romina, Felicità) | Toto Cutugno (L'italiano, Sanremo)
    Jovanotti (Penso positivo, Beach Party) | Tiziano Ferro (Latina, Xdono) | Eros Ramazzotti (Più bella cosa, voce nasale)
    Ligabue (Correggio, Certe notti) | Zucchero (blues, Sugar) | Måneskin (Eurovision, Damiano)
    Madonna (Like a Virgin, popstar) | Beyoncé (Single Ladies, Destiny's Child) | Rihanna (Umbrella, Barbados) | Shakira (fianchi, Colombia)
    Taylor Swift (tour, ex fidanzati) | Adele (Hello, voce) | Ed Sheeran (Perfect, rosso)
    Alberto Sordi (maccheroni, americano) | Carlo Verdone (romano, ipocondriaco) | Checco Zalone (Puglia, Quo vado?) | Massimo Troisi (Ricomincio da tre, timido)
    Brad Pitt (Angelina, Fight Club) | George Clooney (Lago di Como, ER) | Tom Cruise (Scientology, acrobazie) | Will Smith (schiaffo, Men in Black)
    Jim Carrey (smorfie, The Mask) | Robin Williams (Mrs. Doubtfire, Capitano mio capitano) | Arnold Schwarzenegger (culturista, California) | Audrey Hepburn (Tiffany, Vacanze romane)
    Michael Schumacher (sette titoli, Ferrari) | Michael Jordan (Chicago, 23) | Pelé (Mondiali, Santos) | Mike Tyson (morso, pugile)
    Roger Federer (Wimbledon, eleganza) | Rafael Nadal (terra rossa, Maiorca) | Novak Djokovic (Serbia, record)
    Alberto Tomba (slalom, Calgary) | Federica Pellegrini (vasca, Divina) | Marco Pantani (salita, Giro d'Italia) | Gianluigi Buffon (portiere, Parma)
    Alex Del Piero (Juventus, punizioni) | Paolo Maldini (Milan, capitano) | Zlatan Ibrahimović (ego, Milan)
    Alessandro Magno (Macedonia, conquiste) | Annibale (Cartagine, Alpi) | Spartaco (schiavi, rivolta)
    Lorenzo il Magnifico (Medici, mecenate) | Giovanna d'Arco (rogo, pulzella) | Maria Antonietta (ghigliottina, brioche)
    Martin Luther King (sogno, diritti) | Nelson Mandela (apartheid, 27 anni) | Che Guevara (rivoluzione, magliette)
    John Fitzgerald Kennedy (Dallas, presidente) | Barack Obama (Yes we can, Michelle) | Donald Trump (ciuffo, Casa Bianca) | Winston Churchill (sigaro, guerra) | Abraham Lincoln (schiavitù, presidente)
    Lady Diana (incidente, principe Carlo) | Re Carlo (Camilla, orecchie)
    Marie Curie (radioattività, Nobel) | Charles Darwin (evoluzione, Galápagos) | Stephen Hawking (universo, Cambridge)
    Guglielmo Marconi (onde, telegrafo) | Alessandro Volta (pila, Como) | Nikola Tesla (corrente alternata, auto elettriche) | Thomas Edison (fonografo, brevetti)
    Rita Levi-Montalcini (Nobel, neuroni) | Margherita Hack (stelle, Trieste)
    Raffaello (Madonne, Urbino) | Caravaggio (luce e ombra, ribelle) | Botticelli (Venere, Primavera)
    Frida Kahlo (autoritratti, monociglio) | Salvador Dalí (orologi molli, surrealismo) | Claude Monet (ninfee, impressionismo) | Andy Warhol (pop art, barattoli)
    Giovanni Boccaccio (Decameron, novelle) | Francesco Petrarca (Laura, sonetti) | Carlo Collodi (burattino, Toscana) | Gianni Rodari (filastrocche, Omegna)
    J.K. Rowling (maghi, Edimburgo) | Jules Verne (viaggi, 80 giorni) | Andrea Camilleri (Vigata, sigarette) | Charles Dickens (Oliver Twist, Canto di Natale)
    Mike Bongiorno (Allegria!, quiz) | Pippo Baudo (Sanremo, presentatore) | Piero Angela (Quark, divulgazione)
    Carlo Conti (abbronzato, L'eredità) | Paolo Bonolis (Avanti un altro, parlantina) | Amadeus (Sanremo, Affari tuoi) | Bruno Vespa (Porta a Porta, plastico)
    Bill Gates (Microsoft, Windows) | Elon Musk (Marte, auto elettriche) | Mark Zuckerberg (Facebook, Meta) | Jeff Bezos (Amazon, pacchi)
    Gianni Versace (Miami, barocco) | Dolce e Gabbana (sicilianità, coppia)`,

  'Fiabe e mostri': `
    Biancaneve (specchio, veleno) | Cenerentola (mezzanotte, topi) | La bella addormentata (bacio, dito) | Rapunzel (torre, padella) | Cappuccetto Rosso (nonna, bosco)
    Pinocchio (bugia, balena) | Hansel e Gretel (briciole, fame) | I tre porcellini (casa, soffio) | Il brutto anatroccolo (stagno, riscatto) | Il gatto con gli stivali (astuzia, cappello)
    Drago (castello, Cina) | Unicorno (arcobaleno, bambine) | Sirena (voce, marinaio) | Fata (desiderio, denti)
    Elfo (orecchie, bosco) | Gnomo (giardino, fungo) | Nano (miniera, barba) | Gigante (fagiolo, passi) | Orco (palude, fame)
    Fantasma (castello, soffitta) | Vampiro (notte, specchio) | Zombie (fame, lentezza) | Mummia (Egitto, maledizione) | Lupo mannaro (luna, trasformazione) | Frankenstein (fulmine, laboratorio) | Scheletro (armadio, Halloween) | Alieno (verde, America) | Uomo nero (letto, bambini)
    Strega (gatto, Halloween) | Genio della lampada (desideri, blu) | Diavolo (consiglio, caldo) | Angelo (spalla, custode)
    Principessa (torre, capricci) | Principe azzurro (cavallo, attesa) | Re (scacchi, mantello) | Regina (scacchi, api) | Cavaliere (onore, torneo) | Pirata (tesoro, rum) | Robin Hood (frecce, poveri) | Re Artù (spada, tavola)
    Bacchetta magica (polso, stelline) | Pozione (amore, bottiglietta) | Tesoro (isola, mappa) | Spada (duello, roccia) | Tappeto volante (Oriente, vento) | Sfera di cristallo (futuro, nebbia)
    Dinosauro (museo, bambini) | Yeti (neve, montagna) | Mostro di Loch Ness (Scozia, foto sfocata)
    Pollicino (sassolini, stivali delle sette leghe) | Riccioli d'oro (tre orsi, pappa) | La principessa sul pisello (materassi, sensibile)
    Il principe ranocchio (pozzo, palla d'oro) | Il lupo e i sette capretti (zampa infarinata, orologio) | Il pifferaio magico (topi, Hamelin)
    Alì Babà (quaranta ladroni, Apriti sesamo) | Barbablù (mogli, stanza segreta) | La regina delle nevi (ghiaccio, scheggia) | La piccola fiammiferaia (freddo, Andersen)
    Geppetto (burattino, babbo) | Grillo parlante (coscienza, consigli) | Mangiafuoco (burattinaio, monete) | Il Gatto e la Volpe (zecchini, Campo dei miracoli)
    Matrigna (cattiva, seconda moglie) | Sorellastre (scarpetta, gelosia) | Fata madrina (mezzanotte, bibbidi bobbidi bu)
    Mela avvelenata (morso, vecchina) | Scarpetta di cristallo (mezzanotte, ballo) | Fuso (filare, dito) | Fagiolo magico (pianta enorme, Jack)
    Centauro (metà cavallo, arco) | Minotauro (Creta, Teseo) | Ciclope (un occhio, Ulisse) | Pegaso (ali, stelle)
    Fenice (rinasce, cenere) | Sfinge (enigma, Tebe) | Kraken (tentacoli, abissi)
    Troll (caverna, brutto) | Folletto (dispetti, piccolo)
    Zeus (fulmini, Olimpo) | Nettuno (tridente, oceano) | Venere (bellezza, amore) | Cupido (frecce, innamorati)
    Scopa volante (saggina, cielo) | Mantello dell'invisibilità (sparire, stoffa) | Calderone (bolle, ingredienti) | Libro degli incantesimi (formule, magia)
    Trono (regno, sedersi) | Ponte levatoio (fossato, catene) | Armatura (ferro, elmo)
    Ninja (ombra, shuriken) | Samurai (katana, onore) | Vichingo (corna, drakkar) | Moschettiere (D'Artagnan, uno per tutti)
    Mago Merlino (Artù, Excalibur) | Giullare (campanelli, corte)`,

  'Musica': `
    Chitarra (falò, assolo) | Pianoforte (eleganza, lezioni) | Violino (vicini, eleganza) | Arpa (angeli, pazienza)
    Batteria (vicini, sudore) | Tamburo (guerra, vicini) | Xilofono (bambini, colori) | Triangolo (orchestra, geometria) | Maracas (Messico, festa)
    Flauto (scuola, serpente) | Tromba (jazz, guance) | Sassofono (jazz, notte) | Armonica (cowboy, tasca) | Fisarmonica (nonno, metropolitana) | Cornamusa (Scozia, gonna)
    Concerto (braccialetto, sudore) | Coro (chiesa, Natale) | Orchestra (teatro, eleganza) | Direttore d'orchestra (capelli, spalle) | DJ (notte, cuffie) | Festival di Sanremo (fiori, divano)
    Ninna nanna (buio, mamma) | Inno nazionale (stadio, stonati) | Serenata (balcone, innamorato) | Ritornello (testa, coro) | Tormentone estivo (spiaggia, nausea) | Canzone di Natale (supermercato, dicembre) | Sigla dei cartoni (infanzia, merenda)
    Valzer (Vienna, matrimonio) | Tango (Argentina, rosa) | Rap (velocità, cappellino) | Opera lirica (Verona, urla) | Rock (capelli lunghi, chitarra) | Liscio (Romagna, nonni) | Tarantella (Sud, matrimonio)
    Disco in vinile (nonno, moda) | Juke-box (America, monetina) | Carillon (ballerina, nonna) | Fischietto (arbitro, bambini)
    Violoncello (archetto, tra le gambe) | Contrabbasso (jazz, enorme)
    Basso elettrico (quattro corde, band) | Chitarra elettrica (amplificatore, assolo)
    Ukulele (piccolo, quattro corde) | Mandolino (plettro, Italia) | Banjo (country, Far West)
    Clarinetto (ancia, nero) | Trombone (coulisse, ottone) | Tuba (enorme, bassi)
    Organo (canne, Bach) | Clavicembalo (barocco, corde pizzicate)
    Nacchere (flamenco, legno) | Tamburello (sonagli, pizzica) | Bonghi (mani, percussioni)
    Metronomo (tic tac, ritmo) | Leggio (supporto, pagine) | Spartito (fogli, note) | Plettro (corde, triangolino)
    Jazz (improvvisazione, New Orleans) | Blues (tristezza, Mississippi) | Gospel (Oh Happy Day, tuniche)
    Heavy metal (capelli lunghi, urla) | Pop (classifica, ballabile) | Techno (cassa dritta, rave)
    Hip hop (breakdance, rime) | Trap (autotune, giovani)
    Flamenco (Siviglia, tacchi) | Samba (Rio, piume) | Country (Texas, fattorie)
    Band (garage, prove) | Boy band (fan urlanti, coreografie) | Duetto (due voci, coppia)
    Assolo (palco, virtuoso) | Bis (applausi, ancora) | Playback (finto, labbra)
    Stonato (note sbagliate, imbarazzo) | Acuto (voce alta, bicchieri) | Falsetto (voce, Bee Gees)
    Palco (luci, cantanti) | Camerino (trucco, attesa) | Backstage (pass, dietro le quinte)
    Jingle (pubblicità, breve) | Suoneria (squillo, cellulare) | Colonna sonora (film, John Williams)
    Pentagramma (righe, note) | Chiave di violino (simbolo, ricciolo) | Do re mi (scala, sette)
    Danza del ventre (veli, fianchi) | Can-can (Moulin Rouge, gonne) | Charleston (anni 20, gambe)
    Moonwalk (all'indietro, scivolare) | Twist (anni 60, girare) | Macarena (braccia, villaggio turistico)`,

  'Corpo e salute': `
    Mano (saluto, guanto) | Piede (puzza, calcio) | Gomito (tavola, spigolo) | Ginocchio (proposta, caduta)
    Pancia (farfalle, birra) | Sedere (sedia, jeans) | Ombelico (neonato, danza)
    Naso (profumo, bugia) | Orecchio (segreto, conchiglia) | Occhio (pirata, lacrima) | Bocca (dentista, bacio) | Lingua (gelato, dispetto) | Denti (fatina, sorriso)
    Capelli (vento, doccia) | Barba (saggezza, Babbo Natale) | Baffi (gatto, carabiniere) | Sopracciglia (sorpresa, pinzetta) | Unghie (lavagna, nervoso)
    Cuore (San Valentino, corsa) | Cervello (zombie, esame) | Muscoli (specchio, spiaggia)
    Raffreddore (divano, inverno) | Febbre (scuola, coperta) | Tosse (cinema, notte) | Starnuto (primavera, pepe) | Singhiozzo (spavento, acqua) | Mal di testa (vino, silenzio)
    Sbadiglio (contagio, riunione) | Solletico (piedi, tortura) | Rutto (bibita, vergogna)
    Sonno (caffè, riunione) | Pisolino (nonno, domenica) | Incubo (cena pesante, caduta)
    Brufolo (adolescenza, specchio) | Livido (spigolo, viola) | Cerotto (ginocchio, bambini) | Cicatrice (ricordo, pirata) | Tatuaggio (marinaio, pentimento) | Abbronzatura (settembre, invidia)
    Termometro (bugia, ascella) | Puntura (coraggio, sedere) | Gamba ingessata (firme, sci) | Stampelle (sci, scale)
    Dieta (lunedì, insalata) | Bilancia (oroscopo, gennaio)
    Bacio (vischio, cioccolatino) | Abbraccio (aeroporto, koala) | Lacrime (cipolla, film) | Sorriso (foto, dentista)
    Spalla (pacca, peso) | Schiena (colonna, massaggio) | Collo (cervicale, gola)
    Polso (battito, braccialetto) | Caviglia (distorsione, storta) | Tallone (Achille, scarpa)
    Fronte (rughe, sudore) | Guance (pizzicotti, rossore) | Mento (fossetta, doppio)
    Labbra (rossetto, carnose) | Ciglia (mascara, lunghe)
    Dita (impronte, cinque) | Pollice (autostop, like)
    Polmoni (respiro, fumo) | Stomaco (digestione, fame) | Fegato (alcol, bile)
    Ossa (frattura, latte) | Pelle (crema, rughe) | Sangue (donatore, rosso)
    Mal di denti (guancia gonfia, carie) | Mal di pancia (indigestione, crampi) | Mal di gola (pastiglie, voce rauca)
    Varicella (puntini, croste) | Morbillo (macchie rosse, vaccino) | Influenza (inverno, virus)
    Allergia (polline, starnuti) | Prurito (grattarsi, ortica) | Scottatura (spellarsi, doposole)
    Mal di mare (nausea, barca) | Crampo (polpaccio, nuotata)
    Insonnia (pecore, notte bianca) | Sonnambulo (camminare, braccia tese) | Russare (ronfare, coppia)
    Sciroppo (flacone, cucchiaino) | Pastiglia (inghiottire, scatola) | Vitamine (integratori, energia)
    Benda (garza, ferita) | Siringa (ago, vaccino) | Apparecchio per i denti (ferretti, adolescenti)
    Pronto soccorso (attesa, codice) | Radiografia (raggi, lastra) | Ecografia (pancione, gel)
    Occhiolino (ammiccare, complice) | Smorfia (faccia buffa, linguaccia) | Pernacchia (sfottò, prendere in giro)
    Fame (brontolio, frigo) | Sete (acqua, gola secca)
    Addominali (scolpiti, crunch) | Flessioni (braccia, pavimento) | Stretching (allungamento, riscaldamento)
    Calvizie (pelata, riporto) | Capelli bianchi (tinta, vecchiaia)
    Lentiggini (puntini, simpatiche) | Nei (dermatologo, macchiette) | Fossette (sorridere, buchetti)`,

  // ---- da appassionati: spente all'inizio
  'Videogiochi': `
    Super Mario (tubi, principessa) | Luigi (fratello, fantasmi) | Sonic (anelli, rivale) | Crash Bandicoot (casse, isola) | Kirby (rosa, fame) | Donkey Kong (barili, giungla)
    Pac-Man (fantasmi, sala giochi) | Tetris (incastro, Russia) | Snake (Nokia, coda) | Space Invaders (alieni, sala giochi)
    Pokémon (erba alta, squadra) | Zelda (principessa, spada) | Final Fantasy (cristalli, infinito) | Dark Souls (falò, morte) | Elden Ring (cavallo, morte) | The Witcher (mostri, carte) | Skyrim (drago, neve)
    Minecraft (miniera, notte) | Roblox (bambini, soldi) | The Sims (vicini, soldi infiniti) | Animal Crossing (isola, debito) | Stardew Valley (campagna, pesca)
    Fortnite (balletti, isola) | Call of Duty (guerra, cuffie) | Counter-Strike (bomba, squadra) | Valorant (agenti, mira) | Overwatch (eroi, squadra)
    GTA (polizia, macchine) | Red Dead Redemption (cavallo, cowboy) | Assassin's Creed (tetti, cappuccio) | God of War (padre, Grecia) | The Last of Us (funghi, chitarra) | Resident Evil (villa, zombie)
    League of Legends (rabbia, corsia) | Clash Royale (torre, carte) | Clash of Clans (villaggio, muri) | Brawl Stars (trofei, squadra) | Among Us (tradimento, spazio) | Fall Guys (cadute, costume)
    Candy Crush (nonna, metropolitana) | Angry Birds (fionda, maiali) | Subway Surfers (treni, poliziotto)
    FIFA (divano, litigio) | Rocket League (macchine, volare) | Mario Kart (buccia, litigio) | Wii Sports (divano, racchetta) | Street Fighter (mosse, sala giochi) | Mortal Kombat (sangue, ninja)`,

  'Anime e manga': `
    Goku (nuvola, fame) | Vegeta (orgoglio, principe) | Naruto (ramen, volpe) | Sasuke (vendetta, fulmine) | Luffy (carne, nave) | Zoro (perdersi, sonno)
    Dragon Ball (urla, capelli) | One Piece (tesoro, attesa) | Bleach (spada, arancione) | Hunter x Hunter (esame, amicizia) | Demon Slayer (sorella, spada) | Jujutsu Kaisen (dita, maledizione) | My Hero Academia (scuola, poteri)
    L'attacco dei giganti (muro, fame) | Death Note (mela, nome) | Tokyo Ghoul (maschera, caffè) | Fullmetal Alchemist (fratelli, braccio) | Evangelion (robot, ansia) | JoJo (pose, famiglia)
    Pikachu (guance, topo) | Doraemon (tasca, futuro) | Yu-Gi-Oh! (carte, faraone) | Digimon (estate, bambini)
    Sailor Moon (trasformazione, scuola) | Lady Oscar (Francia, uniforme) | Heidi (montagna, nonno) | Kiss Me Licia (cantante, ristorante) | Mila e Shiro (palestra, salto) | Holly e Benji (pallone, infinito) | Haikyuu (salto, palestra)
    Lupin III (cravatta, Fiat 500) | Detective Conan (bambino, occhiali) | Ken il guerriero (deserto, esplosione) | Goldrake (astronave, anni Settanta)
    Totoro (bosco, pioggia) | La città incantata (terme, treno) | Il castello errante di Howl (porta, fuoco) | Principessa Mononoke (lupo, foresta)`,

  'Sicilia': `
    Arancina (litigio, bar) | Panelle (fritto, strada) | Sfincione (Palermo, cipolla) | Pane con la milza (coraggio, strada) | Stigghiola (fumo, coraggio)
    Caponata (nonna, estate) | Pasta alla Norma (opera, Catania) | Pesce spada (Messina, mare)
    Cannolo (film, vassoio) | Cassata (Pasqua, verde) | Granita (colazione, estate) | Brioche col tuppo (mattina, testa) | Frutta martorana (novembre, finzione)
    Pistacchio (moda, Bronte) | Mandorla (confetti, primavera) | Ficodindia (dita, muretto)
    Etna (neve, cenere) | Stromboli (barca, notte) | Taormina (film, ricchi) | Mondello (domenica, cabine) | Cefalù (spiaggia, duomo) | Lampedusa (tartarughe, lontano)
    Palermo (mercato, traffico) | Catania (pietra lavica, febbraio) | Siracusa (tragedia, papiro)
    Valle dei Templi (gita, tramonto) | Scala dei Turchi (bianco, selfie) | Teatro Massimo (opera, scalinata)
    Carretto siciliano (souvenir, colori) | Pupi siciliani (battaglia, fili) | Coppola (nonno, film) | Testa di moro (balcone, gelosia) | Trinacria (gambe, bandiera) | Marranzano (bocca, film)
    Santa Rosalia (luglio, carro) | Sant'Agata (febbraio, cera)`
};
// da qui le tre cose che usano i giochi: le parole per categoria, gli indizi e
// il gruppo di ogni parola
Object.assign(T.data, { cat: {}, indizi: {}, simili: {} });
for (const [cat, righe] of Object.entries(PAROLE))
  T.data.cat[cat] = righe.trim().split('\n').flatMap(riga => {
    const gruppo = riga.split('|').map(v => {
      const [, p, i] = v.trim().match(/^(.+) \((.+)\)$/);
      T.data.indizi[p] = i.split(', ').map(x => x[0].toUpperCase() + x.slice(1));
      return p;
    });
    gruppo.forEach(p => { T.data.simili[p] = gruppo; });
    return gruppo;
  });
// uno o due indizi a caso per la parola, o '' se non ce l'ha (le vostre parole)
T.indizio = (p, quanti = 1) => T.shuffle(T.data.indizi[p] || []).slice(0, quanti).join(', ');
// una parola che le somiglia: dello stesso gruppo, o (le vostre) della stessa categoria
T.simile = (p, cat) => T.pick((T.data.simili[p] || T.categorie()[cat]).filter(x => x !== p));
}

// Categorie per Ruota delle lettere e Passa la bomba: larghe, perché nella
// Ruota ci vuole una risposta per quasi ogni lettera (un colore o un insetto no)
T.data.ruota = T.righe(`
Un animale
Una cosa che si mangia
Una bevanda o un ingrediente
Un dolce o un gelato
Un ingrediente per la pizza
Una cosa che si mangia con le mani
Una città italiana
Una città straniera
Un paese del mondo
Un posto dove andare in vacanza
Un nome di donna
Un nome di uomo
Un cognome
Un mestiere
Uno sport o un passatempo
Una marca famosa
Un personaggio famoso
Un personaggio dei cartoni o delle fiabe
Un personaggio storico
Un cantante o una band
Un film o una serie TV
Il titolo di una canzone
Uno strumento musicale o un attrezzo
Una parte del corpo
Un vestito o un accessorio
Un mezzo di trasporto o un suo pezzo
Una pianta, un frutto o una verdura
Una parola inglese
Un verbo
Un aggettivo
Una parola di cinque lettere
Una parola che fa ridere
Una parola da innamorati
Un'emozione
Un difetto
Un complimento
Un insulto gentile
Un soprannome per chi ami
Un nome per un cane o un gatto
Un nome da cattivo dei film
Un superpotere inutile
Una scusa per arrivare in ritardo
Un motivo per lasciare qualcuno
Un motivo per litigare
Un regalo bruttissimo
Un regalo bellissimo
Una cosa rossa
Una cosa verde
Una cosa bianca
Una cosa nera
Una cosa gialla
Una cosa rotonda
Una cosa lunga
Una cosa piccolissima
Una cosa enorme
Una cosa pesante
Una cosa morbida
Una cosa che punge o taglia
Una cosa fredda
Una cosa calda
Una cosa appiccicosa
Una cosa che puzza
Una cosa che profuma
Una cosa che fa rumore
Una cosa che si rompe
Una cosa che fa paura
Una cosa che fa arrabbiare
Una cosa che costa tanto
Una cosa che costa pochissimo
Una cosa inutile
Una cosa che si perde sempre
Una cosa che si chiede in prestito
Una cosa che si accende
Una cosa che si apre e si chiude
Una cosa che si butta
Una cosa che vola
Una cosa che sta nell'acqua
Una cosa con le ruote
Una cosa di legno
Una cosa di metallo
Una cosa di plastica
Una cosa di carta
Una cosa di vetro
Una cosa che c'è in cucina
Una cosa che c'è in bagno
Una cosa che c'è in camera da letto
Una cosa che c'è in salotto
Una cosa che c'è in garage o in cantina
Una cosa che c'è in macchina
Una cosa che c'è in una borsa
Una cosa che c'è a scuola
Una cosa che c'è in ufficio
Una cosa che c'è in ospedale
Una cosa che c'è al supermercato
Una cosa che c'è al ristorante
Una cosa che c'è per strada
Una cosa che c'è in un parco
Una cosa che c'è in spiaggia
Una cosa che c'è in montagna
Una cosa che c'è in una fattoria
Una cosa che c'è in un castello
Una cosa che c'è a un matrimonio
Una cosa che c'è a una festa
Una cosa che c'è in un film dell'orrore
Una cosa che c'è su una nave
Una cosa di Natale
Una cosa dell'estate
Una cosa da mettere in valigia
Una cosa da salvare in un incendio
Una cosa da portare su un'isola deserta
Una cosa che si fa ogni mattina
Una cosa che si fa la domenica
Una cosa che si fa in due
Una cosa che si fa di nascosto
Una cosa che si fa in vacanza
Una cosa vietata
Una cosa che piace ai bambini
Una cosa che piace ai nonni
Una cosa che non esisteva ai tempi dei nonni
Una cosa che si cerca su Internet
Un animale della fattoria o della foresta
Un piatto di pasta o un secondo
Una cosa da mettere in un panino
Una cosa che si mangia a colazione
Una cosa che si mangia al cinema o alle feste
Una regione, un fiume o un monte
Un monumento o un posto famoso
Un nome da nonno o da nonna
Un nome straniero
Uno sportivo famoso
Un attore o un'attrice
Un personaggio di un libro
Un supereroe o un cattivo
Un programma della TV
Un gioco da fare in gruppo
Un gioco o un giocattolo di una volta
Un hobby strano
Un lavoro che non vorresti fare
Un lavoro da sogno
Una materia o una cosa che si studia
Una parola con la doppia
Una parola di tre sillabe
Una parola che i nonni usano ancora
Una parola in dialetto
Una parola difficile
Una parola d'altri tempi
Una cosa da dire al primo appuntamento
Una cosa da non dire mai a una suocera
Una scusa per non uscire
Una scusa per non aver fatto i compiti
Una bugia che si dice ai bambini
Un motivo per festeggiare
Un motivo per piangere al cinema
Un consiglio da dare a un amico
Un desiderio da chiedere al genio
Un nome per una barca
Un nome per una pizzeria
Un nome per una band
Una cosa blu
Una cosa marrone
Una cosa quadrata
Una cosa trasparente
Una cosa leggera
Una cosa dura
Una cosa lenta
Una cosa veloce
Una cosa che brilla
Una cosa che scivola
Una cosa che si rovescia
Una cosa che si piega
Una cosa che si riempie
Una cosa che si lava
Una cosa che si regala
Una cosa che si colleziona
Una cosa che si presta e non torna
Una cosa che si nasconde
Una cosa che si rompe quando serve
Una cosa che si compra e non si usa
Una cosa che si trova sotto il divano
Una cosa che cresce
Una cosa che si scioglie
Una cosa che gira
Una cosa che ha i buchi
Una cosa che ha una coda
Una cosa che ha i denti
Una cosa che si indossa sulla testa
Una cosa che si tiene in mano
Una cosa che c'è in aeroporto
Una cosa che c'è allo stadio
Una cosa che c'è in farmacia
Una cosa che c'è in palestra
Una cosa che c'è in chiesa
Una cosa che c'è dai nonni
Una cosa che c'è in un bar
Una cosa che c'è in giardino
Una cosa che c'è nel bosco
Una cosa che c'è nello zaino
Una cosa che c'è in campeggio
Una cosa che c'è al circo o al luna park
Una cosa che c'è nello spazio
Una cosa che c'è nel Medioevo
Una cosa che c'è in un sogno
Una cosa dell'inverno
Una cosa di Carnevale o di Halloween
Una cosa di quando eravamo piccoli
Una cosa da fare quando piove
Una cosa da fare prima di dormire
Una cosa da fare in treno
Una cosa da imparare almeno una volta
Una cosa che si fa piangendo
Una cosa che si fa ridendo
Una cosa che si fa al telefono
Una cosa che si fa con le mani
Una cosa che si fa in silenzio
Una cosa che piace ai gatti
Una cosa che dà fastidio in macchina
Una cosa che dà fastidio di notte
Una cosa che si trova solo in Italia
Una cosa che un turista fotografa
Una cosa che un alieno non capirebbe
`);

// Sillabe per Passa la bomba: dove deve stare, e la sillaba. Ognuna con tante
// parole comuni, se no la bomba resta ferma in mano a uno
T.data.sillabe = [
  ['inizio', 'CA MA PA SA BA FA LA TA RE RI DI DE CO PO SO FO MO TE VI BI MI PI FI ME PE SE VE PRE PRO TRA STA SCA CON PER GIO GRA CHI SPE BRU'],
  ['fine', 'TO TA TE RE RO RA NE NO NA LA LE LO SO SA DO DA MA CO CA ZA GIO INO INA ONE ETTO ATA ORE URA ELLO ENTE OSO ICO ISTA TORE ZIONE MENTE TTA LLA'],
  ['ovunque', 'BRA CRE GLI GNA SCI LLO ZZA TTI RTA NTE MPO STR OSA UTO MEN NDO RRE PIA FIO TRO CHE GHI QUA FRA VER SPA PRE STA NCO GGI SSA IVA ARE ERO ORI ANI OLA UNA']
].flatMap(([dove, s]) => s.split(' ').map(x => [dove, x]));

// Lettere per Ruota (niente H, J, K, Q, W, X, Y)
T.data.lettere = 'ABCDEFGILMNOPRSTUVZ'.split('');
