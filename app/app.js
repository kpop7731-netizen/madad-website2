// © 2026 مِداد | الشاب المسلم — جميع الحقوق محفوظة. يُمنع نسخ هذا الكود أو تعديله أو إعادة نشره أو بيعه بدون إذن كتابي من صاحب مِداد.
// تطبيق مِداد — رحلة الـ٦٠ يومًا (يعمل بدون إنترنت، والبيانات محفوظة على الجهاز)
'use strict';

/* ============ الإعدادات ============ */
const CFG = {
  VERSION: '1.1.12',
  FREE_DAYS: 7,                 // الأسبوع الأول مجاني
  PRICE: 129,                   // السعر بالجنيه (مرة واحدة)
  PRICE_USD: 7.99,              // خارج مصر (دولار)
  // رابط سيرفر التفعيل (Apps Script) — يتحط بعد النشر
  ACTIVATE_URL: 'https://script.google.com/macros/s/AKfycbxxD4VTJmRxb8lfUY4vIxQDr7Hz9KCzFGyi6NrM6VSptnp2z4HKhamLj_pwPZArCRu-/exec',
  // المفتاح العام للتحقق من توقيع التفعيل (المفتاح الخاص في المجلد السري وعلى السيرفر فقط)
  PUBKEY: 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEArgpLLDub0lCM2aS+5QWsCwtTTdd2Otxyeqk0Qsx2YHX5Y2PRQ4TiJ8TsFo+6WgaanOE6Bhe4T1D6OVoIrAad7HiZ/jQTDY5lOLmug5SClf/gdYb3mx/BHyBjN5GkDz8HP1hLhNUFrY+TyrcKQW0A7VyBnDYTLprLnUmmKOMd7Al7kmajJ6eB4sugF4EmUsF4ghIagy14Zp+/jdG0NsZHuU0jLWOcSuBtF+2+YFx2Wnw+7Z9I3d2xl94zhi+CzFHOJrDVxXfLO3E7a9ZuMpweHiAyUHpY+l7RR2ZaculVKefcKqBS/C0IWqL30yszKf0AwXFvXL7wgW6DjC536gk8mQIDAQAB',
  PLAY_SKU: 'midad_full',       // منتج الشراء داخل جوجل بلاي
  PLAY_SKU_RAM: 'midad_ramadan', // رحلة رمضان (إضافة)
  PRICE_RAM: 59, PRICE_RAM_USD: 3.99, RAM_FREE: 3,   // رحلة رمضان: السعر، وأول ٣ أيام مجانًا
  WA: '201556518997',           // واتساب فريق مِداد
  PLAY_PACKAGE: 'eg.medad.app', // اسم الحزمة على Google Play
  SITE: 'https://kpop7731-netizen.github.io/madad-website2/',
  AUTHOR: 'هشام شكرالله',
  CHANNEL: 'https://www.youtube.com/channel/UC5cjv3obx38bATYMmNBm2Bg',
  // الأماكن الرسمية الوحيدة اللي التطبيق يشتغل منها (لو نقلته لدومين جديد ضيفه هنا)
  HOSTS: ['kpop7731-netizen.github.io', 'localhost', '127.0.0.1'],
  APP_URL: 'https://kpop7731-netizen.github.io/madad-website2/app/'
};
const KEY = 'midad.app.v1';

/* ============ الحالة ============ */
let S = load();
function blank() {
  return { onboarded: false, profile: { name: '', start: '', city: 0, lat: null, lng: null, method: 'eg', cityName: '' },
    keys: [], why: {}, pact: {}, future: { goals: ['', '', ''] }, days: {}, weeks: {}, months: {}, final: {},
    ideas: [], license: null, settings: { theme: 'auto' }, seen: {},
    habits: [],          // عادات أضافها المستخدم: [{ id, name }]
    hiddenHabits: [],    // عادات أساسية اختار يخفيها
    niy: { fixed: [], mine: [] },   // نياتي الثابتة (تظهر كل يوم) + نيات محفوظة كتبها بنفسه: [{ id, t }]
    quran: { goal: 0, days: 60 },
    addons: {},                    // إضافات مدفوعة: { ramadan: { code, sig } }
    ram: { days: {}, setup: {}, end: {}, khatma: 1 } };   // رحلة رمضان // ورد القرآن: هدف الصفحات في الرحلة (٠ = لسه ما اتحددش)، والمقروء في days.dN.qp
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }   // function (مش const) عشان load() بتستخدمها قبل السطر ده
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s === 'object') {
      const o = Object.assign(blank(), s);
      o.niy = Object.assign({ fixed: [], mine: [] }, o.niy);
      o.quran = Object.assign({ goal: 0, days: 60 }, o.quran);
      o.addons = o.addons || {}; o.ram = Object.assign({ days: {}, setup: {}, end: {}, khatma: 1 }, o.ram);
      o.ideas = (o.ideas || []).map(x => x.id ? x : Object.assign({ id: uid(), tag: 'idea' }, x));   // أفكار قديمة بدون معرّف
      return o;
    }
  } catch (e) {}
  return blank();
}
let saveT;
function save(now) {
  clearTimeout(saveT);
  const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('تعذّر الحفظ — مساحة الجهاز ممتلئة؟'); } };
  now ? w() : (saveT = setTimeout(w, 250));
}
function get(path, o = S) { return path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o); }
function set(path, val) {
  const ks = path.split('.'); let o = S;
  ks.slice(0, -1).forEach((k, i) => { if (o[k] == null || typeof o[k] !== 'object') o[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; o = o[k]; });
  o[ks[ks.length - 1]] = val;
}

/* ============ أدوات ============ */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const v = p => esc(get(p) ?? '');
const DAY = 86400000;
function parseD(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function iso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function today0() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function startDate() { return S.profile.start ? parseD(S.profile.start) : today0(); }
/* الرحلة مرنة: بتمشي بالتقدّم مش بالتقويم (زي الدفتر غير المؤرّخ).
   «اليوم» = اليوم اللي خلّصته النهارده (لو فيه)، وإلا اليوم اللي بعد آخر يوم خلّصته.
   غبت كام يوم؟ بتكمّل من نفس النقطة من غير صفحات فاضية وراك. */
// بيانات قديمة: صفحات منتهية بدون تاريخ إنهاء ← نفترض تاريخها من بداية الرحلة
function fixDoneAt() {
  let ch = false;
  for (let n = 1; n <= 60; n++) {
    const d = S.days['d' + n];
    if (d?.done && !d.doneAt) { const x = startDate(); x.setDate(x.getDate() + n - 1); d.doneAt = iso(x > today0() ? today0() : x); ch = true; }
  }
  if (ch) save(true);
}
function lastDone() { for (let n = 60; n >= 1; n--) if (S.days['d' + n]?.done) return n; return 0; }
function todayN() {
  const ld = lastDone();
  if (ld && S.days['d' + ld].doneAt === iso(today0())) return ld;
  return Math.min(60, ld + 1);
}
const journeyDone = () => !!S.days.d60?.done;
// تاريخ الصفحة: يوم ما اتخلّصت فعلًا، والجاية بتتحسب من النهارده
function dayDate(n) {
  const at = S.days['d' + n]?.doneAt;
  if (at) return parseD(at);
  const d = today0(); d.setDate(d.getDate() + n - todayN()); return d;
}
const isRest = n => n <= 56 && n % 7 === 0;
const weekOf = n => Math.min(9, Math.ceil(n / 7));
const hijri = (d, short) => { try { return new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura-nu-latn', short ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) { return ''; } };
const greg = d => d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
let LIC = false, RAM = false;   // RAM = رحلة رمضان مفتوحة                       // يُحسب عند التشغيل من التوقيع أو من Google Play — لا يُقرأ من التخزين
const licensed = () => LIC;

/* ===== التجربة المجانية: ٧ أيام من أول تشغيل، مرة واحدة لكل جهاز ===== */
const TRIAL_DAYS = 7, TKEY = 'midad.t';
const trial = { first: 0, expired: false };
function idb(op, val, key = 't') {
  return new Promise(res => {
    try {
      const r = indexedDB.open('midad', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => { const tx = r.result.transaction('kv', op ? 'readwrite' : 'readonly'), st = tx.objectStore('kv');
        const q = op ? st.put(val, key) : st.get(key); q.onsuccess = () => res(q.result); q.onerror = () => res(null); };
      r.onerror = () => res(null);
    } catch (e) { res(null); }
  });
}
/* بصمة الجهاز: من خصائص ثابتة في الجهاز نفسه (الشاشة، المعالج، الذاكرة، كارت الشاشة، الموديل، المنطقة الزمنية)
   — مش من التخزين. ممكن تتشابه بين جهازين من نفس الموديل، فبتستخدم للعدّ بس. بتتبعت للسيرفر كـ hash بس، من غير أي بيانات شخصية. */
let FP = '';
async function fingerprint() {
  if (FP) return FP;
  const p = [];
  try { const sw = [screen.width, screen.height].sort((a, b) => a - b); p.push(sw.join('x'), devicePixelRatio, screen.colorDepth); } catch (e) {}
  p.push(navigator.hardwareConcurrency || 0, navigator.deviceMemory || 0, navigator.maxTouchPoints || 0, navigator.platform || '');
  try { p.push(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch (e) {}
  try { const gl = document.createElement('canvas').getContext('webgl'); const ext = gl && gl.getExtension('WEBGL_debug_renderer_info'); if (ext) p.push(gl.getParameter(ext.UNMASKED_VENDOR_WEBGL), gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)); } catch (e) {}
  try { if (navigator.userAgentData?.getHighEntropyValues) { const h = await navigator.userAgentData.getHighEntropyValues(['model', 'platform', 'platformVersion']); p.push(h.platform, h.model, String(h.platformVersion || '').split('.')[0]); } else { const m = navigator.userAgent.match(/\(([^)]+)\)/); p.push(m ? m[1].replace(/[\d_.]+/g, '') : ''); } } catch (e) {}
  try { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('midad-fp|' + p.join('|'))); FP = [...new Uint8Array(d)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join(''); } catch (e) { FP = ''; }
  return FP;
}
async function api(body, ms = 8000) {
  if (!CFG.ACTIVATE_URL || !navigator.onLine) throw new Error('offline');
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), ms);
  try { const r = await fetch(CFG.ACTIVATE_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl.signal }); return await r.json(); }
  finally { clearTimeout(tm); }
}
// رابط الدعوة الشخصي (…/app/?r=t5) — بيتحفظ أول مرة بس، والسيرفر بيكتبه جنب الجهاز في تاب «التجارب»
function inviteRef() {
  try {
    const q = new URLSearchParams(location.search).get('r') || '';
    if (/^[A-Za-z0-9_-]{1,20}$/.test(q) && !localStorage.getItem('midad.ref')) localStorage.setItem('midad.ref', q);
    return localStorage.getItem('midad.ref') || '';
  } catch (e) { return ''; }
}
function osKind() { const u = navigator.userAgent || ''; return /android/i.test(u) ? 'android' : /iphone|ipad|ipod/i.test(u) || (/macintosh/i.test(u) && navigator.maxTouchPoints > 1) ? 'ios' : 'other'; }
async function initTrial(wait) {
  const now = Date.now();
  let a = null; try { a = JSON.parse(localStorage.getItem(TKEY)); } catch (e) {}
  const b = await idb(false);
  const recs = [a, b].filter(x => x && x.f > 0);
  // أقدم بداية وأحدث آخر ظهور من أي مكان محفوظ — مسح مكان واحد ما يرجّعش التجربة
  let f = recs.length ? Math.min(...recs.map(x => x.f)) : now;
  const reset = recs.find(x => x.n); if (reset) f = reset.f;
  const l = recs.length ? Math.max(...recs.map(x => x.l || x.f)) : now;
  // اللي ما كمّلش شاشات البداية ما استخدمش التجربة: أسبوعه يبدأ من دلوقتي، مرة واحدة بس (n) لكل جهاز
  const fresh = !S.onboarded && recs.length > 0 && !recs.some(x => x.n) && now - f >= TRIAL_DAYS * DAY, nn = fresh || recs.some(x => x.n) ? 1 : 0;
  if (fresh) f = now;
  const srv = recs.some(x => x.s);                      // السيرفر سجّل الجهاز ده قبل كده
  const clockBack = now < l - 36 * 3600e3;             // تاريخ الجهاز اترجع لورا
  await putTrial({ f, l: Math.max(l, now), s: srv ? 1 : 0, n: nn }, clockBack);
  // السيرفر بيسجّل التجربة للعدّ بس. البصمة بتتشابه بين الموبايلات اللي من نفس الموديل، فما ينفعش نحسب بيها إن التجربة خلصت.
  // بيشتغل في الخلفية عشان التطبيق يفتح على طول.
  if (LIC) return;
  const chk = (async () => {
    let r = null, off = false;
    try { r = await api({ act: 'trial', fp: await fingerprint(), first: f, ref: inviteRef(), os: osKind() }, 8000); } catch (e) { off = true; }
    const was = trial.expired;
    if (r && r.ok && r.f > 0) await putTrial({ f, l: Math.max(l, now), s: 1, n: nn }, clockBack);
    else if (off && !srv && now - f > 3 * DAY) { trial.needNet = true; trial.expired = true; }   // لازم يتسجّل على السيرفر مرة (أول ٣ أيام مسموحة من غير نت)
    if (trial.expired !== was && !LIC) rerender();
  })();
  if (wait) await chk;
}
async function putTrial(rec, clockBack) {
  try { localStorage.setItem(TKEY, JSON.stringify(rec)); } catch (e) {}
  await idb(true, rec);
  trial.first = rec.f; trial.needNet = false;
  trial.expired = clockBack || Date.now() - rec.f >= TRIAL_DAYS * DAY;
}
const trialLeft = () => Math.max(1, TRIAL_DAYS - Math.floor((Date.now() - trial.first) / DAY));
function locked(kind, n) {
  if (licensed()) return false;
  if (trial.expired) return true;
  if (kind === 'day') return n > CFG.FREE_DAYS;
  if (kind === 'week') return n > 1;
  if (kind === 'month') return n > 1;
  if (kind === 'monthrev' || kind === 'final' || kind === 'letter') return true;
  return false;
}
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600);
}
function dayScore(n) {
  const d = S.days['d' + n]; if (!d) return 0;
  if (d.done) return 1;
  const filled = Object.values(d).some(x => x && (typeof x !== 'object' || Object.keys(x).length));
  return filled ? 0.5 : 0;
}
function doneCount() { let c = 0; for (let i = 1; i <= 60; i++) if (S.days['d' + i]?.done) c++; return c; }
// الأيام المتتالية = أيام تقويم ورا بعض خلّصت فيها صفحة (اللي اتكتب فعلًا بس)
function doneDates() { const s = new Set(); for (let n = 1; n <= 60; n++) { const at = S.days['d' + n]?.done && S.days['d' + n].doneAt; if (at) s.add(at); } return s; }
function streak() {
  const ds = doneDates(), d = today0();
  if (!ds.has(iso(d))) d.setDate(d.getDate() - 1);    // النهارده لسه ما خلّصتش؟ السلسلة لسه شغالة من امبارح
  let c = 0; while (ds.has(iso(d))) { c++; d.setDate(d.getDate() - 1); } return c;
}
function bestStreak() {
  const ds = [...doneDates()].sort(); let best = 0, run = 0, prev = null;
  ds.forEach(x => { const t = parseD(x); run = prev && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = t; });
  return best;
}

/* ============ أيقونات ============ */
const I = {
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>',
  drop: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z"/><path d="M9 9.5c.3 2 2.5 4.3 4.6 4.8l1.2-1.2 1.7.8c-.3 1.3-1.3 2-2.6 1.8C11 15.3 8.7 13 8.3 10.3 8.2 9 8.9 8 10.2 7.7l.8 1.7z"/></svg>'
};

