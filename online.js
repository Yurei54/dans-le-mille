/* Version en ligne : comptes, base partagée et appels vocaux par Firebase. Remplace window.claude pour index.html. */
(() => {
'use strict';
const CFG = { apiKey: 'AIzaSyA3SfJzVeaCWshVkfKb5CW2I2X6IrEyahU', authDomain: 'dans-le-mille-1d7b3.firebaseapp.com', projectId: 'dans-le-mille-1d7b3', storageBucket: 'dans-le-mille-1d7b3.firebasestorage.app', messagingSenderId: '47516226524', appId: '1:47516226524:web:8dcc194ed8e6f690b9f519' };
window.WEB = true;
firebase.initializeApp(CFG);
const auth = firebase.auth(), fs = firebase.firestore();
fs.settings({ ignoreUndefinedProperties: true, merge: true });
fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
const TS = firebase.firestore.FieldValue.serverTimestamp;
const ls = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} }, del: k => { try { localStorage.removeItem(k) } catch {} } };
const $ = i => document.getElementById(i), esc = x => String(x ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---- compte ---- */
let ready, uid = null; const isReady = new Promise(r => ready = r);
const ERR = { 'auth/invalid-email': 'Cet e-mail n’est pas valide.', 'auth/missing-password': 'Tape ton mot de passe.', 'auth/weak-password': 'Mot de passe trop court : 6 caractères minimum.', 'auth/email-already-in-use': 'Il y a déjà un compte avec cet e-mail. Connecte-toi.', 'auth/invalid-credential': 'E-mail ou mot de passe incorrect.', 'auth/wrong-password': 'E-mail ou mot de passe incorrect.', 'auth/user-not-found': 'E-mail ou mot de passe incorrect.', 'auth/too-many-requests': 'Trop d’essais. Attends quelques minutes.', 'auth/network-request-failed': 'Pas de connexion internet.', 'auth/operation-not-allowed': 'La connexion par e-mail n’est pas activée sur le serveur.', 'permission-denied': 'Code d’invitation incorrect.', unavailable: 'Pas de connexion internet.' };
const say = e => ERR[e?.code] || 'Ça n’a pas marché. Réessaie dans un instant.';
let mode = 'in', busy = false;
/* iPhone et iPad : pas d'APK possible, le jeu s'installe depuis Safari (Partager, Sur l'écran d'accueil) */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, INST = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
window.IOSI = IOS && !INST ? '<p class="ios"><b>Installer sur iPhone ou iPad</b><br>1. Ouvre cette page dans Safari.<br>2. Touche Partager (le carré avec une flèche vers le haut, parfois rangé dans le menu « … »).<br>3. Choisis « Sur l’écran d’accueil », puis Ajouter.</p>' : '';
const APKL = !window.Appli && /Android/i.test(navigator.userAgent) ? '<a class="gl2 ga" href="dans-le-mille.apk" download>Télécharger l’appli Android</a>' : window.IOSI;
function gate(m, msg = '', ok = false) {
  mode = m; let g = $('gate'); if (!g) { g = document.createElement('div'); g.id = 'gate'; document.body.append(g) }
  const em = $('g-m')?.value || auth.currentUser?.email || '';
  g.innerHTML = `<form novalidate><div class="gi"></div><h1>Dans le mille</h1>
   ${m === 'code' ? '<p>Dernière étape : tape le code d’invitation donné par l’ami qui t’a envoyé le jeu.</p>' : m === 'reset' ? '<p>Tape ton e-mail, tu recevras un lien pour choisir un nouveau mot de passe.</p>' : `<div class="gt2"><button type="button" data-g="in" class="${m === 'in' ? 'on' : ''}">Connexion</button><button type="button" data-g="up" class="${m === 'up' ? 'on' : ''}">Créer un compte</button></div>`}
   ${m === 'code' ? '' : `<label>E-mail<input id="g-m" type="email" autocomplete="email" autocapitalize="none" value="${esc(em)}"></label>`}
   ${m === 'in' || m === 'up' ? `<label>Mot de passe<input id="g-p" type="password" autocomplete="${m === 'up' ? 'new-password' : 'current-password'}"></label>` : ''}
   ${m === 'up' || m === 'code' ? '<label>Code d’invitation<input id="g-c" autocomplete="off" autocapitalize="none" spellcheck="false"></label>' : ''}
   <p class="gm${ok ? ' ok' : ''}" role="alert">${esc(msg)}</p>
   <button class="gb">${{ in: 'Se connecter', up: 'Créer mon compte', code: 'Entrer', reset: 'Recevoir le lien' }[m]}</button>
   ${m === 'in' ? '<button type="button" data-g="reset" class="gl2">Mot de passe oublié ?</button>' : m === 'reset' ? '<button type="button" data-g="in" class="gl2">Retour</button>' : m === 'code' ? '<button type="button" data-g="out" class="gl2">Changer de compte</button>' : ''}${m === 'in' || m === 'up' ? APKL : ''}</form>`;
}
const member = () => fs.doc('members/' + uid);
async function join(code) { await member().set({ code: code.trim(), at: Date.now() }); ls.set('fl_mb', uid) }
document.addEventListener('click', e => { const g = e.target.closest?.('#gate [data-g]')?.dataset.g; if (!g || busy) return; if (g === 'out') auth.signOut(); else gate(g) });
document.addEventListener('submit', async e => {
  if (!e.target.closest?.('#gate')) return; e.preventDefault(); if (busy) return; busy = true;
  const m = ($('g-m')?.value || '').trim(), p = $('g-p')?.value || '', c = $('g-c')?.value || '', b = e.target.querySelector('.gb'); b.disabled = true; b.textContent = 'Un instant…';
  let out = null;
  try {
    if ((mode === 'up' || mode === 'code') && !c.trim()) out = [mode, 'Tape le code d’invitation.'];
    else if (mode === 'in') await auth.signInWithEmailAndPassword(m, p);
    else if (mode === 'reset') { await auth.sendPasswordResetEmail(m); out = ['in', 'E-mail envoyé. Regarde aussi dans les indésirables.', true] }
    else if (mode === 'up') { hold = true; try { await auth.createUserWithEmailAndPassword(m, p); uid = auth.currentUser.uid; try { await join(c); await enter() } catch (er) { out = ['code', say(er)] } } finally { hold = false } }
    else { await join(c); await enter() }
  } catch (er) { out = [mode, say(er)] }
  busy = false; if (out) gate(...out);
});
let hold = false, inside = false;
async function enter() { inside = true; $('gate')?.remove(); ready() }
function wipe() { for (const k of ['players', 'matches', 'me', 'claim', 'read', 'mb', 'vsSeen', 'vocR', 'sy']) ls.del('fl_' + k) }
auth.onAuthStateChanged(async u => {
  if (hold) return;
  if (!u) { if (inside) { wipe(); return location.reload() } uid = null; return gate('in') }
  uid = u.uid; if (inside) return;
  if (ls.get('fl_mb') === uid) return enter();
  try { const d = await member().get(); if (d.exists) { ls.set('fl_mb', uid); return enter() } gate('code') } catch (e) { gate('code', e?.code === 'unavailable' ? 'Pas de connexion internet.' : '') }
});

/* ---- photos de profil : petites images rangées dans la base ---- */
const PH = {}, PX = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#26344f"/></svg>');
window.PHO = id => { if (typeof PH[id] === 'string') return PH[id]; if (!PH[id]) { PH[id] = 1; isReady.then(() => fs.doc('photos/' + id).get()).then(d => { const x = d.exists && d.data().d; if (typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(x)) { PH[id] = x; document.querySelectorAll(`img[data-ph="${id}"]`).forEach(i => i.src = x) } }).catch(() => { delete PH[id] }) } return PX };
const putPhoto = async (d, id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12)) => { await fs.doc('photos/' + id).set({ by: uid, d, at: Date.now() }); PH[id] = d; return { id, url: d } };
const assets = {
  upload: b => new Promise((ok, ko) => { const f = new FileReader(); f.onerror = ko; f.onload = () => putPhoto(f.result).then(ok, ko); f.readAsDataURL(b) }),
  delete: id => fs.doc('photos/' + id).delete()
};

