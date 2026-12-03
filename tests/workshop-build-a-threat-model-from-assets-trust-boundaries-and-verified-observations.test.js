import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborThreatModel} from '../src/workshop-build-a-threat-model-from-assets-trust-boundaries-and-verified-observations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborThreatModel;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["時刻の読取りは公開","必要な係だけが担当便の名簿を読む","公開の写しには時刻だけ出す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["公開は時刻だけ。名簿を読めるのは担当の係のみ","公開による漏えい。公開用へ名前が残る設定","公開のデータを分離。出力、履歴、写しの保存先も点検"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-threat-model-from-assets-trust-boundaries-and-verified-observations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-engineering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures"]),false);
 assert.equal(visible(["workshop-trace-a-ferry-contact-record-through-access-correction-and-retention"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborThreatModel).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-build-a-threat-model-from-assets-trust-boundaries-and-verified-observations";
 const trials=[[[["run"],"誰でも入れる広場"],[["path:clerk","run"],"担当を確かめて開く棚"],[["path:copy","run"],"出航の時刻だけ"]],[[["run"],"出航は11時、旅人の名前"],[["shelf:public","run"],"控えに残っているもの 出航は11時"],[["shelf:history","run"],"前の控えの期限"]]];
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
