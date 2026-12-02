import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeAndCrossPlatformMobile} from '../src/workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=nativeAndCrossPlatformMobile;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["各端末の道具やUIを直接使いやすい。似た仕事も端末ごとに作る場合がある","同じ計算や画面を共有できる場合がある。固有の機能には別の部品が必要なこともある","端末ごとの権限、動作、利用者への配布を確かめる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["必要な時に届き、操作がわかるか実機条件で測る","データの解釈や時刻の計算を引き続き共有できるか","固有の部品、保守する量と試験の作業を比べ直す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions"]),false);
 assert.equal(visible(["workshop-request-a-bounded-page-of-ferry-times-and-handle-an-interrupted-mobile-connection"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(nativeAndCrossPlatformMobile).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work";
 const trials=[[[["show","run"],"手入れする仕掛け 2か所"],[["share","show","run"],"手入れする仕掛け 1か所"]],[[["ring","run"],"木の札 5拍、間に合わない"],[["fit","ring","run"],"木の札 2拍、間に合った"],[["update","ring","run"],"二つの札の時刻 09:20"]]];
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
