import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {routeCounterInputOutputPrivacy} from '../src/workshop-compare-voice-and-touch-privacy-at-a-busy-route-counter.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=routeCounterInputOutputPrivacy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["周囲も聞ける。音声が外部で処理される場合がある","名前を言わずに表示できる。後ろから見える可能性","周囲から隔てられる。会話や記録の扱いは別途確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["ボタンや文字でも同じ用件を探せる","受取先を本人が読み上げで確認できる","認識結果を出して、内容を変えたり取り消したりできる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-voice-and-touch-privacy-at-a-busy-route-counter';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-travelers-co-design-a-notice-and-share-decisions"]),false);
 assert.equal(visible(["workshop-widen-and-narrow-the-design-questions-in-a-double-diamond"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(routeCounterInputOutputPrivacy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-voice-and-touch-privacy-at-a-busy-route-counter";
 const trials=[[[["firm:broad","run"],"名前が聞こえた"],[["desk:plate","firm:just","run"],"後ろから手元の札の番号が見える"],[["desk:room","run"],"衝立の向こうに名前は聞こえなかった"],[["firm:broad","run"],"声で話したことも残った"]],[[["run"],"本人が選んだ手段では確かめられない"],[["plan:private","run"],"自分に合う方法で確かめられた"],[["visitor:listen","run"],"自分に合う方法で確かめられた"],[["visitor:mistake","run"],"その場で変えられない"],[["plan:undo","run"],"自分に合う方法で確かめられた"]]];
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
