/* check.js — looks over the finished site in dist/ for mistakes.
 *
 * Run it with:  npm run check   (after npm run build)
 *
 * It changes nothing. It prints every problem it finds in plain English, or
 * says all is well. No dependencies beyond sharp, which the build already uses.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const DIST = path.join(__dirname, 'dist');
const problems = [];
const fail = function (where, what) { problems.push('✗ ' + where + ': ' + what); };

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(function (item) {
    const full = path.join(dir, item.name);
    return item.isDirectory() ? walk(full) : [full];
  });
}

// "/work/athar/" → dist/work/athar/index.html, "/og.jpg?v=1" → dist/og.jpg
function fileFor(address) {
  const clean = decodeURIComponent(address.split(/[?#]/)[0]);
  return path.join(DIST, clean.endsWith('/') ? clean + 'index.html' : clean);
}

async function main() {
  const domain = JSON.parse(fs.readFileSync(path.join(__dirname, 'content', 'site.json'), 'utf8')).domain;
  const files = walk(DIST);
  const pages = files.filter(function (f) { return f.endsWith('.html'); });
  const seen = { title: {}, description: {} };

  for (const page of pages) {
    const name = '/' + path.relative(DIST, page).split(path.sep).join('/');
    const html = fs.readFileSync(page, 'utf8');
    const one = function (pattern) { const m = html.match(pattern); return m ? m[1] : ''; };

    // Every page needs its own title and description.
    const words = {
      title: one(/<title>([^<]*)<\/title>/),
      description: one(/<meta name="description" content="([^"]*)"/),
    };
    Object.keys(words).forEach(function (kind) {
      if (!words[kind]) fail(name, 'has no ' + kind + '.');
      else if (seen[kind][words[kind]]) fail(name, 'has the same ' + kind + ' as ' + seen[kind][words[kind]] + '.');
      else seen[kind][words[kind]] = name;
    });

    const h1 = (html.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) fail(name, 'should have exactly one main heading, but has ' + h1 + '.');

    // Every link, picture, video and script on this site must exist.
    const addresses = Array.from(html.matchAll(/\s(?:href|src|poster)="(\/[^"]*)"/g), function (m) { return m[1]; });
    Array.from(html.matchAll(/\ssrcset="([^"]*)"/g)).forEach(function (m) {
      m[1].split(', ').forEach(function (part) { addresses.push(part.split(' ')[0]); });
    });
    addresses.forEach(function (address) {
      if (!fs.existsSync(fileFor(address))) fail(name, 'points at ' + address + ', which does not exist.');
    });

    // Pictures need a written description, apart from purely decorative ones.
    (html.match(/<img\b[^>]*>/g) || []).forEach(function (tag) {
      if (!/\salt="/.test(tag)) fail(name, 'has a picture with no description.');
    });

    // The picture shown when the page is shared.
    const share = one(/<meta property="og:image" content="([^"]*)"/);
    if (!share.startsWith(domain + '/')) {
      fail(name, 'has no picture for shared links.');
    } else {
      const file = fileFor(share.slice(domain.length));
      if (!fs.existsSync(file)) {
        fail(name, 'has a shared-link picture that does not exist: ' + share);
      } else {
        const m = await sharp(file).metadata();
        if (m.format !== 'jpeg' || m.width !== 1200 || m.height !== 630) fail(name, 'has a shared-link picture that is not a 1200 x 630 JPG.');
      }
    }

    Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)).forEach(function (m) {
      try { JSON.parse(m[1]); } catch (err) { fail(name, 'has broken search-engine data.'); }
    });

    if (/undefined|\[object Object\]|NaN|\{\{/.test(html)) fail(name, 'contains leftover code text such as "undefined".');
  }

  // Cloudflare refuses the WHOLE site if one file is over 25 MB.
  files.forEach(function (f) {
    if (fs.statSync(f).size > 25 * 1024 * 1024) fail(path.relative(DIST, f), 'is over 25 MB, so Cloudflare will refuse to publish the site.');
  });
  if (fs.existsSync(path.join(DIST, '_redirects'))) fail('_redirects', 'must not exist. It blocks publishing.');
  ['sitemap.xml', 'robots.txt', 'feed.xml', '_headers', '404.html'].forEach(function (f) {
    if (!fs.existsSync(path.join(DIST, f))) fail(f, 'is missing.');
  });

  // The design rules: six colours, no rounded corners, one spacing scale.
  const css = fs.readFileSync(path.join(DIST, 'site.css'), 'utf8');
  const allowed = ['#edebe4', '#1a1917', '#6b6862', '#c9c5bb', '#b0281f', '#f4f2ec', '#ffffff'];   // white is print only
  (css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).forEach(function (c) {
    if (allowed.indexOf(c.toLowerCase()) === -1) fail('site.css', 'uses a colour outside the palette: ' + c);
  });
  Array.from(css.matchAll(/border-radius:\s*([^;}]+)/g)).forEach(function (m) {
    if (m[1].trim() !== '0') fail('site.css', 'has a rounded corner.');
  });
  Array.from(css.matchAll(/(?:^|[\s;{])((?:margin|padding|gap)[a-z-]*):\s*([^;}]+)/g)).forEach(function (m) {
    if (/\d(?:px|rem|em)\b/.test(m[2])) fail('site.css', 'has spacing outside the scale: ' + m[1] + ': ' + m[2].trim());
  });

  if (problems.length) {
    console.error('\n  ' + problems.length + ' problem' + (problems.length === 1 ? '' : 's') + ' found:\n');
    problems.forEach(function (p) { console.error('  ' + p); });
    console.error('');
    process.exit(1);
  }
  console.log('\n  All good. Checked ' + pages.length + ' pages and ' + files.length + ' files.\n');
}

main().catch(function (err) {
  console.error('\n✗ The check stopped unexpectedly:\n  ' + err.message + '\n');
  process.exit(1);
});
