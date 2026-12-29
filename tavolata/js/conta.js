{
// Il contatore (0.90.0; l'utente, 2026-12-29: «non mi interessa sapere chi, voglio sapere semplicemente in quanti la usano»).
// Una volta al giorno dice «mi hanno aperta», e basta: mai chi, che telefono o a cosa si gioca (docs/contatore.md).
// Non è la diagnosi (diario.js) e si carica prima: quella all'avvio scrive già le sue cose, e qui si guarda se il telefono era vuoto.
// Non dà mai fastidio: un tentativo per apertura, niente avvisi, ogni errore si butta.
const DOVE = 'https://universus-production.up.railway.app/conta';
const due = n => String(n).padStart(2, '0'), giornoDi = d => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
const settimanaDi = d => {   // da lunedì, come il calendario: "2026-W53"
  const g = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); g.setUTCDate(g.getUTCDate() + 4 - (g.getUTCDay() || 7));
  return `${g.getUTCFullYear()}-W${due(Math.ceil(((g - Date.UTC(g.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7))}`;
};
// prima: { giorno, settimana, mese } già contati, o niente. null: oggi è già contato
const daContare = (prima, nuova, adesso = new Date()) => {
  const dopo = { giorno: giornoDi(adesso), settimana: settimanaDi(adesso), mese: giornoDi(adesso).slice(0, 7) };
  if (prima && prima.giorno === dopo.giorno) return null;
  return { segni: { settimana: !prima || prima.settimana !== dopo.settimana, mese: !prima || prima.mese !== dopo.mese, nuova: !prima && nuova }, dopo };
};
// mai in sviluppo (http) né da un browser guidato da una prova. Con «conta-prova» sì, ma il conto va sulla riga di prova
const acceso = () => T.get('conta-acceso', true) && !!(T.get('conta-prova') || location.protocol === 'https:' && !navigator.webdriver);
// telefono mai visto: si segna subito, perché se oggi manca la rete domani ci sono già le chiavi del resto dell'app
if (!T.get('conta') && !T.keys('').some(k => !k.startsWith('conta'))) T.set('conta-nuova', true);
let provato = '';
const conta = async () => {
  try {
    const x = daContare(T.get('conta'), T.get('conta-nuova', false)); if (!acceso() || !x || provato === x.dopo.giorno) return;
    provato = x.dopo.giorno;
    const r = await fetch(DOVE, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined,
      body: JSON.stringify({ app: 'tavolata', piattaforma: window.Capacitor ? 'android' : 'web', versione: T.versione, ...x.segni, ...(T.get('conta-prova') && { prova: true }) }) });
    if (r.status === 200) { T.set('conta', x.dopo); T.del('conta-nuova'); }   // solo adesso: senza rete il giorno non va perso
  } catch (e) {}
};
addEventListener('load', () => setTimeout(conta, 4000));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(conta, 1000); });   // rimasta aperta da ieri
}
