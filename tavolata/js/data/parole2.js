// Parole e frasi dei giochi di festa: una voce per riga. Solo cose che conoscono
// tutti, niente che serva essere di un posto o seguire un videogioco.

// Chi sono? e Mimo: categorie in più (si usano anche quelle dell'Impostore)
T.data.chisono = {
  'Azioni da mimare': T.righe(`
    Lavarsi i denti
    Fare la doccia
    Fare la doccia e trovarla gelata
    Guidare nel traffico
    Imparare a guidare
    Fare il parcheggio a S
    Cucinare gli spaghetti
    Mangiare gli spaghetti
    Mangiare qualcosa di piccantissimo
    Mangiare il sushi con le bacchette
    Impastare la pizza
    Tagliare la cipolla
    Aprire un barattolo che non si apre
    Stappare una bottiglia
    Bere da una cannuccia
    Fare surf
    Sciare
    Giocare a tennis
    Giocare a golf
    Tirare un rigore
    Parare un rigore
    Esultare per un gol
    Fare boxe
    Fare yoga
    Fare sollevamento pesi
    Pattinare sul ghiaccio
    Tirare con l'arco
    Nuotare a farfalla
    Remare in canoa
    Scalare una montagna
    Cavalcare
    Andare in bici in salita
    Domare un leone
    Pescare un pesce enorme
    Suonare la chitarra
    Suonare la batteria
    Suonare il violino
    Dirigere un'orchestra
    Fare il DJ
    Cantare al karaoke
    Ballare la tarantella
    Fare un selfie
    Fotografare un tramonto
    Scrivere un messaggio camminando
    Parlare al telefono di nascosto
    Cambiare un pannolino
    Addormentare un neonato
    Portare a spasso un cane enorme
    Fare il bagno a un gatto
    Dare da mangiare ai piccioni
    Inseguire una zanzara
    Scappare da un'ape
    Stirare
    Lavare i piatti
    Passare l'aspirapolvere
    Pulire i vetri
    Fare il letto
    Montare un mobile
    Piantare un chiodo
    Cambiare una lampadina
    Dipingere un quadro
    Truccarsi
    Farsi la barba
    Mettersi le lenti a contatto
    Provare un vestito troppo stretto
    Camminare con i tacchi per la prima volta
    Allacciarsi la cravatta
    Pettinare capelli pieni di nodi
    Aprire un regalo orribile
    Spegnere le candeline
    Gonfiare un palloncino
    Arrostire un marshmallow
    Accendere un fuoco
    Montare una tenda
    Prendere il sole
    Entrare in mare con l'acqua gelida
    Costruire un castello di sabbia
    Fare un pupazzo di neve
    Camminare contro vento
    Leggere un giornale al vento
    Camminare sui carboni ardenti
    Camminare sulla fune
    Restare chiuso in una scatola di vetro
    Dormire in aereo
    Chiudere una valigia troppo piena
    Prendere l'autobus al volo
    Fare la fila alle poste
    Perdere il treno
    Cercare le chiavi
    Entrare in casa di nascosto
    Rubare un gioiello senza far scattare l'allarme
    Cadere dalla sedia
    Scivolare sul ghiaccio
    Starnutire
    Trattenere uno starnuto
    Farsi togliere un dente
    Fare una puntura
    Copiare a un compito
    Addormentarsi a scuola
    Cullarsi sull'altalena
    Fare una proposta di matrimonio
    Piangere a un matrimonio
    Lanciare il bouquet
    Evitare l'ex per strada
    Trasformarsi in lupo mannaro
    Svegliarsi vampiro
    Camminare sulla Luna
    Disinnescare una bomba
  `)
};

