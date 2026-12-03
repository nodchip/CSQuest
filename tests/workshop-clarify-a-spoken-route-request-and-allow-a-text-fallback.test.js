import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {routeVoiceInterfaceClarification} from '../src/workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=routeVoiceInterfaceClarification;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["門か森かを確認","もう一度言うか、文字で選ぶ機会","同じ行き先と戻る操作"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["候補をやり直すか文字へ切り替える","以前の案内へ戻り、続けて聞き取らない","認識した言葉と次の操作を説明する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-three-dimensional-printing-or-other-fabrication-plan-for-a-part"]),false);
 assert.equal(visible(["workshop-keep-two-tile-pattern-drafts-and-undo-a-change-while-exploring"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(routeVoiceInterfaceClarification).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback";
 const trials=[[[["run"],"違う東森へ案内した"],[["next:ask","run"],"東門と本人に確かめてから案内した"],[["hear:noise","run"],"行き先は確認できていない"],[["next:written","run"],"東門と本人に確かめてから案内した"],[["hear:quiet","run"],"声の頼みは届いていない"]],[[["run"],"場所はまだ決まっていない"],[["next:stop","run"],"聞くのをやめた"],[["next:written","run"],"同じ候補を札から選べる"]]];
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
