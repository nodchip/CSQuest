import test from 'node:test';
import assert from 'node:assert/strict';
import {ledSwitchCircuit} from '../src/workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ledSwitchCircuit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.switch.run([trials.switch.answer].flat()).plot.rows.map(r=>r[2]),["LEDを消す","LEDを点灯","動かない理由を表示"]);
 assert.deepEqual(trials.drive.run([trials.drive.answer].flat()).plot.rows.map(r=>r[2]),["抵抗の電圧差を使って電流を見積もる","必要な駆動段や電源を別に確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness"]),false);
 assert.equal(visible(["workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ledSwitchCircuit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
