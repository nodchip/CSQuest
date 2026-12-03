import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {harborWebCloudMobile} from '../src/workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborWebCloudMobile;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["時刻だけ読む。名簿は不要","係が必要な便の名簿を扱う","担当便の状態だけを短時間確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["今後のアクセスを止める","すでに保存した内容への影響を小さくする","端末に指示が届いたときに実施できる場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands"]),false);
 assert.equal(visible(["workshop-review-evidence-before-trusting-an-external-archive"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborWebCloudMobile).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service";
 const trials=[[[["run"],"出航の時刻、運休の知らせ"],[["place:archive","run"],"旅人の申込札、担当する便"],[["place:portable","run"],"担当する便の今の状態"]],[[["run"],"許しを止める前に置いた控えは残る"],[["guard:small","run"],"少量の控えが鍵で守られている"],[["guard:clear","run"],"控えが残っていると扱う"],[["connection:up","run"],"道具から確認できた"]]];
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