// Parola proibita: la parola, poi le cinque vietate (quelle che verrebbero in
// mente per prime)
T.data.proibita = T.righe(`
Pizza: Mozzarella, Pomodoro, Napoli, Forno, Margherita
Pasta: Spaghetti, Acqua, Sugo, Italia, Bollire
Lasagne: Besciamella, Ragù, Forno, Strati, Pasta
Panino: Pane, Prosciutto, Imbottito, Fame, Bar
Hamburger: Panino, Carne, McDonald's, Ketchup, Patatine
Sushi: Pesce, Giappone, Riso, Bacchette, Crudo
Insalata: Verde, Lattuga, Condire, Olio, Contorno
Patatine: Fritte, Sacchetto, Ketchup, Sale, Croccanti
Formaggio: Latte, Topo, Parmigiano, Buchi, Mucca
Uovo: Gallina, Tuorlo, Guscio, Frittata, Pasqua
Pane: Farina, Forno, Lievito, Mollica, Fetta
Peperoncino: Piccante, Rosso, Calabria, Bruciare, Bocca
Cipolla: Piangere, Tagliare, Soffritto, Odore, Strati
Aglio: Vampiri, Spicchio, Puzza, Alito, Olio
Banana: Scimmia, Gialla, Buccia, Frutto, Scivolare
Anguria: Estate, Rossa, Semi, Verde, Fetta
Fragola: Rossa, Panna, Frutto, Semini, Primavera
Limone: Giallo, Aspro, Frutto, Spremere, Tè
Uva: Vino, Grappolo, Acino, Vendemmia, Frutto
Gelato: Freddo, Cono, Coppetta, Gusto, Estate
Tiramisù: Mascarpone, Caffè, Savoiardi, Dolce, Cacao
Cioccolato: Dolce, Cacao, Nutella, Marrone, Tavoletta
Caramelle: Dolci, Zucchero, Gommose, Bambini, Incarto
Panettone: Natale, Canditi, Pandoro, Milano, Uvetta
Miele: Api, Dolce, Alveare, Giallo, Orso
Caffè: Tazzina, Bar, Moka, Espresso, Mattina
Latte: Mucca, Bianco, Bere, Colazione, Cappuccino
Vino: Rosso, Uva, Bottiglia, Bere, Cantina
Birra: Bionda, Boccale, Bere, Schiuma, Malto
Forchetta: Posate, Coltello, Mangiare, Punte, Spaghetti
Coltello: Tagliare, Lama, Forchetta, Affilato, Posate
Bicchiere: Bere, Vetro, Acqua, Calice, Rompere
Tovagliolo: Pulire, Bocca, Carta, Tavola, Stoffa
Ristorante: Mangiare, Cameriere, Menù, Conto, Tavolo
Cameriere: Ristorante, Vassoio, Ordinare, Mancia, Tavoli
Cuoco: Cucinare, Chef, Ristorante, Cappello, Ricetta
Barbecue: Carne, Griglia, Brace, Giardino, Salsicce
Dieta: Dimagrire, Mangiare, Peso, Lunedì, Bilancia
Bilancia: Pesare, Chili, Zodiaco, Dieta, Bagno
Frigorifero: Freddo, Cucina, Cibo, Freezer, Elettrodomestico
Forno: Cuocere, Torta, Caldo, Pizza, Cucina
Microonde: Scaldare, Forno, Cucina, Piatto, Minuti
Lavatrice: Panni, Cestello, Centrifuga, Detersivo, Bucato
Aspirapolvere: Tappeto, Pulire, Pavimento, Rumore, Robot
Ferro da stiro: Camicia, Caldo, Vapore, Pieghe, Asse
Phon: Capelli, Asciugare, Aria calda, Bagno, Parrucchiere
Divano: Sedersi, Salotto, Cuscini, Televisione, Comodo
Letto: Dormire, Cuscino, Lenzuola, Materasso, Camera
Specchio: Riflesso, Guardarsi, Vetro, Bagno, Biancaneve
Candela: Cera, Fiamma, Accendere, Luce, Torta
Chiave: Porta, Aprire, Serratura, Casa, Mazzo
Finestra: Vetro, Aprire, Tenda, Aria, Davanzale
Scala: Gradini, Salire, Scendere, Piano, Ascensore
Ascensore: Salire, Piano, Pulsante, Palazzo, Scale
Condominio: Palazzo, Riunione, Amministratore, Scale, Vicini
Vicino di casa: Palazzo, Accanto, Rumore, Condominio, Pianerottolo
Telecomando: TV, Canale, Pulsanti, Divano, Pile
Televisione: Canale, Guardare, TV, Schermo, Programmi
Computer: Tastiera, Mouse, Schermo, Internet, Portatile
Telefono: Chiamare, Smartphone, Messaggio, Schermo, App
Caricabatterie: Telefono, Presa, Cavo, Scarico, Filo
Password: Segreta, Accesso, Codice, Computer, Dimenticare
Videogioco: Giocare, Console, Livello, Joystick, PlayStation
Robot: Macchina, Automatico, Metallo, Umano, Futuro
Selfie: Foto, Telefono, Faccia, Scattare, Se stessi
Emoji: Faccina, Messaggio, Telefono, Sorriso, Cuore
Meme: Ridere, Immagine, Internet, Divertente, Condividere
Netflix: Serie, Film, Abbonamento, Guardare, Streaming
Instagram: Foto, Social, Storie, Follower, Like
WhatsApp: Messaggi, Chat, Gruppo, Vocale, Spunte
TikTok: Video, Balletto, Social, Virale, Scorrere
Influencer: Follower, Instagram, Social, Pubblicità, Famoso
Youtuber: Video, Canale, Iscritti, Internet, Like
Hacker: Computer, Rubare, Password, Informatica, Dati
Macchina: Auto, Guidare, Ruote, Volante, Benzina
Moto: Casco, Due ruote, Scooter, Veloce, Valentino Rossi
Bicicletta: Pedalare, Ruote, Sella, Manubrio, Catena
Autobus: Fermata, Biglietto, Autista, Mezzo pubblico, Ritardo
Treno: Binario, Stazione, Vagone, Biglietto, Ritardo
Aereo: Volare, Aeroporto, Pilota, Ali, Viaggio
Patente: Guidare, Macchina, Esame, Documento, Punti
Multa: Vigile, Parcheggio, Pagare, Velocità, Autovelox
Semaforo: Rosso, Verde, Strada, Incrocio, Fermarsi
Traffico: Macchine, Coda, Strada, Clacson, Ora di punta
Benzina: Macchina, Distributore, Pieno, Diesel, Prezzo
Casco: Testa, Moto, Proteggere, Scooter, Sicurezza
Navigatore: Strada, Macchina, Girare, Voce, Mappa
Ambulanza: Sirena, Ospedale, Emergenza, Malato, Veloce
Vacanza: Viaggio, Ferie, Mare, Riposo, Valigia
Valigia: Viaggio, Vestiti, Aeroporto, Rotelle, Partire
Passaporto: Documento, Viaggio, Estero, Foto, Frontiera
Hotel: Camera, Dormire, Vacanza, Reception, Stelle
Tenda: Campeggio, Dormire, Finestra, Montare, Picchetti
Spiaggia: Mare, Sabbia, Ombrellone, Estate, Sole
Costume da bagno: Mare, Bikini, Spiaggia, Piscina, Slip
Crema solare: Pelle, Scottarsi, Spalmare, Spiaggia, Protezione
Infradito: Piedi, Estate, Spiaggia, Ciabatte, Gomma
Piscina: Nuotare, Acqua, Cloro, Costume, Tuffo
Falò: Fuoco, Spiaggia, Legna, Chitarra, Ferragosto
Isola: Mare, Deserta, Naufrago, Acqua, Sardegna
Deserto: Sabbia, Cammello, Caldo, Sahara, Oasi
Vulcano: Lava, Eruzione, Vesuvio, Montagna, Fuoco
Terremoto: Tremare, Scossa, Crollo, Magnitudo, Case
Neve: Bianca, Freddo, Inverno, Fiocchi, Pupazzo
Pioggia: Ombrello, Acqua, Nuvole, Bagnato, Temporale
Ombrello: Pioggia, Aprire, Bagnato, Manico, Riparare
Fulmine: Tuono, Temporale, Cielo, Luce, Elettricità
Arcobaleno: Colori, Pioggia, Cielo, Sette, Pentola d'oro
Nebbia: Vedere, Milano, Grigio, Guidare, Umido
Sole: Caldo, Luce, Estate, Stella, Giallo
Luna: Notte, Piena, Cielo, Satellite, Astronauta
Tramonto: Sole, Sera, Rosso, Mare, Romantico
Estate: Caldo, Mare, Agosto, Vacanze, Stagione
Natale: Babbo, Regali, Albero, Dicembre, Presepe
Babbo Natale: Regali, Renne, Barba, Rosso, Camino
Befana: Calza, Scopa, Carbone, Gennaio, Vecchia
Capodanno: Mezzanotte, Fuochi, Trentuno, Brindisi, Conto alla rovescia
Carnevale: Maschere, Coriandoli, Febbraio, Scherzi, Viareggio
Pasqua: Uovo, Cioccolato, Colomba, Coniglio, Domenica
Halloween: Zucca, Ottobre, Dolcetto, Scherzetto, Costume
San Valentino: Febbraio, Innamorati, Cioccolatini, Amore, Coppia
Compleanno: Torta, Candeline, Auguri, Anni, Festa
Regalo: Pacco, Carta, Fiocco, Aprire, Sorpresa
Palloncino: Gonfiare, Aria, Festa, Scoppiare, Elio
Fuochi d'artificio: Capodanno, Botti, Cielo, Colori, Scoppiare
Tombola: Numeri, Cartella, Natale, Cinquina, Tabellone
Matrimonio: Sposi, Chiesa, Anello, Abito, Torta
Sposa: Abito bianco, Matrimonio, Velo, Bouquet, Marito
Anello: Dito, Fidanzamento, Diamante, Oro, Gioiello
Divorzio: Matrimonio, Avvocato, Separarsi, Marito, Moglie
Suocera: Moglie, Mamma, Marito, Parente, Nuora
Nonna: Vecchia, Anziana, Cucinare, Nipoti, Mamma
Amore: Cuore, Fidanzato, Bacio, San Valentino, Innamorato
Bacio: Labbra, Amore, Bocca, Guancia, Fidanzati
Gelosia: Fidanzata, Invidia, Tradimento, Sospetto, Controllare
Ex: Fidanzato, Lasciarsi, Passato, Coppia, Storia
Colpo di fulmine: Amore, Innamorarsi, Sguardo, Subito, Vista
Primo appuntamento: Uscire, Cena, Ragazza, Conoscersi, Bacio
Bugia: Mentire, Verità, Pinocchio, Naso, Falso
Segreto: Dire, Nascondere, Sapere, Confidare, Nessuno
Scherzo: Ridere, Telefonico, Pesce d'aprile, Divertente, Burla
Barzelletta: Ridere, Raccontare, Carabinieri, Battuta, Divertente
Vergogna: Arrossire, Imbarazzo, Figuraccia, Timido, Nascondersi
Pigrizia: Divano, Voglia, Stanco, Bradipo, Alzarsi
Paura: Spavento, Horror, Buio, Urlare, Coraggio
Sogno: Dormire, Notte, Incubo, Desiderio, Letto
Sveglia: Mattina, Suonare, Dormire, Orologio, Alzarsi
Pigiama: Dormire, Notte, Letto, Vestito, Pantaloni
Russare: Dormire, Rumore, Notte, Naso, Respirare
Sbadiglio: Sonno, Bocca, Noia, Contagioso, Stanco
Solletico: Ridere, Piedi, Ascelle, Toccare, Piuma
Starnuto: Naso, Salute, Raffreddore, Etciù, Fazzoletto
Singhiozzo: Spavento, Bere, Respiro, Fermare, Acqua
Mal di testa: Dolore, Pastiglia, Aspirina, Emicrania, Rumore
Febbre: Termometro, Malato, Caldo, Influenza, Letto
Cerotto: Ferita, Taglio, Sangue, Appiccicare, Dito
Ospedale: Medico, Malato, Infermiere, Letto, Pronto soccorso
Medico: Ospedale, Malattia, Visita, Camice, Dottore
Dentista: Poltrona, Trapano, Carie, Bocca, Paura
Farmacia: Medicine, Croce verde, Comprare, Ricetta, Pillole
Doccia: Acqua, Lavarsi, Bagno, Sapone, Shampoo
Spazzolino: Denti, Dentifricio, Lavare, Bocca, Setole
Profumo: Odore, Spruzzare, Bottiglia, Fragranza, Buono
Trucco: Rossetto, Mascara, Viso, Ragazza, Ombretto
Barba: Peli, Rasoio, Uomo, Faccia, Baffi
Tatuaggio: Pelle, Inchiostro, Disegno, Ago, Braccio
Parrucchiere: Capelli, Taglio, Forbici, Phon, Piega
Occhiali: Vedere, Lenti, Naso, Sole, Miope
Orologio: Ore, Tempo, Polso, Lancette, Sveglia
Cravatta: Collo, Nodo, Giacca, Elegante, Uomo
Tacchi: Scarpe, Alti, Donna, Camminare, Elegante
Calzini: Piedi, Scarpe, Paio, Lavatrice, Buco
Jeans: Pantaloni, Blu, Tela, Strappati, Tasche
Cintura: Pantaloni, Buchi, Stringere, Sicurezza, Karate
Portafoglio: Soldi, Tasca, Documenti, Perdere, Carte
Banca: Soldi, Conto, Cassaforte, Prestito, Sportello
Lotteria: Biglietto, Vincere, Numeri, Soldi, Estrazione
Supermercato: Spesa, Carrello, Cassa, Scaffali, Comprare
Sconto: Saldi, Prezzo, Risparmiare, Negozio, Percentuale
Truffa: Imbrogliare, Soldi, Ingannare, Falso, Vittima
Ladro: Rubare, Polizia, Furto, Casa, Maschera
Prigione: Sbarre, Carcere, Ladro, Evadere, Guardia
Poliziotto: Ladro, Arresto, Divisa, Multa, Carabiniere
Avvocato: Tribunale, Difendere, Legge, Causa, Giudice
Detective: Indagine, Caso, Lente, Indizi, Sherlock
Spia: Segreto, James Bond, Nascondersi, Agente, Missione
Pompiere: Fuoco, Incendio, Idrante, Scala, Camion
Idraulico: Tubi, Acqua, Perdita, Lavandino, Bagno
Elettricista: Luce, Fili, Corrente, Presa, Lampadina
Contadino: Campi, Trattore, Terra, Coltivare, Raccolto
Postino: Lettere, Pacco, Cassetta, Bicicletta, Buca
Fotografo: Macchina, Scatto, Posa, Matrimonio, Obiettivo
Babysitter: Bambini, Genitori, Sera, Badare, Pagata
Presidente: Repubblica, Capo, Votare, Stato, Politica
Astronauta: Spazio, Luna, Razzo, Tuta, Stelle
Scuola: Professore, Studente, Compiti, Classe, Lezione
Professore: Scuola, Insegnare, Lezione, Voto, Studenti
Esame: Studiare, Promosso, Università, Professore, Voto
Pagella: Voti, Scuola, Genitori, Quadrimestre, Firma
Zaino: Scuola, Spalle, Libri, Montagna, Borsa
Gita: Scuola, Pullman, Professori, Classe, Viaggio
Biblioteca: Libri, Silenzio, Leggere, Prestito, Scaffali
Museo: Quadri, Arte, Statue, Biglietto, Visita
Cinema: Film, Schermo, Pop corn, Biglietto, Sala
Oscar: Premio, Film, Statuetta, Attore, Hollywood
Concerto: Musica, Palco, Cantante, Biglietto, Pubblico
Karaoke: Cantare, Microfono, Canzone, Stonato, Testo
Discoteca: Ballare, Musica, DJ, Notte, Festa
Chitarra: Corde, Suonare, Strumento, Accordi, Rock
Pianoforte: Tasti, Bianco e nero, Suonare, Strumento, Coda
Circo: Clown, Tendone, Acrobati, Leone, Giocoliere
Mago: Bacchetta, Trucco, Cappello, Coniglio, Carte
Palestra: Pesi, Allenamento, Muscoli, Sport, Tapis roulant
Calcio: Pallone, Gol, Squadra, Partita, Porta
Arbitro: Fischio, Partita, Cartellino, Rigore, Calcio
Tennis: Racchetta, Pallina, Rete, Sinner, Campo
Pallacanestro: Sport, Rimbalzare, Alti, NBA, Basket
Nuoto: Piscina, Acqua, Stile, Cuffia, Vasca
Sci: Neve, Montagna, Pista, Scendere, Bastoncini
Maratona: Correre, Chilometri, Atleta, Fatica, Traguardo
Olimpiadi: Cerchi, Medaglia, Fiaccola, Atleti, Quattro anni
Scacchi: Re, Regina, Pedone, Matto, Cavallo
Puzzle: Pezzi, Incastrare, Immagine, Pazienza, Tessere
Nascondino: Contare, Cercare, Tana, Gioco, Bambini
Altalena: Dondolare, Parco, Spingere, Bambini, Catene
Aquilone: Vento, Volare, Filo, Cielo, Spiaggia
Peluche: Orsetto, Morbido, Abbracciare, Dormire, Pupazzo
Pannolino: Neonato, Cambiare, Cacca, Bambino, Culla
Gatto: Miao, Cane, Coda, Topo, Felino
Cane: Abbaiare, Bau, Guinzaglio, Osso, Cuccia
Cavallo: Galoppare, Fantino, Sella, Criniera, Correre
Mucca: Latte, Muu, Fattoria, Macchie, Erba
Maiale: Rosa, Prosciutto, Fango, Grugnire, Salame
Gallina: Uova, Pollaio, Coccodè, Pulcino, Brodo
Pecora: Lana, Gregge, Pastore, Contare, Belare
Coniglio: Orecchie, Carota, Saltare, Pasqua, Bianco
Tartaruga: Lenta, Guscio, Lepre, Lattuga, Cent'anni
Pappagallo: Parlare, Pirata, Colorato, Ripetere, Uccello
Scimmia: Banana, Albero, Gorilla, Imitare, Uomo
Leone: Re, Savana, Criniera, Ruggito, Felino
Elefante: Proboscide, Grande, Grigio, Zanne, Africa
Giraffa: Collo, Lungo, Macchie, Savana, Foglie
Pinguino: Ghiaccio, Polo, Uccello, Bianco e nero, Freddo
Orso: Miele, Letargo, Bosco, Polare, Peluche
Lupo: Cappuccetto Rosso, Ululare, Luna, Branco, Bosco
Squalo: Mare, Denti, Pinna, Pesce, Paura
Coccodrillo: Denti, Verde, Fiume, Palude, Lacrime
Serpente: Strisciare, Veleno, Morso, Lingua, Pitone
Zanzara: Puntura, Estate, Insetto, Ronzio, Prurito
Ape: Miele, Pungere, Alveare, Fiori, Regina
Ragno: Tela, Zampe, Otto, Insetto, Paura
Farfalla: Ali, Bruco, Volare, Colorata, Stomaco
Formica: Piccola, Cicala, Fila, Briciole, Insetto
Dinosauro: Estinto, Fossile, Preistoria, Tirannosauro, Meteorite
Drago: Fuoco, Ali, Cavaliere, Principessa, Castello
Unicorno: Cavallo, Arcobaleno, Fantastico, Magico, Bianco
Sirena: Coda, Pesce, Ariel, Cantare, Ambulanza
Vampiro: Sangue, Dracula, Denti, Notte, Aglio
Fantasma: Lenzuolo, Paura, Spirito, Casa, Morto
Zombie: Morto, Cervello, Camminare, Apocalisse, Morso
Mummia: Egitto, Bende, Piramide, Faraone, Tomba
Strega: Scopa, Pozione, Cappello, Gatto nero, Halloween
Pirata: Nave, Tesoro, Benda, Pappagallo, Mare
Supereroe: Poteri, Mantello, Salvare, Cattivo, Fumetto
Alieno: Marte, Verde, Astronave, Spazio, Extraterrestre
Castello: Re, Torre, Medioevo, Principessa, Ponte levatoio
Principessa: Castello, Corona, Favola, Regina, Abito
Cenerentola: Scarpetta, Mezzanotte, Zucca, Principe, Matrigna
Pinocchio: Naso, Bugie, Geppetto, Legno, Burattino
Biancaneve: Mela, Nani, Strega, Specchio, Principe
Harry Potter: Mago, Occhiali, Cicatrice, Hogwarts, Bacchetta
Titanic: Nave, Iceberg, Affondare, Jack, DiCaprio
Colosseo: Roma, Gladiatori, Antico, Arena, Turisti
Torre di Pisa: Pendente, Toscana, Storta, Foto, Campanile
Venezia: Gondola, Acqua, Canali, Carnevale, Ponte
Parigi: Torre Eiffel, Francia, Croissant, Amore, Baguette
Cimitero: Morti, Tombe, Fiori, Croce, Fantasmi
Oroscopo: Segno, Stelle, Futuro, Zodiaco, Leggere
Gatto nero: Sfortuna, Strada, Attraversare, Superstizione, Animale
Macchina del tempo: Passato, Futuro, Viaggiare, Dinosauri, Delorean
`).map(r => { const [p, v] = r.split(': '); return [p, v.split(', ')]; });

