import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileAugmentedRealityGuidance} from '../src/workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileAugmentedRealityGuidance;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["端末が動いても画面の同じところに出る","端末の姿勢と、現地に置いた基準から画面上の位置を更新","暗さ、隠れた目印、姿勢が推定できるか確かめる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["位置が未確認だと伝え、古い場所に固定した指示を使わない","地図と文字の案内を選べる","使う目的と保存の範囲。必要でない撮影はしない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-collect-permitted-motion-samples-and-log-each-mobile-batch-once"]),false);
 assert.equal(visible(["workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobileAugmentedRealityGuidance).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide";
 const trials=[[[["look","run"],"桟橋とのずれ 0目盛り"],[["turn","look","run"],"桟橋とのずれ 37目盛り"],[["anchor","look","run"],"桟橋とのずれ 0目盛り"]],[[["look","run"],"窓の印 桟橋を指した"],[["dark","look","run"],"窓の印 位置が分からず印を止めた"],[["deny","guide","run"],"別の案内 広場から川沿いを北へ、石の桟橋"]]];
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
