const fs = require('fs');
const zlib = require('zlib');

const source = 'C:/Users/User PC/Downloads/232-115-288_232-115-305_ProjectProposal.pdf';
const pdf = fs.readFileSync(source).toString('latin1');
const objects = new Map();
const objectPattern = /(\d+) 0 obj([\s\S]*?)endobj/g;
let match;

while ((match = objectPattern.exec(pdf))) {
  let body = match[2];
  const stream = body.match(/stream\r?\n([\s\S]*?)\r?\nendstream/);
  if (stream && body.includes('/FlateDecode')) {
    try {
      body = body.replace(stream[1], zlib.inflateSync(Buffer.from(stream[1], 'latin1')).toString('latin1'));
    } catch (_error) {
      // Non-text streams such as images are not needed for requirement extraction.
    }
  }
  objects.set(match[1], body);
}

function decodePdfString(value) {
  return value.replace(/\\([0-7]{1,3}|[nrtbf()\\])/g, (_match, escaped) => {
    if (/^[0-7]/.test(escaped)) return String.fromCharCode(parseInt(escaped, 8));
    return ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', '(': '(', ')': ')', '\\': '\\' })[escaped] || escaped;
  });
}

function textFromContent(body) {
  return [...body.matchAll(/\((?:\\.|[^\\)])*\)/g)]
    .map((item) => decodePdfString(item[0].slice(1, -1)))
    .filter((item) => /[A-Za-z]/.test(item))
    .join(' | ');
}

let page = 0;
for (const [, body] of objects) {
  if (!/\/Type\s*\/Page(?!s)/.test(body)) continue;
  page += 1;
  const contentIds = [...body.matchAll(/\/Contents\s+(\d+) 0 R|\/Contents\s*\[([\s\S]*?)\]/g)]
    .flatMap((item) => item[1] ? [item[1]] : [...item[2].matchAll(/(\d+) 0 R/g)].map((reference) => reference[1]));
  console.log(`\n--- Page ${page} ---`);
  console.log(contentIds.map((id) => textFromContent(objects.get(id) || '')).join(' | '));
}

console.log(`\nPages: ${page}`);
