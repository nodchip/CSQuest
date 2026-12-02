import test from 'node:test';
import assert from 'node:assert/strict';
import {gameEventStreaming} from '../src/workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameEventStreaming;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["ゲームの映像、実況や音、字幕を適切に合わせる","複数の品質で同じ時間の区切りを作り、その目次を用意","目次から区切りを読み、通信や再生の状態に合う品質を選ぶ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["1,000×4Mbps＝4,000Mbps","拠点が同じ区切りを再利用できる場合は、元から同じものを毎回送る必要はない","遅延や字幕の確認、試合の記録を教える用途に使う条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets"]),false);
 assert.equal(visible(["workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameEventStreaming).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches";
 const trials=[[[["path:steady","quality:detail","caption:same","run"],"絵が止まって待った時間 0拍"],[["path:uneven","run"],"絵が止まって待った時間 4拍"],[["quality:adapt","caption:offset","run"],"ゴールを知らせる札 4番目の絵で表示"],[["caption:same","run"],"ゴールを知らせる札 3番目の絵と同時"]],[[["route:direct","demand:same","run"],"会場が送り出す枚数 1000枚"],[["route:villages","run"],"会場が送り出す枚数 4枚"],[["demand:mixed","run"],"会場が送り出す枚数 8枚"]]];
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
