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
    Coca-Cola (America, rutto) | Aranciata (bambini, compleanno) | Acqua frizzante (ristorante, solletico)`,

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
    Noce (scoiattolo, cervello) | Castagna (autunno, strada) | Oliva (aperitivo, pace)`,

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
    Ragno (angolo, paura) | Scarafaggio (cucina, ciabatta) | Lumaca (pioggia, lattuga)`,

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
    Bicchiere (brindisi, ottimismo) | Tazza (colazione, ufficio) | Piatto (Grecia, lavello) | Bottiglia (messaggio, brindisi) | Tovaglia (macchia, pic-nic)`,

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
    Ladro (notte, calza) | Spia (James Bond, segreti) | Detective (Londra, impermeabile)`,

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
    Parco giochi (ginocchia, nonni) | Piazza (piccioni, mercato) | Ponte (lucchetti, fiume) | Semaforo (pazienza, clacson) | Rotonda (precedenza, panico)`,

  'Nel mondo': `
    Roma (gatti, traffico) | Milano (nebbia, moda) | Napoli (caffè, scaramanzia) | Venezia (carnevale, innamorati) | Firenze (arte, bistecca)
    Parigi (innamorati, profumo) | Londra (pioggia, autobus) | New York (film, taxi) | Las Vegas (matrimonio, neon) | Hollywood (collina, sogni) | Tokyo (folla, luci)
    Torre Eiffel (proposta, ferro) | Torre di Pisa (foto, errore) | Colosseo (gatti, turisti) | Big Ben (puntualità, Peter Pan) | Statua della Libertà (nave, corona) | Piramidi (mistero, sabbia) | Muraglia Cinese (soldati, spazio) | Vaticano (guardie, colonne)
    Spagna (notte, toro) | Francia (profumo, rivalità) | Germania (birra, puntualità) | Inghilterra (tè, regina) | Svizzera (cioccolato, soldi) | Grecia (isole, filosofia) | Russia (freddo, spie)
    Giappone (gentilezza, treni) | Cina (folla, drago) | India (spezie, traffico) | Egitto (gatti, crociera) | Australia (lontano, surf)
    Stati Uniti (hamburger, grattacielo) | Brasile (carnevale, pallone) | Messico (siesta, piccante) | Argentina (bistecca, papa)
    Polo Nord (Babbo Natale, orsi) | Everest (fila, bandierina) | Cascate del Niagara (matrimonio, rumore) | Grand Canyon (America, vertigini) | Amazzonia (zanzare, pappagalli) | Hawaii (fiori, vulcano)`,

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
    Altalena (parco, spinta) | Scivolo (parco, sedere) | Aquilone (vento, spiaggia) | Girotondo (asilo, cadere)`,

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
    Orologio (ritardo, regalo) | Anello (proposta, dito) | Collana (regalo, nodo) | Orecchini (coppia, buco) | Bottone (sarto, pancia)`,

  'Scuola': `
    Zaino (schiena, montagna) | Astuccio (settembre, cerniera)
    Penna (mordere, firma) | Matita (orecchio, errore) | Gomma (errore, briciole) | Temperino (cestino, briciole) | Evidenziatore (giallo, esame) | Pennarello (macchie, dita)
    Righello (precisione, spada) | Compasso (geometria, puntura) | Forbici (barbiere, bambini) | Colla (dita, lavoretti) | Calcolatrice (tasse, pigrizia)
    Quaderno (settembre, orecchie) | Libro (comodino, polvere) | Diario (segreti, adolescenza) | Vocabolario (peso, latino) | Mappamondo (viaggio, polvere)
    Lavagna (paura, nero) | Banco (vicino, scritte) | Cattedra (mela, paura) | Cestino (canestro, angolo) | Registro (assenza, suspense)
    Interrogazione (sudore, sguardo basso) | Compito in classe (silenzio, copiare) | Pagella (firma, urla) | Bocciatura (estate, vergogna) | Esame (notte, sudore) | Laurea (coriandoli, parenti)
    Ricreazione (corsa, merenda) | Campanella (liberazione, corsa) | Gita scolastica (autobus, notte) | Mensa (odore, vassoio) | Recita (genitori, costume) | Compiti delle vacanze (agosto, senso di colpa)
    Professore (occhiali, vacanze) | Preside (paura, corridoio) | Bidello (corridoio, pettegolezzi) | Compagno di banco (chiacchiere, copiare) | Secchione (occhiali, mano alzata) | Supplente (confusione, festa)
    Matematica (incubo, lavagna) | Storia (nonno, date) | Geografia (viaggio, fiumi) | Latino (morte, Roma) | Inglese (viaggio, canzoni) | Ginnastica (tuta, spogliatoio)`,

  'Tecnologia': `
    Telefono (tasca, dipendenza) | Tablet (ristorante, bambini) | Computer (ufficio, occhi stanchi) | Televisione (nonni, sera) | Radio (macchina, mattina) | Smartwatch (passi, regalo)
    Tastiera (dita, briciole) | Mouse (tappetino, ufficio) | Stampante (nervoso, ufficio) | Webcam (riunione, capelli) | Chiavetta USB (tasca, al contrario)
    Cuffie (autobus, nodi) | Microfono (concerto, timidezza) | Cassa bluetooth (spiaggia, vicini) | Antenna (tetto, piccioni)
    Caricabatterie (prestito, panico) | Powerbank (viaggio, salvezza) | Batteria scarica (panico, uscita) | Presa elettrica (muro, pericolo) | Prolunga (inciampare, giardino)
    Wi-Fi (hotel, vicino di casa) | Password (dimenticare, compleanno) | Notifica (ansia, cena) | Codice QR (menù, biglietto) | Navigatore (litigio, rotonda)
    Emoji (malinteso, cuore) | Selfie (monumento, labbra) | Screenshot (prova, pettegolezzo) | Messaggio vocale (pigrizia, lunghissimo) | Videochiamata (nonna, pigiama) | Gruppo WhatsApp (compleanno, mamme) | Storia di Instagram (cibo, ex)
    Robot (futuro, pulizie) | Drone (matrimonio, spia) | Telecamera (banca, sorriso) | Fotocamera (turista, posa) | Intelligenza artificiale (compiti, futuro)
    Joystick (nervoso, fratello) | Console (Natale, fratello) | Videogioco (notte, mamma)`,

  'Feste': `
    Albero di Natale (gatto, soffitta) | Presepe (Napoli, muschio) | Calendario dell'avvento (dicembre, finestrelle) | Ghirlanda (porta, dicembre) | Stella cometa (viaggio, capanna)
    Babbo Natale (bugia, centro commerciale) | Befana (gennaio, calze) | Renna (cielo, freddo) | Pupazzo di neve (carota, guanti)
    Panettone (dicembre, litigio) | Pandoro (Verona, neve) | Torrone (denti, nonna) | Uovo di Pasqua (sorpresa, delusione) | Colomba (pace, primavera)
    Regalo (sorpresa, carta) | Biglietto d'auguri (soldi, nonna) | Festa a sorpresa (buio, segreto) | Torta di compleanno (desiderio, foto) | Candeline (desiderio, età) | Palloncino (bambini, ago)
    Capodanno (promesse, botti) | Fuochi d'artificio (cane, cielo) | Spumante (botto, podio) | Brindisi (discorso, bicchiere) | Cenone (bottoni, parenti) | Trenino (imbarazzo, mezzanotte)
    Natale (parenti, neve) | Carnevale (Venezia, scherzo) | Halloween (ottobre, caramelle) | Ferragosto (traffico, griglia) | San Valentino (rose, single) | Pasqua (primavera, agnello)
    Coriandoli (aspirapolvere, bambini) | Stelle filanti (soffiare, capelli) | Maschera (segreto, Zorro)
    Matrimonio (lacrime, riso) | Addio al celibato (amici, segreto) | Bomboniera (polvere, confetti) | Bouquet (lancio, single) | Luna di miele (Maldive, aereo)
    Karaoke (vergogna, Giappone) | Ballo di gruppo (villaggio, estate) | Grigliata (fumo, amici) | Pic-nic (formiche, coperta) | Caccia al tesoro (indizi, corsa)`,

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
    Tramonto (foto, innamorati) | Alba (pescatore, discoteca) | Eclissi (occhiali, buio) | Aurora boreale (freddo, verde)`,

  'Mezzi': `
    Automobile (patente, traffico) | Taxi (New York, fretta) | Limousine (Hollywood, matrimonio) | Camper (libertà, lumaca)
    Camion (autostrada, notte) | Ambulanza (sirena, corsia) | Trattore (campagna, lentezza) | Ruspa (cantiere, bambini)
    Autobus (ritardo, studenti) | Pullman (gita, mal di stomaco) | Tram (Milano, campanello) | Metropolitana (folla, Londra) | Treno (finestrino, sciopero)
    Motorino (adolescenza, casco) | Motocicletta (libertà, rumore) | Vespa (Roma, estate) | Bicicletta (infanzia, catena) | Monopattino (marciapiede, multa) | Skateboard (America, cadute) | Pattini (ginocchia, ghiaccio) | Triciclo (asilo, cortile)
    Aereo (nuvole, applauso) | Elicottero (rumore, ricchi) | Mongolfiera (anniversario, vento) | Paracadute (coraggio, corda) | Razzo (Luna, fumo) | Astronave (alieni, futuro)
    Nave da crociera (buffet, iceberg) | Barca a vela (vento, ricchi) | Motoscafo (velocità, ricchi) | Traghetto (isola, gabbiani) | Sottomarino (Beatles, silenzio)
    Gondola (turisti, innamorati) | Pedalò (scivolo, polpacci) | Canoa (fiume, braccia) | Zattera (naufrago, tronchi)
    Carrozza (principessa, cavalli) | Slitta (cani, neve) | Funivia (vertigini, sci) | Passeggino (nonni, marciapiede) | Carrello della spesa (moneta, ruota storta) | Carriola (giardino, mattoni)`,

  'Film e cartoni': `
    Topolino (guanti, cane) | Paperino (sfortuna, rabbia) | Bugs Bunny (dottore, dispetti) | Tom e Jerry (inseguimento, formaggio) | La Pantera Rosa (diamante, silenzio) | Scooby-Doo (mistero, panino)
    Il Re Leone (Africa, lacrime) | Bambi (bosco, lacrime) | La Sirenetta (voce, forchetta) | Aladdin (desideri, scimmia) | Frozen (sorelle, canzone) | Dumbo (circo, volare) | La Bella e la Bestia (biblioteca, rosa) | Peter Pan (ombra, finestra) | Alice nel Paese delle Meraviglie (ritardo, coniglio) | Mary Poppins (ombrello, zucchero)
    Shrek (cipolla, palude) | Toy Story (cameretta, amicizia) | Alla ricerca di Nemo (papà, Australia) | Cars (deserto, rosso) | Minions (banana, cattivo) | Kung Fu Panda (ravioli, Cina) | L'era glaciale (scoiattolo, freddo) | Gli Incredibili (famiglia, costume) | Ratatouille (Parigi, cucina) | Up (nonno, lacrime) | Inside Out (adolescenza, lacrime)
    I Simpson (divano, America) | Peppa Pig (fango, Inghilterra) | SpongeBob (mare, panino) | Winnie the Pooh (miele, amici) | Masha e Orso (Russia, pazienza) | I Puffi (bosco, funghi)
    Titanic (violini, freddo) | Harry Potter (occhiali, treno) | Star Wars (padre, spazio) | Il Signore degli Anelli (viaggio, vulcano) | Jurassic Park (isola, pioggia) | Indiana Jones (cappello, serpenti) | Ritorno al futuro (macchina, orologio) | E.T. (bicicletta, telefono) | Pirati dei Caraibi (rum, tesoro) | Avatar (blu, natura) | Matrix (pillola, occhiali da sole)
    James Bond (martini, smoking) | Sherlock Holmes (Londra, pipa) | Zorro (mantello, cavallo) | Tarzan (urlo, scimmie) | Rocky (scale, sudore) | Il Gladiatore (Roma, sangue) | Forrest Gump (cioccolatini, corsa) | King Kong (grattacielo, amore)
    Spider-Man (New York, zia) | Batman (notte, maggiordomo) | Superman (mutande, giornale) | Hulk (rabbia, scienziato) | Wonder Woman (verità, isola)
    Mamma, ho perso l'aereo (Natale, ladri) | Il Grinch (dispetti, neve) | Ghostbusters (New York, zaino) | La vita è bella (gioco, lacrime) | Fantozzi (ufficio, sfortuna) | Barbie (bionda, plastica) | Grease (estate, giacca di pelle) | Dirty Dancing (vacanza, anguria)`,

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
    Gerry Scotti (quiz, zio) | Alberto Angela (notte, piramidi) | Maria De Filippi (scale, lettera) | Fiorello (radio, battute) | Antonella Clerici (cucina, risata)`,

  'Fiabe e mostri': `
    Biancaneve (specchio, veleno) | Cenerentola (mezzanotte, topi) | La bella addormentata (bacio, dito) | Rapunzel (torre, padella) | Cappuccetto Rosso (nonna, bosco)
    Pinocchio (bugia, balena) | Hansel e Gretel (briciole, fame) | I tre porcellini (casa, soffio) | Il brutto anatroccolo (stagno, riscatto) | Il gatto con gli stivali (astuzia, cappello)
    Drago (castello, Cina) | Unicorno (arcobaleno, bambine) | Sirena (voce, marinaio) | Fata (desiderio, denti)
    Elfo (orecchie, bosco) | Gnomo (giardino, fungo) | Nano (miniera, barba) | Gigante (fagiolo, passi) | Orco (palude, fame)
    Fantasma (castello, soffitta) | Vampiro (notte, specchio) | Zombie (fame, lentezza) | Mummia (Egitto, maledizione) | Lupo mannaro (luna, trasformazione) | Frankenstein (fulmine, laboratorio) | Scheletro (armadio, Halloween) | Alieno (verde, America) | Uomo nero (letto, bambini)
    Strega (gatto, Halloween) | Genio della lampada (desideri, blu) | Diavolo (consiglio, caldo) | Angelo (spalla, custode)
    Principessa (torre, capricci) | Principe azzurro (cavallo, attesa) | Re (scacchi, mantello) | Regina (scacchi, api) | Cavaliere (onore, torneo) | Pirata (tesoro, rum) | Robin Hood (frecce, poveri) | Re Artù (spada, tavola)
    Bacchetta magica (polso, stelline) | Pozione (amore, bottiglietta) | Tesoro (isola, mappa) | Spada (duello, roccia) | Tappeto volante (Oriente, vento) | Sfera di cristallo (futuro, nebbia)
    Dinosauro (museo, bambini) | Yeti (neve, montagna) | Mostro di Loch Ness (Scozia, foto sfocata)`,

  'Musica': `
    Chitarra (falò, assolo) | Pianoforte (eleganza, lezioni) | Violino (vicini, eleganza) | Arpa (angeli, pazienza)
    Batteria (vicini, sudore) | Tamburo (guerra, vicini) | Xilofono (bambini, colori) | Triangolo (orchestra, geometria) | Maracas (Messico, festa)
    Flauto (scuola, serpente) | Tromba (jazz, guance) | Sassofono (jazz, notte) | Armonica (cowboy, tasca) | Fisarmonica (nonno, metropolitana) | Cornamusa (Scozia, gonna)
    Concerto (braccialetto, sudore) | Coro (chiesa, Natale) | Orchestra (teatro, eleganza) | Direttore d'orchestra (capelli, spalle) | DJ (notte, cuffie) | Festival di Sanremo (fiori, divano)
    Ninna nanna (buio, mamma) | Inno nazionale (stadio, stonati) | Serenata (balcone, innamorato) | Ritornello (testa, coro) | Tormentone estivo (spiaggia, nausea) | Canzone di Natale (supermercato, dicembre) | Sigla dei cartoni (infanzia, merenda)
    Valzer (Vienna, matrimonio) | Tango (Argentina, rosa) | Rap (velocità, cappellino) | Opera lirica (Verona, urla) | Rock (capelli lunghi, chitarra) | Liscio (Romagna, nonni) | Tarantella (Sud, matrimonio)
    Disco in vinile (nonno, moda) | Juke-box (America, monetina) | Carillon (ballerina, nonna) | Fischietto (arbitro, bambini)`,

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
    Bacio (vischio, cioccolatino) | Abbraccio (aeroporto, koala) | Lacrime (cipolla, film) | Sorriso (foto, dentista)`,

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
// un indizio a caso per la parola, o '' se non ce l'ha (le vostre parole)
T.indizio = p => T.data.indizi[p] ? T.pick(T.data.indizi[p]) : '';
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
