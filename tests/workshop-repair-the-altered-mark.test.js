import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRepairTheAlteredMarkTrials} from '../src/workshop-repair-the-altered-mark.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRepairTheAlteredMarkTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.correction.run([trials.correction.answer].flat()).plot.rows.map(r=>r[1]),["2・4の組が不一致","6番の印","0110011","確認に一致"]);
 assert.deepEqual(trials.extended.run([trials.extended.answer].flat()).plot.rows.map(r=>r[2]),["一致","不一致","一致","不一致"]);
 assert.deepEqual(trials.extended.run([trials.extended.answer].flat()).plot.rows.map(r=>r[3]),["そのまま","場所を特定して訂正","検出して知らせ、訂正しない","全体の確認印を訂正"]);
 assert.deepEqual(trials.network.run([trials.network.answer].flat()).plot.rows.map(r=>r[2]),["000","011","位置6"]);
 assert.deepEqual(trials.storage.run([trials.storage.answer].flat()).plot.rows.map(r=>r[2]),["B=0","AとBの組は01、10"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-repair-the-altered-mark';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running')?.available.includes(id)??false;
 assert.equal(visible(["workshop-which-light-stays-on"]),false);
 assert.equal(visible(["workshop-send-the-same-request-once-more"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRepairTheAlteredMarkTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-repair-the-altered-mark";
 const trials=[[[["run"],"不一致の組 2、4"],[["flip:2","run"],"まだ不一致"],[["reset","flip:6","run"],"元の並びに戻った"]],[[["run"],"変わった位置を直せる"],[["damage:double","run"],"変化は見つかった。送り直しを頼む"],[["damage:last","run"],"全体の印だけ直せる"]],[[["run"],"送り直しを頼む"],[["mark:clean","run"],"この点検を通った"]],[[["run"],"復元候補 10"],[["loss:both","run"],"復元候補 01、10"]]];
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
