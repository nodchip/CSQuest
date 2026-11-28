import test from 'node:test';
import assert from 'node:assert/strict';
import {servoBridgeSample} from '../src/workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=servoBridgeSample;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.target.run([trials.target.answer].flat()).plot.rows.map(r=>r[2]),["０°","（読取り−20）÷60×120°","120°","値を使わず、決めた待機状態を示す"]);
 assert.deepEqual(trials.movement.run([trials.movement.answer].flat()).plot.rows.map(r=>r[2]),["センサーの値を換算","一刻あたり最大15°進む模型","届いたかを別に確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting"]),false);
 assert.equal(visible(["workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(servoBridgeSample).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
