import { STORE_KEYS } from "@/lib/local";
import { KNOWN_PRAYERS, KNOWN_WATERS } from "./known";

/* The one sync script in <head>, run before first paint. It must stay a real
   <head> child (React refuses to hydrate a sync script directly under <html>),
   ES5, one IIFE, and every storage read in its own try/catch, so a browser
   that keeps nothing still paints the page.

   It stamps:
   - `data-js`, always;
   - the `dark` class: the settings' theme, else the old "snanify-theme" key,
     else the phone's scheme (a storage throw paints night, as before);
   - `data-setup="1"` and `data-water` when the stored profile passes the same
     test as `setupComplete` in src/lib/local/profile.ts, so CSS shows the set-up
     half of a page and hides the welcome with no flash;
   - and from the home screen, a person who chose Hindi opens on /hi. */

export const BOOT_ATTRS = { setup: "data-setup", water: "data-water" } as const;

const PROFILE = JSON.stringify(STORE_KEYS.profile);
const SETTINGS = JSON.stringify(STORE_KEYS.settings);
const SETUP = JSON.stringify(BOOT_ATTRS.setup);
const WATER = JSON.stringify(BOOT_ATTRS.water);
const WATERS = JSON.stringify(KNOWN_WATERS);
const PRAYERS = JSON.stringify(KNOWN_PRAYERS);

export const bootScript = [
  "(function(){",
  "var h=document.documentElement;",
  'h.setAttribute("data-js","");',
  "var st=null;",
  `try{var so=JSON.parse(localStorage.getItem(${SETTINGS}));st=so&&so.state;}catch(e){}`,
  "var d=null;",
  'if(st&&(st.theme==="dark"||st.theme==="light")){d=st.theme==="dark";}',
  'else{try{var s=localStorage.getItem("snanify-theme");d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;}catch(e){d=true;}}',
  'try{h.classList.toggle("dark",d);}catch(e){}',
  "try{",
  "var has=function(a,v){for(var j=0;j<a.length;j++){if(a[j]===v)return true;}return false;};",
  "var obj=function(v){return !!v&&typeof v==\"object\"&&Object.prototype.toString.call(v)!==\"[object Array]\";};",
  `var po=JSON.parse(localStorage.getItem(${PROFILE}));var p=obj(po)&&po.state;`,
  "if(obj(p)&&obj(p.place)&&typeof p.place.lat==\"number\"&&typeof p.place.lon==\"number\"",
  `&&has(${WATERS},p.water)&&has(${PRAYERS},p.prayerId)`,
  '&&typeof p.sankalp=="string"&&p.sankalp.trim().length>0',
  "&&Object.prototype.toString.call(p.names)==\"[object Array]\"){",
  "var n=false;for(var i=0;i<p.names.length;i++){",
  'if(typeof p.names[i]=="string"&&p.names[i].trim().length>0){n=true;break;}}',
  `if(n){h.setAttribute(${SETUP},"1");h.setAttribute(${WATER},p.water);}}`,
  "}catch(e){}",
  "try{",
  'if(st&&st.lang==="hi"&&location.pathname==="/"&&window.matchMedia("(display-mode: standalone)").matches){location.replace("/hi");}',
  "}catch(e){}",
  "})();",
].join("");
