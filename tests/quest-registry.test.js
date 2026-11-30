import assert from 'node:assert/strict';
import test from 'node:test';
import {allQuestGroups, applyQuestProgress, getQuestDefinition, questAtView, questDefinitions} from '../src/quest-registry.js';

test('each listed dependency resolves to a single quest in its region', () => {
  const found = new Map();
  for (const [region, groups] of Object.entries(allQuestGroups({completed: [], executed: true}, true))) {
    for (const group of groups) for (const id of group.quests) {
      const definition = getQuestDefinition(id);
      assert.equal(definition.region, region, id);
      assert.ok(definition.title, id);
      if (found.has(id)) assert.equal(found.get(id), region, id);
      found.set(id, region);
    }
  }
  assert.equal(found.size, questDefinitions.size);
});

test('quest lookup recognises an activity, its ending, and its saved route', () => {
  const adventure = {newActive: 'workshop-build-counter', cityQuest: 'city-sort', midActive: 'archive-search'};
  for (const [place, id] of [
    ['quest', 'workshop-opening'],
    ['opening-done', 'workshop-opening'],
    ['world-finale', 'world-finale'],
    ['new-quest', 'workshop-build-counter'],
    ['new-result', 'workshop-build-counter'],
    ['city-result', 'city-sort'],
    ['mid-quest', 'archive-search'],
    ['archive-utfmessage-combine', 'archive-utfmessage-combine'],
    ['garden-matrix-operations', 'garden-matrix-operations'],
  ]) assert.equal(questAtView(place, adventure)?.id, id, place);
  assert.equal(questAtView('travel', adventure), undefined);
  assert.equal(questAtView('city-quest', {}), undefined);
});

test('progress updates retain the old histories and record each achievement once', () => {
  const adventure = {completed: [], newDrafts: {'workshop-build-counter': [[0]]}};
  applyQuestProgress(adventure, 'archive-utfmessage-combine', {utfmessageCombineHistory: ['byte:41']}, false);
  assert.deepEqual(adventure.completed, []);
  assert.deepEqual(adventure.utfmessageCombineHistory, ['byte:41']);
  assert.deepEqual(adventure.newDrafts, {'workshop-build-counter': [[0]]});
  applyQuestProgress(adventure, 'archive-utfmessage-combine', {}, true);
  applyQuestProgress(adventure, 'archive-utfmessage-combine', {}, true);
  applyQuestProgress(adventure, 'world-finale', {}, true);
  assert.deepEqual(adventure.completed, ['archive-utfmessage-combine']);
  assert.equal(adventure.storyClimaxComplete, true);
});
