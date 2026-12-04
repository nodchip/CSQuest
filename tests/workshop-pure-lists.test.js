import test from 'node:test';
import assert from 'node:assert/strict';
import {runWorkshopTotals,workshopPureListTrials} from '../src/workshop-pure-lists.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';

const id='workshop-pure-lists';
const ids=list=>list.map(node=>node.id).join('');
const values=list=>list.map(node=>node.value);

test('先頭の1枚を加えても元の版と共有する札が残る',()=>{
 const {front}=workshopPureListTrials;
 const correct=front.run([0]);
 assert.equal(correct.ok,true);
 assert.equal(ids(correct.plot.lists.old),'ABC');
 assert.equal(ids(correct.plot.lists.front),'XABC');
 assert.equal(front.run([1]).ok,false);
 assert.equal(ids(front.run([1]).plot.lists.old),'XABC');
 assert.equal(Object.hasOwn(front.run([2]).plot.lists,'old'),false);
});

test('途中の変更はその前の札を写し、元の版を変更せず末尾を共有する',()=>{
 const {change}=workshopPureListTrials;
 const {lists}=change.run([1]).plot;
 assert.equal(ids(lists.old),'ABC');
 assert.equal(ids(lists.changed),'PDC');
 assert.deepEqual(values(lists.old),[1,2,3]);
 assert.deepEqual(values(lists.changed),[1,9,3]);
 assert.deepEqual(values(change.run([0]).plot.lists.old),[1,9,3]);
 assert.equal(ids(change.run([2]).plot.lists.changed),'PDQ');
});

test('中身で数え、同じ入力で状態を持ち越すかどうかを比べる',()=>{
 assert.match(workshopPureListTrials.equality.run([1]).lines[0],/札Aを見る席は2つです.*「1、2」を読める席は3つです/);
 assert.match(workshopPureListTrials.plain.run([0]).lines[0],/足すと 11.*もとの 3・1・5・3/);
 assert.deepEqual(runWorkshopTotals([1,2,3]),[6,6]);
 assert.deepEqual(runWorkshopTotals([1,2,3],true),[6,12]);
 assert.deepEqual(runWorkshopTotals([],true),[0,0]);
});

test('5段階の操作と判定が一致し、入れ子の箱を調べた後に開く',()=>{
 const quest=newEntrances[id];
 const trials=Object.values(workshopPureListTrials);
 assert.equal(trials.length,5);
 assert.equal(quest.scenarios.length,5);
 for(const [index,trial] of trials.entries()){
  const stage=quest.scenarios[index];
  assert.match(stage.operationTrial,/^fpl-pure-/);
  for(const selection of [[],[0],[1],[2],[3],[0,1],[0,0]])assert.equal(trial.run(selection).ok,checkNewEntrance(id,index,selection));
 }
 const available=completed=>workshopQuestGroups(completed,false,true)[0].available.includes(id);
 assert.equal(available([]),false);
 assert.equal(available(['workshop-recursion-choice']),true);
 assert.equal(available([id]),true);
});