/* أيقونات العادات (v1.2) */
const _s = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
const HI = {
  ontime: _s('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),
  amorning: _s('<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 6v3M5.6 10.6l1.8 1.4M18.4 10.6l-1.8 1.4"/>'),
  aevening: _s('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
  qiyam: _s('<path d="M18 13.5A7 7 0 0 1 9.5 5a7 7 0 1 0 8.5 8.5z"/><path d="m18 3 .8 1.7 1.7.8-1.7.8L18 8l-.8-1.7-1.7-.8 1.7-.8z"/>'),
  fajrp: _s('<path d="M3 20h18M6 20a6 6 0 0 1 12 0M12 4v4M9.5 6.5 12 4l2.5 2.5"/>'),
  ilm: _s('<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>'),
  hifz: _s('<path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z"/>'),
  muraja: _s('<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>'),
  tilawa: _s('<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5z"/><path d="M12 6v14"/>'),
  sport: _s('<circle cx="14" cy="4.5" r="2"/><path d="m7 21 3-6 3 2v4M6 12l3-4 4 1 2 3 3 1M10 15l1-4"/>'),
  read: _s('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>'),
  custom: _s('<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>')
};

/* ============ مكوّنات ============ */
const fld = (path, label, hint = '', rows = 2) =>
  `<label class="fld"><span class="fl">${label}</span><textarea data-bind="${path}" rows="${rows}" placeholder="${esc(hint)}">${v(path)}</textarea></label>`;
const line = (path, hint = '') => `<input class="ln" data-bind="${path}" value="${v(path)}" placeholder="${esc(hint)}">`;
const chk = (path, label) => `<button class="chip ${get(path) ? 'on' : ''}" data-toggle="${path}"><i>${I.check}</i>${label}</button>`;
const rating = path => `<div class="rate">${M.ratings.map(r => `<button class="${get(path) === r ? 'on' : ''}" data-pick="${path}" data-val="${r}">${r}</button>`).join('')}</div>`;
const quote = (q, src) => `<blockquote class="q">«${q}»${src ? `<cite>${src}</cite>` : ''}</blockquote>`;
const head = (title, sub = '', back = '') => `<header class="top">${back ? `<a class="ib" href="#/${back}" aria-label="رجوع">${I.back}</a>` : '<span class="logo">مِداد</span>'}<div class="tt"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div></header>`;
function taskList(path) {
  const arr = get(path) || [];
  return arr.map((t, i) => `<div class="task"><button class="tick ${t.d ? 'on' : ''}" data-toggle="${path}.${i}.d">${I.check}</button><input data-bind="${path}.${i}.t" value="${esc(t.t)}" placeholder="مهمة"><button class="ib sm" data-del="${path}" data-i="${i}" aria-label="حذف">${I.x}</button></div>`).join('')
    + `<button class="addt" data-add="${path}">${I.plus} مهمة</button>`;
}
function paywall(what) {
  const price = `<b>${priceTxt()}</b>`;
  return `<section class="card pay">
    <div class="lockic">${I.lock}</div>
    <h2>${what || 'أكمل رحلتك'}</h2>
    <p>الأسبوع الأول مجاني. افتح الرحلة كاملة — ٦٠ يومًا، والوقفات الأسبوعية والشهرية، ووقفة الختام ورسالتك لنفسك.</p>
    <div class="price">${price}<span>مرة واحدة • بدون اشتراك</span></div>
    <a class="btn" href="#/unlock">افتح الرحلة كاملة</a>
  </section>`;
}


const V = {};

/* ============ العادات: الأساسية + اللي يضيفها المستخدم ============ */
const MAX_HABITS = 15;
function habitGroups() {
  const hid = S.hiddenHabits || [];
  const base = M.track.map(g => ({ g: g.g, items: g.items.filter(it => !hid.includes(it[0])) })).filter(g => g.items.length);
  const mine = (S.habits || []).map(h => ['c_' + h.id, h.name]);
  return [...base, { g: 'عاداتي', mine: true, items: mine }];
}
function addHabit(name) {
  name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (!name) return false;
  S.habits = S.habits || [];
  if (S.habits.length >= MAX_HABITS) { toast(`الحد الأقصى ${MAX_HABITS} عادة`); return false; }
  if (S.habits.some(h => h.name === name) || M.track.some(g => g.items.some(it => it[1] === name))) { toast('العادة دي موجودة بالفعل'); return false; }
  S.habits.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, at: iso(today0()) });
  save(true); return true;
}
function habitSheet() {
  const sh = $('#sheet');
  const sug = M.habitIdeas.filter(x => !(S.habits || []).some(h => h.name === x));
  sh.innerHTML = `<div class="sheetin"><div class="grab"></div><h3 class="h3">عادة جديدة تتابعها كل يوم</h3>
    <input class="ln big" id="hbT" maxlength="30" placeholder="مثلًا: المشي ٣٠ دقيقة" enterkeyhint="done" autocomplete="off">
    <p class="sh-t">أو اختار من الأفكار دي</p><div class="chips">${sug.map(x => `<button class="chip" data-hs="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <button class="btn wide" id="hbGo">أضف العادة</button>
    <p class="muted small center">هتظهر في «عاداتي» في كل الأيام، وتقدر تعدّلها أو تشيلها من «المزيد ← عاداتي».</p></div>`;
  sh.classList.add('open'); setTimeout(() => $('#hbT').focus(), 250);
  const go = () => { if (addHabit($('#hbT').value)) { sh.classList.remove('open'); rerender(); toast('أُضيفت العادة — بالتوفيق'); } };
  sh.onclick = e => {
    const c = e.target.closest('[data-hs]'); if (c) { $('#hbT').value = c.dataset.hs; return go(); }
    if (e.target.id === 'hbGo') return go();
    if (e.target === sh) sh.classList.remove('open');
  };
  $('#hbT').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
function habitDays(key) { let c = 0; for (let n = 1; n <= 60; n++) if (S.days['d' + n]?.t?.[key]) c++; return c; }
V.habits = () => {
  const hid = S.hiddenHabits || [];
  return `${head('عاداتي', 'اختار العادات اللي تتابعها كل يوم', 'more')}
  <section class="card"><h3 class="h3">عادات أضفتها <span class="muted small">(${(S.habits || []).length}/${MAX_HABITS})</span></h3>
    ${(S.habits || []).length ? S.habits.map((h, i) => `<div class="hrow"><input class="ln" data-bind="habits.${i}.name" value="${esc(h.name)}" maxlength="30"><span class="hcount">${habitDays('c_' + h.id)} يوم</span><button class="ib sm" data-act="delhabit" data-i="${i}" aria-label="حذف">${I.x}</button></div>`).join('') : '<p class="muted small">لسه ما أضفتش عادات خاصة بيك.</p>'}
    <button class="btn ghost wide" data-act="addhabit">${I.plus} عادة جديدة</button></section>
  <section class="card"><h3 class="h3">العادات الأساسية</h3><p class="muted small">شيل العلامة من أي عادة مش بتعملها عشان تختفي من صفحة اليوم.</p>
    ${M.track.map(g => `<p class="hg">${g.g}</p><div class="chips">${g.items.map(it => `<button class="chip ${hid.includes(it[0]) ? '' : 'on'}" data-act="togglebase" data-k="${it[0]}"><i>${I.check}</i>${it[1]}</button>`).join('')}</div>`).join('')}
  </section>`;
};

/* ============ المكافآت: قطرات المداد، المستويات، الأوسمة ============ */
// كلها محسوبة من صفحاتك نفسها — مفيش عدّاد يتلعب فيه، وأي نقطة ليها عمل حقيقي وراها.
const LEVELS = [[0, 'بداية الطريق'], [250, 'ثابت الخطى'], [700, 'صاحب العزم'], [1400, 'أهل الأثر'], [2400, 'من أهل الثبات'], [3800, 'مداد الذهب']];
function dayPoints(n) {
  const d = S.days['d' + n]; if (!d) return 0; let pt = 0;
  if (d.niyya?.trim() || (d.nf && Object.values(d.nf).some(Boolean))) pt += 5;
  if (d.qp > 0) pt += Math.min(20, d.qp * 2);          // ورد القرآن: ٢ لكل صفحة (حد أقصى ٢٠)
  M.periods.forEach(p => { const x = d.p?.[p.k]; if (x?.m && x.d) pt += 10; (x?.x || []).forEach(t => { if (t.t && t.d) pt += 4; }); });
  (d.x || []).forEach(t => { if (t.t && t.d) pt += 4; });
  if (d.t) pt += Object.entries(d.t).filter(([k, v]) => k !== 'other' && v === true).length * 3;
  ['zad', 'athar', 'win'].forEach(k => { if (d[k]?.trim()) pt += 4; });
  if (d.done) pt += 20;
  return pt;
}
function stats() {
  let pts = 0; const cnt = { fajr: 0, quran: 0, adhkar: 0, qiyam: 0, athar: 0, zad: 0, done: 0, rest: 0 };
  for (let n = 1; n <= 60; n++) {
    pts += dayPoints(n); const d = S.days['d' + n]; if (!d) continue; const t = d.t || {};
    if (t.fajrp) cnt.fajr++; if (t.hifz || t.muraja || t.tilawa) cnt.quran++; if (t.amorning && t.aevening) cnt.adhkar++;
    if (t.qiyam) cnt.qiyam++; if (d.athar?.trim()) cnt.athar++; if (d.zad?.trim()) cnt.zad++;
    if (d.done) { cnt.done++; if (isRest(n)) cnt.rest++; }
  }
  for (let w = 1; w <= 8; w++) { if (hasAny(S.weeks['w' + w])) pts += 15; }
  ['m1', 'm2', 'r1', 'r2'].forEach(k => { if (hasAny(S.months[k])) pts += 30; });
  if (hasAny(S.final)) pts += 50;
  const best = bestStreak();
  const wr = [1, 2, 3, 4, 5, 6, 7, 8].filter(w => hasAny(S.weeks['w' + w]?.rev)).length;
  const myBest = Math.max(0, ...(S.habits || []).map(h => habitDays('c_' + h.id)));
  return { pts, cnt, best, wr, myBest };
}
const BADGES = [
  ['pact', 'الميثاق', 'وقّعت ميثاقك مع نفسك', st => !!(S.pact.sig || S.profile.name)],
  ['first', 'الخطوة الأولى', 'أتممت أول يوم في الرحلة', st => st.cnt.done >= 1],
  ['w1', 'أسبوع ثابت', '٧ أيام متتالية', st => st.best >= 7],
  ['fajr', 'وسام الفجر', 'صلاة الفجر ٧ أيام', st => st.cnt.fajr >= 7],
  ['adhkar', 'حصن الأذكار', 'أذكار الصباح والمساء ١٤ يومًا', st => st.cnt.adhkar >= 14],
  ['quran', 'رفيق القرآن', 'ورد القرآن ٢٠ يومًا', st => st.cnt.quran >= 20],
  ['qiyam', 'أهل الليل', 'قيام الليل ١٠ أيام', st => st.cnt.qiyam >= 10],
  ['review', 'المراجِع', 'أول وقفة أسبوع', st => st.wr >= 1],
  ['warrior', 'المحارب', '٤ استراحات محارب', st => st.cnt.rest >= 4],
  ['zad', 'طالب العلم', 'زاد العلم ١٠ أيام', st => st.cnt.zad >= 10],
  ['athar', 'صاحب الأثر', 'أثر يبقى ١٠ أيام', st => st.cnt.athar >= 10],
  ['w3', 'وسام الثبات', '٢١ يومًا متتالية', st => st.best >= 21],
  ['half', 'نصف الطريق', '٣٠ يومًا مكتملة', st => st.cnt.done >= 30],
  ['myhabit', 'صاحب العادة', 'عادة من عاداتك ٢١ يومًا', st => st.myBest >= 21],
  ['end', 'تمّت الرحلة', '٦٠ يومًا — الحمد لله', st => st.cnt.done >= 60]
];
function level(pts) { let i = 0; LEVELS.forEach((l, j) => { if (pts >= l[0]) i = j; }); return { i, name: LEVELS[i][1], next: LEVELS[i + 1] }; }
const medal = (on, idx) => `<svg viewBox="0 0 48 48" class="md ${on ? 'on' : ''}"><path d="M16 4h6l2 10-6 2zM32 4h-6l-2 10 6 2z" class="rb"/><circle cx="24" cy="30" r="14" class="mc"/><circle cx="24" cy="30" r="10" class="mi"/><text x="24" y="35" text-anchor="middle">${on ? '★' : idx}</text></svg>`;
function checkBadges(silent) {
  const st = stats(), got = BADGES.filter(b => b[3](st)).map(b => b[0]);
  const seen = S.seen.badges || []; const fresh = got.filter(k => !seen.includes(k));
  S.seen.badges = got; const lv = level(st.pts).i, oldLv = S.seen.level ?? lv; S.seen.level = lv; save();
  if (silent || (!fresh.length && lv <= oldLv)) return;
  const b = BADGES.find(x => x[0] === fresh[0]);
  const m = $('#modal');
  m.innerHTML = `<div class="mbox"><div class="medalbig">${medal(true)}</div><h2>${b ? 'وسام جديد: ' + b[1] : 'مستوى جديد: ' + LEVELS[lv][1]}</h2><p>${b ? b[2] : 'قطرات مدادك وصلت ' + st.pts}</p><button class="btn wide" data-mclose>الحمد لله</button><a class="lnk" href="#/rewards" data-mclose>شوف كل إنجازاتك</a></div>`;
  m.classList.add('open'); m.onclick = e => { if (e.target === m || e.target.closest('[data-mclose]')) m.classList.remove('open'); };
}
V.rewards = () => {
  const st = stats(), lv = level(st.pts), got = BADGES.filter(b => b[3](st));
  const pct = lv.next ? Math.round((st.pts - LEVELS[lv.i][0]) / (lv.next[0] - LEVELS[lv.i][0]) * 100) : 100;
  return `${head('إنجازاتي', 'كل قطرة مداد هي عمل حقيقي كتبته وأتممته', 'journey')}
  <section class="card lvl"><div class="drop">${I.drop}<b>${st.pts}</b><small>قطرة مداد</small></div>
    <div class="lvi"><small>المستوى ${lv.i + 1} من ${LEVELS.length}</small><b>${lv.name}</b>
    <div class="bar"><i style="width:${pct}%"></i></div><small>${lv.next ? `باقي ${lv.next[0] - st.pts} قطرة لمستوى «${lv.next[1]}»` : 'وصلت أعلى مستوى — بارك الله فيك'}</small></div></section>
  <section class="card stats"><div><b>${streak()}</b><span>أيام متتالية الآن</span></div><div><b>${st.best}</b><span>أطول سلسلة</span></div><div><b>${got.length}/${BADGES.length}</b><span>وسام</span></div></section>
  <h2 class="sec">الأوسمة</h2>
  <div class="badges">${BADGES.map((b, i) => { const on = b[3](st); return `<div class="bdg ${on ? 'on' : ''}">${medal(on, i + 1)}<b>${b[1]}</b><small>${b[2]}</small></div>`; }).join('')}</div>
  <section class="card"><h3 class="h3">كيف تجمع قطرات المداد؟</h3><ul class="list small muted">
    <li>نية اليوم: ٥ • أهم مهمة في فترة صلاة: ١٠ • أي مهمة أخرى: ٤</li><li>كل علامة متابعة (صلاة، أذكار، قرآن، عادة): ٣</li>
    <li>زاد العلم / أثر يبقى / انتصار اليوم: ٤ لكل واحدة • إتمام صفحة اليوم: ٢٠</li><li>خطة أسبوع: ١٥ • خطة أو وقفة شهر: ٣٠ • وقفة الختام: ٥٠</li></ul></section>
  <button class="btn ghost wide" data-act="sharecard">📸 شارك تقدّمك كصورة</button>
  <p class="foot">«وفي ذلك فليتنافس المتنافسون»</p>`;
};

/* ============ الشاشات ============ */

// ---------- البداية (Onboarding) ----------
const STEPS = ['welcome', 'keys', 'niyya', 'why', 'pact', 'future', 'place'];
V.start = (n = 0) => {
  n = Math.max(0, Math.min(STEPS.length - 1, +n || 0));
  const step = STEPS[n], last = n === STEPS.length - 1;
  const dots = `<div class="dots">${STEPS.map((_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
  let body = '';
  if (step === 'welcome') body = `
    <div class="hero"><div class="mark">مِداد</div><p class="tag">وعي… عبادة… إنتاج</p></div>
    ${quote(M.welcome.quote)}
    <h2 class="h">${M.welcome.title}</h2>${M.welcome.body.map(p => `<p class="pr">${p}</p>`).join('')}
    <p class="pr strong">مرحبًا بك في رحلتك.</p>
    <p class="byline">من <a href="${CFG.CHANNEL}" target="_blank" rel="noopener">${CFG.AUTHOR}</a></p>`;
  if (step === 'keys') body = `
    ${quote('ليست كثرة الخطوات هي التي تصنع الطريق … بل الثبات عليها.')}
    <h2 class="h">مفاتيح الرحلة</h2>
    <p class="pr">قبل أن تبدأ، خذ دقيقة واحدة مع هذه المفاتيح. ليست قواعد تقيّدك، بل مفاتيح تعينك. ضع علامة أمام كل مبدأ تنوي أن تلتزم به.</p>
    <div class="keys">${M.keys.map((k, i) => `<button class="key ${S.keys[i] ? 'on' : ''}" data-toggle="keys.${i}"><span class="kn">${i + 1}</span><span><b>${k[0]}</b><small>${k[1]}</small></span><i>${I.check}</i></button>`).join('')}</div>`;
  if (step === 'niyya') body = `
    <div class="hadith"><p>${M.niyya.hadith}</p><cite>${M.niyya.src}</cite></div>
    <h2 class="h">النية… بداية كل خطوة</h2><p class="pr">${M.niyya.why}</p>
    <div class="steps3">${M.niyya.steps.map((s, i) => `<div><span>${i + 1}</span><b>${s[0]}</b><small>${s[1]}</small></div>`).join('')}</div>
    <p class="pr muted">${M.niyya.habits} ستجد «بنك النيات» في التبويب الخاص به، وتختار منه نيتك كل يوم بلمسة.</p>`;
  if (step === 'why') body = `
    ${quote(M.why.quote)}<h2 class="h">لماذا بدأت هذه الرحلة؟</h2><p class="pr">${M.why.intro}</p>
    ${fld('why.reason', 'ما دفعني لبدء هذه الرحلة هو…', '', 3)}
    ${fld('why.stay', 'إذا بقيت كما أنا اليوم… فأكثر شيء سأندم عليه هو…', '', 2)}
    ${fld('why.say', 'وبعد انتهاء رحلتي مع مداد… أتمنى أن أستطيع أن أقول:', '', 2)}
    ${letterBox()}`;
  if (step === 'pact') body = `
    ${quote(M.pact.quote)}<h2 class="h">ميثاقي مع نفسي</h2>
    <div class="pact">${M.pact.text.map((p, i) => `<p class="${i ? '' : 'bism'}">${p}</p>`).join('')}</div>
    <h3 class="h3">ابتداءً من اليوم</h3><ul class="list">${M.pact.from.map(x => `<li>${x}</li>`).join('')}</ul>
    <h3 class="h3">بيانات البداية</h3>
    <label class="fld"><span class="fl">اسمي</span>${line('profile.name', 'اكتب اسمك')}</label>
    <label class="fld"><span class="fl">تاريخ البداية</span><input class="ln" type="date" data-bind="profile.start" value="${S.profile.start || iso(today0())}"></label>
    <div class="fld"><span class="fl">توقيعي</span><canvas id="sig" class="sig" width="600" height="200"></canvas><button class="lnk" id="sigClear">امسح التوقيع</button></div>
    <p class="dua">${M.pact.dua}</p>`;
  if (step === 'future') body = `
    ${quote(M.future.quote)}<h2 class="h">أنا بعد ٦٠ يومًا</h2><p class="pr">${M.future.intro}</p>
    ${fld('future.become', 'أريد أن أصبح…', 'مثال: أريد أن أصبح أكثر التزامًا بالصلاة.')}
    ${fld('future.one', 'إذا لم أحقق خلال هذه الرحلة إلا شيئًا واحدًا فقط…', 'مثال: حفظ جزء من القرآن.')}
    <div class="fld"><span class="fl">أهدافي الثلاثة الكبرى</span>${[0, 1, 2].map(i => `<div class="num"><span>${i + 1}</span>${line('future.goals.' + i)}</div>`).join('')}</div>
    <div class="two">${fld('future.leave', 'عادة سأتركها', '', 1)}${fld('future.build', 'عادة سأبنيها', '', 1)}</div>
    <p class="pr muted center">${M.future.outro}</p>`;
  if (step === 'place') body = `
    <h2 class="h">مواقيت الصلاة</h2>
    <p class="pr">مداد يرتّب يومك على فترات الصلاة لا على الساعة. اختر مدينتك لنعرض لك الوقت ونبرز الفترة الحالية تلقائيًا.</p>
    ${placePicker()}`;
  return `<div class="onb">
    <div class="onbtop">${n ? `<a class="ib" href="#/start/${n - 1}">${I.back}</a>` : '<span></span>'}${dots}${S.onboarded ? `<a class="lnk" href="#/journey">إغلاق</a>` : `<span></span>`}</div>
    <div class="onbbody">${body}</div>
    <div class="onbbar"><button class="btn wide" data-go="${last ? 'finish' : 'start/' + (n + 1)}">${n === 0 ? 'ابدأ رحلتك' : last ? (S.onboarded ? 'حفظ' : 'بسم الله… لنبدأ') : 'التالي'}</button>${!S.onboarded && n >= 3 && !last ? `<button class="onbskip" data-go="start/${STEPS.length - 1}">تخطَّ الآن وأكملها لاحقًا من «رحلتي»</button>` : ''}</div>
  </div>`;
};
function letterBox() {
  if (S.why.sealed && S.why.letter) return `<div class="letter sealed"><i>${I.mail}</i><div><b>رسالتك لنفسك مختومة</b><small>تُفتح بعد أن تُتمّ رحلتك، في اليوم الستين.</small></div><button class="lnk" data-act="unseal">اكتبها من جديد</button></div>`;
  return `<div class="letter"><div class="lh"><i>${I.mail}</i><b>افتحني بعد ٦٠ يومًا</b></div>
    <p class="muted small">اكتب رسالة لنفسك اليوم. ستُختم ولن تراها حتى تُتمّ رحلتك مع مداد.</p>
    <textarea data-bind="why.letter" rows="4" placeholder="عزيزي أنا…">${v('why.letter')}</textarea>
    <button class="btn ghost sm" data-act="seal">اختم الرسالة</button></div>`;
}
function placePicker() {
  const opts = M.cities.map((c, i) => `<option value="${i}" ${!S.profile.lat && +S.profile.city === i ? 'selected' : ''}>${c[0]}</option>`).join('');
  const cur = S.profile.lat ? `<p class="muted small">${I.pin} موقعك الحالي${S.profile.cityName ? ' — ' + esc(S.profile.cityName) : ''}</p>` : '';
  return `<div class="fld"><span class="fl">المدينة</span><select class="ln" id="citySel">${S.profile.lat ? '<option selected>موقعي الحالي</option>' : ''}${opts}</select></div>
    <button class="btn ghost" data-act="geo">${I.pin} استخدم موقعي بدقة</button>${cur}
    <div class="fld"><span class="fl">طريقة الحساب</span><select class="ln" data-bind="profile.method">
      <option value="eg" ${S.profile.method === 'eg' ? 'selected' : ''}>الهيئة المصرية العامة للمساحة</option>
      <option value="uq" ${S.profile.method === 'uq' ? 'selected' : ''}>أم القرى (السعودية)</option>
      <option value="mwl" ${S.profile.method === 'mwl' ? 'selected' : ''}>رابطة العالم الإسلامي</option></select></div>
    <div id="ptPreview">${prayerStrip(new Date(), true)}</div>`;
}
function loc() {
  if (S.profile.lat != null) return [S.profile.lat, S.profile.lng];
  const c = M.cities[+S.profile.city || 0]; return [c[1], c[2]];
}
function prayerStrip(date, preview) {
  const [la, lo] = loc(); const t = Prayer.times(date, la, lo, S.profile.method);
  const cur = Prayer.currentPeriod(t);
  return `<div class="ptimes ${preview ? 'pv' : ''}">${M.periods.map(p => `<div class="${p.k === cur ? 'now' : ''}"><span>${p.p}</span><b>${Prayer.fmt(t[p.k])}</b></div>`).join('')}</div>`;
}

// ---------- اليوم ----------
V.today = () => {
  return V.day(todayN(), true);
};
function banners(n) {
  const b = [];
  const w = weekOf(n), m = n <= 28 ? 1 : 2;
  if (journeyDone()) b.push(['final/1', 'أتممت الرحلة! ابدأ وقفة الـ٦٠ يومًا', I.star]);
  if ((n <= 7 || (n >= 29 && n <= 35)) && !hasAny(S.months['m' + m])) b.push([`month/${m}`, `خطّط ${m === 1 ? 'لشهرك الأول' : 'للشهر الثاني'}`, I.map]);
  if (n <= 56 && (n - 1) % 7 <= 2 && !hasAny(S.weeks['w' + w])) b.push([`week/${w}`, `خطة الأسبوع ${w}: ما الذي يقرّبك هذا الأسبوع؟`, I.map]);
  if (n >= 28 && n <= 34 && !hasAny(S.months.r1)) b.push(['monthrev/1', 'وقفة الشهر الأول', I.star]);
  if (n >= 56 && !hasAny(S.months.r2)) b.push(['monthrev/2', 'وقفة الشهر الثاني', I.star]);
  return b.slice(0, 1).map(x => `<a class="banner" href="#/${x[0]}"><i>${x[2]}</i><span>${x[1]}</span>${I.next}</a>`).join('');
}
const hasAny = o => !!o && Object.values(o).some(x => Array.isArray(x) ? x.some(Boolean) : !!x);

const WD = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
function weekStrip(n) {
  const w0 = n > 56 ? 57 : (weekOf(n) - 1) * 7 + 1, w1 = n > 56 ? 60 : w0 + 6, tn = todayN();
  let h = '';
  for (let i = w0; i <= w1; i++) {
    const d = dayDate(i), sc = dayScore(i);
    h += `<a href="#/day/${i}" class="ws ${i === n ? 'sel' : ''} ${i === tn ? 'tdy' : ''} ${locked('day', i) ? 'lk' : ''}"><small>${isRest(i) ? 'راحة' : WD[d.getDay()]}</small><b>${i}</b><i class="${sc === 1 ? 'f' : sc ? 'h' : ''}"></i></a>`;
  }
  return `<nav class="wstrip hscroll">${h}</nav>`;
}
function dayProgress(P) {
  const d = get(P) || {}; let tot = 0, ok = 0;
  M.periods.forEach(p => { const x = d.p?.[p.k]; if (x?.m) { tot++; if (x.d) ok++; } (x?.x || []).forEach(t => { if (t.t) { tot++; if (t.d) ok++; } }); });
  (d.x || []).forEach(t => { if (t.t) { tot++; if (t.d) ok++; } });
  return { tot, ok };
}
function nowCard(t) {
  const now = new Date(), order = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  let next = order.find(k => t[k] > now);
  if (!next) { const tm = new Date(); tm.setDate(tm.getDate() + 1); const [la, lo] = loc(); t = Object.assign({}, t, { fajr: Prayer.times(tm, la, lo, S.profile.method).fajr }); next = 'fajr'; }
  const cur = Prayer.currentPeriod(t), per = M.periods.find(p => p.k === cur);
  let left = '';
  if (next) { const m = Math.round((t[next] - now) / 60000); left = `${next === 'sunrise' ? 'الشروق' : M.periods.find(p => p.k === next).p} بعد ${m >= 60 ? Math.floor(m / 60) + ' س ' : ''}${m % 60} د`; }
  return `<div class="nowc"><span class="pulse"></span><div><small>الآن</small><b>${per.t}</b></div>${left ? `<em>${left}</em>` : ''}</div>`;
}
V.day = (n, isToday) => {
  n = Math.max(1, Math.min(60, +n || 1));
  const d = dayDate(n), realToday = n === todayN(), P = `days.d${n}`;
  const pr = dayProgress(P), C = 2 * Math.PI * 16, frac = pr.tot ? pr.ok / pr.tot : 0;
  const top = `<header class="top day">
    <div class="tt"><h1>اليوم ${n} <span class="of">من ٦٠</span></h1><p>${greg(d)} • ${hijri(d, true)}</p></div>
    <a class="ptschip" href="#/rewards">${I.drop}<b>${stats().pts}</b></a>
    <div class="mring" title="مهام اليوم"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" class="rb"/><circle cx="20" cy="20" r="16" class="rf" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}"/></svg><span>${pr.ok}/${pr.tot}</span></div>
    </header>${weekStrip(n)}${!LIC && !trial.expired ? `<a class="trialchip" href="#/unlock">التجربة المجانية: باقي ${trialLeft()} ${trialLeft() > 2 ? 'أيام' : 'يوم'}</a>` : ''}`;
  if (locked('day', n)) return top + paywall(`اليوم ${n} ضمن الرحلة الكاملة`);
  if (isRest(n)) return top + (isToday ? banners(n) : '') + restDay(n);
  const [la, lo] = loc(); const t = Prayer.times(d, la, lo, S.profile.method);
  const cur = realToday ? Prayer.currentPeriod(t) : null;
  const q = M.quotes[(n - 1) % M.quotes.length];
  const niyya = get(P + '.niyya');
  const task = (path, main) => `<div class="task ${main ? 'main' : ''}"><button class="tick ${get(path + '.d') ? 'on' : ''}" data-toggle="${path}.d" aria-label="تم">${I.check}</button><input data-bind="${path}.${main ? 'm' : 't'}" value="${v(path + (main ? '.m' : '.t'))}" placeholder="${main ? 'أهم مهمة' : 'مهمة'}" enterkeyhint="done">${main ? '<span class="star" title="الأهم">★</span>' : `<button class="ib sm" data-del="${path.replace(/\.\d+$/, '')}" data-i="${path.split('.').pop()}" aria-label="حذف">${I.x}</button>`}</div>`;
  const tl = M.periods.map(p => {
    const base = `${P}.p.${p.k}`, xs = get(base + '.x') || [];
    const mainPath = base; // أهم مهمة: base.m / base.d
    return `<section class="tl pk-${p.k} ${p.k === cur ? 'now' : ''} ${cur && M.periods.findIndex(z => z.k === cur) > M.periods.findIndex(z => z.k === p.k) ? 'past' : ''}">
      <div class="tlt"><b>${Prayer.fmt(t[p.k])}</b></div>
      <div class="tlb"><div class="ph"><b>${p.t}</b>${p.k === cur ? '<em>الآن</em>' : ''}</div>
        ${task(mainPath, true)}${xs.map((_, i) => task(`${base}.x.${i}`)).join('')}
        <button class="addt" data-add="${base}.x">${I.plus} أضف مهمة</button></div></section>`;
  }).join('');
  const groups = habitGroups();
  const habits = groups.flatMap(g => g.items);
  const hdone = habits.filter(it => get(`${P}.t.${it[0]}`)).length;
  const hab = it => `<button class="hab ${get(`${P}.t.${it[0]}`) ? 'on' : ''}" data-toggle="${P}.t.${it[0]}"><i><b class="hic">${HI[it[0]] || HI.custom}</b>${I.check}</i><span>${esc(it[1])}</span></button>`;
  return `${top}${isToday ? banners(n) : ''}${isToday && [8, 9].includes(hijriParts().m) ? ramCard() : ''}
  ${realToday ? nowCard(t) : ''}
  ${n === 57 ? `<p class="note">الأيام الأربعة الأخيرة… أتمّها كما بدأتها.</p>` : ''}
  <section class="card niy">
    <div class="niyh"><span>${I.drop}</span><b>نيتي في أعمال اليوم</b><button class="lnk" data-act="bank" data-target="${P}.niyya">بنك النيات</button></div>
    ${S.niy.fixed.length ? `<div class="nfix"><small>نياتي الثابتة — المسها لما تستحضرها <a class="lnk" href="#/niyyat">تعديل</a></small><div class="chips">${S.niy.fixed.map(x => `<button class="chip nf ${get(`${P}.nf.${x.id}`) ? 'on' : ''}" data-toggle="${P}.nf.${x.id}"><i>${I.check}</i>${esc(x.t)}</button>`).join('')}</div></div>` : `<a class="nfadd" href="#/niyyat">${I.plus} ثبّت نياتك اليومية مرة واحدة، وتظهر لك هنا كل يوم</a>`}
    <textarea data-bind="${P}.niyya" rows="2" placeholder="نية خاصة باليوم… مثل: طلب رضا الله، نفع الناس، إعفاف النفس.">${esc(niyya || '')}</textarea>
    <input class="ln slim" data-bind="${P}.closer" value="${v(P + '.closer')}" placeholder="هذا اليوم يقرّبني من… (الانضباط، حفظ القرآن…)">
  </section>
  ${quranCard(n)}
  <h2 class="sec">يومك على مواقيت الصلاة</h2>
  <div class="timeline">${tl}
    <section class="tl any"><div class="tlt"><b>—</b></div><div class="tlb"><div class="ph"><b>في أي وقت</b></div>${(get(P + '.x') || []).map((_, i) => task(`${P}.x.${i}`)).join('')}<button class="addt" data-add="${P}.x">${I.plus} أضف مهمة</button></div></section>
  </div>
  <h2 class="sec">المتابعة اليومية <span class="cnt">${hdone}/${habits.length}</span></h2>
  ${groups.map((g, gi) => `<p class="hg hc${g.mine ? 3 : gi % 3}">${g.g}${g.mine ? ` <a class="lnk" href="#/habits">تعديل</a>` : ''}</p><div class="habits hc${g.mine ? 3 : gi % 3}">${g.items.map(hab).join('')}${g.mine ? `<button class="hab add" data-act="addhabit"><i>${I.plus}</i><span>عادة جديدة</span></button>` : ''}</div>`).join('')}
  ${get(P + '.t.other') ? `<p class="note small">ملاحظة قديمة: ${v(P + '.t.other')}</p>` : ''}
  <details class="card fold" ${get(P + '.zad') || get(P + '.athar') || get(P + '.win') ? 'open' : ''}><summary><b>ختام اليوم</b><small>زاد العلم • أثر يبقى • انتصار اليوم</small></summary>
    ${fld(P + '.zad', 'زاد العلم', 'مثل: كتاب، درس، محاضرة، خاطرة.', 1)}
    ${fld(P + '.athar', 'أثر يبقى', 'مثل: صدقة، صلة رحم، تعليم، كلمة طيبة.', 1)}
    ${fld(P + '.win', 'انتصار اليوم', 'مثل: قاومت التسويف، حافظت على الفجر.', 1)}
  </details>
  ${doneBtn(n)}
  <div class="qcard"><p>${q[0]}</p><p><b>${q[1]}</b></p></div>
  <p class="foot">${M.dayFooter}</p>
  <button class="fab" data-act="quickadd" data-n="${n}" data-cur="${cur || 'any'}" aria-label="أضف مهمة">${I.plus}</button>`;
};
/* ============ ورد القرآن: هدف صفحات للرحلة كلها + عدّاد يومي ============ */
const QGOALS = [[604, 'ختمة كاملة', 'حوالي ١٠ صفحات يوميًا'], [302, 'نصف ختمة', 'حوالي ٥ صفحات يوميًا'], [120, 'ورد خفيف', 'صفحتان يوميًا'], [60, 'صفحة كل يوم', 'بداية ثابتة']];
function quranRead(upTo = 60) { let s = 0; for (let n = 1; n <= upTo; n++) s += +(S.days['d' + n]?.qp || 0); return s; }
function quranCard(n) {
  const g = S.quran.goal;
  if (!g) return `<button class="card qset" data-act="qset">${HI.tilawa}<span><b>ورد القرآن في الرحلة</b><small>حدّد هدفك (ختمة؟ نصف ختمة؟) وتابع صفحاتك يوم بيوم</small></span>${I.next}</button>`;
  const today = +(get(`days.d${n}.qp`) || 0), before = quranRead(n - 1), tot = before + today;
  const left = Math.max(0, g - before), need = Math.ceil(left / Math.max(1, 61 - n));
  const pct = Math.min(100, Math.round(tot / g * 100));
  return `<section class="card quran"><div class="qh"><b>وردي من القرآن</b><button class="lnk" data-act="qset">الهدف: ${g} صفحة</button></div>
    <div class="qrow"><button class="qb" data-act="qp" data-n="${n}" data-d="-1" aria-label="أقل">−</button>
      <div class="qn"><b>${today}</b><small>صفحة اليوم</small></div>
      <button class="qb" data-act="qp" data-n="${n}" data-d="1" dir="ltr">+1</button><button class="qb" data-act="qp" data-n="${n}" data-d="5" dir="ltr">+5</button></div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <small class="muted">${tot >= g ? 'أتممت هدفك — الحمد لله الذي بنعمته تتم الصالحات 🤍' : `قرأت ${tot} من ${g} • ${today >= need ? 'أتممت ورد اليوم ✓' : `وردك اليوم ≈ ${need} صفحة عشان توصل لهدفك`}`}</small></section>`;
}
function quranSheet() {
  const sh = $('#sheet');
  sh.innerHTML = `<div class="sheetin"><div class="grab"></div><h3 class="h3">هدفك من القرآن في الـ٦٠ يومًا</h3>
    <div class="qgoals">${QGOALS.map(q => `<button class="qg ${S.quran.goal === q[0] ? 'on' : ''}" data-qg="${q[0]}"><b>${q[1]}</b><small>${q[0]} صفحة • ${q[2]}</small></button>`).join('')}</div>
    <p class="sh-t">أو عدد صفحات من اختيارك</p><input class="ln big" id="qgC" type="number" inputmode="numeric" min="1" max="6040" placeholder="مثلًا: 200" dir="ltr">
    <button class="btn wide" id="qgGo">احفظ الهدف</button>
    ${S.quran.goal ? '<button class="lnk" id="qgOff">إخفاء ورد القرآن من صفحة اليوم</button>' : ''}</div>`;
  sh.classList.add('open');
  const setG = g => { S.quran.goal = g; save(true); sh.classList.remove('open'); rerender(); toast(g ? 'بالتوفيق في وردك' : 'اتشال ورد القرآن'); };
  sh.onclick = e => {
    const b = e.target.closest('[data-qg]'); if (b) return setG(+b.dataset.qg);
    if (e.target.id === 'qgGo') { const v2 = Math.round(+$('#qgC').value); return v2 > 0 ? setG(Math.min(6040, v2)) : $('#qgC').focus(); }
    if (e.target.id === 'qgOff') return setG(0);
    if (e.target === sh) sh.classList.remove('open');
  };
}
function doneBtn(n) {
  const done = S.days['d' + n]?.done;
  return `<button class="btn wide ${done ? 'done' : ''}" data-act="done" data-n="${n}">${done ? I.check + ' أتممت صفحة اليوم' : 'أتممت صفحة اليوم ✓'}</button>`;
}
function restDay(n) {
  const w = n / 7, R = `weeks.w${w}.rev`, P = `weeks.w${w}.rest`;
  return `
  <section class="card">${quote(M.weekReview.quote)}<h2 class="h">وقفة الأسبوع ${w}</h2>
    ${fld(R + '.thanks', 'أحمد الله هذا الأسبوع على…', 'مثل: نعمة، توفيق، إنجاز، موقف جميل.')}
    ${fld(R + '.best', 'أفضل خطوة خطوتها', 'مثل: صلة رحم، المحافظة على الفجر، إنهاء مشروع.')}
    ${fld(R + '.lesson', 'درس أتعلمه', 'مثل: البدء مبكرًا يصنع يومًا أفضل.')}
    ${fld(R + '.improve', 'سأحسن في الأسبوع القادم', 'مثل: تقليل الهاتف، تنظيم النوم، البدء بعد الفجر.')}
    <div class="fld"><span class="fl">مؤشر الأسبوع — كيف أقيّم أسبوعي؟</span>${rating(R + '.rate')}</div>
    ${fld(R + '.impact', 'أين رأيت أثر مداد هذا الأسبوع؟', 'مثل: أصبحت أكثر التزامًا، نظمت وقتي، اقتربت من هدفي.')}
    ${weekChecks(w)}
    <p class="foot">${M.weekReview.footer}</p></section>
  <section class="card rest"><blockquote class="q">«${M.rest.quote}»<cite>${M.rest.src}</cite></blockquote>
    <h2 class="h">استراحة المحارب</h2><p class="pr"><b>${M.rest.title}</b><br>${M.rest.body}</p>
    ${fld(P + '.thanks', 'لحظة امتنان', 'مثل: نعمة، توفيق، شخص، موقف جميل.')}
    ${fld(P + '.care', 'سأعتني بنفسي بـ', 'مثل: نوم كافٍ، رياضة، زيارة الأهل، نزهة، وقت بلا هاتف.')}
    ${fld(P + '.reward', 'مكافأتي', 'مثل: كتاب جديد، قهوة، جلسة مع صديق، فسحة.')}
    ${fld(P + '.leave', 'سأترك خلفي', 'مثل: التسويف، السهر، المقارنة، كثرة الهاتف.')}
    ${fld(P + '.dua', 'دعاء تبدأ به أسبوعك الجديد', '', 2)}
    <p class="foot">${M.rest.footer}</p></section>
  ${doneBtn(n)}`;
}
function weekChecks(w) {
  const names = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'];
  return `<div class="fld"><span class="fl">تقدم الأسبوع</span><div class="wk">${names.map((nm, i) => { const n = (w - 1) * 7 + i + 1; return `<a href="#/day/${n}" class="${S.days['d' + n]?.done ? 'on' : ''}"><i>${I.check}</i>${nm}</a>`; }).join('')}</div></div>`;
}

// ---------- الأسبوع والشهر ----------
V.week = w => {
  w = Math.max(1, Math.min(8, +w || 1));
  const P = `weeks.w${w}`;
  const h = head(`هذا الأسبوع — ${w}`, `من اليوم ${(w - 1) * 7 + 1} إلى ${w * 7}`, 'journey');
  if (locked('week', w)) return h + paywall();
  return `${h}<section class="card">${quote(M.week.quote)}
    ${fld(P + '.closer', 'هذا الأسبوع يقرّبني من:', 'مثل: إنهاء الفصل الأول، زيادة الانضباط، مراجعة جزء.')}
    ${fld(P + '.main', 'هدفي الأهم هذا الأسبوع', 'مثل: إنهاء المشروع، مراجعة سورة، إنهاء البحث.')}
    <div class="fld"><span class="fl">أولوياتي الثلاث</span><small class="muted">مثل: مهمة دراسية، موعد مهم، مراجعة.</small>${[0, 1, 2].map(i => `<div class="num"><span>${i + 1}</span>${line(`${P}.prio.${i}`)}</div>`).join('')}</div>
    ${fld(P + '.commit', 'سألتزم هذا الأسبوع بـ', 'مثل: ورد القرآن، المشي، النوم مبكرًا.', 1)}
    ${fld(P + '.must', 'أهم مهمة لا أؤجلها', 'مثل: تسليم مشروع، اختبار، حفظ سورة.', 1)}
    ${weekChecks(w)}
    <p class="foot">${M.week.footer}</p></section>`;
};
V.month = m => {
  m = +m === 2 ? 2 : 1; const P = `months.m${m}`;
  const h = head(m === 1 ? 'هذا الشهر — الأول' : 'هذا الشهر — الثاني', m === 1 ? 'الأيام ١–٢٨' : 'الأيام ٢٩–٦٠', 'journey');
  if (locked('month', m)) return h + paywall();
  return `${h}<section class="card">${quote(M.month.quote)}
    ${fld(P + '.closer', 'هذا الشهر يقرّبني من:', 'مثل: أن أكون أكثر انضباطًا، أقرب إلى القرآن، أكثر صحة.')}
    ${fld(P + '.main', 'هدفي الأهم هذا الشهر', 'مثل: إنهاء حفظ سورة الملك، إنهاء مشروع، الالتزام بالرياضة.')}
    ${fld(P + '.dev', 'هدفي التطويري', 'قراءة كتاب، تعلم مهارة، درس علمي.', 1)}
    ${fld(P + '.personal', 'هدفي الشخصي', 'الدراسة، العمل، المشروع، الصحة، الأسرة.', 1)}
    ${fld(P + '.faith', 'هدفي الإيماني', 'صلاة الفجر، ورد القرآن، الأذكار، قيام الليل.', 1)}
    <div class="fld"><span class="fl">علامات نجاح هذا الشهر — سأعتبر هذا الشهر ناجحًا إذا…</span>${[0, 1, 2, 3].map(i => `<div class="num"><span>•</span>${line(`${P}.signs.${i}`)}</div>`).join('')}</div>
    <p class="foot">${M.month.footer}</p></section>`;
};
V.monthrev = m => {
  m = +m === 2 ? 2 : 1; const P = `months.r${m}`;
  const h = head(`وقفة الشهر ${m === 1 ? 'الأول' : 'الثاني'}`, '', 'journey');
  if (locked('monthrev', m)) return h + paywall();
  return `${h}<section class="card">${quote('أفضل وقت لبداية جديدة … هو الآن.')}
    ${fld(P + '.thanks', 'أحمد الله هذا الشهر على…', 'مثل: نعمة، توفيق، حفظ، نجاح، صحبة صالحة.')}
    ${fld(P + '.proud', 'أكثر إنجاز أعتز به', 'مثل: الالتزام بالفجر، إنهاء مشروع، ختم كتاب.')}
    ${fld(P + '.lesson', 'أهم درس تعلمته', 'مثل: القليل الدائم خير من الكثير المنقطع.')}
    ${fld(P + '.impact', 'أين رأيت أثر مداد هذا الشهر؟', 'مثل: أصبحت أكثر انضباطًا، أقرب إلى القرآن، أقل تشتتًا.')}
    <div class="fld"><span class="fl">مؤشر الشهر — كيف أقيّم هذا الشهر؟</span>${rating(P + '.rate')}</div>
    <p class="note">المهم أن تتقدم، لا أن تكون كاملًا.</p></section>
  <section class="card">${quote(M.monthReview.quote)}<p class="muted small">هذه الصفحة للنظر إلى الشهر القادم.</p>
    ${fld(P + '.focus', 'سأركز الشهر القادم على…', 'مثل: القرآن، الدراسة، الصحة، المشروع.')}
    ${fld(P + '.strong', 'عادة سأقويها', 'مثل: النوم مبكرًا، المشي، ورد القرآن.', 1)}
    ${fld(P + '.drop', 'عادة أو أمر سأتركه', 'مثل: التسويف، السهر، كثرة الهاتف.', 1)}
    ${fld(P + '.reward', 'مكافأة هذا الشهر', 'مثل: كتاب جديد، رحلة قصيرة، هدية لنفسي.', 1)}
    ${fld(P + '.medal', 'وسام الشهر', 'مثل: وسام الثبات، وسام الصبر، وسام الاجتهاد.', 1)}
    ${fld(P + '.dua', 'دعاء للشهر القادم', '', 2)}
    <p class="foot">${M.monthReview.footer}</p></section>`;
};

// ---------- الختام ----------
V.final = k => {
  k = Math.max(1, Math.min(4, +k || 1)); const P = 'final';
  const tabs = `<div class="seg">${['وقفة الـ٦٠', 'أنا اليوم', 'الرحلة القادمة', 'الخاتمة'].map((t, i) => `<a class="${k === i + 1 ? 'on' : ''}" href="#/final/${i + 1}">${t}</a>`).join('')}</div>`;
  const h = head('ختام الرحلة', '', 'journey') + tabs;
  if (locked('final')) return h + paywall();
  if (k === 1) return `${h}<section class="card">${quote(M.final.quote)}<h2 class="h">وقفة الـ٦٠ يومًا</h2>
    ${fld(P + '.thanks', 'أحمد الله على…', 'مثل: نعمة، توفيق، ثبات، إنجاز.')}
    ${fld(P + '.proud', 'أكثر إنجاز أفتخر به خلال الرحلة', 'مثال: حافظت على ورد القرآن طوال معظم الرحلة.')}
    ${fld(P + '.lesson', 'درس أتعلمه', 'البدء مبكرًا يقلل التسويف — القليل المستمر أفضل من الكثير المنقطع.')}
    <div class="fld"><span class="fl">كيف أقيّم رحلتي مع مداد؟</span>${rating(P + '.rate')}</div>
    ${fld(P + '.impact', 'أين رأيت أثر مداد في حياتي؟', 'مثال: أصبحت أكثر انضباطًا وأقل تشتتًا.')}
    <p class="foot">لم تكن الرحلة في الصفحات … بل فيما تغيّر فيك.</p></section>${statsCard()}`;
  if (k === 2) return `${h}<section class="card">${quote(M.final.meQuote)}<h2 class="h">أنا اليوم</h2>
    ${S.future.become ? `<p class="note">قبل ٦٠ يومًا كتبت: «أريد أن أصبح ${esc(S.future.become)}»</p>` : ''}
    ${fld(P + '.before', 'قبل ٦٠ يومًا كنت…', 'مثال: أُؤجل كثيرًا ولا أعرف أين يذهب وقتي.')}
    ${fld(P + '.after', 'واليوم أصبحت…', 'مثال: أرتب أولوياتي وأبدأ يومي بوضوح.')}
    ${fld(P + '.helped', 'أكثر عادة أفادتني', 'مثال: التخطيط لليوم بعد الفجر.', 1)}
    ${fld(P + '.keep', 'أكثر عادة أريد أن أستمر عليها', 'مثال: ورد القرآن اليومي.', 1)}
    ${fld(P + '.msg', 'رسالة منّي إلى نفسي بعد هذه الرحلة', 'مثال: أنا فخور بك لأنك لم تستسلم عندما تعثرت.', 3)}</section>`;
  if (k === 3) return `${h}<section class="card">${quote(M.final.nextQuote)}<h2 class="h">الرحلة القادمة</h2>
    ${fld(P + '.next', 'هدفي القادم…', 'مثال: إتمام حفظ سورة جديدة.')}
    ${fld(P + '.first', 'أول خطوة سأبدأ بها', 'مثال: تخصيص ٢٠ دقيقة يوميًا للحفظ.')}
    ${fld(P + '.dua', 'دعاء أبدأ به رحلتي القادمة', 'مثال: اللهم أعنّي وبارك لي في وقتي وثبّتني.')}
    <label class="fld"><span class="fl">تاريخ النهاية</span><input class="ln" type="date" data-bind="final.end" value="${v('final.end') || iso(today0())}"></label>
    <p class="note">قبل أن تغلق مِداد، عُد إلى الرسالة التي كتبتها لنفسك في بداية هذه الرحلة.</p>
    <a class="btn wide" href="#/letter">${I.mail} افتح رسالتك</a></section>`;
  return `${h}<section class="card closing"><h2 class="h">خاتمة الرحلة</h2>${M.final.close.map((l, i) => `<p class="${i < 2 ? 'big' : ''}">${l}</p>`).join('')}
    <div class="three">${M.final.three.map(x => `<span>${x}</span>`).join('')}</div><p class="dua">${M.final.dua}</p>
    <button class="btn ghost wide" data-act="share">شارك إتمامك للرحلة</button>
    <button class="lnk" data-act="newjourney">ابدأ رحلة جديدة</button></section>`;
};
function statsCard() {
  let tr = 0; for (let i = 1; i <= 60; i++) { const t = S.days['d' + i]?.t; if (t) tr += Object.values(t).filter(x => x === true).length; }
  return `<section class="card stats"><div><b>${doneCount()}</b><span>يومًا أتممته</span></div><div><b>${tr}</b><span>علامة متابعة</span></div><div><b>${S.ideas.length}</b><span>فكرة دوّنتها</span></div></section>`;
}
V.letter = () => {
  const h = head('رسالتك لنفسك', '', 'final/3');
  if (locked('letter')) return h + paywall();
  if (!journeyDone()) return `${h}<section class="card center"><div class="envelope">${I.mail}</div><h2 class="h">الرسالة مختومة</h2><p class="pr">تُفتح بعد إتمام اليوم الستين. بقي ${60 - doneCount()} يومًا.</p></section>`;
  if (!S.why.letter) return `${h}<section class="card center"><p class="pr">لم تكتب رسالة في بداية الرحلة. اكتب الآن رسالة لنفسك في رحلتك القادمة.</p><a class="btn" href="#/start/3">اكتبها</a></section>`;
  return `${h}<section class="card letteropen"><div class="envelope open">${I.mail}</div><p class="muted small">كتبتها في ${S.profile.start ? greg(startDate()) : 'بداية الرحلة'}</p><div class="ltext">${esc(S.why.letter).replace(/\n/g, '<br>')}</div></section>`;
};

// ---------- الرحلة ----------
V.journey = () => {
  const dc = doneCount(), pct = Math.round(dc / 60 * 100), C = 2 * Math.PI * 52;
  const dot = n => {
    const lk = locked('day', n), sc = dayScore(n), cur = n === todayN() && !journeyDone();
    return `<a href="#/day/${n}" class="dt ${isRest(n) ? 'rs' : ''} ${sc === 1 ? 'done' : sc ? 'half' : ''} ${cur ? 'cur' : ''} ${lk ? 'lk' : ''}" title="اليوم ${n}">${isRest(n) ? '☾' : n}</a>`;
  };
  const weekRow = w => `<div class="wrow"><a class="wl ${locked('week', w) ? 'lk' : ''}" href="#/week/${w}"><b>الأسبوع ${w}</b><small>${hasAny(S.weeks['w' + w]) ? 'الخطة ✓' : 'خطة الأسبوع'}</small></a><div class="dts">${[1, 2, 3, 4, 5, 6, 7].map(i => dot((w - 1) * 7 + i)).join('')}</div></div>`;
  const link = (href, t, s, lk) => `<a class="jl ${lk ? 'lk' : ''}" href="#/${href}"><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${lk ? I.lock : I.next}</a>`;
  return `${head('رحلتي', S.profile.start ? 'بدأت ' + greg(startDate()) : '')}
  ${ramCard()}
  <section class="card ring">
    <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="rb"/><circle cx="60" cy="60" r="52" class="rf" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - dc / 60)}"/></svg>
    <div class="rt"><b>${dc}</b><span>من ٦٠</span></div>
    <div class="rs2"><div><b>${pct}%</b><span>من الرحلة</span></div><div><b>${streak()}</b><span>أيام متتالية</span></div><div><b>${todayN()}</b><span>اليوم الحالي</span></div></div>
  </section>
  <a class="banner" href="#/rewards"><i>${I.star}</i><span>إنجازاتي: ${stats().pts} قطرة مداد • ${level(stats().pts).name}</span>${I.next}</a>
  <h2 class="sec">البداية</h2><div class="card list0">
    ${link('start/1', 'مفاتيح الرحلة', `${S.keys.filter(Boolean).length} من ٧`)}${link('start/2', 'النية… بداية كل خطوة')}
    ${link('start/3', 'لماذا بدأت هذه الرحلة؟', S.why.sealed ? 'الرسالة مختومة ✉️' : '')}${link('start/4', 'ميثاقي مع نفسي')}${link('start/5', 'أنا بعد ٦٠ يومًا')}</div>
  <h2 class="sec">الشهر الأول</h2><div class="card">${link('month/1', 'هذا الشهر', 'أهدافك وعلامات النجاح')}${[1, 2, 3, 4].map(weekRow).join('')}${link('monthrev/1', 'وقفة الشهر الأول', '', locked('monthrev'))}</div>
  <h2 class="sec">الشهر الثاني</h2><div class="card">${link('month/2', 'هذا الشهر', '', locked('month', 2))}${[5, 6, 7, 8].map(weekRow).join('')}
    <div class="wrow"><div class="wl"><b>الأيام الأخيرة</b><small>أتمّها كما بدأتها</small></div><div class="dts">${[57, 58, 59, 60].map(dot).join('')}</div></div>
    ${link('monthrev/2', 'وقفة الشهر الثاني', '', locked('monthrev'))}</div>
  <h2 class="sec">الختام</h2><div class="card list0">${link('final/1', 'وقفة الـ٦٠ يومًا', '', locked('final'))}${link('final/2', 'أنا اليوم', '', locked('final'))}${link('final/3', 'الرحلة القادمة', '', locked('final'))}${link('letter', 'افتحني بعد ٦٠ يومًا', 'رسالتك لنفسك', locked('letter'))}</div>
  ${licensed() ? '' : paywall('الأسبوع الأول مجاني')}`;
};

// ---------- بنك النيات ----------
/* النيات: نياتي الثابتة (تظهر في صفحة كل يوم) + نياتي المحفوظة + البنك.
   أي نية (من البنك أو من كتابتك) تلمسها يطلع لك: أضفها لليوم / ثبّتها كل يوم / احفظها / عدّلها. */
const MAX_FIXED = 8;
const isFixed = t => S.niy.fixed.some(x => x.t === t), isMine = t => S.niy.mine.some(x => x.t === t);
function nfDays(id) { let c = 0; for (let n = 1; n <= 60; n++) if (S.days['d' + n]?.nf?.[id]) c++; return c; }
V.niyyat = () => {
  const fx = S.niy.fixed, mine = S.niy.mine;
  const chip = (t, extra = '') => `<button class="chip ${isFixed(t) ? 'fx' : ''} ${extra}" data-act="niy" data-t="${esc(t)}">${isFixed(t) ? '📌 ' : ''}${esc(t)}</button>`;
  return `${head('النيات', 'قد يكون العمل عاديًا… لكن النية الصالحة تمنحه معنى آخر')}
  <div class="hadith sm"><p>${M.niyya.hadith}</p><cite>${M.niyya.src}</cite></div>
  <section class="card niyfix"><h3 class="h3">📌 نياتي الثابتة <span class="muted small">(${fx.length}/${MAX_FIXED})</span></h3>
    <p class="muted small">نيات تعيش بيها كل يوم. بتظهر في صفحة اليوم، وتستحضرها بلمسة.</p>
    ${fx.length ? fx.map((x, i) => `<div class="hrow nrow"><input class="ln" data-bind="niy.fixed.${i}.t" value="${esc(x.t)}" maxlength="90"><span class="hcount">${nfDays(x.id)} يوم</span>
      <button class="ib sm" data-act="niyup" data-i="${i}" aria-label="لفوق" ${i ? '' : 'disabled'}>${I.back}</button><button class="ib sm" data-act="niydel" data-k="fixed" data-i="${i}" aria-label="حذف">${I.x}</button></div>`).join('') : '<p class="empty sm">لسه ما ثبّتش نيات. اختار من تحت أو اكتب نيتك.</p>'}
    <button class="btn ghost wide" data-act="niynew" data-k="fixed">${I.plus} نية ثابتة جديدة</button></section>
  <section class="card"><h3 class="h3">✍️ نياتي المحفوظة</h3><p class="muted small">نيات كتبتها بنفسك أو حفظتها من البنك، ترجع لها وقت ما تحب.</p>
    ${mine.length ? `<div class="chips">${mine.map(x => chip(x.t, 'mine')).join('')}</div>` : '<p class="empty sm">لا توجد نيات محفوظة بعد.</p>'}
    <button class="btn ghost wide" data-act="niynew" data-k="mine">${I.plus} اكتب نية جديدة</button></section>
  <input class="ln search" id="niyQ" placeholder="🔍 دوّر في بنك النيات… (مذاكرة، شغل، أهل…)" autocomplete="off">
  <p class="pr muted small">المس أي نية: تضيفها لنية اليوم، أو تثبّتها كل يوم، أو تحفظها.</p>
  ${M.bank.map(c => `<section class="card bank"><h3 class="h3">${c.t}</h3>${c.p ? `<p class="muted small">${c.p}</p>` : ''}<div class="chips">${c.i.map(x => chip(x)).join('')}</div>${c.n ? `<p class="muted small">${c.n}</p>` : ''}</section>`).join('')}
  <div class="qcard"><p>تذكّر</p><p><b>${M.bankNote}</b></p></div>`;
};
function niyAction(t) {
  const sh = $('#sheet'), fx = isFixed(t), mn = isMine(t);
  sh.innerHTML = `<div class="sheetin"><div class="grab"></div><p class="niyq">«${esc(t)}»</p>
    <button class="act" data-na="today">${I.plus}<span><b>أضفها لنية اليوم</b><small>اليوم ${todayN()}</small></span></button>
    <button class="act" data-na="fix">${fx ? I.x : I.pin}<span><b>${fx ? 'شيلها من نياتي الثابتة' : 'اجعلها نية ثابتة كل يوم'}</b><small>${fx ? 'مش هتظهر في صفحات الأيام الجاية' : 'تظهر في صفحة كل يوم وتستحضرها بلمسة'}</small></span></button>
    <button class="act" data-na="mine">${mn ? I.x : I.star}<span><b>${mn ? 'شيلها من نياتي المحفوظة' : 'احفظها في نياتي'}</b></span></button>
    ${fx || mn ? `<button class="act" data-na="edit">${HI.custom}<span><b>عدّل صياغتها</b></span></button>` : ''}
    <button class="btn ghost wide" data-close>رجوع</button></div>`;
  sh.classList.add('open');
  sh.onclick = e => {
    const b = e.target.closest('[data-na]');
    if (b) {
      const k = b.dataset.na; sh.classList.remove('open');
      if (k === 'today') { addNiyya(t); toast('أُضيفت إلى نية اليوم'); }
      if (k === 'fix') { if (fx) S.niy.fixed = S.niy.fixed.filter(x => x.t !== t); else if (!pushNiy('fixed', t)) return; save(true); toast(fx ? 'اتشالت من الثابتة' : 'ثبّتناها — هتلاقيها في صفحة كل يوم 📌'); }
      if (k === 'mine') { if (mn) S.niy.mine = S.niy.mine.filter(x => x.t !== t); else pushNiy('mine', t); save(true); toast(mn ? 'اتشالت' : 'اتحفظت في نياتي'); }
      if (k === 'edit') return setTimeout(() => niyEditor(fx ? 'fixed' : 'mine', t), 200);
      rerender(); return;
    }
    if (e.target === sh || e.target.closest('[data-close]')) sh.classList.remove('open');
  };
}
function pushNiy(k, t) {
  t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 90); if (!t) return false;
  if (k === 'fixed' && S.niy.fixed.length >= MAX_FIXED) { toast(`الحد ${MAX_FIXED} نيات ثابتة — شيل واحدة الأول`); return false; }
  if (S.niy[k].some(x => x.t === t)) return true;
  S.niy[k].push({ id: uid(), t }); return true;
}
function niyEditor(k, old) {
  const sh = $('#sheet');
  sh.innerHTML = `<div class="sheetin"><div class="grab"></div><h3 class="h3">${old ? 'عدّل النية' : k === 'fixed' ? 'نية ثابتة جديدة' : 'نية جديدة'}</h3>
    <textarea class="ln big" id="nyT" rows="3" maxlength="90" placeholder="مثلًا: أذاكر لأنفع أمتي وأبرّ والديّ">${esc(old || '')}</textarea>
    ${old ? '' : `<label class="chk"><input type="checkbox" id="nyF" ${k === 'fixed' ? 'checked' : ''}> تظهر في صفحة كل يوم (نية ثابتة)</label>`}
    <button class="btn wide" id="nyGo">احفظ</button></div>`;
  sh.classList.add('open'); setTimeout(() => $('#nyT').focus(), 250);
  sh.onclick = e => {
    if (e.target.id === 'nyGo') {
      const t = $('#nyT').value.replace(/\s+/g, ' ').trim().slice(0, 90); if (!t) return $('#nyT').focus();
      if (old) ['fixed', 'mine'].forEach(kk => S.niy[kk].forEach(x => { if (x.t === old) x.t = t; }));
      else if (!pushNiy($('#nyF').checked ? 'fixed' : 'mine', t)) return;
      save(true); sh.classList.remove('open'); rerender(); toast('اتحفظت النية'); return;
    }
    if (e.target === sh) sh.classList.remove('open');
  };
}

// ---------- الأفكار ----------
const ITAGS = [['idea', 'فكرة', '💡'], ['proj', 'مشروع', '🚀'], ['khatra', 'خاطرة', '🌿'], ['ilm', 'فائدة', '📚'], ['dua', 'دعاء', '🤲'], ['later', 'لاحقًا', '⏳']];
const itag = k => ITAGS.find(x => x[0] === k) || ITAGS[0];
let ideaFilter = 'all';
const ideaDate = ts => new Date(ts).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
V.ideas = () => {
  const all = S.ideas.slice().sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (b.up || b.at) - (a.up || a.at));
  const list = ideaFilter === 'all' ? all : ideaFilter === 'pin' ? all.filter(x => x.pin) : all.filter(x => (x.tag || 'idea') === ideaFilter);
  const cnt = k => S.ideas.filter(x => (x.tag || 'idea') === k).length;
  const tabs = [['all', 'الكل', S.ideas.length], ['pin', '📌 المثبّتة', S.ideas.filter(x => x.pin).length], ...ITAGS.map(t => [t[0], t[2] + ' ' + t[1], cnt(t[0])])].filter(t => t[0] === 'all' || t[2]);
  return `${head('أفكار', 'فرّغ الدوشة اللي في دماغك هنا')}
  <section class="card compose"><textarea id="newIdea" rows="2" placeholder="اكتب فكرة، خاطرة، أو شيئًا لا تريد أن تنساه…"></textarea>
    <div class="chips tagpick" id="newTag">${ITAGS.map((t, i) => `<button class="chip ${i ? '' : 'on'}" data-tg="${t[0]}">${t[2]} ${t[1]}</button>`).join('')}</div>
    <button class="btn wide" data-act="addidea">احفظ الفكرة</button></section>
  ${S.ideas.length ? `<input class="ln search" id="ideaQ" placeholder="🔍 دوّر في أفكارك…" autocomplete="off">
  <div class="hscroll ftabs">${tabs.map(t => `<button class="chip ${ideaFilter === t[0] ? 'on' : ''}" data-act="ifilter" data-f="${t[0]}">${t[1]} <small>${t[2]}</small></button>`).join('')}</div>
  <div class="ideas">${list.map(x => { const tg = itag(x.tag); return `<button class="idea ig-${tg[0]} ${x.pin ? 'pinned' : ''}" data-act="editidea" data-id="${x.id}">
    <span class="itag">${tg[2]} ${tg[1]}${x.pin ? ' • 📌' : ''}</span><p>${esc(x.t).replace(/\n/g, '<br>')}</p><small>${ideaDate(x.up || x.at)}${x.up ? ' • عُدّلت' : ''}</small></button>`; }).join('') || '<p class="empty">مفيش أفكار في القسم ده.</p>'}</div>
  <p class="muted small center">المس أي فكرة عشان تعدّلها أو تثبّتها أو تحذفها.</p>` : '<p class="empty">لا توجد أفكار بعد. أول فكرة تكتبها هتظهر هنا.</p>'}`;
};
function ideaEditor(id) {
  const x = S.ideas.find(i => i.id === id); if (!x) return;
  let tag = x.tag || 'idea', pin = !!x.pin;
  const sh = $('#sheet');
  sh.innerHTML = `<div class="sheetin"><div class="grab"></div><h3 class="h3">عدّل الفكرة</h3>
    <textarea class="ln big" id="ieT" rows="6">${esc(x.t)}</textarea>
    <div class="chips tagpick" id="ieTag">${ITAGS.map(t => `<button class="chip ${t[0] === tag ? 'on' : ''}" data-tg="${t[0]}">${t[2]} ${t[1]}</button>`).join('')}</div>
    <button class="chip ${pin ? 'on' : ''}" id="iePin">📌 ثبّتها فوق</button>
    <p class="muted small">اتكتبت ${ideaDate(x.at)}${x.up ? ` • آخر تعديل ${ideaDate(x.up)}` : ''}</p>
    <button class="btn wide" id="ieGo">احفظ التعديل</button>
    <div class="row2"><button class="btn ghost" id="ieCopy">انسخ</button><button class="btn ghost danger" id="ieDel">احذف</button></div></div>`;
  sh.classList.add('open');
  const ta = $('#ieT'); grow(ta);
  ta.oninput = () => grow(ta);
  sh.onclick = async e => {
    const tg = e.target.closest('[data-tg]');
    if (tg) { tag = tg.dataset.tg; $('#ieTag').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === tg)); return; }
    if (e.target.id === 'iePin') { pin = !pin; e.target.classList.toggle('on', pin); return; }
    if (e.target.id === 'ieGo') {
      const t = ta.value.trim(); if (!t) return ta.focus();
      if (t !== x.t) x.up = Date.now();
      Object.assign(x, { t, tag, pin }); save(true); sh.classList.remove('open'); rerender(); toast('اتحفظ التعديل'); return;
    }
    if (e.target.id === 'ieCopy') { try { await navigator.clipboard.writeText(ta.value); toast('اتنسخت'); } catch (er) { toast('مقدرناش ننسخ'); } return; }
    if (e.target.id === 'ieDel') { if (confirm('حذف الفكرة؟')) { S.ideas = S.ideas.filter(i => i.id !== id); save(true); sh.classList.remove('open'); rerender(); } return; }
    if (e.target === sh) sh.classList.remove('open');
  };
}

