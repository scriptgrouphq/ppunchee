// البيانات الحيّة: قاعدة بيانات الصفحة إن وُجدت، وإلا فهذا الجهاز فقط
import { BASE, PACKS, DEP } from './data.js';
export const COLS = ['settings', 'items', 'codes', 'packs', 'sponsors'];
export const D = Object.fromEntries(COLS.map(c => [c, {}]));
export const st = { mode: 'wait', ready: false, edit: false };
const subs = new Set(); export const onData = f => subs.add(f); let q = 0;
const ping = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => subs.forEach(f => f())); };
const KEY = 'pp-admin-1'; let db = null;
export const API = !!globalThis.document?.querySelector('meta[name=pp-api]');       // true على سيرفر المتجر
const SK = 'pp-state', read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export async function call(path, { method = 'GET', body, raw, keepalive, ms = 12000 } = {}) {
  const r = await fetch('/api/' + path, { method, keepalive, credentials: 'same-origin', signal: AbortSignal.timeout(ms), headers: { 'x-pp': '1', ...(body ? { 'content-type': 'application/json' } : {}) }, body: raw || (body && JSON.stringify(body)) });
  const o = await r.json().catch(() => ({})); if (!r.ok) { if (r.status == 401 && path != 'login' && st.edit) { st.edit = false; ping(); } throw Object.assign(Error(o.error || r.status), { status: r.status, retry: +r.headers.get('retry-after') || 0 }); } return o;
}
const take = o => { let ch = false; for (const c of COLS) if (o?.[c] && typeof o[c] == 'object' && JSON.stringify(o[c]) != JSON.stringify(D[c])) { D[c] = o[c]; ch = true; } return ch; };
let writing = 0, epoch = 0;
async function pull() { const e = epoch, o = st.edit ? await call('admin/data') : await (await fetch('/state.json', { signal: AbortSignal.timeout(8000) })).json(); if (writing || e != epoch) return; if (take(o) || !st.ready) { st.ready = true; ping(); } if (!st.edit) write(SK, o); }
export async function me() { const o = await call('me').catch(() => null); if (o && o.edit != st.edit) { st.edit = o.edit; if (!o.edit) write('pp-own', null); await pull().catch(() => {}); ping(); } }
export async function login(password) { await call('login', { method: 'POST', body: { password } }); write('pp-own', 1); st.edit = true; await pull(); ping(); }
export async function logout() { await call('logout', { method: 'POST' }).catch(() => {}); write('pp-own', null); st.edit = false; D.codes = {}; ping(); }
export async function checkCode(k) { if (API && !st.edit) { const r = await call('code', { method: 'POST', body: { k } }); if (r.ok) D.codes = { ...D.codes, [k]: { pct: r.pct, on: true } }; else { const { [k]: _, ...o } = D.codes; D.codes = o; } } return code(k); }
// سجل الطلبات: إذا السيرفر مشغول أو الإنترنت مقطوع ينحفظ الطلب هون ويُعاد إرساله لحاله
const QK = 'pp-q'; let sending = false;
export function logOrder(o) { const L = (read(QK) || []).filter(x => x.o.id != o.id); L.push({ o, at: Date.now() }); write(QK, L.slice(-10)); return drain(); }
export async function drain() {
  if (sending || !API) return; sending = true;
  const no = new Set(); let x, bad = false;
  try { while (!bad && (x = (read(QK) || []).find(y => !no.has(y.o.id)))) { no.add(x.o.id); let gone = Date.now() - x.at > 1728e5; if (!gone) try { await call('orders', { method: 'POST', body: x.o, keepalive: true }); gone = true; } catch (e) { gone = [400, 409, 413].includes(e.status); bad = !gone; } if (gone) write(QK, (read(QK) || []).filter(y => y.o.id != x.o.id)); } } finally { sending = false; }
}
const late = (p, t) => Promise.race([p, new Promise(r => setTimeout(r, t, undefined))]);
export async function init() {
  if (API) {
    st.mode = 'api'; const o = read(SK); if (o && take(o)) { st.ready = true; ping(); }
    if (read('pp-own') || location.hash == '#admin') await me(); if (!st.edit) await pull().catch(() => { if (!st.ready) { setTimeout(() => { st.ready = true; ping(); }, 1500); } });
    let last = Date.now(); const go = () => { if (document.hidden || writing) return; last = Date.now(); pull().catch(() => {}); drain(); }; setInterval(go, 45000 + Math.random() * 30000); document.addEventListener('visibilitychange', () => { if (Date.now() - last > 15000) go(); }); addEventListener('online', go); addEventListener('hashchange', () => { if (location.hash == '#admin' && !st.edit) me(); }); drain(); return;
  }
  const cl = window.claude;
  if (cl?.use) { try { const [a, u] = await late(Promise.all([cl.use('db'), cl.use('user')]), 10000) || []; db = a || null; if (u) st.edit = !!(await late(u.canEdit(), 5000)); } catch (e) { console.warn(e); } }
  if (db) {
    st.mode = 'db'; const seen = new Set(), done = c => { seen.add(c); if (seen.size == COLS.length && !st.ready) { st.ready = true; } ping(); };
    setTimeout(() => { if (!st.ready) { st.ready = true; ping(); } }, 8000);
    for (const c of COLS) db.collection(c).onSnapshot(s => { D[c] = Object.fromEntries(s.docs.map(d => [d.id, { ...d.data() }])); done(c); }, e => { console.warn(c, e); done(c); });
  } else {
    st.mode = cl?.use ? 'none' : 'local'; if (st.mode == 'local') { st.edit = true; try { const o = JSON.parse(localStorage.getItem(KEY) || document.querySelector('meta[name=pp-demo]')?.content || '{}'); COLS.forEach(c => D[c] = o[c] || {}); } catch {} }
    st.ready = true; ping();
  }
}
const chain = {};
export async function save(col, id, data) {           // data = null للحذف
  const old = D[col][id]; if (data) D[col] = { ...D[col], [id]: data }; else { const n = { ...D[col] }; delete n[id]; D[col] = n; } ping();
  const k = col + '/' + id, run = async () => { if (API) { epoch++; writing++; try { data || col == 'settings' ? await call(`admin/doc/${col}/${id}`, { method: 'PUT', body: data || {} }) : await call(`admin/doc/${col}/${id}`, { method: 'DELETE' }); } finally { writing--; epoch++; } } else if (db) { const r = db.doc(k); data ? await r.set(data) : await r.delete(); } else localStorage.setItem(KEY, JSON.stringify(D)); };
  try { await (chain[k] = (chain[k] || Promise.resolve()).catch(() => {}).then(run)); } catch (e) { if (old) D[col] = { ...D[col], [id]: old }; else { const n = { ...D[col] }; delete n[id]; D[col] = n; } ping(); throw e; }
}
export async function upload(blob) {
  if (API) return (await call('admin/upload', { method: 'POST', raw: blob, ms: 60000 })).img;
  if (db) { const a = await window.claude.use('assets'); if (!a) throw Error('رفع الصور غير متاح لهذا الحساب'); return '/_blob/' + (await a.upload(blob)).id; }
  return new Promise((r, j) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = j; f.readAsDataURL(blob); });
}
// ---------- قراءة موحّدة
export const set = () => ({ rate: 146, round: 1, dept: {}, slots: true, ...D.settings.main });
export const syp = usd => { const s = set(), r = s.round || 1; return Math.max(r, Math.round(usd * s.rate / r) * r); };
export const num = v => Number(v).toLocaleString('en-US');
const clampPct = v => Math.min(90, Math.max(0, +v || 0));
export function product(b) {
  const o = D.items[b.id] || {}, p = { ...b, ...o, id: b.id }; p.disc = clampPct(o.disc ?? b.disc ?? 0); p.disc = Math.max(p.disc, clampPct(set().dept?.[p.dep])); p.st = o.st || 'on'; p.no = o.no || b.no || [];
  p.full = sel => { let v = p.usd; for (const k in p.pp || {}) if (Object.values(sel || {}).includes(k)) v = p.pp[k]; return v; };
  p.price = sel => syp(p.full(sel) * (1 - p.disc / 100)); p.was = sel => p.disc ? syp(p.full(sel)) : 0; return p;
}
export const bases = () => [...BASE, ...Object.entries(D.items).filter(([, v]) => v.fresh && DEP[v.dep]).map(([id, v]) => ({ id, ...v }))];
export const packDefs = () => ({ ...PACKS, ...D.packs });
export function catalog(all) {
  const L = bases().map(product), by = Object.fromEntries(L.map(p => [p.id, p]));
  const K = Object.entries(packDefs()).filter(([, v]) => v.on && v.two?.every(i => by[i] && by[i].st == 'on')).map(([id, v]) => {
    const it = v.two.map(i => by[i]), sum = it.reduce((a, p) => a + p.usd, 0), op = {}; it.forEach((p, j) => Object.entries(p.op || {}).forEach(([k, o]) => op[`${k} (${j ? 'القطعة الثانية' : 'القطعة الأولى'})`] = o));
    return { id, dep: it[0].dep, cat: it[0].dep == 'clothes' ? 4 : it[0].cat, n: v.n, e: v.e, two: v.two, parts: it, op, usd: v.usd, st: 'on', no: [], disc: v.usd < sum ? Math.round(100 - v.usd / sum * 100) : 0, full: () => sum, price: () => syp(v.usd), was: () => v.usd < sum ? syp(sum) : 0 };
  });
  const R = [...L, ...K]; return all ? R : R.filter(p => p.st != 'hide');
}
export const code = t => { const k = String(t).trim().toUpperCase(), c = D.codes[k]; return c && c.on ? { k, pct: clampPct(c.pct) } : null; };
export const combos = p => { const v = Object.values(p.op || {}); return v.length ? v.reduce((a, o) => a.flatMap(x => o.map(y => [...x, y])), [[]]).map(x => x.join('|')) : []; };
export const gone = (p, sel) => p.parts ? false : p.no.includes(Object.keys(p.op || {}).map(k => sel[k]).join('|'));
export const okSrc = k => /^\w+~\d+~\d+$/.test(k || '') ? k.replace(/^(\w+)~(\d+)~(\d+)$/, 'img/$1.webp#$2/$3') : /^(u\/[0-9a-f]{32}\.(webp|png|jpg)|\/_blob\/[\w-]+|data:image\/[\w+.-]+;base64,[\w+/=]+)$/.test(k) ? k : /^[\w-]+$/.test(k || '') ? `img/${k}.webp` : '';