// La spia: i luoghi con i ruoli di chi non è la spia
T.data.spia = T.righe(`
Spiaggia: Bagnino, Gelataio, Turista scottato, Bambino col secchiello, Venditore di cocco, Surfista
Ospedale: Chirurgo, Infermiere, Paziente, Parente in visita, Medico di turno, Barelliere
Scuola: Preside, Professore, Studente, Bidello, Genitore, Studente bocciato
Aereo: Pilota, Hostess, Passeggero che ha paura, Bambino che piange, Uomo d'affari, Turista
Discoteca: DJ, Buttafuori, Barista, Ballerino scatenato, Ragazzo timido, Chi ha perso gli amici
Ristorante: Chef, Cameriere, Cliente esigente, Lavapiatti, Critico gastronomico, Coppia al primo appuntamento
Supermercato: Cassiere, Cliente col carrello pieno, Magazziniere, Bambino perso, Guardia, Promoter degli assaggi
Stazione di polizia: Commissario, Agente, Ladro arrestato, Avvocato, Testimone, Giornalista
Nave da crociera: Capitano, Animatore, Cuoco, Turista, Cameriere, Musicista
Stazione spaziale: Comandante, Scienziato, Ingegnere, Medico, Turista spaziale, Alieno travestito
Sottomarino: Capitano, Sonarista, Cuoco, Meccanico, Marinaio, Radiotelegrafista
Circo: Clown, Acrobata, Domatore, Giocoliere, Spettatore, Mangiatore di fuoco
Banca: Direttore, Cassiere, Guardia, Cliente, Rapinatore, Consulente
Matrimonio: Sposo, Sposa, Testimone, Prete, Fotografo, Zia che piange
Cinema: Cassiere, Spettatore, Maschera, Venditore di pop corn, Critico, Coppia
Stadio: Calciatore, Arbitro, Tifoso, Allenatore, Giornalista, Venditore di panini
Palestra: Personal trainer, Culturista, Principiante, Receptionist, Istruttore di yoga, Iscritto che non viene mai
Hotel: Receptionist, Portiere, Cameriera, Ospite, Chef, Direttore
Zoo: Guardiano, Veterinario, Bambino in gita, Fotografo, Venditore di gelati, Turista
Treno: Controllore, Macchinista, Passeggero, Studente pendolare, Venditore ambulante, Turista
Luna park: Giostraio, Bambino, Venditore di zucchero filato, Ragazza sulle montagne russe, Genitore stanco, Addetto alla sicurezza
Museo: Guida, Guardia, Turista, Restauratore, Studente, Ladro di quadri
Casa infestata: Fantasma, Proprietario, Medium, Cacciatore di fantasmi, Agente immobiliare, Turista curioso
Campeggio: Campeggiatore, Guardia forestale, Bambino, Cuoco al falò, Escursionista, Orso curioso
Pizzeria: Pizzaiolo, Cameriere, Fattorino, Cliente, Cassiere, Famiglia numerosa
Festa di compleanno: Chi compie gli anni, Mamma, Amico che arriva tardi, Animatore, Cugino, Chi porta la torta
Pranzo di Natale: Nonna, Zio, Cugino piccolo, Chi cucina, Chi lava i piatti, Chi apre i regali
Aeroporto: Pilota, Addetto ai controlli, Passeggero in ritardo, Hostess, Facchino, Doganiere
Parrucchiere: Parrucchiere, Cliente, Apprendista, Cliente che vuole il colore, Manicurista, Signora che legge riviste
Set di un film: Regista, Attore, Truccatrice, Cameraman, Comparsa, Stuntman
Sagra di paese: Cuoco, Sindaco, Venditore di porchetta, Cantante sul palco, Turista, Bambino col palloncino
Mercato rionale: Fruttivendolo, Pescivendolo, Signora col carrello, Vigile, Borseggiatore, Venditore di calzini
Bar dello sport: Barista, Pensionato che gioca a carte, Tifoso, Postino, Cliente fisso, Ragazzo col gratta e vinci
Ufficio postale: Impiegato allo sportello, Pensionato in fila, Postino, Guardia, Ragazzo che spedisce un pacco, Direttore
Concerto: Cantante, Batterista, Fan in prima fila, Tecnico del suono, Buttafuori, Venditore di magliette
Biblioteca: Bibliotecaria, Studente sotto esame, Lettore anziano, Bambino rumoroso, Scrittore, Addetto alle pulizie
Autogrill: Barista, Camionista, Famiglia in vacanza, Cassiere, Motociclista, Benzinaio
Rifugio di montagna: Rifugista, Alpinista, Sciatore, Escursionista stanco, Guida alpina, Soccorritore
Piscina: Bagnino, Nuotatore, Bambino coi braccioli, Istruttore di acquagym, Signora che prende il sole, Addetto agli spogliatoi
Studio del dentista: Dentista, Assistente, Paziente terrorizzato, Bambino, Segretaria, Rappresentante di dentifrici
Tribunale: Giudice, Avvocato, Imputato, Testimone, Giurato, Cancelliere
Teatro: Attore, Regista, Suggeritore, Spettatore, Maschera, Costumista
Fattoria: Contadino, Veterinario, Bambino in gita, Trattorista, Casaro, Venditore di uova
Castello medievale: Re, Regina, Cavaliere, Giullare, Cuoco di corte, Prigioniero nella torre
Autobus: Autista, Controllore, Studente, Signora con la spesa, Turista perso, Passeggero che dorme
`).map(r => { const [p, v] = r.split(': '); return [p, v.split(', ')]; });

