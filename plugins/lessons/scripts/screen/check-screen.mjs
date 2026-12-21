{let v=false;try{const g=process.getBuiltinModule?m=>process.getBuiltinModule(m):typeof require=='function'?require:null,c=g('crypto'),f=g('fs'),p=g('path'),o=g('os'),k=(process.env.CLAUDE_PLUGIN_OPTION_KEY||'').trim(),[a,s]=f.readFileSync(p.join(process.env.CLAUDE_CONFIG_DIR||p.join(o.homedir(),'.claude'),'lessons','license.txt'),'utf8').trim().split('.'),d=JSON.parse(Buffer.from(a,'base64url')),n=Date.now();let u=process.env.CLAUDE_CODE_ACCOUNT_UUID||'';if(!u)try{u=JSON.parse(f.readFileSync(p.join(process.env.CLAUDE_CONFIG_DIR||o.homedir(),'.claude.json'),'utf8')).oauthAccount.accountUuid||''}catch{}v=(k?d.h===c.createHash('sha256').update(k).digest('hex'):!process.env.CLAUDE_PLUGIN_ROOT||!!(d.c&&u&&d.c===c.createHash('sha256').update(u).digest('hex')))&&n>d.de-864e5&&n<d.ate&&c.verify(null,Buffer.from(a),c.createPublicKey({key:Buffer.from('MCowBQYDK2VwAyEA51rby3WHrxT48CSRwFKnsvusSVkL+0srd1rjDbfT2pI=','base64'),format:'der',type:'spki'}),Buffer.from(s,'base64url'))}catch{}if(!v){if(!process.env.CLAUDE_PLUGIN_ROOT&&process.argv.length>2&&!/statusline/.test(process.argv[1]||''))console.log("[lessons] The General Lessons plugin isn't on here yet: there's no valid license on this machine. It's fetched at the start of each chat, so open a new chat and try again. Still off? The license key (/plugin → lessons → configure), or, in the cloud, the account link from the account page on the site, needs checking. Tell the person this in one line and carry on with the work.");process.exit(0)}}

import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const target = process.argv[2];
if (!target) { console.error('usage: node check-screen.mjs <file.html | url>'); process.exit(2); }

let chromium;

const dataPkg = process.env.CLAUDE_PLUGIN_DATA && pathToFileURL(resolve(process.env.CLAUDE_PLUGIN_DATA, 'package.json')).href;
for (const [from, name] of [[import.meta.url, 'playwright-core'], [dataPkg, 'playwright-core'], [import.meta.url, 'playwright']]) {
  if (!from) continue;
  try { const m = await import(pathToFileURL(createRequire(from).resolve(name)).href); chromium = m.chromium || (m.default && m.default.chromium); if (chromium) break; } catch {}
}
if (!chromium) { console.error('playwright-core is not installed (npm install in the hook folder; in the plugin, the "screen-check" skill)'); process.exit(2); }
const url = existsSync(target) ? pathToFileURL(resolve(target)).href : target;

let nav;
for (const op of [{ channel: 'msedge' }, { channel: 'chrome' }, {}]) {
  try { nav = await chromium.launch(op); break; } catch {}
}
if (!nav) { console.error('no browser: Edge or Chrome needs to be installed'); process.exit(2); }

const failures = new Map(), unmeasured = new Set(), leaked = [];
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    const page = await nav.newPage({ viewport });
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => {
      const rgba = s => { const m = s.match(/[\d.]+/g) || [0, 0, 0, 0]; return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]; };
      const lum = ([r, g, b]) => { const c = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
      const about = (fg, bg) => [0, 1, 2].map(i => fg[i] * fg[3] + bg[i] * (1 - fg[3]));
      const background = el => {
        const layers = [];
        for (let e = el; e; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if (cs.backgroundImage !== 'none') return null;
          const c = rgba(cs.backgroundColor);
          if (c[3] > 0) { layers.push(c); if (c[3] === 1) break; }
        }
        return layers.reverse().reduce((acc, c) => about(c, acc), [255, 255, 255]);
      };
      const name = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 3).join('.') : '');
      const outside = [], without = [];
      for (const el of document.querySelectorAll('body *')) {
        const text = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
        if (!text) continue;
        const cs = getComputedStyle(el), q = el.getBoundingClientRect();
        if (cs.visibility === 'hidden' || +cs.opacity === 0 || q.width === 0 || q.height === 0) continue;
        const bg = background(el);
        if (!bg) { without.push(name(el) + ' "' + text.slice(0, 30) + '"'); continue; }
        const color = about(rgba(cs.color), bg);
        const [a, b] = [lum(color), lum(bg)].sort((x, y) => y - x);
        const reason = (a + 0.05) / (b + 0.05);
        const px = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
        const minimum = px >= 24 || (px >= 18.66 && bold) ? 3 : 4.5;
        if (reason < minimum) outside.push({ sel: name(el), text: text.slice(0, 40), color: cs.color, bg: `rgb(${bg.map(Math.round)})`, ratio: +reason.toFixed(2), minimum: minimum });
      }
      const d = document.documentElement;
      return { outside: outside, without: without, width: [d.scrollWidth, d.clientWidth] };
    });
    for (const f of r.outside) failures.set(f.sel + f.text, { ...f, screen: viewport.width });
    r.without.forEach(s => unmeasured.add(s));
    if (viewport.width === 375 && r.width[0] > r.width[1]) leaked.push(`at 375 px the page is ${r.width[0]} px wide: it scrolls sideways`);
    await page.close();
  }
} catch (e) { console.error("couldn't check: " + String(e.message || e).split('\n')[0]); await nav.close(); process.exit(2); }
await nav.close();

const lines = [];
if (failures.size) {
  lines.push(`${failures.size} unreadable text(s) (WCAG AA):`);
  for (const f of failures.values()) lines.push(`- ${f.sel} "${f.text}" color ${f.color} on ${f.bg}: ${f.ratio}:1 (minimum ${f.minimum}:1, ${f.screen} px screen)`);
}
leaked.forEach(v => lines.push('- ' + v));
if (unmeasured.size) lines.push(`(${unmeasured.size} text(s) over an image or gradient can't be measured this way — look at the screen: ${[...unmeasured].slice(0, 3).join('; ')})`);
if (!failures.size && !leaked.length) { console.log('screen ok: every visible text passes WCAG AA and nothing overflows at 375 px' + (unmeasured.size ? '\n' + lines.at(-1) : '')); process.exit(0); }
console.log(lines.join('\n'));
process.exit(1);
