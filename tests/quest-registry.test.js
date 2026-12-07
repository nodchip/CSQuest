import assert from 'node:assert/strict';
import test from 'node:test';
import {allQuestGroups, applyQuestProgress, getQuestDefinition, questAtView, questDefinitions, completedQuestIds, regionalQuestProgress, questCollectionProgress} from '../src/quest-registry.js';
import {newEntrances} from '../src/new-entrances.js';
import {questGroupPlans, unlockedQuestGroups, updateQuestGroupNotices} from '../src/quest-group-unlocks.js';
import {workshopGroupPlacements, workshopQuestPlacements} from '../src/workshop-regional-assignments.js';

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

test('the gathering is a separate milestone required for the memento', () => {
  const complete = {executed:true, completed:[...questDefinitions.keys(),'world-finale'], storyClimaxComplete:true};
  assert.equal(questDefinitions.size,2023);
  assert.equal(completedQuestIds(complete).has('world-finale'),false);
  assert.deepEqual(questCollectionProgress(complete), {done:2023,total:2023,percent:100,complete:true});
  const incomplete={...complete,storyClimaxComplete:false};
  assert.deepEqual(questCollectionProgress(incomplete), {done:2023,total:2023,percent:100,complete:false});
  const oneLeft={...complete,completed:complete.completed.filter(id=>id!=='city-sort')};
  assert.deepEqual(questCollectionProgress(oneLeft), {done:2022,total:2023,percent:99.9,complete:false});
  const partial = completedQuestIds({executed:true,completed:['city-sort','city-sort','unknown']});
  assert.deepEqual([...partial],['workshop-opening','city-sort']);
  const regions=Object.values(regionalQuestProgress(completedQuestIds(complete)));
  assert.equal(regions.length,16);
  assert.ok(regions.every(count=>count.done===count.total));
  assert.equal(regions.reduce((sum,count)=>sum+count.total,0),2023);
});

test('a failed opening attempt does not count and replay keeps the first success', () => {
  const attempt = {executed:true, program:['forward'], completed:[]};
  assert.equal(completedQuestIds(attempt).has('workshop-opening'),false);
  assert.equal(completedQuestIds({...attempt,program:['forward','forward']}).has('workshop-opening'),true);
  assert.equal(completedQuestIds({...attempt,openingComplete:true}).has('workshop-opening'),true);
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

test('relocated requests keep their IDs and have the new region and request giver', () => {
  const adventure={completed: [], executed: true};
  const groups=allQuestGroups(adventure,true);
  for (const [id,{region,person}] of workshopQuestPlacements) {
    assert.equal(getQuestDefinition(id).region,region,id);
    assert.equal(newEntrances[id].region,region,id);
    assert.equal(newEntrances[id].person,person,id);
    assert.ok(groups[region].some(group=>group.quests.includes(id)),id);
    assert.ok(!groups.workshop.some(group=>group.quests.includes(id)),id);
  }
  for (const [id,{region,title}] of Object.entries(workshopGroupPlacements)) {
    assert.equal(groups[region].find(group=>group.id===id).title,title);
  }
});

test('a restored workshop notification moves with the request and retains its status', () => {
  const group='curriculum-git-animation';
  const other='curriculum-ai-machine-learning';
  const adventure={completed: [], executed: true,questGroups:{known:{workshop:[group,other]},pending:{workshop:[group]}}};
  const groups=allQuestGroups(adventure,false);
  updateQuestGroupNotices(adventure,groups);
  assert.ok(adventure.questGroups.known.tailor.includes(group));
  assert.ok(adventure.questGroups.pending.tailor.includes(group));
  assert.ok(adventure.questGroups.known.observatory.includes(other));
  assert.ok(!adventure.questGroups.known.workshop.includes(group));
  assert.ok(!adventure.questGroups.pending.workshop.includes(group));
});

test('completing two observation requests opens the next group of experiments', () => {
  const view=allQuestGroups({completed:[],executed:true},true).observatory;
  const visible=completed=>unlockedQuestGroups(view,questGroupPlans.observatory,completed).map(group=>group.id);
  const requests=view.find(group=>group.id==='curriculum-ai-vision').quests;
  const advanced='curriculum-ai-machine-learning';
  assert.ok(!visible(requests.slice(0,1)).includes(advanced));
  assert.ok(visible(requests.slice(0,2)).includes(advanced));
});

test('the notice office opens related routes from both starting groups',()=>{
  const groups=allQuestGroups({completed:[],executed:true},true).guide;
  const visible=completed=>new Set(unlockedQuestGroups(groups,questGroupPlans.guide,completed).map(group=>group.id));
  assert.ok(!visible(['guide-access']).has('local-6'));
  const traveller=visible(['guide-access','guide-observe']);
  for(const id of ['local-6','local-36','usability'])assert.ok(traveller.has(id),id);
  for(const id of ['local-20','local-30','local-40','local-50'])assert.ok(!traveller.has(id),id);
  const local=visible(['guide-privacy','guide-release-duty']);
  for(const id of ['local-14','local-20','local-40'])assert.ok(local.has(id),id);
  for(const id of ['local-6','local-36','local-62'])assert.ok(!local.has(id),id);
});

test('two forge circuit requests open the instruction practice in the forge',()=>{
  const groups=allQuestGroups({completed:[],executed:true},true).forge;
  const requests=groups.find(group=>group.id==='build-the-circuits-that-run-the-workshop').quests;
  const advanced='see-how-the-workshop-runs-its-instructions';
  const visible=completed=>unlockedQuestGroups(groups,questGroupPlans.forge,completed).some(group=>group.id===advanced);
  assert.equal(visible(requests.slice(0,1)),false);
  assert.equal(visible(requests.slice(0,2)),true);
});
