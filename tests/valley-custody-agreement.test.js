import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyCustodyAgreementTrials} from '../src/valley-custody-agreement.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyCustodyAgreementTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,[1,2,3],2,0,1]);
 for(let mask=0;mask<16;mask++){
  const selected=Array.from({length:4},(_,index)=>index).filter(index=>mask&(1<<index));
  assert.equal(trials.sharing.run(selected).ok,mask===14);
 }
 assert.match(trials.sharing.run([0]).lines[0],/この目的への提供は約束されていません/);
 assert.deepEqual(trials.sharing.run([1,2,3]).plot.rows.map(row=>row[0]),['包みの受取','商人からの宣伝依頼','村の収穫報告']);
 assert.match(trials.design.run([0]).lines[0],/必要な欄、置く期間、開ける係/);
 assert.match(newEntrances['valley-custody-agreement'].lesson,/GDPR.*第5条.*第25条/);
 assert.match(trials.benefit.run([1]).lines[0],/不利益/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-custody-agreement';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='record-responsibility')?.available.includes(id)??false;
 assert.equal(visible(["valley-restore-audit"]),false);
 assert.equal(visible(["valley-restore-audit","valley-safe-summary"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyCustodyAgreementTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
