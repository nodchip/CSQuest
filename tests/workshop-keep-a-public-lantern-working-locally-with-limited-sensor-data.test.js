import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {localLanternAndIotRecords} from '../src/workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=localLanternAndIotRecords;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["点かなくなる","通行に必要な灯りを保てる","通信が戻ると個人別の通過記録もまとめて送る"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["残る機能と保護、代替機や変更の計画","計数の目的、保存の期間、相談先","機器、保管先、復旧用の写しに残るデータを確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-society')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-a-useful-path-counter-without-collecting-travel-histories"]),false);
 assert.equal(visible(["workshop-verify-an-urgent-ferry-message-through-a-known-independent-channel"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(localLanternAndIotRecords).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data";
 const trials=[[[["run"],"夜の道を照らした"],[["when:no","run"],"返事がなく灯らなかった"],[["work:local","run"],"夜の道を照らした"],[["keep:detail","run"],"時刻と人を結ぶ控えも溜まっていた"]],[[["run"],"次の灯りがまだなく暗い"],[["plan:swap","run"],"遠くの倉や予備の写しはまだ調べていない"],[["plan:audit","run"],"復旧に使う写しまで確認した"]]];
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