// ---------- رحلة رمضان (إضافة مدفوعة) ----------
const RM = () => M.ramadan;
function hijriParts(d = new Date()) {
  try { const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric' }).formatToParts(d);
    return { m: +f.find(x => x.type === 'month').value, d: +f.find(x => x.type === 'day').value }; } catch (e) { return { m: 0, d: 0 }; }
}
const inRamadan = () => hijriParts().m === 9;
const ramDone = n => !!S.ram.days['d' + n]?.done;
const ramCount = () => { let c = 0; for (let n = 1; n <= 30; n++) if (ramDone(n)) c++; return c; };
// اليوم الحالي: في رمضان = اليوم الهجري، وخارجه = أول يوم ما خلّصتوش
const ramToday = () => inRamadan() ? Math.min(30, hijriParts().d) : Math.min(30, (() => { for (let n = 1; n <= 30; n++) if (!ramDone(n)) return n; return 30; })());
const ramLocked = n => !RAM && n > CFG.RAM_FREE;
const ramPhase = n => RM().phases.find(p => n >= p[0] && n <= p[1]);
const ramPages = () => { let s = 0; for (let n = 1; n <= 30; n++) s += +(S.ram.days['d' + n]?.qp || 0); return s; };
const ramTrackCount = k => { let c = 0; for (let n = 1; n <= 30; n++) if (S.ram.days['d' + n]?.t?.[k]) c++; return c; };
const ramPrice = () => PLAY.on ? '' : IN_EG ? `${CFG.PRICE_RAM} ج` : `$${CFG.PRICE_RAM_USD}`;
function ramPay(compact) {
  const msg = 'السلام عليكم، عايز أشتري رحلة رمضان في تطبيق مداد 🌙';
  return `<section class="card pay ram-pay"><div class="lockic">${I.lock}</div>
    <h2>${compact ? 'كمّل رحلة رمضان' : 'افتح رحلة رمضان كاملة'}</h2>
    <p>أول ${CFG.RAM_FREE} أيام مجانًا. افتح الـ٣٠ يومًا كاملة: وقفة وعمل لكل يوم، متابعة الصيام والتراويح والقيام، ختمتك يوم بيوم، وليالي العشر الأواخر.</p>
    ${PLAY.on ? `<button class="btn wide" data-act="buyram">اشترِ رحلة رمضان</button>` : `<div class="price"><b>${ramPrice()}</b><span>مرة واحدة • ترجع لها كل رمضان</span></div>
    <a class="btn wide wa" href="https://wa.me/${CFG.WA}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${I.wa} اشترِ عبر واتساب</a>
    <a class="lnk" href="#/unlock">عندك كود رحلة رمضان؟ فعّله من هنا</a>`}</section>`;
}
V.ramadan = arg => {
  const back = S.onboarded ? 'journey' : '';
  if (arg === 'end') return ramEnd();
  if (arg && +arg >= 1) return ramDay(Math.min(30, +arg));
  const dc = ramCount(), goal = S.ram.khatma * 604, pg = ramPages(), cur = ramToday();
  const dot = n => `<a href="#/ramadan/${n}" class="rd ${ramDone(n) ? 'done' : ''} ${n === cur ? 'cur' : ''} ${ramLocked(n) ? 'lk' : ''} ${n > 20 && n % 2 ? 'odd' : ''}">${n}</a>`;
  return `${head('رحلة رمضان 🌙', inRamadan() ? `اليوم ${cur} من رمضان • ${hijri(new Date(), true)}` : '٣٠ يومًا تخرج منها بقلب جديد', back)}
  <section class="card ram-hero"><p class="aya">﴿${RM().aya}﴾</p><cite>${RM().ayaSrc}</cite>
    <div class="rstats"><div><b>${dc}</b><span>يوم من ٣٠</span></div><div><b>${pg}</b><span>صفحة قرآن</span></div><div><b>${ramTrackCount('fast')}</b><span>يوم صيام</span></div><div><b>${ramTrackCount('qiyam') + ramTrackCount('taraweeh')}</b><span>قيام وتراويح</span></div></div>
    <a class="btn wide gold" href="#/ramadan/${cur}">${dc ? 'كمّل' : 'ابدأ'} — اليوم ${cur}</a></section>
  <section class="card"><h3 class="h3">نيتي وأهدافي في رمضان</h3>
    ${fld('ram.setup.niyya', 'نيتي في هذا الشهر', 'مثل: أن أخرج من رمضان أقرب إلى الله، وأثبت على الصلاة.')}
    <div class="fld"><span class="fl">ختماتي في رمضان</span><div class="seg in">${[1, 2, 3].map(k => `<button class="${S.ram.khatma === k ? 'on' : ''}" data-act="ramk" data-k="${k}">${k === 1 ? 'ختمة' : k === 2 ? 'ختمتان' : '٣ ختمات'}</button>`).join('')}</div>
      <div class="bar"><i style="width:${Math.min(100, Math.round(pg / goal * 100))}%"></i></div><small class="muted">${pg} من ${goal} صفحة • حوالي ${Math.ceil(goal / 30)} صفحة يوميًا</small></div>
    ${fld('ram.setup.leave', 'عادة أتركها في رمضان', 'مثل: السهر، كثرة الهاتف، الغيبة.')}
    ${fld('ram.setup.duas', 'دعوات أريد أن أُلحّ بها', 'اكتب دعواتك… وارجع لها كل إفطار وفي ليالي العشر.', 3)}</section>
  ${RM().phases.map(ph => `<h2 class="sec">${ph[2]} <small class="muted">${ph[3]}</small></h2><div class="card rgrid">${Array.from({ length: ph[1] - ph[0] + 1 }, (_, i) => dot(ph[0] + i)).join('')}</div>`).join('')}
  <div class="card list0"><a class="jl ${ramLocked(30) ? 'lk' : ''}" href="#/ramadan/end"><span><b>ختام رمضان</b><small>ما الذي ستأخذه معك بعد الشهر؟</small></span>${ramLocked(30) ? I.lock : I.next}</a></div>
  ${RAM ? '' : ramPay()}`;
};
function ramDay(n) {
  const D = RM().days[n - 1], P = `ram.days.d${n}`, ph = ramPhase(n), odd = n > 20 && n % 2;
  const h = head(`رمضان — اليوم ${n}`, `${ph[2]} • ${D[0]}`, 'ramadan');
  const nav = `<div class="rnav">${n > 1 ? `<a class="btn ghost" href="#/ramadan/${n - 1}">${I.back} اليوم ${n - 1}</a>` : '<span></span>'}${n < 30 ? `<a class="btn ghost" href="#/ramadan/${n + 1}">اليوم ${n + 1} ${I.next}</a>` : `<a class="btn ghost" href="#/ramadan/end">الختام ${I.next}</a>`}</div>`;
  if (ramLocked(n)) return h + ramPay(true) + nav;
  const today = +(get(P + '.qp') || 0), goal = S.ram.khatma * 604, before = ramPages() - today, need = Math.max(0, Math.ceil((goal - before) / Math.max(1, 31 - n)));
  return `${h}
  <section class="card ram-theme"><small>${ph[2]}</small><h2>${D[0]}</h2><p>${D[1]}</p>
    <button class="chip ${get(P + '.act') ? 'on' : ''}" data-toggle="${P}.act"><i>${I.check}</i>عمل اليوم: ${D[2]}</button></section>
  ${odd ? `<section class="card qadr"><b>🌙 ليلة وترية — التمس ليلة القدر</b><p class="dua">«${RM().qadrDua}»</p><small>${RM().qadrSrc}</small></section>` : ''}
  <h2 class="sec">متابعة اليوم</h2>
  <div class="card"><div class="chips">${RM().track.map(t => `<button class="chip ${get(`${P}.t.${t[0]}`) ? 'on' : ''}" data-toggle="${P}.t.${t[0]}"><i>${I.check}</i>${t[1]}</button>`).join('')}</div></div>
  <section class="card quran"><div class="qh"><b>وردي اليوم</b><span class="muted small">ختمتك: ${ramPages()} من ${goal}</span></div>
    <div class="qrow"><button class="qb" data-act="rqp" data-n="${n}" data-d="-1">−</button><div class="qn"><b>${today}</b><small>صفحة</small></div>
      <button class="qb" data-act="rqp" data-n="${n}" data-d="1" dir="ltr">+1</button><button class="qb" data-act="rqp" data-n="${n}" data-d="5" dir="ltr">+5</button><button class="qb" data-act="rqp" data-n="${n}" data-d="20" dir="ltr">+20</button></div>
    <div class="bar"><i style="width:${Math.min(100, Math.round(ramPages() / goal * 100))}%"></i></div>
    <small class="muted">${today >= need ? 'أتممت ورد اليوم ✓' : `وردك اليوم ≈ ${need} صفحة عشان تختم في موعدك`}</small></section>
  <section class="card">
    ${fld(P + '.niyya', 'نيتي اليوم', 'مثل: أصوم إيمانًا واحتسابًا، وأحفظ لساني.')}
    ${fld(P + '.dua', 'دعائي عند الإفطار', 'ادعُ بما في قلبك… ﴿فَإِنِّي قَرِيبٌ﴾', 2)}
    ${fld(P + '.best', 'أقرب لحظة لله في يومي', 'مثل: سجدة طويلة، آية أبكتني، صدقة خفية.')}</section>
  <button class="btn wide ${ramDone(n) ? 'done' : ''}" data-act="ramdone" data-n="${n}">${ramDone(n) ? I.check + ' أتممت هذا اليوم' : 'أتممت يومي في رمضان ✓'}</button>
  ${nav}`;
}
function ramEnd() {
  const h = head('ختام رمضان', 'ما الذي ستأخذه معك؟', 'ramadan');
  if (ramLocked(30)) return h + ramPay(true);
  const E = 'ram.end';
  return `${h}<section class="card ram-hero"><p class="aya">رب رمضان هو رب سائر الشهور</p>
    <div class="rstats"><div><b>${ramCount()}</b><span>يوم أتممته</span></div><div><b>${ramPages()}</b><span>صفحة قرآن</span></div><div><b>${ramTrackCount('sadaqa')}</b><span>يوم صدقة</span></div><div><b>${ramTrackCount('qiyam')}</b><span>ليلة قيام</span></div></div></section>
  <section class="card">
    ${fld(E + '.changed', 'ما الذي تغيّر فيّ هذا الشهر؟', '', 2)}
    ${fld(E + '.keep1', 'عادة سأستمر عليها بعد رمضان (١)', 'مثل: ورد يومي ولو صفحتين.')}
    ${fld(E + '.keep2', 'عادة سأستمر عليها بعد رمضان (٢)', 'مثل: ركعتان قبل النوم.')}
    ${fld(E + '.dua', 'دعاء الختام', 'اللهم تقبّل منا…', 2)}</section>
  <section class="card pay"><h2>كمّل بعد رمضان</h2><p>أصعب شيء بعد رمضان هو الثبات. رحلة مِداد الـ٦٠ يومًا بتساعدك تحافظ على اللي بنيته، ويومك يفضل مترتّب على مواقيت الصلاة.</p>
    ${LIC ? `<a class="btn wide" href="#/${S.onboarded ? 'today' : 'start/0'}">ابدأ رحلة الـ٦٠ يومًا</a>` : `<a class="btn wide" href="#/unlock">افتح رحلة الـ٦٠ يومًا</a>`}</section>`;
}
// كارت رمضان في صفحة الرحلة (وبيظهر في صفحة اليوم في شعبان ورمضان)
function ramCard() {
  const m = hijriParts().m;
  const sub = m === 9 ? `اليوم ${ramToday()} من رمضان — افتح صفحة يومك` : m === 8 ? 'رمضان قرّب! جهّز نيتك وأهدافك من دلوقتي' : RAM ? `${ramCount()} من ٣٠ يومًا` : `جديد • أول ${CFG.RAM_FREE} أيام مجانًا`;
  return `<a class="card ramcard" href="#/ramadan"><span class="moon">🌙</span><span><b>رحلة رمضان</b><small>${sub}</small></span>${I.next}</a>`;
}

