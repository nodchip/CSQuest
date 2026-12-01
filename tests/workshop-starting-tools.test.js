import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopStartingToolsTrials} from '../src/workshop-starting-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopStartingToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[[1,3,0],0,1,2]);
 assert.equal(trials.order.run([3,1,0]).ok,false);
 assert.deepEqual(trials.order.run([1,3,0]).plot.rows.map(r=>r[1]),['OSとローダー','Cランタイム','アプリケーション','ランタイムとOS']);
 assert.deepEqual(trials.input.run([0]).plot.rows,[
  ['5','quiet','5 quiet','空','0'],['5','設定なし','5 normal','空','0'],
  ['9','quiet','空','invalid quantity','2'],['渡す値なし','設定なし','空','invalid quantity','2'],
 ]);
 assert.equal(trials.services.run([2]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-starting-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='runtime-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-machine-shelves"]),false);
 assert.equal(visible(["workshop-named-methods"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopStartingToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