/* ---- salon vocal : appel direct entre téléphones (WebRTC), rendez-vous par la base ---- */
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
function makeRoom() {
  let sid = Math.random().toString(36).slice(2, 10); const hs = [], T0 = Date.now(); let peers = [], my = null, hb = null, call = null;
  const doc = () => fs.doc('presence/' + uid), say = () => { hs.forEach(h => h({ peers })); call?.sync() };
  /* qui est en ligne : meme fiche que le vocal, avec voc = v-on (jeu ouvert) ou v-off (jeu quitte). Un signe de vie toutes les 2 minutes. */
  const EN = new Map(); let ens = '';
  const enl = now => { EN.clear(); for (const x of raw) if (x.d.at) { const t = x.d.at.toMillis(); EN.set(x.id, { at: t, on: x.d.voc !== 'v-off' && now - t < 270000 }) } const s = [...EN].map(([k, v]) => k + v.on).sort().join(); if (s !== ens) { ens = s; window.ENLCH?.() } };
  window.ENL = id => EN.get(id);
  const beat = () => { if (my) return Promise.resolve(); const o = raw.find(x => x.id === uid)?.d; if (o && o.sid !== sid && !/^v-(on|off)$/.test(o.voc || 'v-on') && o.at && Date.now() - o.at.toMillis() < 150000) return Promise.resolve(); /* en vocal sur un autre appareil : on n'y touche pas */
    return doc().set({ sid, voc: document.hidden ? 'v-off' : 'v-on', at: TS() }).catch(() => {}) };
  let raw = []; const calc = () => { const now = Date.now(); enl(now); peers = raw.filter(x => /^v-(on|off)$/.test(x.d.voc || 'v-on') ? false : x.id === uid ? !!my : x.d.at && now - x.d.at.toMillis() < 150000).map(x => ({ peer: x.id + '~' + x.d.sid, by: x.id, isMe: x.id === uid, presence: { voc: x.d.voc, dec: true } })); say() };
  isReady.then(() => { fs.collection('presence').limit(100).onSnapshot(s => { raw = s.docs.map(d => ({ id: d.id, d: d.data({ serverTimestamps: 'estimate' }) })); calc() }, () => {}); setInterval(calc, 30000); setTimeout(beat, 1500); setInterval(() => { if (!document.hidden) beat() }, 120000); document.addEventListener('visibilitychange', beat) });
  addEventListener('pagehide', () => { if (my) doc().set({ sid, voc: 'v-off', at: TS() }).catch(() => {}) });
  return {
    rtc: true, peers: () => peers, onPeers: h => { hs.push(h) },
    async presence(p) {
      clearInterval(hb); my = p.voc || null;
      if (!my) return beat();
      const w = () => doc().set({ sid, voc: my, at: TS() }); hb = setInterval(() => w().catch(() => {}), 50000); await w();
    },
    async join(name, o) {
      const pc = {}, tries = {}, sig = fs.collection('sig'); let off = false, un = null;
      const kill = k => { const c = pc[k]; if (!c) return; delete pc[k]; c.onconnectionstatechange = null; c.close(); c.au?.pause(); if (c.au) c.au.srcObject = null };
      const send = (to, k, d, ref) => sig.add({ from: uid, to, room: name, sid, tsid: ref, k, d, at: Date.now() });
      const gathered = c => new Promise(r => { if (c.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 3500); c.addEventListener('icegatheringstatechange', () => { if (c.iceGatheringState === 'complete') { clearTimeout(t); r() } }) });
      /* la voix passe avant le reste et prend peu de place : moins de bouchons sur une petite connexion */
      const tune = c => { for (const s of c.getSenders()) if (s.track) try { const p = s.getParameters(); if (p.encodings?.[0]) { Object.assign(p.encodings[0], { maxBitrate: 32000, priority: 'high', networkPriority: 'high' }); s.setParameters(p).catch(() => {}) } } catch {} };
      const make = (by, ps) => {
        const key = by; kill(key); const c = pc[key] = new RTCPeerConnection({ iceServers: ICE }); c.ps = ps; c.by = by;
        c.ontrack = e => { const a = c.au = new Audio(); a.autoplay = true; a.srcObject = e.streams[0] || new MediaStream([e.track]); a.volume = Math.max(0, Math.min(1, o.vol())); a.play().catch(() => {}); c.rx = e.receiver };
        c.onconnectionstatechange = () => { if (off || pc[key] !== c) return; if (c.connectionState === 'connected') { tries[key] = 0; tune(c) } if (c.connectionState === 'disconnected') setTimeout(() => { if (pc[key] === c && c.connectionState === 'disconnected') { kill(key); call?.sync() } }, 5000); if (c.connectionState === 'failed') { kill(key); tries[key] = (tries[key] || 0) + 1; if (tries[key] === 3) o.fail?.(by); if (tries[key] < 6) setTimeout(() => call?.sync(), 1500 * tries[key]) } };
        return c };
      const offer = async (by, ps) => { const c = make(by, ps); try { if (o.mic) o.mic.getAudioTracks().forEach(t => c.addTrack(t, o.mic)); else c.addTransceiver('audio', { direction: 'recvonly' }); await c.setLocalDescription(await c.createOffer()); await gathered(c); if (pc[by] === c) { await send(by, 'offer', c.localDescription.sdp, ps); setTimeout(() => { if (pc[by] === c && c.signalingState === 'have-local-offer') { kill(by); call?.sync() } }, 15000) } } catch { if (pc[by] === c) kill(by) } };
      const got = async m => {
        if (m.room !== name || m.tsid !== sid || typeof m.d !== 'string' || m.d.length > 30000) return;
        if (m.k === 'offer') { const c = make(m.from, m.sid); try { await c.setRemoteDescription({ type: 'offer', sdp: m.d }); if (o.mic) o.mic.getAudioTracks().forEach(t => c.addTrack(t, o.mic)); await c.setLocalDescription(await c.createAnswer()); await gathered(c); if (pc[m.from] === c) await send(m.from, 'answer', c.localDescription.sdp, m.sid) } catch { if (pc[m.from] === c) kill(m.from) } }
        else if (m.k === 'answer') { const c = pc[m.from]; if (c && c.ps === m.sid && c.signalingState === 'have-local-offer') await c.setRemoteDescription({ type: 'answer', sdp: m.d }).catch(() => kill(m.from)) } };
      un = sig.where('to', '==', uid).onSnapshot(s => s.docChanges().forEach(ch => { if (ch.type !== 'added') return; const m = ch.doc.data(); ch.doc.ref.delete().catch(() => {}); if (m.at > T0 - 60000) got(m) }), () => {});
      const talk = setInterval(() => { for (const k in pc) { const c = pc[k], l = c.rx?.getSynchronizationSources?.()[0]?.audioLevel; if (l > .02) o.talk?.(k + '~' + c.ps); if (c.au) c.au.volume = Math.max(0, Math.min(1, o.vol())) } }, 250);
      /* apres un gros accroc du reseau, le navigateur garde jusqu'a 3 s de son en reserve et la rend tres lentement.
         On mesure cette reserve toutes les 2 s ; si elle reste haute, on refait la liaison (coupure d'environ une seconde). */
      let last = Date.now(), gap = 12000, bad = 0, ren = false;
      const renew = async () => { if (ren || off) return; ren = true; last = Date.now(); gap = Math.min(gap * 2, 120000); bad = 0; try { sid = Math.random().toString(36).slice(2, 10); for (const k in pc) kill(k); await doc().set({ sid, voc: my, at: TS() }); for (const k in tries) delete tries[k]; call?.sync() } catch {} ren = false };
      const lagT = setInterval(async () => { let mx = 0; for (const k in pc) { const c = pc[k]; if (c.connectionState !== 'connected' || !c.rx) continue; try { let jb = null, rtt = 0; (await c.getStats()).forEach(s => {
          if (s.type === 'inbound-rtp' && s.kind === 'audio' && s.jitterBufferEmittedCount) { const n = s.jitterBufferEmittedCount - (c.jn || 0); if (c.jn && n > 0) jb = (s.jitterBufferDelay - c.jd) / n; c.jd = s.jitterBufferDelay; c.jn = s.jitterBufferEmittedCount }
          if (s.type === 'candidate-pair' && s.nominated && s.currentRoundTripTime) rtt = s.currentRoundTripTime });
          if (jb !== null && pc[k] === c) { mx = Math.max(mx, jb); o.lag?.(k, Math.round((jb + rtt / 2 + .06) * 1000)) } } catch {} }
        bad = mx > .6 ? bad + 1 : 0; if (bad >= 2 && Date.now() - last > gap) renew(); if (Date.now() - last > 300000) gap = 12000 }, 2000);
      call = { sync() { if (off) return; const now = peers.filter(p => !p.isMe && p.presence.voc === name), ids = Object.fromEntries(now.map(p => [p.by, p.peer.split('~')[1]])); for (const k in pc) if (ids[k] !== pc[k].ps) kill(k); if (my === name) for (const k in ids) if (!pc[k] && uid < k && (tries[k] || 0) < 6) offer(k, ids[k]) } };
      return { rtc: true, name, states: () => Object.values(pc).map(c => c.connectionState), pcs: () => Object.values(pc), on() {}, emit: async () => {}, async leave() { off = true; un?.(); clearInterval(talk); clearInterval(lagT); for (const k in pc) kill(k); call = null } };
    }
  };
}
let room = null;
window.claude = { use: async n => { await isReady; return n === 'db' ? fs : n === 'user' ? { id: async () => uid, can: async () => true } : n === 'assets' ? assets : n === 'room' ? (window.RTCPeerConnection ? room ??= makeRoom() : null) : null } };