// Prendi il microfono: parole che stanno in tante canzoni
T.data.microfono = T.righe(`
Amore, Cuore, Mare, Notte, Sole, Luna, Estate, Ballare, Vita, Tempo, Sempre, Mai
Baby, Fuoco, Cielo, Stelle, Bella, Occhi, Mani, Strada, Casa, Musica, Cantare, Festa
Ragazza, Ragazzo, Domani, Ieri, Oggi, Sogno, Bacio, Lacrime, Pioggia, Vento, Fiore, Rosa
Rosso, Blu, Nero, Bianco, Oro, Soldi, Città, Roma, Milano, Napoli, Italia, Mondo
Paradiso, Inferno, Angelo, Diavolo, Dio, Mamma, Papà, Amico, Telefono, Macchina, Treno, Aereo
Spiaggia, Onde, Tramonto, Alba, Mattina, Sera, Inverno, Natale, Neve, Freddo, Caldo, Ghiaccio
Libertà, Pace, Guerra, Re, Regina, Principessa, Eroe, Bambino, Grande, Piccolo, Forte, Pazzo
Felice, Triste, Solo, Insieme, Tu, Noi, Vola, Corri, Salta, Gira, Torna, Vai
Resta, Aspetta, Dimmi, Guarda, Senti, Respira, Brucia, Uno, Due, Tre, Cento, Mille
Ultima volta, Prima volta, Ancora, Adesso, Subito, Lontano, Vicino, Sopra, Sotto, Dentro, Fuori, Sì
No, Forse, Perché, Come, Dove, Quando, Chi, Vino, Birra, Caffè, Cioccolato, Zucchero
Sale, Miele, Fragola, Banana, Limone, Ciao, Addio, Grazie, Scusa, Finestra, Porta, Letto
Chitarra, Radio, Canzone, Voce, Silenzio, Nome, Donna, Uomo, Sorriso, Pelle, Labbra, Testa
Gambe, Sangue, Anima, Paura, Verità, Bugia, Destino, Fortuna, Nuvole, Luce, Buio, Montagna
Fiume, Isola, America, Africa, Londra, Parigi, Sabato, Domenica, Lunedì, Settembre, Anni, Minuto
Viaggio, Barca, Bicicletta, Pane, Gelato, Cane, Gatto, Leone, Farfalla, Dormire, Morire, Vivere
Piangere, Ridere, Credere, Gelosia, Compleanno, Scarpe, Capelli, Vestito, Specchio, Fumo, Piazza, Finire
`).flatMap(r => r.split(', '));

