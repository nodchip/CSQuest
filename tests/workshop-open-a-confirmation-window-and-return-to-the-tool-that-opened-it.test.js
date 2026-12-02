import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {windowAndIconSemantics} from '../src/workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=windowAndIconSemantics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.window.run([trials.window.answer].flat()).plot.rows.map(r=>r[2]),["ボタンが小窓を開く","後ろの作業帳は一時操作しない","窓を開いたボタンから操作を続ける"]);
 assert.deepEqual(trials.icon.run([trials.icon.answer].flat()).plot.rows.map(r=>r[2]),["押すと今の変更が保存される","作業の変更を捨てる","操作は割り当てない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike"]),false);
 assert.equal(visible(["workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(windowAndIconSemantics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it";
 const trials=[[[["cancel","run"],"作業帳 書きかけを残した"],[["confirm","run"],"作業帳 今の内容を保存した"]],[[["inspect","run"],"読み上げ 二枚とも「箱」"],[["visible","inspect","run"],"照合 目で読む言葉と読み上げが違う"],[["match","quiet","inspect","run"],"照合 どちらの道具も名前がそろった"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
