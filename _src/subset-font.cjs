// Subsets the Vazirmatn variable font to the characters the site needs (Persian/Arabic block,
// Latin, digits, punctuation, ZWNJ). Keeps the weight axis. Usage:
//   node _src/subset-font.cjs <full Vazirmatn[wght].woff2> assets/fonts/vazirmatn-var.woff2
// Requires the "subset-font" npm package (not a site dependency).
const fs = require('fs');
const subsetFont = require(process.env.SUBSET_FONT_PATH || 'subset-font');
const [, , src, out] = process.argv;
let chars = '';
const range = (a, b) => { for (let c = a; c <= b; c++) chars += String.fromCodePoint(c); };
range(0x20, 0x7e);          // Basic Latin
range(0xa0, 0xff);          // Latin-1 (nbsp, ©, ×, «» etc.)
range(0x600, 0x6ff);        // Arabic block (Persian letters, digits, punctuation)
// Presentation-form code points are not needed: shaping uses GSUB, and the subsetter keeps reachable glyphs.
chars += '\u200c\u200d\u200e\u200f\u2066\u2067\u2068\u2069\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u2039\u203a\u2190\u2192\u2713';
(async () => {
  const buf = await subsetFont(fs.readFileSync(src), chars, { targetFormat: 'woff2' });
  fs.writeFileSync(out, buf);
  console.log(`${out}: ${fs.statSync(src).size} -> ${buf.length} bytes`);
})();
