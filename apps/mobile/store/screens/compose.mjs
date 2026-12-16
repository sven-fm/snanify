// The ten App Store screenshots, English and Hindi, drawn as showcase panels: each one puts
// a single highlight of the app on the canvas at a size that reads in a search result.
// 1320 x 2868, the 6.9 inch iPhone size.
//
// The campaign layer (DESIGNSYSTEM.md): full-bleed palette colour, stacked capitals in
// Eczar, Martel Sans for the lines, hard ink walls. No gradients, glows, blurs or soft
// shadows. Every figure on a panel is real: today's feed (feed.json, from
// /api/app/v1/rivers), the specimen Sankalp Patra from ads/out, the app's own words.
//
//   node apps/mobile/store/screens/compose.mjs [en|hi]
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../../..");
const C = { ink: "#141210", paper: "#f2ead9", paper2: "#eae0c9", sindoor: "#c8251d", marigold: "#f2c230", teal: "#1d5a6a", tealLight: "#5c9aa5", night: "#12110e" };
const GROUND = {
  marigold: { bg: C.marigold, head: C.ink, accent: C.sindoor },
  teal: { bg: C.teal, head: C.paper, accent: C.marigold },
  sindoor: { bg: C.sindoor, head: C.paper, accent: C.marigold },
  ink: { bg: C.ink, head: C.paper, accent: C.marigold },
};

const feed = JSON.parse(readFileSync(join(HERE, "feed.json"), "utf8"));
const water = Object.fromEntries(feed.waters.map((w) => [w.slug, w.reading]));
const b64 = (p, type = "image/png") => `data:${type};base64,` + readFileSync(p).toString("base64");
const MARK = readFileSync(join(ROOT, "brand/logo/mark-dark.svg"), "utf8");
const GHAT = (slug) => b64(join(ROOT, "apps/mobile/assets/ghats", `${slug}.webp`), "image/webp");
const PATRA = { en: b64(join(ROOT, "ads/out/patra-45-en.png")), hi: b64(join(ROOT, "ads/out/patra-45-hi.png")) };