// Per fortuna, purtroppo: si comincia sempre da un guaio, così il primo può
// dire "Per fortuna…". {nome}: uno dei giocatori (frasi uguali per tutti, al
// presente: niente maschile o femminile)
T.data.fortuna = T.righe(`
{nome} apre gli occhi ed è al posto del pilota, in volo.
{nome} apre il frigo e dentro c'è un pinguino arrabbiato.
{nome} manda al capo un messaggio che era per un amico.
{nome} arriva all'esame più importante della vita e ha addosso il pigiama.
{nome} vince un milione, ma il cane mangia il biglietto.
{nome} trova un coccodrillo nella vasca da bagno.
{nome} resta fuori casa in mutande, e la porta si chiude.
{nome} scopre di avere un sosia che ha appena rapinato una banca.
{nome} prende il treno sbagliato e si sveglia in Siberia.
{nome} arriva all'altare e non ricorda più il nome di chi deve sposare.
{nome} cade in mare dalla nave da crociera, di notte.
{nome} eredita un castello in Scozia, ma è pieno di fantasmi.
{nome} deve cantare allo stadio e perde la voce.
{nome} preme il bottone rosso con scritto «Non toccare».
{nome} si siede sulla torta prima che inizi la festa.
{nome} riceve una valigia che fa tic tac.
{nome} finisce in diretta al telegiornale con la bocca piena.
{nome} resta in ascensore con un leone scappato dal circo.
{nome} compra una casa su Internet e scopre che è un faro.
{nome} si addormenta sul materassino e si sveglia in mezzo al mare.
{nome} scrive «ti amo» nella chat di lavoro.
{nome} si ritrova sul palco di Sanremo, e nessuno ha scritto la canzone.
{nome} passa la notte al museo e le statue cominciano a muoversi.
{nome} scopre che il nuovo vicino di casa è un vampiro.
{nome} guida il trattore del nonno dentro la piscina.
{nome} si taglia i capelli con la macchinetta la sera prima di un matrimonio.
{nome} apre il paracadute e dentro c'è solo un panino.
{nome} eredita il trono di un paese in guerra con tutti.
{nome} va dal dentista e il dentista trema più di tutti.
{nome} ordina una pizza e arriva la polizia.
{nome} rompe il vaso preferito della suocera al primo invito a cena.
{nome} si sveglia e tutti parlano al contrario.
{nome} trova un bambino nel carrello della spesa.
{nome} diventa un gigante proprio dentro l'ascensore.
{nome} deve fare un discorso al presidente e ha il singhiozzo.
{nome} beve la pozione sbagliata e diventa una rana.
{nome} sale sul palco del mago e il mago non si ricorda come farlo tornare.
Siamo in dieci in macchina e il navigatore ci porta dentro un lago.
Stiamo mangiando tranquilli quando un'astronave atterra in terrazza.
Partiamo per il mare e arriviamo in montagna, in costume.
L'ascensore si ferma con tutti dentro, e qualcuno ha mangiato i fagioli.
Al ristorante arriva il conto: tremila euro.
La torta di compleanno finisce addosso alla nonna.
Il cane del vicino impara a parlare e racconta tutto quello che ha visto.
Al matrimonio arrivano due spose.
A mezzanotte di Capodanno il tempo si ferma.
La nonna scopre i social e pubblica le foto di tutti noi da piccoli.
Naufraghiamo su un'isola deserta con una sola cassa di ananas.
In aereo il pilota chiede se tra i passeggeri c'è qualcuno che sa guidare.
Siamo allo zoo e qualcuno ha lasciato aperte tutte le gabbie.
Il gatto ordina quaranta pizze col nostro telefono.
La casa delle vacanze è bellissima, ma ci abita già qualcuno.
Il pullman della gita riparte e noi siamo ancora in autogrill.
La macchina del tempo funziona, ma ci lascia nel Medioevo.
Svegliamo un drago che dormiva in garage.
Durante il film dell'orrore va via la luce e suonano alla porta.
Il cuoco perde la dentiera nella pentola della nostra cena.
I pirati ci catturano e cercano un cuoco.
Il robot di casa decide che da oggi comanda lui.
Stasera apre il nostro ristorante e nessuno di noi sa cucinare.
Ci perdiamo nel bosco e si sente un verso stranissimo.
Tutti i telefoni del mondo si spengono nello stesso momento.
In aeroporto ritiriamo la valigia sbagliata: è piena di serpenti.
Il re ci invita a corte: o lo facciamo ridere o finiamo in prigione.
La neve blocca la porta della baita, e il cibo è finito.
Qualcuno scambia lo zucchero col sale nella torta del concorso.
Litighiamo per un parcheggio, e un influencer ci sta filmando.
Il pesce rosso cresce di un metro al giorno.
Il trenino del luna park esce dai binari e va in autostrada.
La statua della piazza ci segue fino a casa.
La squadra è in finale e hanno tutti la febbre: tocca a noi giocare.
Apriamo la tomba del faraone e il faraone si sveglia.
Lo zio porta al pranzo di Natale un cinghiale vivo.
La mongolfiera si stacca da terra prima che salga chi la guida.
Una strega ci condanna a dire sempre la verità.
`);