// ---------- المزيد ----------
V.more = () => `${head('المزيد', 'الإعدادات والحساب')}
  <section class="card">${licensed() ? `<div class="okline">${I.check} الرحلة الكاملة مفعّلة — جزاك الله خيرًا</div>` : `<a class="btn wide" href="#/unlock">افتح الرحلة كاملة</a>`}</section>
  <h2 class="sec">بياناتي</h2><section class="card">
    <label class="fld"><span class="fl">الاسم</span>${line('profile.name')}</label></section>
  <h2 class="sec">مواقيت الصلاة</h2><section class="card">${placePicker()}</section>
  <h2 class="sec">العادات</h2><section class="card list0"><a class="jl" href="#/habits"><span><b>عاداتي</b><small>${(S.habits || []).length ? `${S.habits.length} عادة خاصة بيك` : 'أضف عاداتك اليومية وتابعها'}</small></span>${I.next}</a></section>
  <h2 class="sec">المظهر</h2><section class="card"><div class="seg in">${[['auto', 'تلقائي'], ['light', 'فاتح'], ['dark', 'داكن']].map(t => `<button class="${S.settings.theme === t[0] ? 'on' : ''}" data-act="theme" data-v="${t[0]}">${t[1]}</button>`).join('')}</div></section>
  <h2 class="sec">التطبيق</h2><section class="card list0">
    <button class="jl" data-act="install"><span><b>ثبّت مِداد على جهازك</b><small>يعمل بدون إنترنت كتطبيق مستقل</small></span>${I.next}</button>
    <button class="jl" data-act="export"><span><b>نسخة احتياطية</b><small>نزّل ملف ببياناتك كلها</small></span>${I.next}</button>
    <label class="jl"><span><b>استرجاع نسخة احتياطية</b><small>من ملف محفوظ</small></span>${I.next}<input type="file" id="importF" accept=".json,application/json" hidden></label>
    <button class="jl" data-act="share"><span><b>شارك مِداد</b><small>لعل غيرك ينتفع، والدال على الخير كفاعله</small></span>${I.next}</button>
    <a class="jl" href="https://wa.me/${CFG.WA}?text=${encodeURIComponent('السلام عليكم، عندي سؤال عن تطبيق مداد')}" target="_blank" rel="noopener"><span><b>تواصل مع فريق مِداد</b><small>واتساب</small></span>${I.next}</a>
    <a class="jl" href="${CFG.SITE}" target="_blank" rel="noopener"><span><b>دفتر مِداد الورقي</b><small>احجز نسختك المطبوعة</small></span>${I.next}</a>
    ${LIC ? '' : '<!--'}<button class="jl danger" data-act="newjourney"><span><b>ابدأ رحلة جديدة</b><small>يمسح صفحات الأيام (احفظ نسخة احتياطية أولًا)</small></span>${I.next}</button>${LIC ? '' : '-->'}</section>
  <p class="byline">صُنع بنيّة طيبة على يد <a href="${CFG.CHANNEL}" target="_blank" rel="noopener">${CFG.AUTHOR}</a> • قناة شكرالله</p>
  <p class="ver">مِداد ${CFG.VERSION} • بياناتك محفوظة على جهازك فقط • <a href="privacy.html" target="_blank" rel="noopener">سياسة الخصوصية</a><br>© 2026 مِداد — جميع الحقوق محفوظة</p>`;

