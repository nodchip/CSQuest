import test from 'node:test';
import assert from 'node:assert/strict';
import {periodTrialForBoxes} from '../src/workshop-build-a-period-trial-for-the-boxes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=periodTrialForBoxes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.assemble.run([trials.assemble.answer].flat()).plot.rows.map(r=>r[2]),["0～511の振幅","間隔6の繰り返し","番号と分布","検査結果"]);
 assert.deepEqual(trials.samples.run([trials.samples.answer].flat()).plot.rows.map(r=>r[3]),["1は合わない","6は合う","3は合わない","2は合わない"]);
 assert.deepEqual(trials.classical.run([trials.classical.answer].flat()).plot.rows.map(r=>r[2]),["6を確認","前後の7・9を作る","7×3で21"]);
 assert.deepEqual(trials.retry.run([trials.retry.answer].flat()).plot.rows.map(r=>r[2]),["偶数なので続ける","奇数なので別の底を試す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-period-trial-for-the-boxes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-two-phases-to-the-right-exit"]),false);
 assert.equal(visible(["workshop-find-the-rhythm-in-the-fourier-mirrors"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(periodTrialForBoxes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
