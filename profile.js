// Device-local profiles; this is not a server authentication boundary.
const Profiles = (() => {
  const prefix = 'todo:v2:';
  const session = prefix + 'session';
  const normalize = name => name.trim().toLowerCase();
  const key = name => prefix + 'profile:' + encodeURIComponent(normalize(name));
  function get(name) {
    try { return JSON.parse(localStorage.getItem(key(name)) || 'null'); } catch { return null; }
  }
  const b64 = bytes => btoa(String.fromCharCode(...bytes));
  const from64 = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
  async function verifier(password,salt) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
    const bits = await crypto.subtle.deriveBits({name:'PBKDF2',salt:from64(salt),iterations:600000,hash:'SHA-256'},key,256);
    return b64(new Uint8Array(bits));
  }
  async function create(name,password) {
    if (get(name)) throw Error('This profile already exists. Open it instead.');
    const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
    const hash = await verifier(password,salt);
    if (get(name)) throw Error('This profile already exists.');
    localStorage.setItem(key(name),JSON.stringify({name:name.trim(),salt,hash}));
  }
  async function verify(name,password) {
    const profile = get(name);
    if (!profile || await verifier(password,profile.salt) !== profile.hash) throw Error('Username or local passphrase is incorrect.');
  }
  function login(name,remember) {
    logout();
    (remember ? localStorage : sessionStorage).setItem(session,normalize(name));
  }
  function active() {
    const name = sessionStorage.getItem(session) || localStorage.getItem(session);
    return name && get(name) ? {id:name,name:get(name).name} : null;
  }
  function logout() { sessionStorage.removeItem(session); localStorage.removeItem(session); }
  return {create,verify,login,logout,active,taskKey:name=>prefix+'tasks:'+encodeURIComponent(name)};
})();
