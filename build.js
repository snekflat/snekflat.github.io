// Makes a page per language, so search engines can find each translation.
// Run this after changing index.html or js/languages.js:   node build.js
//
//  - index.html: the English text is filled in from js/languages.js (everything else is yours to edit)
//  - zh/index.html, ja/index.html, ...: translated copies of index.html. Don't edit these, they get overwritten.
//  - sitemap.xml: the list of pages for search engines

const fs = require('fs');
const path = require('path');

const SITE = 'https://snekflat.com/';
const OTHER_PAGES = ['tttt_presskit/press.html'];

const file = (name) => path.join(__dirname, name);
const TEXT = new Function(fs.readFileSync(file('js/languages.js'), 'utf8') + '; return TEXT;')();
const languages = Object.keys(TEXT.intro);
const address = (lang) => SITE + (lang === 'en' ? '' : lang + '/');
const attribute = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// Replace something that has to be in the page exactly once
function swap(html, pattern, replacement) {
  const found = html.match(new RegExp(pattern, 'g'))?.length ?? 0;
  if (found !== 1) throw new Error(`Expected 1 but found ${found} in index.html: ${pattern}`);
  return html.replace(new RegExp(pattern), replacement);
}

function translate(html, lang) {
  const text = (key) => {
    if (!TEXT[key]) throw new Error(`"${key}" is not in js/languages.js`);
    return TEXT[key][lang] ?? TEXT[key].en;
  };

  html = html.replace(/<(\w+)([^>]*\sdata-text="(\w+)"[^>]*)>[\s\S]*?<\/\1>/g, (_, tag, attributes, key) => {
    if (text(key).includes(`</${tag}>`)) throw new Error(`"${key}" can't contain a <${tag}>, because it goes inside one`);
    return `<${tag}${attributes}>${text(key)}</${tag}>`;
  });
  html = html.replace(/( data-placeholder="(\w+)")(?: placeholder="[^"]*")?/g, (_, data, key) => `${data} placeholder="${attribute(text(key))}"`);
  return swap(html, '(<meta name="description" content=")[^"]*', (_, start) => start + attribute(text('page_description')));
}

const original = fs.readFileSync(file('index.html'), 'utf8');
const newline = original.includes('\r\n') ? '\r\n' : '\n';
const save = (name, content) => {
  fs.mkdirSync(path.dirname(file(name)), { recursive: true });
  fs.writeFileSync(file(name), content.replace(/\r?\n/g, newline));
  console.log('made ' + name);
};

const english = translate(original.replace(/\r\n/g, '\n'), 'en');
const pages = languages.map((lang) => {
  swap(english, `<link rel="alternate" hreflang="${lang}" href="${address(lang)}">`, '');   // only checks that it's there
  swap(english, `data-lang="${lang}"`, '');
  if (lang === 'en') return ['index.html', english];

  let html = translate(english, lang);
  html = swap(html, '<!-- After changing this page[^>]*-->', "<!-- Made by build.js from index.html, don't edit -->");
  html = swap(html, '<html lang="en">', `<html lang="${lang}">`);
  html = swap(html, '<meta charset="utf-8">', '<meta charset="utf-8">\n  <base href="../">');
  html = swap(html, '(<link rel="canonical" href=")[^"]*', (_, start) => start + address(lang));
  html = swap(html, '(<meta property="og:url" content=")[^"]*', (_, start) => start + address(lang));
  html = swap(html, '(<meta property="og:description" content=")[^"]*', (_, start) => start + attribute(TEXT.page_description[lang]));
  return [`${lang}/index.html`, html];
});

pages.forEach(([name, html]) => save(name, html));
save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...languages.map(address), ...OTHER_PAGES.map((page) => SITE + page)].map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`);
