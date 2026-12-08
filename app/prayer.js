// © 2026 مِداد | الشاب المسلم — جميع الحقوق محفوظة. يُمنع نسخ هذا الكود أو تعديله أو إعادة نشره أو بيعه بدون إذن كتابي من صاحب مِداد.
// حساب مواقيت الصلاة محليًا (بدون إنترنت) — خوارزمية فلكية معيارية
'use strict';
const Prayer = (() => {
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
  const sin = d => Math.sin(rad(d)), cos = d => Math.cos(rad(d)), tan = d => Math.tan(rad(d));
  const asin = x => deg(Math.asin(x)), acos = x => deg(Math.acos(x)), atan2 = (y, x) => deg(Math.atan2(y, x));
  const acot = x => deg(Math.atan(1 / x));
  const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  const METHODS = {
    eg: { fajr: 19.5, isha: 17.5 },
    uq: { fajr: 18.5, ishaMin: 90 },
    mwl: { fajr: 18, isha: 17 }
  };

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }
  function sun(jd) {
    const D = jd - 2451545.0;
    const g = fix(357.529 + 0.98560028 * D, 360);
    const q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360);
    const e = 23.439 - 0.00000036 * D;
    const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fix(RA, 24) };
  }

  // يرجّع أوقات اليوم كـ Date
  function times(date, lat, lng, method) {
    const cfg = METHODS[method] || METHODS.eg;
    const y = date.getFullYear(), mo = date.getMonth() + 1, d = date.getDate();
    const jd = julian(y, mo, d) - lng / (15 * 24);
    const tz = -new Date(y, mo - 1, d, 12).getTimezoneOffset() / 60;
    const mid = t => fix(12 - sun(jd + t).eqt, 24);
    const angleTime = (angle, t, ccw) => {
      const s = sun(jd + t), noon = mid(t);
      const T = acos((-sin(angle) - sin(s.decl) * sin(lat)) / (cos(s.decl) * cos(lat))) / 15;
      return noon + (ccw ? -T : T);
    };
    const asrTime = t => { const s = sun(jd + t); return angleTime(-acot(1 + tan(Math.abs(lat - s.decl))), t); };
    // تقريب أولي ثم تكرار للدقة
    let r = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
    for (let i = 0; i < 2; i++) {
      const p = k => r[k] / 24;
      r = {
        fajr: angleTime(cfg.fajr, p('fajr'), true),
        sunrise: angleTime(0.833, p('sunrise'), true),
        dhuhr: mid(p('dhuhr')),
        asr: asrTime(p('asr')),
        maghrib: angleTime(0.833, p('maghrib')),
        isha: cfg.ishaMin ? 0 : angleTime(cfg.isha, p('isha'))
      };
      if (cfg.ishaMin) r.isha = r.maghrib + cfg.ishaMin / 60;
    }
    const out = {};
    const adj = { dhuhr: 1 / 60, maghrib: 2 / 60 }; // دقائق احتياط (كالتقويم المصري)
    for (const k in r) {
      const h = r[k] + tz - lng / 15 + (adj[k] || 0);
      const ms = Math.round(h * 3600) * 1000;
      out[k] = new Date(y, mo - 1, d, 0, 0, 0, 0);
      out[k].setTime(out[k].getTime() + ms);
    }
    return out;
  }

  const fmt = dt => dt.toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });

  // الفترة الحالية من فترات مداد الخمس
  function currentPeriod(t, now = new Date()) {
    if (now >= t.isha) return 'isha';
    if (now >= t.maghrib) return 'maghrib';
    if (now >= t.asr) return 'asr';
    if (now >= t.dhuhr) return 'dhuhr';
    if (now >= t.fajr) return 'fajr';
    return 'isha'; // بعد منتصف الليل وقبل الفجر = ما زالت فترة بعد العشاء
  }
  return { times, fmt, currentPeriod };
})();