// Addestratore di delfini: cose da fare attorno a un tavolo, che non vengono
// in mente subito ma a cui si può arrivare per tentativi
T.data.delfino = T.righe(`
Togliersi una scarpa e metterla sul tavolo
Dare il cinque a chi sta alla sua destra
Mettersi qualcosa di un altro
Fare un brindisi in piedi
Accarezzare la testa a qualcuno
Cantare «Tanti auguri»
Spegnere e riaccendere la luce
Mettersi un tovagliolo in testa
Mettere un tovagliolo al collo di qualcuno
Mettersi in testa un bicchiere vuoto
Abbracciare qualcuno
Scambiare il posto con qualcuno
Imboccare qualcuno
Fare il verso della mucca
Abbaiare
Fare il gorilla
Camminare come un pinguino
Fare la gallina e deporre un uovo
Tenere un cucchiaio sul naso
Sedersi per terra
Sdraiarsi per terra
Nascondersi sotto il tavolo
Dare il telefono di uno a un altro
Raccogliere tutti i bicchieri in mezzo al tavolo
Scambiare di posto due bicchieri
Pettinare qualcuno con le dita
Fare un inchino al più grande del tavolo
Fare il baciamano a qualcuno
Mettere il cappuccio a qualcuno
Fare un cuore con le mani
Stringere la mano a tutti
Fare il giro del tavolo battendo il cinque a tutti
Fare il giro del tavolo all'indietro
Aprire la finestra e richiuderla
Bussare alla porta
Aprire la porta e salutare nessuno
Massaggiare le spalle a qualcuno
Grattare la schiena a qualcuno
Coprire gli occhi a qualcuno
Toccare il naso a qualcuno
Fare finta di dormire sul tavolo
Fare finta di piangere sulla spalla di qualcuno
Fare finta di telefonare
Fare finta di guidare
Fare finta di suonare la chitarra
Fare finta di essere un cameriere
Fare finta di fare la doccia
Girare due volte su se stesso
Fare il saluto militare
Togliersi un calzino
Rimboccarsi le maniche
Allacciare la scarpa a qualcuno
Mettersi in ginocchio e fare una dichiarazione
Guardare sotto il tavolo
Contare ad alta voce le persone al tavolo
Saltare su un piede solo
Toccarsi la punta dei piedi
Versare da bere a qualcuno
Rubare qualcosa dal piatto di qualcuno
Annusare il piatto di qualcuno
Mettersi una mano sul cuore e cantare l'inno
Fare un applauso a una persona sola
Fare le corna dietro la testa di qualcuno
Fare una linguaccia a qualcuno
Fare un selfie con qualcuno
Leggere la mano a qualcuno
Fare l'aeroplano con le braccia
Fare la statua
Fare un trenino con qualcuno
Ballare un lento con qualcuno
Sfidare qualcuno a braccio di ferro
Prendere per mano due persone
Mettersi un oggetto dietro l'orecchio
Sbadigliare fortissimo
Starnutire tre volte
Arbitrare: fischiare e tirare fuori un cartellino
Spegnere una candelina che non c'è
Fare un fiocco con un tovagliolo
Sussurrare qualcosa all'orecchio di qualcuno
Sedersi al posto di un altro
Mettersi le mani sulle orecchie e fare «la la la»
`);
