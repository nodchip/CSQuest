import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopParserPlatesTrials} from '../src/workshop-parser-plates.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopParserPlatesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.equal(trials.scanner.run([1]).plot.rows[1][1],'WORD setup ／ EQ = ／ NUM 3');
 assert.equal(trials.conflict.run([0]).plot.rows[0][1],'S → WORD ／ S → WORD EQ NUM');
 assert.deepEqual(trials.generate.run([2]).plot.rows,[
  ['set lamp=12','受理','受理','受理'],['setup=3','候補が衝突','受理','受理'],
  ['set lamp','受理','受理','規則なし'],['lamp','候補が衝突','受理','規則なし'],
  ['lamp=','候補が衝突','必要な札がない','必要な札がない'],
  ['lamp=@','札にできない文字 @','札にできない文字 @','札にできない文字 @'],
 ]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-parser-plates';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reading-spell-scrolls')?.available.includes(id)??false;
 assert.equal(visible(["workshop-grammar-routes"]),false);
 assert.equal(visible(["workshop-parser-directions"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopParserPlatesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
