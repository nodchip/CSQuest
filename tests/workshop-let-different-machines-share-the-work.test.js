import test from 'node:test';
import assert from 'node:assert/strict';
import {differentMachinesShareWork} from '../src/workshop-let-different-machines-share-the-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=differentMachinesShareWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.within.run([trials.within.answer].flat()).plot.rows.map(r=>r[2]),["待たない","直前の結果を待つ","束の中では待ち、束同士は待たない"]);
 assert.deepEqual(trials.compiler.run([trials.compiler.answer].flat()).plot.rows.map(r=>r[3]),["19・27","2・467559719"]);
 assert.deepEqual(trials.across.run([trials.across.answer].flat()).plot.rows.map(r=>r[2]),["0〜2","2〜3","3〜5","3〜5","5〜6","6〜7"]);
 assert.deepEqual(trials.decision.run([trials.decision.answer].flat()).plot.rows.map(r=>r[1]),["CPU単独4刻、GPU経由7刻","大きな入力で処理、転送、待機を再比較","どの部品がどの値を待つか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-different-machines-share-the-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-the-circuits-that-run-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-the-load-without-wasting-power"]),false);
 assert.equal(visible(["workshop-follow-the-machines-through-the-ages"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(differentMachinesShareWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
