import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopListenForTheBusyStepTrials} from '../src/workshop-listen-for-the-busy-step.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopListenForTheBusyStepTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,1,0,1]);
 assert.deepEqual(trials.purposes.run([trials.purposes.answer].flat()).plot.rows.map(r=>r[0]),["使う人が一回待った長さ","CPUを多く使う関数","プログラムが使う割当ての量"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[0]),["板を処理する","結果を集める"]);
 assert.deepEqual(trials.profile.run([trials.profile.answer].flat()).plot.rows.map(r=>r[1]),["578","21","17","616"]);
 assert.deepEqual(trials.interpretation.run([trials.interpretation.answer].flat()).plot.rows.map(r=>r[0]),["板を処理する関数で多く標本を取った","結果を集める関数にも少し時間がある","ある関数の標本が0","処理の外に通信待ちがある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-listen-for-the-busy-step';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='trust-the-workshop-copy')?.available.includes(id)??false;
 assert.equal(visible(["workshop-how-much-more-work"]),false);
 assert.equal(visible(["workshop-track-the-slow-path"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopListenForTheBusyStepTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
