import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import test from 'node:test';

const directory = new URL('../src/', import.meta.url);
const speaker = String.raw`(?:[ァ-ヶー]{2,8}(?:と[ァ-ヶー]{2,8})?|\$\{[^{}\r\n]+\})`;
const markup = new RegExp(String.raw`<(?:p|div|span|li|blockquote|br)\b[^>]*>\s*(?:<strong>\s*)?${speaker}\s*(?:</strong>\s*)?[「『]`, 'gu');
const textAssignment = /\.textContent\s*=\s*`\$\{[^{}\r\n]+\}[「『]/gu;

test('character lines use the common portrait and speech bubble', () => {
  const violations = [];
  for (const file of readdirSync(directory)) {
    if (!file.endsWith('.js')) continue;
    const source = readFileSync(new URL(file, directory), 'utf8');
    for (const pattern of [markup, textAssignment]) {
      for (const match of source.matchAll(pattern)) {
        const line = source.slice(0, match.index).split('\n').length;
        violations.push(`${file}:${line}`);
      }
    }
  }
  assert.deepEqual(violations, [], 'Use dialogue(speaker, line) for character lines');
});
