import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideAttentionConsentTrials} from '../src/guide-attention-consent.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideAttentionConsentTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,0,1,2]);
 assert.match(trials.attention.run([0]).lines[0],/誘因/);
 assert.equal(trials.purpose.run([1]).plot.rows.length,4);
 assert.match(trials.terms.run([2]).lines[0],/後で変更/);
 assert.deepEqual(trials.measure.run([0]).plot.rows.map(row=>row.slice(1)),[['100','70','70','28'],['100','72','26','81']]);
 assert.match(trials.measure.run([1]).lines[0],/重なりを示しません/);
 assert.equal(trials.measure.run([1]).ok,false);
 assert.match(trials.withdraw.run([1]).lines[0],/以前に集めた記録/);
 assert.match(trials.review.run([2]).lines[0],/別の欄/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-attention-consent';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-52')?.available.includes(id)??false;
 assert.equal(visible(["guide-notice-exposure"]),false);
 assert.equal(visible(["guide-notice-exposure","guide-accessible-services"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideAttentionConsentTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('案内を組み替えると調査結果と進行が変わる',()=>{
 const id="guide-attention-consent";
 const expected=[
  [
   [["run"],"閉鎖を見つけるまでに読む札 4枚、見つける前に見えた店の枠 3、掲示板にある店の枠 3"],
   [["layout:safety","run"],"閉鎖を見つけるまでに読む札 1枚、見つける前に見えた店の枠 0、掲示板にある店の枠 3"],
  ],
  [
   [["run"],"目的に要らない控え 届け先・知らせたい橋・店の札を見た控え"],
   [["record:needed","run"],"渡してほしい控え なし、目的に要らない控え なし"],
   [["task:delivery","run"],"渡してほしい控え 届け先・知らせたい橋、目的に要らない控え なし"],
   [["task:ads","run"],"渡してほしい控え 店の札を見た控え、目的に要らない控え なし"],
  ],
  [
   [["run"],"閉鎖の知らせ 届く、店を見た控え 記録が始まる"],
   [["layout:separated","run"],"店を見た控え 集めない、配信だけのつもりで申し込めたか 配信だけが始まった"],
   [["layout:preset","run"],"店を見た控え 記録が始まる、配信だけのつもりで申し込めたか 店の控えも残った"],
  ],
  [
   [["run"],"橋の掲示を読めた人 100、配信を選んだ人 70、店の控えを許可した人 70、控えの用途を説明できた人 28"],
   [["layout:separated","run"],"橋の掲示を読めた人 100、配信を選んだ人 72、店の控えを許可した人 26、控えの用途を説明できた人 81"],
  ],
  [
   [["run"],"希望していた配信 止まる、新しく店を見た控え 残さない、期限を迎えた控え 帳面に残った"],
   [["stop:ads","run"],"希望していた配信 届く、新しく店を見た控え 残さない、期限を迎えた控え 帳面に残った"],
   [["previous:remove","run"],"希望していた配信 届く、新しく店を見た控え 残さない、期限を迎えた控え 帳面から外れた"],
  ],
  [
   [["run"],"橋の知らせだけ申し込めるか 店の控えも残る"],
   [["safety","split","run"],"閉鎖を見つけるまでに読む札 1枚、掲示板にある店の枠 3、橋の知らせだけ申し込めるか 申し込める、店の控えだけを止められるか 配信まで止まる"],
   [["stop","run"],"店の控えだけを止められるか 止められる"],
  ],
 ];
 for(const [stage,comparisons] of expected.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,phrase]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(phrase),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
