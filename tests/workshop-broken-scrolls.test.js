import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopBrokenScrollsTrials} from '../src/workshop-broken-scrolls.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopBrokenScrollsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.equal(trials.panic.run([0]).plot.rows[0][1],'火=1 ／ 風=3');
 assert.equal(trials.panic.run([0]).plot.rows[1][1],'火=1 ／ 土=4');
 assert.equal(trials.panic.run([0]).plot.rows[1][2],'風 ／ = ／ 3');
 assert.equal(trials.repair.run([1]).plot.rows[1][3],'火=1 ／ 水=2（区切りを仮追加） ／ 風=3 ／ 土=4');
 assert.match(trials.verify.run([2]).plot.rows[2][2],/末尾.*; が必要/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-broken-scrolls';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reading-spell-scrolls')?.available.includes(id)??false;
 assert.equal(visible(["workshop-parser-plates"]),false);
 assert.equal(visible(["workshop-grammar-repair"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopBrokenScrollsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
