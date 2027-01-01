// The Department of Still Being Signed In. Pretend: there is no account, and never was.
export const FIRST_VISITOR = 1590;
export function readDesk(raw) {
  let d;
  try { d = JSON.parse(raw); } catch { /* signed in illegibly */ }
  const visitor = Number.isSafeInteger(d?.visitor) ? Math.max(FIRST_VISITOR, d.visitor) : FIRST_VISITOR;
  return { visitor, socks: [1, 2, 3, 4].includes(d?.socks) ? d.socks : 0 };
}
// Returns the visitor who got out, or null if only a sock arrived.
export function pressSignOut(desk) {
  if (++desk.socks < 5) return null;
  desk.socks = 0;
  return desk.visitor++;
}

export function setupSignIn({ store, say }) {
  const $ = id => document.getElementById(id);
  let desk = readDesk(store.get('signin'));
  const show = text => {
    $('visitor').textContent = `Visitor ${desk.visitor}, signed in since Friday 1:35 AM.`;
    $('signin-says').textContent = text;
  };
  $('sign-out').onclick = () => {
    desk = readDesk(store.get('signin') ?? JSON.stringify(desk));
    const gone = pressSignOut(desk);
    store.set('signin', JSON.stringify(desk));
    show(gone ? `SUCCESS. Visitor ${gone} is signed out. Visitor ${desk.visitor} is now signed in. It’s you. He has your five socks.`
      : `To sign you out, we asked the Ministry for your left sock. It sent a RIGHT one. Right socks so far: ${desk.socks}.`);
    say($('signin-says').textContent);
  };
  show('This is not a real account. Signing out is still not simple.');
}
