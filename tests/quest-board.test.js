import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createQuestCatalog, curriculumAreas, curriculumProgress, curriculumQuestProgress, questBoardDetails, readQuestAreas, searchQuestCatalog } from '../src/quest-board.js';

test('board finds the original areas in the audited curriculum', () => {
  const evidence = readFileSync(new URL('../docs/curriculum-verification.csv', import.meta.url), 'utf8');
  const byQuest = readQuestAreas(evidence);
  assert.deepEqual(new Set([...byQuest.values()].flatMap(areas => [...areas])), new Set(Object.keys(curriculumAreas)));
  assert.ok(byQuest.get('tower-name-lab').has('NC'));
  assert.ok(byQuest.get('valley-database-pipeline').has('DM'));
});

test('curriculum progress counts every audited item and requires all its quests', () => {
  const evidence = readFileSync(new URL('../docs/curriculum-verification.csv', import.meta.url), 'utf8');
  const items = evidence.trim().split(/\r?\n/).slice(1).map(row => {
    const [sourceId, ids] = row.split(',', 2);
    return {sourceId, area: sourceId.split('-')[0], questIds: ids.split(';').map(id => id.trim())};
  });
  const progress = curriculumProgress(items, new Set(items.flatMap(item=>item.questIds)));
  assert.equal(Object.keys(progress).length,17);
  assert.equal(Object.values(progress).reduce((sum, item)=>sum+item.topic.done,0),2227);
  assert.equal(Object.values(progress).reduce((sum, item)=>sum+item.outcome.done,0),1305);
  const shared = [{area:'AL', sourceId:'AL-Test:topic:cs-core:1', questIds:['branch','forest']}];
  assert.deepEqual(curriculumProgress(shared, new Set(['forest'])).AL.topic,{total:1,done:0});
  const related = readQuestAreas('source_id,quest_ids,evidence\nAL-Test:topic:cs-core:1,branch;forest,ignored\nAL-Test:outcome:cs-core:1,forest,ignored\nHCI-Test:topic:cs-core:1,forest,ignored');
  const quests = curriculumQuestProgress(related, new Set(['forest']));
  assert.deepEqual(quests.AL,{total:2,done:1});
  assert.deepEqual(quests.HCI,{total:1,done:1});
  assert.deepEqual(curriculumProgress(shared, new Set(['branch','forest'])).AL.topic,{total:1,done:1});
});

test('board de-duplicates quests and searches by area and normalized text', () => {
  const region = { id: 'workshop', name: '精霊の工房' };
  const groups = { workshop: [
    { title: '工房の依頼', quests: ['branch', 'forest'] },
    { title: 'もう一つの依頼', quests: ['forest', 'workshop-opening'] },
  ] };
  const titles = { branch: '道の条件を比べる', forest: '森の札 Ａ', 'workshop-opening': '工房に灯りをともす' };
  const entries = createQuestCatalog([region], groups, id => titles[id], new Set(['forest']));
  const byQuest = readQuestAreas('source_id,quest_ids,evidence\nAL-Test:topic:cs-core:1,branch; forest,ignored');
  const context = { byQuest, completed: new Set(), discovered: new Set(['workshop']) };

  assert.deepEqual(entries.map(entry => [entry.id, entry.ready]), [['branch', false], ['forest', true], ['workshop-opening', false]]);
  assert.deepEqual(searchQuestCatalog(entries, { statuses: ['ready', 'locked'] }, context).map(entry => entry.id), ['branch', 'forest', 'workshop-opening']);
  assert.deepEqual(searchQuestCatalog(entries, { area: 'AL', query: '精霊 a' }, context).map(entry => entry.id), ['forest']);
});

test('board filters progress independently and searches only the displayed information', () => {
  const city = { id: 'city', name: '灯花の街' };
  const far = { id: 'garden', name: '星読みの庭園' };
  const entries = [
    { id: 'city-sort', region: city, title: '品札を並べる', group: '市場', ready: true },
    { id: 'branch', region: city, title: '秘密の行き先を調べる', group: '秘密の道', ready: false },
    { id: 'garden-sets', region: far, title: '花を集める', group: '花の届け先', ready: false },
    { id: 'forest', region: city, title: '薬草を届ける', group: '森', ready: true },
  ];
  const context = { byQuest: new Map([['garden-sets', new Set(['DM'])]]), completed: new Set(['forest']), discovered: new Set(['city']) };
  const ids = options => searchQuestCatalog(entries, options, context).map(entry => entry.id);

  assert.deepEqual(ids({}), ['city-sort']);
  assert.deepEqual(ids({ statuses: ['completed', 'ready'] }), ['city-sort', 'forest']);
  assert.deepEqual(ids({ statuses: [] }), []);
  assert.deepEqual(ids({ statuses: ['locked'], query: '秘密' }), []);
  assert.deepEqual(ids({ statuses: ['locked'], query: '星読みの庭園' }), []);
  assert.deepEqual(ids({ statuses: ['locked'], query: '灯花の街' }), ['branch']);
  assert.deepEqual(ids({ statuses: ['locked'], area: 'DM', query: 'データ管理' }), ['garden-sets']);
  assert.deepEqual(questBoardDetails(entries[2], context), { status: 'locked', title: '未公開の依頼', region: 'まだ知らない土地', group: '', areas: ['データ管理'] });
});