/* ---- réglages : compte et sauvegarde ---- */
/* mise à jour de l'appli Android : APKV est la version publiée (écrite par build.py). Avant la 2.2, l'appli ne sait pas télécharger : on donne le lien. */
const APKV = 34, APKU = 'https://yurei54.github.io/dans-le-mille/dans-le-mille.apk';
const tab_ = () => Math.min(screen.width, screen.height) >= 500, av_ = () => { try { return window.Appli.version ? window.Appli.version() | 0 : 1 } catch { return 1 } }, old = () => !!window.Appli && av_() < APKV && (av_() < 32 || tab_()); // depuis la 32, seules les tablettes changent
const inv = () => !window.Appli && /Android/.test(navigator.userAgent) && tab_(); // tablette Android sans l'appli
window.MAJ = force => { const o = old(); if (!o && (force || !inv()) || !force && Date.now() < +ls.get('fl_majx' + APKV)) return '';
  return `<div class="cf mj"><b>${o ? 'Nouvelle version de l’appli' : 'L’appli pour ta tablette'}</b><p>Télécharge-la, puis touche le fichier pour l’installer. Tu ne perds rien.</p><div class="row">${o && av_() > 1 ? '<button class="go" data-w="maj">Télécharger</button>' : o ? '' : `<a class="go fbtn" style="flex:1;text-decoration:none" href="${APKU}">Télécharger</a>`}<button data-w="cop">Copier le lien</button>${force ? '' : '<button data-w="majx">Plus tard</button>'}</div><p class="small" style="margin:0">Si le bouton ne marche pas, ouvre ce lien dans Chrome :</p><p class="lk">${APKU}</p></div>` };
