import test from 'node:test';
import assert from 'node:assert/strict';
import {lightSensorSignalChain} from '../src/workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lightSensorSignalChain;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.voltage.run([trials.voltage.answer].flat()).plot.rows.map(r=>r[2]),["10 kΩ","10 kΩ","間の電圧＝3.3×固定抵抗÷抵抗の和"]);
 assert.deepEqual(trials.acquire.run([trials.acquire.answer].flat()).plot.rows.map(r=>r[2]),["高い方と低い方を校正","境目の揺れをならす","端より大きいか小さい場合に範囲に収める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives"]),false);
 assert.equal(visible(["workshop-follow-the-image-operations-of-a-trained-digit-recognition-model"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(lightSensorSignalChain).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
