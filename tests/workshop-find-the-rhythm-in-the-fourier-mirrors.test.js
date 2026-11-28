import test from 'node:test';
import assert from 'node:assert/strict';
import {rhythmFourierMirrors} from '../src/workshop-find-the-rhythm-in-the-fourier-mirrors.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rhythmFourierMirrors;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.spectrum.run([trials.spectrum.answer].flat()).plot.rows.map(r=>r[2]),["0、4、8、12が各25%","0、4、8、12が各25%","0が37.5%、5と11が約23.36%ずつ"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["元の間隔に振幅を置く","振幅を足して干渉させる","測定の確率を記録","古典の計算で繰り返す間隔を確かめる"]);
 assert.deepEqual(trials.denom.run([trials.denom.answer].flat()).plot.rows.map(r=>r[2]),["2。候補1は合わない","1。候補4が合う","4。候補2は合わない","1。候補4が合う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-the-rhythm-in-the-fourier-mirrors';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-rule-hidden-in-the-paired-tiles"]),false);
 assert.equal(visible(["workshop-send-two-phases-to-the-right-exit"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(rhythmFourierMirrors).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
