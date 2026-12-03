import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {digitExtract} from '../src/digit-lab.js';

const [, , path] = process.argv;
if (!path) throw new Error('Usage: node scripts/build-workshop-digit-neighbor-data.mjs <optdigits.tra>');
const source = readFileSync(path);
assert.equal(createHash('sha256').update(source).digest('hex'), 'e1b683cc211604fe8fd8c4417e6a69f31380e0c61d4af22e93cc21e9257ffedd');
const rows = source.toString('ascii').trim().split(/\r?\n/).map(line => line.split(',').map(Number));
const examples = [3, 5, 8].map(label => {
  const chosen = rows.filter(row => row.length === 65 && row[64] === label).slice(0, 100);
  assert.equal(chosen.length, 100);
  return chosen.map(row => row.slice(0, 64));
});
const blocks = examples.map(group => group.map(row => digitExtract(row, 'blocks')));
const formats = blocks.map(group => '[' + group.map(row => JSON.stringify(row)).join(',\n') + ']');
writeFileSync(new URL('../src/workshop-digit-neighbor-data.js', import.meta.url),
  '/*! Optical Recognition of Handwritten Digits, E. Alpaydin and C. Kaynak (1998), UCI. https://doi.org/10.24432/C50P49 • CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ */\n' +
  '// First 100 training examples per digit. Each value is the mean of a 2 × 2 block.\n' +
  'export const digitNeighborBlocks = [\n' + formats.join(',\n') + '\n];\n');

const encodings = examples.map(group => {
  const lines = group.map(row => {
    assert.ok(row.every(value => Number.isInteger(value) && value >= 0 && value <= 16));
    return `    '${row.map(value => value.toString(17)).join('')}',`;
  });
  return '  [\n' + lines.join('\n') + '\n  ],';
});
writeFileSync(new URL('../src/workshop-digit-training-data.js', import.meta.url),
  '/*! Optical Recognition of Handwritten Digits, E. Alpaydin and C. Kaynak (1998), UCI. https://doi.org/10.24432/C50P49 - CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ */\n' +
  '// Each row stores the 64 values from one of the first 100 training examples per digit.\n' +
  'export const digitTrainingCodes = [\n' + encodings.join('\n') + '\n];\n');
