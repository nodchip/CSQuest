import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {assetsThatKeepItRunning} from '../src/workshop-guard-the-assets-that-keep-it-running.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=assetsThatKeepItRunning;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.assets.run([trials.assets.answer].flat()).plot.rows.map(r=>r[2]),["整備担当が承認済み部品を使う","封印された保管器の署名機能を使う","権限のある担当だけが復元を始める","割り当てた部屋と道具だけ使う"]);
 assert.deepEqual(trials.rank.run([trials.rank.answer].flat()).plot.rows.map(r=>r[3]),["12","8","6","4"]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[2]),["手元の信頼する鍵、旧版への戻りを防ぐ方針","変化があれば記録して担当へ知らせる","復旧の手順と控えの検査、鍵の更新"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["検査を担当する鍵と設定の維持","控えの利用権限・更新・定期点検","次回の点検日と担当"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-guard-the-assets-that-keep-it-running';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-learn-which-orders-suit-each-design"]),false);
 assert.equal(visible(["workshop-send-only-the-total-from-the-store-room"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(assetsThatKeepItRunning).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-guard-the-assets-that-keep-it-running";
 const trials=[[[["run"],"引き受けてもらった"],[["who:visitor","run"],"引き受けられない"],[["item:seal","who:keeper","action:sign","run"],"引き受けてもらった"],[["item:spare","who:maker","action:start","run"],"引き受けてもらった"],[["item:room","who:keeper","action:read","run"],"引き受けてもらった"]],[[["run"],"点検の目安 12"],[["incident:seal","run"],"点検の目安 8"],[["incident:spare","run"],"点検の目安 4"],[["condition:aging","run"],"点検の目安 16"]],[[["run"],"印を照合して保留した"],[["issue:damaged","guard:observe","run"],"番人に知らせた"],[["guard:recover","run"],"仕事を再開した"],[["issue:lost","run"],"予備が見つからない"]],[[["run"],"予備が見つからない"],[["backup:ready","run"],"仕事を再開した"]]];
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
