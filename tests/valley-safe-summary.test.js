import test from 'node:test';
import assert from 'node:assert/strict';
import {valleySafeSummaryTrials} from '../src/valley-safe-summary.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleySafeSummaryTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[2,[0,1,3],0,1]);
 assert.equal(trials.inspect.run([2]).plot.rows[2][2],'未記録');
 for(let mask=0;mask<16;mask++){
  const selected=Array.from({length:4},(_,index)=>index).filter(index=>mask&(1<<index));
  assert.equal(trials.explore.run(selected).ok,mask===11);
 }
 assert.deepEqual(trials.explore.run([0,1,3]).plot.rows,[['全体','7／8',3,5.57],['西','3／4',3,2.67],['東','4／4',4.5,7.75]]);
 assert.match(trials.release.run([1]).lines[0],/人数を制限するだけ/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-safe-summary';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='restore-audit')?.available.includes(id)??false;
 assert.equal(visible(["valley-record-protection"]),false);
 assert.equal(visible(["valley-restore-audit"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleySafeSummaryTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
