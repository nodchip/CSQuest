import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createQuestCatalog, curriculumAreas, readQuestAreas, searchQuestCatalog } from '../src/quest-board.js';

test('board finds the original areas in the audited curriculum', () => {
  const evidence = readFileSync(new URL('../docs/curriculum-verification.csv', import.meta.url), 'utf8');
  const byQuest = readQuestAreas(evidence);
  assert.deepEqual(new Set([...byQuest.values()].flatMap(areas => [...areas])), new Set(Object.keys(curriculumAreas)));
  assert.ok(byQuest.get('tower-name-lab').has('NC'));
  assert.ok(byQuest.get('valley-database-pipeline').has('DM'));
});

test('board de-duplicates quests and searches by area, learning path and normalized text', () => {
  const region = { id: 'workshop', name: '精霊の工房' };
  const groups = { workshop: [
    { title: '工房の依頼', quests: ['branch', 'forest'] },
    { title: 'もう一つの依頼', quests: ['forest', 'workshop-opening'] },
  ] };
  const titles = { branch: '道の条件を比べる', forest: '森の札 Ａ', 'workshop-opening': '工房に灯りをともす' };
  const entries = createQuestCatalog([region], groups, id => titles[id], new Set(['forest']));
  const byQuest = readQuestAreas('source_id,quest_ids,evidence\nAL-Test:topic:cs-core:1,branch; forest,ignored');

  assert.deepEqual(entries.map(entry => [entry.id, entry.ready]), [['branch', false], ['forest', true], ['workshop-opening', false]]);
  assert.deepEqual(searchQuestCatalog(entries, { path: 'first' }).map(entry => entry.id), ['workshop-opening', 'forest', 'branch']);
  assert.deepEqual(searchQuestCatalog(entries, { area: 'AL', query: '精霊 a' }, byQuest).map(entry => entry.id), ['forest']);
});