const T = {
  en: {
    band: { slack: "Very low", low: "Low", usual: "Usual", full: "High", spate: "Very high" },
    gaugeEnds: ["Very low", "Usual", "Very high"],
    // The short form of rankWords in src/content/flow.ts.
    since: (p) => (p >= 50 ? `higher than on ${p}% of days this time of year` : `lower than on ${100 - p}% of days this time of year`),
    ganga: "Ganga", ghat: "Har Ki Pauri, Haridwar",
    begin: "Begin your snan", today: "TODAY",
    in: "IN", out: "OUT", sec: "seconds",
    hold: "Hold until the ink fills",
    sankalp: "For Maa's health, and for Rohan's first year away from home.",
    names: "Asha, Vikram, Kamla Devi, Rohan",
    share: "Share now",
    notifTitle: "Brahma muhurat begins", notifBody: "Your Ganga snan. Three minutes, from home.", now: "now",
    remind: [["Every morning", "At Brahma muhurat"], ["Ekadashi", "Twice a month"], ["Purnima and Amavasya", "Full and new moon"], ["Your river's days", "Sankranti and the great snan days"]],
    rivers: [["ganga-haridwar", "Ganga", "Haridwar"], ["triveni-prayagraj", "Triveni Sangam", "Prayagraj"], ["yamuna-mathura", "Yamuna", "Mathura"], ["godavari-nashik", "Godavari", "Nashik"], ["shipra-ujjain", "Shipra", "Ujjain"], ["kaveri-talakaveri", "Kaveri", "Talakaveri"]],
    still: "Be still with the river.",
    morning: ["7th", "morning"],
    register: ["Thu 3 Dec, Ganga, very high", "Wed 2 Dec, Ganga, very high", "Tue 1 Dec, Ganga, very high"],
    seal: ["FREE", "forever"],
    proof: ["200,000+", "snans on", "snanify.com"],
    free: ["No sign-up", "No ads", "English and हिंदी", "Apple or Google backup"],
  },
  hi: {
    band: { slack: "बहुत कम", low: "कम", usual: "सामान्य", full: "ज़्यादा", spate: "बहुत ज़्यादा" },
    gaugeEnds: ["बहुत कम", "सामान्य", "बहुत ज़्यादा"],
    since: (p) => (p >= 50 ? `साल के इस समय के ${p}% दिनों से ज़्यादा` : `साल के इस समय के ${100 - p}% दिनों से कम`),
    ganga: "गंगा", ghat: "हर की पौड़ी, हरिद्वार",
    begin: "अपना स्नान शुरू कीजिए", today: "आज",
    in: "साँस लें", out: "छोड़ें", sec: "सेकंड",
    hold: "स्याही भरने तक दबाए रखिए",
    sankalp: "माँ के स्वास्थ्य के लिए, और घर से दूर रोहन के पहले साल के लिए।",
    names: "आशा, विक्रम, कमला देवी, रोहन",
    share: "अभी साझा कीजिए",
    notifTitle: "ब्रह्म मुहूर्त शुरू हुआ", notifBody: "आपका गंगा स्नान। तीन मिनट, घर से।", now: "अभी",
    remind: [["हर सुबह", "ब्रह्म मुहूर्त पर"], ["एकादशी", "महीने में दो बार"], ["पूर्णिमा और अमावस्या", "पूरा चाँद, नया चाँद"], ["मेरी नदी के पर्व", "संक्रांति और बड़े स्नान पर्व"]],
    rivers: [["ganga-haridwar", "गंगा", "हरिद्वार"], ["triveni-prayagraj", "त्रिवेणी संगम", "प्रयागराज"], ["yamuna-mathura", "यमुना", "मथुरा"], ["godavari-nashik", "गोदावरी", "नासिक"], ["shipra-ujjain", "शिप्रा", "उज्जैन"], ["kaveri-talakaveri", "कावेरी", "तलकावेरी"]],
    still: "नदी के साथ शांत रहिए।",
    morning: ["7वीं", "सुबह"],
    register: ["गुरु 3 दिस., गंगा, बहुत ज़्यादा", "बुध 2 दिस., गंगा, बहुत ज़्यादा", "मंगल 1 दिस., गंगा, बहुत ज़्यादा"],
    seal: ["मुफ़्त", "हमेशा"],
    proof: ["2 लाख+", "स्नान,", "snanify.com पर"],
    free: ["साइन-अप नहीं", "विज्ञापन नहीं", "हिंदी और English", "Apple या Google बैकअप"],
  },
};