window.WEBSET = () => `${window.MAJ(1)}${window.IOSI ? `<div class="cf">${window.IOSI}</div>` : ''}<h2>Mon compte</h2><div class="cf"><p style="margin:0">Connecté avec <b>${esc(auth.currentUser?.email || 'ton compte')}</b>. Ton perso, tes stats et tes parties te suivent sur tous tes appareils.</p><div class="row">${window.Appli ? '' : '<button data-w="save">Télécharger une sauvegarde</button>'}<button data-w="load">Importer une sauvegarde</button><button data-w="out">Se déconnecter</button></div>${APKL.replace('gl2 ga', 'ga2')}<input type="file" id="w-f" accept=".json,application/json" hidden></div>`;
let sure = 0;
document.addEventListener('click', async e => {
  const b = e.target.closest?.('[data-w]'), F = window.FL; if (!b || !F) return; const w = b.dataset.w;
  if (w === 'majx') { ls.set('fl_majx' + APKV, Date.now() + 1728e5); F.draw() }
  else if (w === 'maj') { let k = false; try { k = window.Appli.majour() } catch {} F.note(k ? 'Le téléchargement s’ouvre dans ton navigateur.' : 'Aucun navigateur trouvé : copie le lien.') }
  else if (w === 'cop') {
    let k = false; try { await navigator.clipboard.writeText(APKU); k = true } catch { const i = document.createElement('textarea'); i.value = APKU; document.body.append(i); i.select(); try { k = document.execCommand('copy') } catch {} i.remove() }
    F.note(k ? 'Lien copié. Colle-le dans Chrome.' : 'Copie impossible : recopie le lien affiché dans Chrome.') }
  else if (w === 'out') { if (Date.now() - sure > 4000) { sure = Date.now(); b.textContent = 'Sûr ? Appuie encore'; return } await auth.signOut() }
  else if (w === 'load') $('w-f').click();
  else if (w === 'save') { const S = F.S, ph = {}; for (const p of Object.values(S.players)) { const i = p.look?.p; if (i) { try { const d = await fs.doc('photos/' + i).get(); if (d.exists) ph[i] = d.data().d } catch {} } } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'dans-le-mille', me: F.me, players: S.players, matches: S.matches, photos: ph })], { type: 'application/json' })); a.download = 'dans-le-mille-sauvegarde.json'; a.click(); F.note('Sauvegarde téléchargée.') }
});
window.webImport = async (j, keep) => {
  const F = window.FL, S = F.S, me = F.me; if (j?.app !== 'dans-le-mille' || typeof j.players !== 'object' || typeof j.matches !== 'object') throw Error('format');
  const id = x => x === j.me ? me : x, pm = {}; let np = 0, nm = 0;
  for (const [k, d] of Object.entries(j.photos || {})) if (typeof d === 'string' && d.startsWith('data:image/') && d.length < 390000) { try { pm[k] = (await putPhoto(d)).id } catch {} }
  const look = l => { l = { ...(l || {}) }; if (l.p) { if (pm[l.p]) l.p = pm[l.p]; else if (!PH[l.p]) delete l.p } return l };
  for (const p of Object.values(j.players)) { if (!p?.name) continue; const i = id(p.id), old = S.players[i]; if (old && (old.by !== me || keep)) continue; const q = { ...(i === me ? {} : old), ...p, id: i, by: me, look: look(p.look), rev: Math.max(old?.rev || 0, p.rev || 0) }; F.save('players', q); np++ }
  for (const m of Object.values(j.matches)) { if (m?.del || S.matches[m?.id] || !F.okM(m)) continue; F.save('matches', { ...m, pl: m.pl.map(p => ({ ...p, id: id(p.id), by: p.by === j.me || !S.players[p.by] ? me : p.by, look: p.bot ? p.look : look(p.look) })) }); nm++ }
  F.draw(); return [np, nm] };
document.addEventListener('change', async e => { if (e.target.id !== 'w-f') return; const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const [p, m] = await window.webImport(JSON.parse(await f.text())); FL.note(`Importé : ${p} profil${p > 1 ? 's' : ''}, ${m} partie${m > 1 ? 's' : ''}.`) } catch { FL.note('Ce fichier n’est pas une sauvegarde du jeu.') } });
/* parties de l'ancienne appli Android, gardées par le téléphone : reprises une seule fois après la connexion */
isReady.then(() => { let raw = ''; try { raw = window.Appli?.ancien() || '' } catch {} if (!raw) return; let n = 0; const t = setInterval(async () => { const F = window.FL; if (++n > 60) return clearInterval(t); if (F?.me !== uid || n < 5) return; clearInterval(t);
  try { const j = JSON.parse(raw), [p, m] = await window.webImport(j, true); window.Appli.ancienFini(); if (p + m) F.note(`Retrouvé sur ce téléphone : ${m} partie${m > 1 ? 's' : ''}.`) } catch {} }, 1000) });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
