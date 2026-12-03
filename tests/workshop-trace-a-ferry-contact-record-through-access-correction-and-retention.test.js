import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {engineeredContactPrivacy} from '../src/workshop-trace-a-ferry-contact-record-through-access-correction-and-retention.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=engineeredContactPrivacy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["使う用途、相手、期間を申し込み時に伝える","本人が届けた値を確認し、所定の方法で訂正できる","公開の時刻表や分析の合計に連絡先を入れない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["期限が来た連絡先を使えないようにする","利用範囲と保存期日を決め、復元時も期限切れを戻さないようにする","訂正・期限・復元したときのアクセス記録を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-a-ferry-contact-record-through-access-correction-and-retention';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-engineering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench"]),false);
 assert.equal(visible(["workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(engineeredContactPrivacy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-a-ferry-contact-record-through-access-correction-and-retention";
 const trials=[[[["run"],"確認できた送り先 花屋"],[["viewer:traveler","run"],"本人の控えと届けた訂正"],[["request:correct","run"],"確認できた送り先 灯りの宿"],[["viewer:public","run"],"出航の札には載せない"]],[[["run"],"今の窓口で使える控え 乙、丙"],[["shelf:copy","run"],"使える方に戻ってしまった"],[["rule:check","run"],"今の台帳では使えない"]]];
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
