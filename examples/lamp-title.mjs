import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { parse } from '../src/opentype.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const lamp = parse(readFileSync(join(here, 'lumen.ttf')));
const title = parse(readFileSync(join(here, '../test/fonts/Scheherazade-Bold.ttf')));

function slots(font, text) {
  const ids = font.stringToGlyphs(text).map((glyph) => glyph.index);
  return [ids.length, ids[0] === undefined ? 'none' : ids[0], ids[1] === undefined ? 'none' : ids[1]];
}

function emit(name, triple) {
  console.log(name + '-n ' + triple[0]);
  console.log(name + '-0 ' + triple[1]);
  console.log(name + '-1 ' + triple[2]);
}

emit('hook', slots(title, '\u0625'));
emit('stem', slots(title, '\u0627'));
emit('seat', slots(title, '\u0628'));
emit('latin', slots(title, 'A'));

const family = (lamp.names.windows && lamp.names.windows.fontFamily) || {};
const other = (title.names.windows && title.names.windows.fontFamily) || {};
console.log('name-en ' + (family.en || 'none'));
console.log('name-zh ' + (family['zh-Hans'] || 'none'));
console.log('family-en ' + (other.en || 'none'));