// ---------- التفعيل ----------
V.unlock = (_, q) => {
  const code = new URLSearchParams(q || '').get('c') || '';
  if (licensed()) return `${head('الرحلة الكاملة', '', 'more')}<section class="card center"><div class="lockic ok">${I.check}</div><h2 class="h">الرحلة الكاملة مفعّلة</h2><p class="pr">بارك الله لك في وقتك.</p><p class="muted small">${S.license.play ? 'مشتراة من Google Play على حسابك' : 'مفعّلة على هذا الجهاز'}</p><a class="btn" href="#/today">إلى صفحة اليوم</a></section>`;
  const feats = `<ul class="feat"><li>${I.check} الـ٦٠ يومًا كاملة، يومك مترتّب على مواقيت الصلاة</li><li>${I.check} ورد القرآن: هدف ختمة وعدّاد يحسب لك وردك كل يوم</li><li>${I.check} نياتك الثابتة وبنك النيات: حوّل عاداتك لعبادات</li><li>${I.check} وقفات أسبوعية وشهرية، واستراحة المحارب</li><li>${I.check} أوسمة ومستويات، وصورة إنجاز تشاركها</li><li>${I.check} وقفة الختام ورسالتك لنفسك بعد ٦٠ يومًا</li><li>${I.check} ملكك مدى الحياة: مرة واحدة، بكل التحديثات، من غير اشتراك ولا إعلانات</li></ul>`;
  if (PLAY.on) return `${head('افتح الرحلة كاملة', '', 'more')}
  <section class="card pay big"><div class="mark sm">مِداد</div>${feats}
    <div class="price"><b>${PLAY.price || '…'}</b><span>دفعة واحدة عبر Google Play</span></div>
    <button class="btn wide" data-act="buyplay">اشترِ الرحلة الكاملة</button>
    <button class="lnk" data-act="restoreplay">اشتريته قبل كده؟ استرجع الشراء</button></section>`;
  const msg = `السلام عليكم، عايز أشتري كود تطبيق مداد (الرحلة الكاملة) 📱`;
  return `${head('افتح الرحلة كاملة', '', 'more')}
  <section class="card pay big"><div class="mark sm">مِداد</div>${feats}
    <div class="price"><b>${priceTxt()}</b><span>${IN_EG ? `مرة واحدة • خارج مصر $${CFG.PRICE_USD}` : `مرة واحدة • داخل مصر ${CFG.PRICE} ج`}</span></div>
    <a class="btn wide wa" href="https://wa.me/${CFG.WA}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${I.wa} اشترِ الكود عبر واتساب</a>
    <p class="muted small center">${IN_EG ? 'ادفع بفودافون كاش أو إنستاباي، ويصلك كود التفعيل خلال دقائق.' : 'نرسل لك طريقة الدفع (PayPal أو تحويل)، ويصلك الكود خلال دقائق.'}</p>
  </section>
  <section class="card"><h3 class="h3">عندك كود تفعيل؟</h3>
    <p class="muted small">الكود ملكك مدى الحياة: لو مسحت التطبيق ونزّلته تاني، أو غيّرت موبايلك، اكتب نفس الكود (أو افتح لينك رسالة التفعيل) وهيشتغل تاني. محتاج إنترنت وقت التفعيل بس.</p>
    <input class="ln code" id="codeIn" value="${esc(code)}" placeholder="MDD-XXXXX-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" dir="ltr">
    <button class="btn wide" data-act="redeem">فعّل</button></section>`;
};

