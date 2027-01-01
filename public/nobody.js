// Nobody built the globe. 3993 people are prepared to swear to it.
export const ALL = 3993;
export const readAffidavits = raw => {
  const n = Number(raw);
  return raw != null && Number.isSafeInteger(n) && n > 0 ? Math.min(ALL, n) : 0;
};
const NAMES = ['Dennis', 'Maureen', 'Dennis', 'Glenn', 'Patricia', 'Dennis', 'Ravi', 'Ingrid', 'Dennis', 'Tomasz', 'Yvonne', 'Dennis', 'Curtis', 'Mei', 'Dennis', 'Olga', 'Femi'];
export const stranger = n => `${NAMES[(n - 1) % NAMES.length]} #${n}`;
// The last signature is yours and was there before you arrived, so 3992 clicks finish it.
export const sign = n => (n >= ALL - 2 ? ALL : n + 1);
export function statement(n) {
  if (n >= ALL) return `Signature ${ALL} is yours. You signed it before you got here.`;
  return n % 37 ? `I, ${stranger(n)}, did not build it.` : 'WE LOVE THE GLOBE. WE LOVE THE GLOBE.';
}

export function setupNobody({ store, say, caption }) {
  const $ = id => document.getElementById(id), canvas = $('crowd'), pen = canvas.getContext('2d');
  let signed = readAffidavits(store.get('affidavits'));
  const show = () => { $('affidavits').textContent = signed >= ALL ? 'THEREFORE: NOBODY.' : `AFFIDAVITS: ${signed} of ${ALL}`; };
  // Everyone stays. The fuller it gets the fainter they are, so the furniture stays readable.
  const write = n => pen.fillText(n === ALL ? 'You' : stranger(n), ((n * 0.618034) % 1) * canvas.clientWidth - 12, ((n * 0.754878) % 1) * canvas.clientHeight + 4);
  const crowd = () => {
    const scale = devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * scale; canvas.height = canvas.clientHeight * scale;
    pen.scale(scale, scale);
    pen.font = '8px sans-serif'; pen.fillStyle = '#2a1f3d';
    pen.globalAlpha = Math.max(0.1, 0.6 - signed / 1200);
    for (let n = 1; n <= signed; n++) write(n);
  };
  $('clipboard').onclick = () => {
    if (signed >= ALL) return caption('THEREFORE: NOBODY.', 3000);
    signed = sign(Math.max(signed, readAffidavits(store.get('affidavits'))));
    store.set('affidavits', signed);
    if (signed % 37 === 0 || signed === ALL) crowd(); else write(signed);
    show();
    caption(statement(signed), 3000);
    say(statement(signed));
  };
  new ResizeObserver(crowd).observe(canvas);
  show();
  return { proven: () => signed >= ALL };
}
