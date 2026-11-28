import test from 'node:test';
import assert from 'node:assert/strict';
import {microcontrollerLanternApplication} from '../src/workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=microcontrollerLanternApplication;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["観測を処理し、何を表示するかを判断","今の状態を保持し、次に確認する時点を知らせる","計測した値を入れ、灯りに結果を出す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["組込み用の命令とメモリ使用量が出た","固定の四入力で、予定の状態と一致した","起動、電力、実際の端子や処理の時間は別の確認が要る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy"]),false);
 assert.equal(visible(["workshop-choose-between-an-fpga-pipeline-and-software-and-specify-the-bridge"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(microcontrollerLanternApplication).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