V.expired = () => trial.needNet && Date.now() - trial.first < TRIAL_DAYS * DAY ? `${head('محتاجين إنترنت مرة واحدة', '')}
  <section class="card pay big"><div class="lockic">${I.lock}</div>
    <h2 class="h">وصّل الموبايل بالإنترنت لحظة</h2>
    <p>عشان نكمّل أيام التجربة المجانية، التطبيق محتاج يتصل بالإنترنت مرة واحدة بس. بعدها يشتغل عادي من غير نت.</p>
    <button class="btn wide" data-act="retrynet">اتصلت — جرّب تاني</button>
    <a class="lnk" href="#/unlock">أو افتح الرحلة كاملة</a></section>` : `${head('انتهت التجربة المجانية', '')}
  <section class="card pay big"><div class="lockic">${I.lock}</div>
    <h2 class="h">انتهت أيام التجربة السبعة</h2>
    <p>كل ما كتبته محفوظ على جهازك، وسيرجع لك كما هو بمجرد أن تفتح الرحلة الكاملة.</p>
    <div class="price"><b>${priceTxt()}</b><span>مرة واحدة • بدون اشتراك</span></div>
    <a class="btn wide" href="#/unlock">افتح الرحلة كاملة</a>
    <a class="lnk" href="#/more">الإعدادات والنسخة الاحتياطية</a></section>
  <p class="muted small center">اشتريت الكود قبل كده؟ افتح لينك رسالة التفعيل أو اكتب الكود في «افتح الرحلة كاملة» — بيشتغل تاني على موبايلك.<br>
  أول مرة تستخدم مِداد على الموبايل ده؟ <a href="https://wa.me/${CFG.WA}?text=${encodeURIComponent('السلام عليكم، التطبيق بيقول التجربة خلصت وأنا لسه منزّله أول مرة')}" target="_blank" rel="noopener">كلّمنا</a> ونحلّها فورًا.</p>`;

const IN_EG = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone === 'Africa/Cairo'; } catch (e) { return true; } })();
const priceTxt = () => PLAY.on ? (PLAY.price || '…') : IN_EG ? `${CFG.PRICE} ج` : `$${CFG.PRICE_USD}`;

