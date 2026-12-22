{
// Indovina la canzone: chi ha il telefono vede una canzone e la canticchia senza
// parole (a bocca chiusa, con «na na na» o fischiando); gli altri indovinano
// il titolo. Un minuto a testa, come Mimo: a destra presa, a sinistra passo.
// Con i nomi fa i turni e la classifica delle canzoni fatte indovinare.
const g = {
  id: 'canzoni', min: 3, max: 30, name: 'Indovina la canzone', color: 'orange', meta: 'Da 3 · canta senza parole, gli altri indovinano',
  icon: T.icon('<path d="M38 14 86 4v58a13 11 0 1 1-8-10V22L46 29v43a13 11 0 1 1-8-10z"/>'),
  rules: '<ol><li>Chi canta guarda la <b>canzone</b> sul telefono, senza farla vedere.</li><li>La canticchia <b>senza parole</b>: a bocca chiusa, con «na na na» o fischiando.</li><li>Gli altri gridano il titolo. Presa? Tocca la metà <b>destra</b>. Troppo difficile? La metà <b>sinistra</b> per passare.</li><li>Più canzoni fai indovinare prima che finisca il tempo, più punti.</li></ol>'
};

g.start = () => {
  T.inCorso = null;
  const c = Object.assign({ cat: 'Tutte', t: 60 }, T.get('canzoni', {}));
  const keys = Object.keys(T.data.canzoni);
  T.view(T.screen(g.name, `<div class="set">${T.nomiRiga(2)}${T.rete.riga(c.tel, '', 'La canzone arriva solo a chi canta')}
    <div class="blk"><span>Canzoni</span>${T.seg('cat', [['Tutte', 'Tutte'], ...keys.map(k => [k, k])], keys.includes(c.cat) ? c.cat : 'Tutte')}</div>
    <div class="blk"><span>Secondi a testa</span>${T.seg('secondi', [[45, '45'], [60, '60'], [90, '90']], c.t)}</div>
  </div>`, '<button class="btn big" id="go">Inizia</button>'), el => {
    T.rete.tasto(el, '#go', 'Inizia');
    el.querySelector('#go').onclick = () => {
      const cfg = { cat: T.segv('cat') || 'Tutte', t: +(T.segv('secondi') || 60) }, tel = T.on('tel');
      T.set('canzoni', { ...cfg, tel });
      tel ? T.scena.apri(g, cfg) : T.scena.solo(g, g.inizia(cfg, T.players().length >= 2 ? T.players() : []));
    };
  });
};

T.aTempo(g, {
  id: cfg => 'canzoni:' + (T.data.canzoni[cfg.cat] ? cfg.cat : 'Tutte'), colore: 'canta', guarda: 'Che canzone è? Grida il titolo', niente: 'Nessuna canzone', fatto: 'ha fatto indovinare',
  mazzo(cfg) {
    const una = T.data.canzoni[cfg.cat];
    // in «Tutte» quelle di Natale escono solo a dicembre e a gennaio
    const inverno = [0, 11].includes(new Date().getMonth());
    return T.deck(this.id(cfg), una || Object.entries(T.data.canzoni).flatMap(([k, l]) => k === 'Natale e feste' && !inverno ? [] : l));
  },
  parola: c => c, fronte: () => false,
  cosa: n => n === 1 ? 'canzone' : 'canzoni',
  prima: () => ['Canta', 'Guarda la canzone e canticchiala <b>senza parole</b>: a bocca chiusa, con «na na na» o fischiando. A destra se la prendono, a sinistra per passare.']
});
}
