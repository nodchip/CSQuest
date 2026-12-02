import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {partitionConsistencyAvailability} from '../src/workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=partitionConsistencyAvailability;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1]);
 assert.deepEqual(trials.partition.run([trials.partition.answer].flat()).plot.rows.map(r=>r[1]),["青札を7から9に更新し、完了を返した","西と通信できず、古い青札7が手元にある","西の更新が終わった後で青札を読む"]);
 assert.deepEqual(trials.choice.run([trials.choice.answer].flat()).plot.rows.map(r=>r[1]),["確定した最新値を使って許可する","写しが古いと示しても、すぐ案内したい"]);
 assert.deepEqual(trials.scope.run([trials.scope.answer].flat()).plot.rows.map(r=>r[1]),["この操作は今は完了していない","写しの取得時刻や版は分かる範囲で知らせる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-latest-entries-and-keep-their-causes"]),false);
 assert.equal(visible(["workshop-agree-on-the-entry-after-one-council-room-goes-quiet"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(partitionConsistencyAvailability).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut";
 const trials=[[[["update","read","run"],"東の控えで見えた数は7"],[["open","sync","read","run"],"新しい控えで9を読んだ"]],[[["permit","saved","run"],"前の7では通行を決められない"],[["verified","run"],"通行札の答えは確認まで保留"],[["tour","saved","run"],"道案内は朝の控えと添えて渡した"]],[[["request","announce","run"],"いまは通行札の数を確かめられない"],[["open","take","announce","run"],"届いた控えを照合し、通行札は9枚と伝えた"]]];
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
