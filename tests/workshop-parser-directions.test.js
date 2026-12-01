import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopParserDirectionsTrials} from '../src/workshop-parser-directions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopParserDirectionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.table.run([1]).plot.rows,[['(','S → ( S )'],['a','S → a'],[')','S は何も置かない'],['$','S は何も置かない'],['+','規則なし']]);
 assert.deepEqual(trials.top.run([0]).plot.rows[2],['S ) $',')','S は何も置かない']);
 assert.match(trials.bottom.run([2]).plot.rows[2][3],/S → a で還元/);
 assert.match(trials.bottom.run([2]).plot.rows[4][3],/S → \( S \) で還元/);
 assert.deepEqual(trials.compare.run([1]).plot.rows.map(([,ll,lr])=>[ll,lr]),[
  ['受理','受理'],['受理','受理'],['受理','受理'],['受理','受理'],['受理','受理'],['拒否','拒否'],['拒否','拒否'],['拒否','拒否'],
 ]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-parser-directions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reading-spell-scrolls')?.available.includes(id)??false;
 assert.equal(visible(["workshop-grammar-trees"]),false);
 assert.equal(visible(["workshop-grammar-routes"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopParserDirectionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