/* ============ التفعيل ============ */
// (١) كود + جهاز: السيرفر يربط الكود بأول جهاز يفعّله، ويرجّع توقيعًا لا يصلح إلا لهذا الجهاز.
// (٢) Google Play: الشراء مربوط بحساب جوجل، ويُتحقق منه كل مرة يفتح فيها التطبيق.
const PLAY = { on: false, svc: null, price: '' };
const DEV_KEY = 'midad.device';
function deviceId() {
  let id = localStorage.getItem(DEV_KEY);
  if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('')); localStorage.setItem(DEV_KEY, id); }
  return id;
}
// معرّف الجهاز محفوظ في مكانين، لو واحد اتمسح يرجع من التاني
async function restoreDevice() {
  const ls = localStorage.getItem(DEV_KEY), db = await idb(false, null, 'dev');
  if (!ls && db) localStorage.setItem(DEV_KEY, db);
  const id = deviceId(); if (db !== id) await idb(true, id, 'dev');
}
// MDD = الرحلة الأساسية • MDR = رحلة رمضان
function normCode(s) { let c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); const pre = /^MDR/.test(c) && c.length === 13 ? 'MDR' : 'MDD'; c = c.replace(/^MD[DR]/, ''); return c.length === 10 ? `${pre}-${c.slice(0, 5)}-${c.slice(5)}` : null; }
const isRamCode = c => /^MDR-/.test(c || '');
let pubKey;
async function verifyToken(code, sig) {
  try {
    pubKey = pubKey || await crypto.subtle.importKey('spki', Uint8Array.from(atob(CFG.PUBKEY), c => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pubKey, Uint8Array.from(atob(sig), c => c.charCodeAt(0)), new TextEncoder().encode(`midad|${code}|${deviceId()}`));
  } catch (e) { return false; }
}
async function initPlay() {
  if (!('getDigitalGoodsService' in window)) return;
  try {
    PLAY.svc = await window.getDigitalGoodsService('https://play.google.com/billing');
    if (!PLAY.svc) return;
    PLAY.on = true;
    const [d] = await PLAY.svc.getDetails([CFG.PLAY_SKU]);
    if (d) PLAY.price = new Intl.NumberFormat('ar-EG-u-nu-latn', { style: 'currency', currency: d.price.currency }).format(d.price.value);
  } catch (e) { PLAY.on = !!PLAY.svc; }
}
async function playOwned(sku = CFG.PLAY_SKU) {
  try { const ps = await PLAY.svc.listPurchases(); return ps.some(p => p.itemId === sku); } catch (e) { return null; }
}
async function checkLicense() {
  LIC = false; const L = S.license;
  if (PLAY.on) {
    const owned = await playOwned();
    if (owned === true) { S.license = { play: true, at: L?.at || Date.now(), chk: Date.now() }; LIC = true; }
    else if (owned === null && L?.play && Date.now() - (L.chk || 0) < 14 * DAY) LIC = true;   // بدون إنترنت: مهلة ١٤ يوم من آخر تحقق
    else if (L?.play) S.license = null;
  } else if (L?.play) S.license = null;                 // شراء جوجل بلاي لا يعمل خارج التطبيق
  if (!LIC && S.license?.code) LIC = await verifyToken(S.license.code, S.license.sig || '');
  // الكود محفوظ بس التوقيع مش لجهازك ده (نسخة احتياطية على موبايل جديد، أو التخزين اتمسح) ← نفعّله تاني لوحده
  if (!LIC && S.license?.code && !S.license.play && Date.now() - (S.license.tr || 0) > 6 * 3600e3) { S.license.tr = Date.now(); const r = await activate(S.license.code); if (r.ok) LIC = true; }
  if (!LIC && S.license && !S.license.play && !S.license.code) S.license = null;
  if (LIC && S.license?.code) idb(true, S.license.code, 'code');
  // رحلة رمضان: نفس الفكرة بكود أو بشراء جوجل بلاي منفصل
  RAM = false; const A = S.addons.ramadan;
  if (PLAY.on) {
    const own = await playOwned(CFG.PLAY_SKU_RAM);
    if (own === true) { S.addons.ramadan = { play: true, at: A?.at || Date.now(), chk: Date.now() }; RAM = true; }
    else if (own === null && A?.play && Date.now() - (A.chk || 0) < 14 * DAY) RAM = true;
  }
  if (!RAM && A?.code) RAM = await verifyToken(A.code, A.sig || '');
  if (!RAM && A?.code && Date.now() - (A.tr || 0) > 6 * 3600e3) { A.tr = Date.now(); const r = await activate(A.code); if (r.ok) RAM = true; }
  if (RAM && A?.code) idb(true, A.code, 'rcode');
  save(true);
}
// الكود بيتحفظ كمان في مكان تاني على الجهاز، عشان لو بيانات التطبيق اتمسحت نرجّع التفعيل لوحده
async function restoreCode() {
  if (!S.license) { const c = await idb(false, null, 'code'); if (c && normCode(c)) S.license = { code: normCode(c), sig: '', at: Date.now() }; }
  if (!S.addons.ramadan) { const r = await idb(false, null, 'rcode'); if (r && normCode(r)) S.addons.ramadan = { code: normCode(r), sig: '', at: Date.now() }; }
}
async function activate(c) {
  let r;
  try { r = await api({ code: c, device: deviceId(), fp: await fingerprint(), ua: navigator.userAgent.slice(0, 120) }, 15000); }
  catch (e) { return { ok: false, err: 'net' }; }
  if (!r || !r.ok) return r || { ok: false };
  if (!(await verifyToken(c, r.sig))) return { ok: false, err: 'badsig' };
  if (isRamCode(c)) { S.addons.ramadan = { code: c, sig: r.sig, at: Date.now() }; RAM = true; idb(true, c, 'rcode'); }
  else { S.license = { code: c, sig: r.sig, at: Date.now() }; LIC = true; idb(true, c, 'code'); }
  save(true);
  return { ok: true, ram: isRamCode(c) };
}
async function buyPlay(sku = CFG.PLAY_SKU) {
  try {
    const req = new PaymentRequest([{ supportedMethods: 'https://play.google.com/billing', data: { sku } }], { total: { label: 'مداد', amount: { currency: 'EGP', value: '0' } } });
    const res = await req.show(); await res.complete('success');
    await checkLicense(); rerender();
    toast((sku === CFG.PLAY_SKU ? licensed() : RAM) ? 'تم الشراء — بارك الله لك' : 'جارٍ تأكيد الشراء… أعد فتح التطبيق بعد قليل');
  } catch (e) { if (e && e.name !== 'AbortError') toast('لم يكتمل الشراء'); }
}
const ERR = {
  invalid: 'الكود غير صحيح — راجعه أو تواصل معنا',
  notsold: 'الكود لم يُفعَّل من فريق مِداد بعد — تواصل معنا على واتساب',
  used: 'الكود ده اتنقل على أجهزة كتير — كلّمنا على واتساب ونرجّعهولك فورًا',
  blocked: 'الكود موقوف — تواصل مع فريق مِداد',
  busy: 'السيرفر مشغول، جرّب بعد دقيقة',
  server: 'حصلت مشكلة عندنا — كودك سليم، جرّب بعد شوية أو تواصل معنا'
};

/* ============ المحرّك ============ */
const view = $('#view');
let lastRoute = '';
function route() {
  const raw = location.hash.replace(/^#\/?/, '') || (S.onboarded ? 'today' : 'start/0');
  const [path, q] = raw.split('?'); const [name, arg] = path.split('/');
  if (!S.onboarded && !['start', 'unlock', 'ramadan', 'expired', 'more'].includes(name)) { location.replace('#/start/0'); return; }
  if (name === 'expired' && (LIC || !trial.expired)) { location.replace(S.onboarded ? '#/today' : '#/start/0'); return; }
  if (!LIC && trial.expired && !['unlock', 'more', 'expired', 'ramadan'].includes(name)) { location.replace('#/expired'); return; }
  const fn = Object.prototype.hasOwnProperty.call(V, name) ? V[name] : V.today;
  const same = raw === lastRoute, y = scrollY;
  view.innerHTML = fn(arg, q);
  document.body.dataset.route = name;
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.r === name || (name === 'day' && a.dataset.r === 'today') || (['week', 'month', 'monthrev', 'final', 'letter', 'rewards'].includes(name) && a.dataset.r === 'journey') || (['unlock', 'habits'].includes(name) && a.dataset.r === 'more') || (name === 'ramadan' && a.dataset.r === 'journey')));
  view.querySelectorAll('textarea').forEach(grow);
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => view.querySelectorAll('textarea').forEach(grow));
  if (name === 'start' && STEPS[+arg || 0] === 'pact') initSig();
  scrollTo(0, same ? y : 0); lastRoute = raw;
  if (name === 'unlock' && !LIC && !route.auto && new URLSearchParams(q || '').get('c')) { route.auto = true; setTimeout(redeem, 400); }
}
function grow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
const rerender = () => { lastRoute = location.hash.replace(/^#\/?/, ''); route(); };

document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'niyQ' || el.id === 'ideaQ') {      // بحث فوري من غير إعادة رسم
    const q = el.value.trim();
    if (el.id === 'niyQ') view.querySelectorAll('.bank').forEach(c => { let any = 0; c.querySelectorAll('.chip').forEach(ch => { const ok = !q || ch.textContent.includes(q); ch.hidden = !ok; any += ok; }); c.hidden = !any; });
    else view.querySelectorAll('.ideas .idea').forEach(c => { c.hidden = !!q && !c.textContent.includes(q); });
    return;
  }
  if (el.dataset.bind) {
    set(el.dataset.bind, el.value); save();
    if (el.tagName === 'TEXTAREA') grow(el);
    if (el.dataset.bind === 'profile.method') $('#ptPreview') && ($('#ptPreview').innerHTML = prayerStrip(new Date(), true));
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'citySel') { if (el.value === 'موقعي الحالي') return; const c = M.cities[+el.value]; S.profile.city = +el.value; S.profile.lat = null; S.profile.lng = null; S.profile.method = c[3]; save(); rerender(); }
  if (el.dataset.bind === 'profile.start') { save(true); }
  if (el.id === 'importF' && el.files[0]) importFile(el.files[0]);
});
document.addEventListener('click', async e => {
  const tg = e.target.closest('#newTag [data-tg]');
  if (tg) { tg.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === tg)); return; }
  const t = e.target.closest('[data-toggle],[data-pick],[data-add],[data-del],[data-act],[data-go]');
  if (!t) return;
  if (t.dataset.toggle) { const p = t.dataset.toggle; set(p, !get(p)); t.classList.toggle('on', !!get(p)); save(); if (/\.(p\.\w+|x\.\d+)\.d$|\.t\.\w+$/.test(p)) { save(true); rerender(); } if (navigator.vibrate && navigator.userActivation?.hasBeenActive && get(p)) navigator.vibrate(8); return; }
  if (t.dataset.pick) { set(t.dataset.pick, t.dataset.val); t.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === t)); save(); return; }
  if (t.dataset.add) { const a = get(t.dataset.add) || []; a.push({ t: '', d: false }); set(t.dataset.add, a); save(); rerender(); const ins = view.querySelectorAll(`[data-bind^="${t.dataset.add}."][data-bind$=".t"]`); ins[ins.length - 1]?.focus(); return; }
  if (t.dataset.del) { const a = get(t.dataset.del) || []; a.splice(+t.dataset.i, 1); save(); rerender(); return; }
  if (t.dataset.go) {
    if (t.dataset.go === 'finish') { if (!S.profile.start) S.profile.start = iso(today0()); const first = !S.onboarded; S.onboarded = true; save(true); location.hash = first ? '#/today' : '#/journey'; if (first) toast('بسم الله… رحلتك بدأت'); return; }
    if (location.hash.includes('start/3') && S.why.letter && !S.why.sealed) { S.why.sealed = true; save(); }
    if (location.hash.includes('start/4') && !S.profile.start) { S.profile.start = iso(today0()); save(); }
    location.hash = '#/' + t.dataset.go; return;
  }
  const a = t.dataset.act;
  if (a === 'done') {
    const n = +t.dataset.n, k = 'days.d' + n + '.done'; const nv = !get(k); set(k, nv);
    set('days.d' + n + '.doneAt', nv ? iso(today0()) : '');   // تاريخ الصفحة = يوم ما خلّصتها
    save(true); rerender(); if (nv) celebrate(n); else checkBadges(true);
  }
  if (a === 'seal') { if (!S.why.letter?.trim()) return toast('اكتب رسالتك أولًا'); S.why.sealed = true; save(); rerender(); toast('خُتمت الرسالة ✉️'); }
  if (a === 'unseal') { if (confirm('ستُمسح الرسالة المختومة وتكتب رسالة جديدة. متأكد؟')) { S.why.letter = ''; S.why.sealed = false; save(); rerender(); } }
  if (a === 'bank') openBank(t.dataset.target);
  if (a === 'niy') niyAction(t.dataset.t);
  if (a === 'niynew') niyEditor(t.dataset.k);
  if (a === 'niydel') { const arr = S.niy[t.dataset.k], x = arr[+t.dataset.i]; if (x && confirm(`تشيل «${x.t}»؟`)) { arr.splice(+t.dataset.i, 1); save(true); rerender(); } }
  if (a === 'niyup') { const i = +t.dataset.i, f = S.niy.fixed; if (i > 0) { [f[i - 1], f[i]] = [f[i], f[i - 1]]; save(true); rerender(); } }
  if (a === 'qset') quranSheet();
  if (a === 'qp') { const p = `days.d${t.dataset.n}.qp`; set(p, Math.max(0, +(get(p) || 0) + +t.dataset.d)); save(true); rerender(); }
  if (a === 'addidea') { const ta = $('#newIdea'); if (!ta.value.trim()) return ta.focus(); const tag = $('#newTag .chip.on')?.dataset.tg || 'idea'; S.ideas.unshift({ id: uid(), t: ta.value.trim(), at: Date.now(), tag }); save(true); rerender(); toast('حُفظت الفكرة'); }
  if (a === 'editidea') ideaEditor(t.dataset.id);
  if (a === 'ifilter') { ideaFilter = t.dataset.f; rerender(); }
  if (a === 'sharecard') shareCard();
  if (a === 'theme') { S.settings.theme = t.dataset.v; save(); applyTheme(); rerender(); }
  if (a === 'geo') geo();
  if (a === 'export') exportData();
  if (a === 'install') install();
  if (a === 'share') share();
  if (a === 'redeem') redeem();
  if (a === 'retrynet') { t.disabled = true; await initTrial(true); rerender(); if (trial.needNet) toast('لسه مفيش اتصال — اتأكد من النت وجرّب تاني'); }
  if (a === 'buyplay') buyPlay();
  if (a === 'buyram') buyPlay(CFG.PLAY_SKU_RAM);
  if (a === 'ramk') { S.ram.khatma = +t.dataset.k; save(true); rerender(); }
  if (a === 'rqp') { const p = `ram.days.d${t.dataset.n}.qp`; set(p, Math.max(0, +(get(p) || 0) + +t.dataset.d)); save(true); rerender(); }
  if (a === 'ramdone') { const n = +t.dataset.n, k = `ram.days.d${n}.done`, nv = !get(k); set(k, nv); save(true); rerender(); if (nv) toast(n === 30 ? 'أتممت رحلة رمضان — تقبّل الله منا ومنك 🌙' : `أتممت يوم ${n} من رمضان — تقبّل الله`); }
  if (a === 'restoreplay') { await checkLicense(); rerender(); toast(licensed() ? 'تم استرجاع الشراء' : 'لا يوجد شراء على حساب جوجل هذا'); }
  if (a === 'newjourney') newJourney();
  if (a === 'quickadd') quickAdd(+t.dataset.n, t.dataset.cur);
  if (a === 'addhabit') habitSheet();
  if (a === 'delhabit') { const h = S.habits[+t.dataset.i]; if (h && confirm(`تشيل عادة «${h.name}»؟ (اللي اتسجّل في الأيام اللي فاتت هيفضل محسوب في نقطك)`)) { S.habits.splice(+t.dataset.i, 1); save(true); rerender(); } }
  if (a === 'togglebase') { const k = t.dataset.k, h = S.hiddenHabits = S.hiddenHabits || []; const i = h.indexOf(k); i < 0 ? h.push(k) : h.splice(i, 1); save(); t.classList.toggle('on', i >= 0); }
});