// [ground, art, headline lines (*word* takes the accent), options]. Only the headline and
// the picture: a screenshot is read at a glance.
const SLIDES = {
  en: [
    ["marigold", "hero", ["YOUR *GANGA*", "SNAN.", "FROM HOME."], { stripes: true }],
    ["teal", "gauge", ["THE *REAL*", "GANGA,", "TODAY."]],
    ["sindoor", "patra", ["SEND THE", "*GANGA*", "HOME."]],
    ["ink", "breath", ["BREATHE", "WITH THE", "*RIVER*."]],
    ["marigold", "sankalp", ["YOUR", "*SANKALP*,", "IN YOUR", "WORDS."]],
    ["teal", "muhurat", ["*BRAHMA*", "MUHURAT,", "TO THE", "MINUTE."]],
    ["sindoor", "rivers", ["SIX", "*SACRED*", "WATERS."]],
    ["ink", "still", ["ONE", "MINUTE OF", "*STILLNESS*."]],
    ["marigold", "counted", ["EVERY", "MORNING,", "*COUNTED*."]],
    ["sindoor", "free", ["*FREE*.", "NO SIGN-UP."], { stripes: true }],
  ],
  hi: [
    ["marigold", "hero", ["आपका *गंगा*", "स्नान।", "घर से।"], { stripes: true }],
    ["teal", "gauge", ["*असली* गंगा,", "आज।"]],
    ["sindoor", "patra", ["*गंगा* को", "घर भेजिए।"]],
    ["ink", "breath", ["*नदी* के साथ", "साँस।"]],
    ["marigold", "sankalp", ["आपका *संकल्प*,", "आपके", "शब्दों में।"]],
    ["teal", "muhurat", ["*ब्रह्म* मुहूर्त,", "मिनट तक।"]],
    ["sindoor", "rivers", ["छह *पवित्र*", "जल।"]],
    ["ink", "still", ["एक मिनट", "का *मौन*।"]],
    ["marigold", "counted", ["हर सुबह,", "*गिनी* हुई।"]],
    ["sindoor", "free", ["*मुफ़्त*।", "साइन-अप नहीं।"], { stripes: true }],
  ],
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const accent = (line, col) => esc(line).replace(/\*([^*]+)\*/g, `<span style="color:${col}">$1</span>`);
const r2 = (n) => n.toFixed(2);

/** The river: the sun on the horizon, wave lines and the marigold path of light. Flat SVG. */
function river({ w = 1320, h = 720, sky = "none", water = C.ink, line = C.tealLight, sun = C.sindoor, glint = C.marigold, sunX = 0.78, horizon = C.paper, amp = 14 } = {}) {
  const hy = 120;
  let paths = "";
  for (let i = 0; i < 13; i++) {
    const y = hy + 30 + i * ((h - hy - 30) / 13);
    const a = amp * (0.5 + i / 13);
    let d = `M0 ${r2(y)}`;
    for (let x = 0; x <= w; x += 40) d += ` L${x} ${r2(y + Math.sin((x / w) * Math.PI * 6 + i * 0.9) * a)}`;
    paths += `<path d="${d}" fill="none" stroke="${line}" stroke-width="4"/>`;
  }
  let dashes = "";
  for (let i = 0; i < 12; i++) {
    const y = hy + 22 + i * ((h - hy - 40) / 12);
    const cx = w * sunX - i * (w * 0.035);
    const spread = 20 + i * 26;
    for (let k = -1; k <= 1; k++) {
      const len = 26 + i * 7;
      dashes += `<rect x="${r2(cx + k * spread - len / 2)}" y="${r2(y)}" width="${r2(len)}" height="${r2(8 + i)}" fill="${glint}"/>`;
    }
  }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">
  <rect width="${w}" height="${hy}" fill="${sky}"/>
  <circle cx="${r2(w * sunX)}" cy="${hy}" r="78" fill="${sun}"/><rect y="${hy}" width="${w}" height="${h - hy}" fill="${water}"/>
  ${paths}${dashes}<rect y="${hy - 3}" width="${w}" height="6" fill="${horizon}"/></svg>`;
}

/** The gauge: five bands from very low to very high, the usual mark, today's dot. */
function gauge(pct, { width = 1040 } = {}) {
  const bands = ["#f7f0e2", "#e5dcc0", "#c9d8d6", "#7fa3a9", "#1d5a6a"];
  const x = Math.max(4, Math.min(96, pct));
  return `<div style="position:relative;width:${width}px;height:110px;margin-top:20px">
   <div style="display:flex;height:70px;border:7px solid ${C.ink}">${bands.map((b, i) => `<div style="flex:${[10, 20, 40, 20, 10][i]};background:${b}"></div>`).join("")}</div>
   <div style="position:absolute;left:50%;top:-14px;width:7px;height:98px;background:${C.ink}"></div>
   <svg style="position:absolute;left:calc(${x}% - 52px);top:-17px" width="104" height="104"><circle cx="52" cy="52" r="44" fill="${C.sindoor}" stroke="${C.ink}" stroke-width="8"/></svg></div>`;
}

const card = (inner, { bg = C.paper, fg = C.ink, wall = C.ink, border = C.ink, pad = 64, w = 1128 } = {}) =>
  `<div style="width:${w}px;margin:0 auto;background:${bg};color:${fg};border:8px solid ${border};box-shadow:24px 24px 0 ${wall};padding:${pad}px">${inner}</div>`;

const press = (label, { bg = C.sindoor, fg = C.paper, icon = "→" } = {}) =>
  `<div style="display:flex;justify-content:space-between;align-items:center;background:${bg};color:${fg};border:6px solid ${C.ink};box-shadow:16px 16px 0 ${C.ink};padding:38px 48px;font:800 60px/1 'Martel Sans';margin-top:56px"><span>${esc(label)}</span><span>${icon}</span></div>`;

const WA = `<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="${C.ink}" stroke-width="6"/><path d="M14 54 L18 40" stroke="${C.ink}" stroke-width="7"/><path d="M24 22c2 8 8 16 16 20" stroke="${C.ink}" stroke-width="6" fill="none"/></svg>`;

/** A round seal: an outer disc, a stitched ring, and lines the page fits inside the ring. */
function seal(size, { bg, edge, stitch, rotate = 0, cls = "", style = "" }, lines) {
  return `<svg class="seal ${cls}" width="${size}" height="${size}" viewBox="0 0 1000 1000" style="transform:rotate(${rotate}deg);${style}">
    <circle cx="500" cy="500" r="480" fill="${bg}" stroke="${edge}" stroke-width="22"/>
    <circle cx="500" cy="500" r="408" fill="none" stroke="${stitch}" stroke-width="12" stroke-dasharray="40 28"/>
    ${lines.map(([text, family, px, fill]) => `<text x="500" text-anchor="middle" font-family="${family}" font-weight="800" font-size="${px}" fill="${fill}">${esc(text)}</text>`).join("")}</svg>`;
}

const ART = {
  hero: (t, lang) => {
    const g = water["ganga-haridwar"];
    return `${seal(600, { bg: C.sindoor, edge: C.ink, stitch: C.marigold, rotate: -6, cls: "proof", style: "position:absolute;left:360px;z-index:4" }, [
        [t.proof[0], "Eczar", 190, C.marigold], [t.proof[1], "Martel Sans", 96, C.paper], [t.proof[2], "Martel Sans", 96, C.paper]])}
      <div class="art" style="position:absolute;left:0;right:0;bottom:0">
      <div class="herocard" style="padding:0 96px">${card(`
        <div style="font:800 80px/1 Eczar;font-synthesis:none">${esc(t.ganga.toUpperCase())}, <span style="color:${C.sindoor}">${t.today}</span></div>
        <div style="font:700 44px/1.4 'Martel Sans';color:#57513f;margin-top:18px">${esc(t.ghat)}</div>
        <div style="font:800 64px/1.2 Eczar;margin-top:40px">${esc(t.band[g.band])}</div>
        ${gauge(g.percentile, { width: 980 })}
        <div style="font:700 44px/1.3 'Martel Sans';margin-top:20px">${Math.round(g.cumecs)} m³/s, ${esc(t.since(g.percentile))}</div>
        ${press(t.begin)}`)}</div>
      <div style="margin-top:70px">${river({ h: 600, water: C.ink, sky: C.marigold, horizon: C.ink })}</div></div>`;
  },
  gauge: (t) => {
    const g = water["ganga-haridwar"];
    return `<div class="art centre" style="position:absolute;left:96px;right:96px;bottom:150px">${card(`
      <div style="display:flex;gap:40px;align-items:center">
        <img src="${GHAT("ganga-haridwar")}" style="width:300px;height:300px;object-fit:cover;border:6px solid ${C.ink};filter:grayscale(1) contrast(1.2)">
        <div><div style="font:800 130px/1 Eczar;color:${C.sindoor};font-synthesis:none">${esc(t.ganga)}</div><div style="font:700 46px/1.4 'Martel Sans';color:#57513f;margin-top:16px">${esc(t.ghat)}</div></div></div>
      <div style="font:800 150px/1.1 Eczar;margin-top:80px;font-synthesis:none">${esc(t.band[g.band])}</div>
      ${gauge(g.percentile, { width: 980 })}
      <div style="display:flex;justify-content:space-between;font:700 40px/1 'Martel Sans';color:#57513f;margin-top:14px"><span>${t.gaugeEnds[0]}</span><span>${t.gaugeEnds[1]}</span><span>${t.gaugeEnds[2]}</span></div>
      <div style="font:800 120px/1 Eczar;margin-top:80px">${Math.round(g.cumecs)} <span style="font-size:72px">m³/s</span></div>
      <div style="font:700 54px/1.3 'Martel Sans';margin-top:20px">${esc(t.since(g.percentile))}</div>`)}</div>`;
  },
  patra: (t, lang) => `<div class="art centre" style="position:absolute;left:0;right:0;bottom:190px">
      <div style="width:1080px;margin:0 auto;transform:rotate(-3deg);border:8px solid ${C.ink};box-shadow:26px 26px 0 ${C.ink}"><img src="${PATRA[lang]}" style="display:block;width:100%"></div>
      <div style="width:900px;margin:100px 0 0 300px;transform:rotate(2deg)">${press(t.share, { bg: C.marigold, fg: C.ink, icon: WA })}</div></div>`,
  breath: (t) => `<div class="art" style="position:absolute;left:0;right:0;top:1060px;text-align:center;color:${C.paper}">
      <div style="display:flex;justify-content:center;gap:120px">
        <div><div style="font:800 380px/1 Eczar;color:${C.marigold}">4</div><div style="font:800 80px/1.2 Eczar;margin-top:10px;font-synthesis:none">${t.in}</div></div>
        <div><div style="font:800 380px/1 Eczar;color:${C.tealLight}">6</div><div style="font:800 80px/1.2 Eczar;margin-top:10px;font-synthesis:none">${t.out}</div></div></div>
      <div style="font:700 50px/1 'Martel Sans';margin-top:40px;color:#99917f">${t.sec}</div></div>
      <div style="position:absolute;left:0;right:0;bottom:0">${river({ h: 960, water: C.ink, amp: 34 })}</div>`,
  sankalp: (t) => `<div class="art" style="position:absolute;left:96px;right:96px;top:1080px">${card(`
      <div style="font:700 42px/1.4 'Martel Sans';color:#99917f">${esc(t.names)}</div>
      <div style="font:800 92px/1.25 Eczar;margin-top:40px;font-synthesis:none">${esc(t.sankalp)}</div>
      <div style="position:relative;margin-top:90px;border:7px solid ${C.paper};height:150px">
        <div style="position:absolute;left:0;top:0;bottom:0;width:62%;background:${C.sindoor}"></div>
        <div style="position:relative;text-align:center;font:800 50px/136px 'Martel Sans';color:${C.paper}">${esc(t.hold)}</div></div>`, { bg: C.ink, fg: C.paper, wall: C.sindoor, pad: 72 })}</div>
      <div style="position:absolute;left:0;right:0;bottom:0">${river({ h: 420, water: C.ink, sky: C.marigold, horizon: C.ink })}</div>`,
  muhurat: (t) => `<div class="art centre" style="position:absolute;left:96px;right:96px;bottom:150px">
      ${card(`<div style="display:flex;gap:32px;align-items:center"><div style="width:110px;height:110px;flex:none">${MARK.replace("<svg", '<svg width="110" height="110"')}</div>
        <div style="flex:1"><div style="display:flex;justify-content:space-between;font:700 40px/1 'Martel Sans';color:#57513f"><span>SNANIFY</span><span>${t.now}</span></div>
        <div style="font:800 58px/1.25 'Martel Sans';margin-top:18px">${esc(t.notifTitle)}</div>
        <div style="font:700 46px/1.4 'Martel Sans';margin-top:10px">${esc(t.notifBody)}</div></div></div>`, { pad: 48 })}
      <div style="height:90px"></div>
      ${card(t.remind.map(([a, b], i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:30px 0;${i ? `border-top:4px solid ${C.ink}` : ""}">
        <div><div style="font:800 60px/1.2 Eczar;font-synthesis:none">${esc(a)}</div><div style="font:700 40px/1.4 'Martel Sans';color:#57513f;margin-top:6px">${esc(b)}</div></div>
        <div style="width:150px;height:84px;border:6px solid ${C.ink};background:${C.sindoor};position:relative;flex:none"><div style="position:absolute;right:8px;top:8px;width:56px;height:56px;background:${C.paper};border:5px solid ${C.ink}"></div></div></div>`).join(""), { pad: 52 })}</div>`,
  rivers: (t) => `<div class="art centre" style="position:absolute;left:96px;right:96px;bottom:150px">${card(t.rivers.map(([slug, name, place], i) => {
      const g = water[slug];
      const deep = g.band === "spate" || g.band === "full";
      return `<div style="display:flex;gap:34px;align-items:center;padding:24px 0;${i ? `border-top:4px solid ${C.ink}` : ""}">
        <img src="${GHAT(slug)}" style="width:180px;height:180px;object-fit:cover;border:5px solid ${C.ink};filter:grayscale(1) contrast(1.2);flex:none">
        <div style="flex:1"><div style="font:800 66px/1.15 Eczar;color:${C.sindoor};font-synthesis:none">${esc(name)}</div><div style="font:700 40px/1.4 'Martel Sans';color:#57513f">${esc(place)}</div></div>
        <div style="font:800 44px/1.2 'Martel Sans';background:${deep ? C.teal : C.paper2};color:${deep ? C.paper : C.ink};border:5px solid ${C.ink};padding:18px 24px;flex:none">${esc(t.band[g.band])}</div></div>`;
    }).join(""), { pad: 44 })}</div>`,
  still: (t) => `<div class="art" style="position:absolute;left:0;right:0;top:1250px;text-align:center">
      <div style="font:800 76px/1.3 Eczar;color:#99917f;font-synthesis:none">${esc(t.still)}</div>
      <div style="font:800 420px/1 Eczar;color:#4a453a;margin-top:60px">51</div></div>
      <div style="position:absolute;left:0;right:0;bottom:0">${river({ h: 640, water: C.night, line: "#2e4a52", glint: "#7a6620", sun: "#6a1f18", horizon: "#3a362d" })}</div>`,
  counted: (t) => `<div class="art centre" style="position:absolute;left:96px;right:96px;bottom:150px">
      ${seal(560, { bg: C.sindoor, edge: C.ink, stitch: C.marigold, rotate: -12, style: "display:block;margin:0 auto" }, [
        [t.morning[0], "Eczar", 330, C.marigold], [t.morning[1], "Eczar", 170, C.marigold]])}
      <div style="height:90px"></div>
      ${card(t.register.map((l, i) => `<div style="display:flex;gap:30px;align-items:center;padding:28px 0;${i ? `border-top:4px solid ${C.ink}` : ""}">
        <div style="width:110px;height:138px;border:5px solid ${C.ink};background:${C.paper2};flex:none"></div>
        <div style="font:800 54px/1.25 Eczar;font-synthesis:none">${esc(l)}</div></div>`).join(""), { pad: 48 })}</div>`,
  free: (t) => `<div class="art centre" style="position:absolute;left:96px;right:96px;bottom:200px">
      ${seal(600, { bg: C.marigold, edge: C.ink, stitch: C.ink, rotate: -8, style: "display:block;margin:0 auto" }, [
        [t.seal[0], "Eczar", 300, C.ink], [t.seal[1], "Eczar", 150, C.sindoor]])}
      <div style="height:100px"></div>
      ${card(t.free.map((l, i) => `<div style="display:flex;gap:34px;align-items:center;padding:30px 0;${i ? `border-top:4px solid ${C.ink}` : ""}">
        <svg width="70" height="70" style="flex:none"><circle cx="35" cy="35" r="30" fill="${C.sindoor}"/><path d="M20 36 L31 47 L51 24" stroke="${C.paper}" stroke-width="9" fill="none"/></svg>
        <div style="font:800 64px/1.2 Eczar;font-synthesis:none">${esc(l)}</div></div>`).join(""), { pad: 52 })}</div>`,
};

function html(lang, [ground, art, head, opt = {}]) {
  const g = GROUND[ground];
  const hi = lang === "hi";
  const size = hi ? (head.length > 2 ? 150 : 172) : head.length > 2 ? 172 : 184;
  const stripe = (top) => `<div style="position:absolute;left:0;right:0;${top ? "top:0" : "bottom:0"};height:72px;background:repeating-linear-gradient(-45deg,${C.sindoor} 0 46px,${g.bg} 46px 92px);z-index:3"></div>`;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Eczar:wght@700;800&family=Martel+Sans:wght@700;800&display=block" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:1320px;height:2868px;overflow:hidden;background:${g.bg};position:relative}
.head{font-family:Eczar,serif;font-weight:800;font-size:${size}px;line-height:${hi ? 1.18 : 0.94};letter-spacing:${hi ? 0 : -0.02}em;color:${g.head};font-synthesis:none}</style></head><body>
${opt.stripes ? stripe(true) : ""}
<div class="words" style="position:absolute;left:96px;right:96px;top:${opt.stripes ? 150 : 120}px;z-index:2">
<div class="head">${head.map((l) => accent(l, g.accent)).join("<br>")}</div></div>
${ART[art](T[lang], lang)}
${opt.stripes && art !== "hero" ? stripe(false) : ""}
</body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1320, height: 2868 }, deviceScaleFactor: 1 });
for (const lang of process.argv[2] ? [process.argv[2]] : ["en", "hi"]) {
  const out = join(HERE, "out", lang);
  mkdirSync(out, { recursive: true });
  for (const [i, slide] of SLIDES[lang].entries()) {
    await page.setContent(html(lang, slide), { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      // Each headline line stays whole: the size steps down until the widest line fits.
      const head = document.querySelector(".head");
      head.style.whiteSpace = "nowrap";
      let size = parseFloat(getComputedStyle(head).fontSize);
      while (head.scrollWidth > head.clientWidth && size > 90) head.style.fontSize = (size -= 4) + "px";
      // A seal's lines shrink until each clears the stitch ring with room to spare, then stack
      // centred on the disc.
      for (const svg of document.querySelectorAll("svg.seal")) {
        // Measured by the letters themselves: advance width, and a cap height of 0.72em
        // (Devanagari carries its headline and matras, so 0.9em there). Every corner of every
        // line stays inside a circle 70 units clear of the stitching; the whole stack scales
        // as one, so the lines keep their proportions.
        const texts = [...svg.querySelectorAll("text")];
        const base = texts.map((t) => parseFloat(t.getAttribute("font-size")));
        const SAFE = 408 - 70;
        const tall = (t) => (/[\u0900-\u097F]/.test(t.textContent) ? 0.9 : 0.72);
        const place = (k) => {
          texts.forEach((t, i) => t.setAttribute("font-size", (base[i] * k).toFixed(1)));
          const rows = texts.map((t, i) => ({ t, w: t.getComputedTextLength(), h: base[i] * k * tall(t) }));
          const gap = Math.max(...rows.map((r) => r.h)) * 0.32;
          const total = rows.reduce((n, r) => n + r.h, 0) + gap * (rows.length - 1);
          let y = 500 - total / 2;
          let ok = true;
          for (const r of rows) {
            r.t.setAttribute("y", (y + r.h).toFixed(1));
            for (const yy of [y, y + r.h]) if (Math.hypot(r.w / 2, yy - 500) > SAFE) ok = false;
            y += r.h + gap;
          }
          return ok;
        };
        let k = 1;
        while (!place(k) && k > 0.2) k -= 0.02;
      }
      const proof = document.querySelector("svg.proof");
      if (proof) {
        const above = document.querySelector(".words").getBoundingClientRect().bottom;
        const below = document.querySelector(".herocard").getBoundingClientRect().top;
        proof.style.top = Math.round((above + below) / 2 - proof.getBoundingClientRect().height / 2) + "px";
      }
      // Art set on the foot of the canvas sits centred in the room the words leave.
      const art = document.querySelector(".art.centre");
      if (art) {
        const top = document.querySelector(".words").getBoundingClientRect().bottom;
        const h = art.getBoundingClientRect().height;
        const room = 2868 - 140 - top;
        art.style.bottom = "auto";
        art.style.top = Math.round(top + Math.max(80, (room - h) / 2)) + "px";
      }
    });
    // The art must clear the words above it.
    const gap = await page.evaluate(() => Math.round(document.querySelector(".art").getBoundingClientRect().top - document.querySelector(".words").getBoundingClientRect().bottom));
    const name = `${String(i + 1).padStart(2, "0")}-${slide[1]}.png`;
    await page.screenshot({ path: join(out, name) });
    console.log(lang, name, gap < 40 ? `TOO CLOSE: ${gap}px` : `gap ${gap}`);
  }
}
await browser.close();