function addNiyya(x, target) {
  const p = target || `days.d${todayN()}.niyya`; const cur = (get(p) || '').trim();
  set(p, cur ? (cur.replace(/[.،]$/, '') + '، ' + x) : x); save();
}
function openBank(target) {
  const sh = $('#sheet');
  const grp = (title, arr) => arr.length ? `<p class="sh-t">${title}</p><div class="chips">${arr.map(x => `<button class="chip" data-sb="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : '';
  sh.innerHTML = `<div class="sheetin"><div class="grab"></div><h3 class="h3">اختر نيتك</h3>
    <div class="nyw"><input class="ln" id="sbNew" maxlength="90" placeholder="أو اكتب نية جديدة…" enterkeyhint="done"><button class="btn" id="sbAdd">أضف</button></div>
    <label class="chk"><input type="checkbox" id="sbSave"> احفظها كمان في «نياتي»</label>
    ${grp('✍️ نياتي المحفوظة', S.niy.mine.map(x => x.t))}${M.bank.map(c => grp(c.t, c.i)).join('')}<button class="btn wide" data-close>تم</button></div>`;
  sh.classList.add('open');
  const put = x => { addNiyya(x, target); const ta = view.querySelector(`[data-bind="${target}"]`); if (ta) { ta.value = get(target); grow(ta); } };
  const addNew = () => { const x = $('#sbNew').value.replace(/\s+/g, ' ').trim(); if (!x) return $('#sbNew').focus(); put(x); if ($('#sbSave').checked) { pushNiy('mine', x); save(true); } $('#sbNew').value = ''; toast('أُضيفت إلى نية اليوم'); };
  $('#sbNew').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addNew(); } };
  sh.onclick = e => {
    if (e.target.id === 'sbAdd') return addNew();
    const b = e.target.closest('[data-sb]');
    if (b) { put(b.dataset.sb); b.classList.add('on'); return; }
    if (e.target === sh || e.target.closest('[data-close]')) sh.classList.remove('open');
  };
}
/* بطاقة إنجاز: صورة جاهزة للمشاركة (ستوري واتساب/إنستجرام) — تقدّمك من غير ما تكشف أي حاجة كتبتها */
async function shareCard() {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), st = stats(), dc = doneCount(), lv = level(st.pts);
  const F = (w, s) => `${w} ${s}px "Noto Kufi Arabic","Geeza Pro","IBM Plex Sans Arabic",sans-serif`;
  const g = x.createRadialGradient(W * .5, H * .38, 80, W * .5, H * .5, H * .8); g.addColorStop(0, '#185448'); g.addColorStop(1, '#0d3029');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(219,160,87,.35)'; x.lineWidth = 3; x.strokeRect(40, 40, W - 80, H - 80);
  x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillStyle = '#f0edda'; x.font = F(700, 64); x.fillText('مِداد', W / 2, 270);
  x.fillStyle = '#e8aa20'; x.font = F(600, 34); x.fillText(S.profile.name ? `رحلة ${S.profile.name}` : 'رحلة الـ٦٠ يومًا', W / 2, 330);
  // حلقة التقدّم
  const cx = W / 2, cy = 610, R = 200;
  x.lineCap = 'round'; x.lineWidth = 30; x.strokeStyle = 'rgba(240,237,218,.13)'; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = '#e8aa20'; x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(.01, dc / 60)); x.stroke();
  x.fillStyle = '#f0edda'; x.font = F(800, 150); x.fillText(String(dc), cx, cy + 45);
  x.font = F(500, 38); x.fillStyle = 'rgba(240,237,218,.8)'; x.fillText('يومًا من ٦٠', cx, cy + 110);
  const boxes = [[String(st.best), 'أطول سلسلة'], [String(st.pts), 'قطرة مداد'], [S.quran.goal ? String(quranRead()) : String(BADGES.filter(b => b[3](st)).length), S.quran.goal ? 'صفحة قرآن' : 'وسام']];
  boxes.forEach((b, i) => { const bx = 210 + i * 330; x.fillStyle = 'rgba(240,237,218,.08)'; x.beginPath(); x.roundRect(bx - 140, 900, 280, 170, 28); x.fill();
    x.fillStyle = '#e8aa20'; x.font = F(800, 70); x.fillText(b[0], bx, 990); x.fillStyle = 'rgba(240,237,218,.85)'; x.font = F(500, 32); x.fillText(b[1], bx, 1040); });
  x.fillStyle = '#f0edda'; x.font = F(700, 40); x.fillText(`المستوى: ${lv.name}`, W / 2, 1150);
  x.fillStyle = 'rgba(240,237,218,.7)'; x.font = F(500, 30); x.fillText('رتّب يومك على مواقيت الصلاة… مش على الساعة', W / 2, 1230);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'midad.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: 'رحلتي مع مِداد ✨ ' + CFG.APP_URL }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'midad-progress.png'; document.body.appendChild(a); a.click(); a.remove(); toast('اتحفظت الصورة');
}
function celebrate(n) {
  const m = $('#modal'); const q = M.quotes[n % M.quotes.length];
  const msg = n === 60 ? 'أتممت الرحلة كاملة! الحمد لله الذي بنعمته تتم الصالحات.' : isRest(n) ? `أتممت الأسبوع ${n / 7}. استرح… ثم واصل.` : `أتممت اليوم ${n} من ٦٠`;
  m.innerHTML = `<div class="mbox"><div class="burst">${I.star}</div><h2>${msg}</h2><p>${q[0]} ${q[1]}</p><div class="cel"><span>${I.drop} +${dayPoints(n)} قطرة اليوم</span>${streak() > 1 ? `<span>🔥 ${streak()} أيام متتالية</span>` : ''}</div><button class="btn wide" data-mclose>الحمد لله</button>${n % 7 === 0 || n === 1 || n === 30 || n === 60 ? '<button class="lnk" data-act="sharecard">📸 شارك إنجازك كصورة</button>' : ''}</div>`;
  m.classList.add('open'); m.onclick = e => { if (e.target === m || e.target.closest('[data-mclose]')) { m.classList.remove('open'); if (n === 60) location.hash = '#/final/1'; setTimeout(() => checkBadges(), 300); } };
}
function geo() {
  if (!navigator.geolocation) return toast('الموقع غير متاح على هذا الجهاز');
  toast('جارٍ تحديد موقعك…');
  navigator.geolocation.getCurrentPosition(p => {
    S.profile.lat = +p.coords.latitude.toFixed(4); S.profile.lng = +p.coords.longitude.toFixed(4);
    // أقرب مدينة لتحديد طريقة الحساب
    let best = 0, bd = 1e9; M.cities.forEach((c, i) => { const d = (c[1] - S.profile.lat) ** 2 + (c[2] - S.profile.lng) ** 2; if (d < bd) { bd = d; best = i; } });
    S.profile.method = M.cities[best][3]; S.profile.cityName = bd < 1 ? 'قرب ' + M.cities[best][0] : '';
    save(); rerender(); toast('تم ضبط المواقيت على موقعك');
  }, () => toast('لم نتمكن من الوصول لموقعك — اختر المدينة من القائمة'), { timeout: 12000 });
}
function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `midad-backup-${iso(new Date())}.json`;
  document.body.appendChild(a); a.click(); a.remove(); toast('تم تنزيل النسخة الاحتياطية');
}
function cleanImport(d) {
  const out = blank();
  for (const k of Object.keys(out)) {
    if (k === 'license' || !(k in d)) continue;
    const x = d[k];
    if (Array.isArray(out[k]) ? Array.isArray(x) : (typeof x === typeof out[k] && x !== null)) out[k] = x;
  }
  if (out.pact && out.pact.sig && !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(out.pact.sig)) out.pact.sig = '';
  return out;
}
function importFile(f) {
  if (f.size > 5e6) return toast('الملف كبير جدًا');
  const r = new FileReader();
  r.onload = async () => {
    try {
      const d = JSON.parse(r.result, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
      if (!d || typeof d.days !== 'object') throw 0;
      if (!confirm('سيتم استبدال بياناتك الحالية بالنسخة الاحتياطية. متابعة؟')) return;
      const lic = S.license; S = cleanImport(d);
      // التوقيع خاص بالجهاز، لكن الكود بينتقل مع النسخة ويتفعّل تاني لوحده على الموبايل الجديد
      const bc = d.license && typeof d.license.code === 'string' && normCode(d.license.code);
      S.license = lic || (bc ? { code: bc, sig: '', at: Date.now() } : null);
      await checkLicense(); applyTheme(); rerender(); toast('تم الاسترجاع');
    } catch (e) { toast('الملف غير صالح'); }
  };
  r.readAsText(f);
}
async function redeem() {
  const c = normCode($('#codeIn').value);
  if (!c) return toast('الكود غير مكتمل — شكله: MDD-XXXXX-XXXXX');
  if (!CFG.ACTIVATE_URL) return toast('التفعيل غير متاح حاليًا — تواصل مع فريق مِداد');
  if (!navigator.onLine) return toast('التفعيل يحتاج إنترنت مرة واحدة فقط');
  const btn = view.querySelector('[data-act="redeem"]'); btn.disabled = true; btn.textContent = 'جارٍ التفعيل…';
  const r = await activate(c);
  btn.disabled = false; btn.textContent = 'فعّل';
  if (!r.ok) return toast(r.err === 'badsig' ? 'رد غير صالح من السيرفر — تواصل معنا' : ERR[r.err] || 'تعذّر الاتصال — تأكد من الإنترنت وحاول تاني');
  if (r.ram) { toast('اتفتحت رحلة رمضان — تقبّل الله منك 🌙'); return location.replace('#/ramadan'); }
  toast('تم التفعيل — مِداد بقى بتاعك مدى الحياة، بارك الله لك');
  location.replace(S.onboarded ? '#/today' : '#/start/0');
}
function newJourney() {
  if (!LIC) return toast('الرحلة الجديدة متاحة بعد تفعيل الرحلة الكاملة');
  if (!confirm('ستبدأ رحلة جديدة من اليوم الأول، وتُمسح صفحات الأيام والأسابيع والشهور والختام. (الأفكار والاسم والتفعيل تبقى.) يفضّل أن تحفظ نسخة احتياطية أولًا. متابعة؟')) return;
  Object.assign(S, { days: {}, weeks: {}, months: {}, final: {}, keys: [], why: {}, future: { goals: ['', '', ''] }, onboarded: false });
  S.profile.start = ''; save(true); location.hash = '#/start/0';
}
async function share() {
  const data = { title: 'مِداد', text: 'مِداد — رتّب يومك على مواقيت الصلاة، مش على الساعة. رحلة ٦٠ يومًا: وعي… عبادة… إنتاج.', url: location.origin + location.pathname };
  if (navigator.share) { try { await navigator.share(data); } catch (e) {} }
  else { try { await navigator.clipboard.writeText(data.text + ' ' + data.url); toast('تم نسخ الرابط'); } catch (e) { toast(data.url); } }
}
let deferredInstall = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });
addEventListener('appinstalled', () => { deferredInstall = null; try { localStorage.setItem('midad.inst', JSON.stringify({ done: 1 })); } catch (e) {} $('#sheet').classList.remove('open'); toast('مِداد نزل على موبايلك ✨ هتلاقيه وسط تطبيقاتك'); });
/* رسالة «نزّل مِداد على موبايلك»: بتظهر أول ما يفتح من المتصفح على الموبايل.
   ما بتظهرش جوه التطبيق المثبّت ولا نسخة جوجل بلاي. لو قال «بعدين» ترجع بعد ٣ أيام، ٣ مرات بالكتير. */
async function installHint() {
  const ua = navigator.userAgent, ios = osKind() === 'ios', droid = osKind() === 'android';
  if ((!ios && !droid) || (!LIC && trial.expired)) return;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone || PLAY.on || document.referrer.startsWith('android-app://' + CFG.PLAY_PACKAGE)) return;
  let h = {}; try { h = JSON.parse(localStorage.getItem('midad.inst')) || {}; } catch (e) {}
  if (h.done || h.n >= 3 || Date.now() - (h.at || 0) < 3 * DAY) return;
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|musical_ly|Bytedance|TikTok|Telegram|; wv\)/i.test(ua);   // متصفح جوه فيسبوك وأخواته: ما بيثبّتش
  for (let i = 0; i < 8 && droid && !inApp && !deferredInstall; i++) await new Promise(res => setTimeout(res, 500));   // نستنى زر التثبيت بتاع كروم
  const sh = $('#sheet');
  if (/^#\/unlock/.test(location.hash) || document.querySelector('.sheet.open,.modal.open') || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '')) return;
  const steps = a => `<ol class="ihs">${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
  let how, go = '';
  if (inApp) {
    how = `<p class="pr">إنت فاتح مِداد من جوه تطبيق تاني. افتحه في ${ios ? 'Safari' : 'Chrome'} الأول، وبعدها نزّله.</p>`;
    if (droid) go = `<a class="btn wide" id="ihGo" href="intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;end">افتحه في Chrome</a>`;
    else how += steps(['اضغط زر القائمة (•••) في الشاشة دي', 'اختر «فتح في المتصفح»']);
  } else if (ios) how = steps(['اضغط زر المشاركة <svg class="shr" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg> في المتصفح', 'انزل واختر «إضافة إلى الشاشة الرئيسية»', 'اضغط «إضافة»، وافتح مِداد من الأيقونة'])
      + (S.onboarded ? '<p class="muted small">على الآيفون، النسخة اللي على الشاشة الرئيسية بتبدأ فاضية. احفظ نسخة احتياطية الأول من «المزيد» عشان تنقل اللي كتبته.</p>' : '');
  else if (deferredInstall) { how = ''; go = '<button class="btn wide" id="ihGo">نزّله على موبايلي</button>'; }
  else how = steps(['افتح قائمة المتصفح (⋮)', 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»']);
  sh.innerHTML = `<div class="sheetin inst"><div class="grab"></div>
    <div class="ihh"><img src="icons/icon-192.png?v=${CFG.VERSION}" alt="" width="64" height="64"><div><h3 class="h3">نزّل مِداد على موبايلك</h3><p>يفتح من أيقونته زي أي تطبيق، ويشتغل من غير إنترنت.</p></div></div>
    ${how}${go}<button class="btn ghost wide" id="ihNo">${go ? 'بعدين' : 'تمام'}</button></div>`;
  try { localStorage.setItem('midad.inst', JSON.stringify({ n: (h.n || 0) + 1, at: Date.now() })); } catch (e) {}
  const close = () => sh.classList.remove('open');
  sh.onclick = e => { if (e.target === sh || e.target.closest('#ihNo')) close(); };
  if (go && !inApp) $('#ihGo').onclick = () => { close(); install(); };
  sh.classList.add('open');
}
function install() {
  if (matchMedia('(display-mode: standalone)').matches) return toast('مِداد مثبّت بالفعل على جهازك');
  if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; return; }
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), mac = /Macintosh/.test(navigator.userAgent) && !('ontouchend' in document);
  const m = $('#modal');
  const how = ios ? 'من Safari: اضغط زر المشاركة <b>⬆︎</b> ثم «إضافة إلى الشاشة الرئيسية».'
    : mac ? 'من Safari: قائمة «ملف» ← «إضافة إلى Dock». ومن Chrome: زر التثبيت في شريط العنوان.'
    : 'من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';
  m.innerHTML = `<div class="mbox"><h2>ثبّت مِداد</h2><p>${how}</p><button class="btn wide" data-mclose>تمام</button></div>`;
  m.classList.add('open'); m.onclick = e => { if (e.target === m || e.target.closest('[data-mclose]')) m.classList.remove('open'); };
}
function applyTheme() { document.documentElement.style.colorScheme = S.settings.theme === 'auto' ? 'light dark' : S.settings.theme; }

function quickAdd(n, cur) {
  const sh = $('#sheet'), P = `days.d${n}`;
  let per = cur;
  const chips = () => [...M.periods.map(p => [p.k, p.t]), ['any', 'في أي وقت']].map(p => `<button class="chip ${p[0] === per ? 'on' : ''}" data-per="${p[0]}">${p[1]}</button>`).join('');
  sh.innerHTML = `<div class="sheetin"><div class="grab"></div><h3 class="h3">مهمة جديدة — اليوم ${n}</h3>
    <input class="ln big" id="qaT" placeholder="مثلًا: مراجعة سورة الملك" enterkeyhint="done" autocomplete="off">
    <p class="sh-t">في أي فترة؟</p><div class="chips" id="qaP">${chips()}</div>
    <button class="chip" id="qaM">★ اجعلها أهم مهمة في الفترة</button>
    <button class="btn wide" id="qaGo">أضف</button></div>`;
  sh.classList.add('open'); setTimeout(() => $('#qaT').focus(), 250);
  let main = false;
  const add = () => {
    const txt = $('#qaT').value.trim(); if (!txt) return $('#qaT').focus();
    if (per === 'any') { const a = get(P + '.x') || []; a.push({ t: txt, d: false }); set(P + '.x', a); }
    else if (main || !get(`${P}.p.${per}.m`)) { const old = get(`${P}.p.${per}.m`); set(`${P}.p.${per}.m`, txt); set(`${P}.p.${per}.d`, false);
      if (old) { const a = get(`${P}.p.${per}.x`) || []; a.unshift({ t: old, d: false }); set(`${P}.p.${per}.x`, a); } }
    else { const a = get(`${P}.p.${per}.x`) || []; a.push({ t: txt, d: false }); set(`${P}.p.${per}.x`, a); }
    save(); sh.classList.remove('open'); rerender(); toast('أُضيفت المهمة');
  };
  sh.onclick = e => {
    const c = e.target.closest('[data-per]'); if (c) { per = c.dataset.per; $('#qaP').innerHTML = chips(); return; }
    if (e.target.id === 'qaM') { main = !main; e.target.classList.toggle('on', main); return; }
    if (e.target.id === 'qaGo') return add();
    if (e.target === sh) sh.classList.remove('open');
  };
  $('#qaT').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
}
// السحب يمين/شمال للتنقل بين الأيام
let sx = null, sy = 0;
document.addEventListener('touchstart', e => { const r = document.body.dataset.route; if (!['today', 'day'].includes(r) || e.target.closest('.hscroll,input,textarea,.sheet,.modal')) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
document.addEventListener('touchend', e => {
  if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
  if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
  const cur = document.body.dataset.route === 'today' ? todayN() : +(location.hash.split('/')[2] || 1);
  const n = cur + (dx > 0 ? 1 : -1); if (n >= 1 && n <= 60) location.hash = '#/day/' + n;
}, { passive: true });
// Enter في خانة مهمة = مهمة جديدة في نفس الفترة
document.addEventListener('keydown', e => {
  const el = e.target; if (e.key !== 'Enter' || el.tagName !== 'INPUT' || !el.closest('.task')) return;
  e.preventDefault(); const add = el.closest('.tlb, .card')?.querySelector('[data-add]'); if (add && el.value.trim()) add.click(); else el.blur();
});

/* ============ التوقيع ============ */
function initSig() {
  const c = $('#sig'); if (!c) return; const x = c.getContext('2d');
  const ink = getComputedStyle(document.body).getPropertyValue('--ink').trim() || '#1A1612';
  if (S.pact.sig) { const im = new Image(); im.onload = () => x.drawImage(im, 0, 0); im.src = S.pact.sig; }
  x.lineWidth = 3.2; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = ink;
  let dn = false;
  const pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.onpointerdown = e => { dn = true; c.setPointerCapture(e.pointerId); x.beginPath(); x.moveTo(...pt(e)); };
  c.onpointermove = e => { if (!dn) return; x.lineTo(...pt(e)); x.stroke(); };
  c.onpointerup = () => { dn = false; S.pact.sig = c.toDataURL('image/png'); save(); };
  $('#sigClear').onclick = () => { x.clearRect(0, 0, c.width, c.height); S.pact.sig = ''; save(); };
}

/* ============ تشغيل ============ */
addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ['today', 'day'].includes(document.body.dataset.route)) rerender(); });
// حماية من النسخ: أي نسخة متنقلة لموقع تاني أو محفوظة كملف ما تشتغلش
function officialHost() {
  const h = location.hostname;
  if (location.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(h)) return false;
  if (!CFG.HOSTS.includes(h)) return false;
  return h !== 'kpop7731-netizen.github.io' || location.pathname.startsWith('/madad-website2/app/');
}
(async () => {
  if (!officialHost()) {
    document.body.innerHTML = `<main style="max-width:420px;margin:15vh auto;padding:24px;text-align:center;font-family:system-ui;line-height:1.8">
      <h2>نسخة غير رسمية من مِداد</h2><p>النسخة دي متنقلة من غير إذن. حمّل مِداد الأصلي من هنا:</p>
      <p><a href="${CFG.APP_URL}">${CFG.APP_URL}</a></p></main>`;
    return;
  }
  applyTheme();
  await restoreDevice();
  await restoreCode();
  await initPlay();
  await checkLicense();
  await initTrial();
  fixDoneAt();
  checkBadges(true);
  route();
  initUpdates();
  setTimeout(installHint, 1200);
})();

/* ============ التحديثات ============
   كل ما ترفع نسخة جديدة على الموقع، التطبيق بيجيبها لوحده:
   - عند الفتح: الملفات بتيجي من الشبكة الأول (sw.js).
   - لو التطبيق مفتوح من فترة: بيشيّك على تحديث كل ما يرجع للشاشة، ولو لقى نسخة جديدة يعرض شريط «تحديث». */
function initUpdates() {
  const prev = localStorage.getItem('midad.ver');
  if (prev && prev !== CFG.VERSION) setTimeout(() => toast(`تم تحديث مِداد إلى ${CFG.VERSION} ✨`), 800);
  localStorage.setItem('midad.ver', CFG.VERSION);
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    setInterval(() => reg.update().catch(() => {}), 6 * 3600 * 1000);
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || document.getElementById('updbar')) return;   // أول تثبيت: مفيش داعي
    const b = document.createElement('button');
    b.id = 'updbar'; b.className = 'updbar'; b.textContent = '✨ نسخة جديدة — اضغط للتحديث';
    b.onclick = () => { save(true); location.reload(); };
    document.body.appendChild(b);
  });
}
