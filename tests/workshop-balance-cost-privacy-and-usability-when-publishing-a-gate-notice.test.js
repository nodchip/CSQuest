import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {designGateNoticeTradeoffs} from '../src/workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=designGateNoticeTradeoffs;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["端末を登録。閲覧と登録の記録が残る","端末なしでも利用可。担当が紙を更新","常に人がいる必要があり、夜は情報が届かない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["紙の案内が古くなる","古い案内を見た人の安全に関わる","個人の移動記録は案内に必要ない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-a-notice-usable-with-one-action-and-clear-feedback"]),false);
 assert.equal(visible(["workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(designGateNoticeTradeoffs).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice";
 const trials=[[[["run"],"予算で足りるか 間に合う"],[["budget:seven","run"],"予算で足りるか 不足する"],[["plan:paper","run"],"個別の控えは要らない"],[["plan:clerk","run"],"水晶がなくても読める"]],[[["run"],"紙は古いので、時刻と別の確認先を添える"],[["plan:clerk","run"],"夕方は案内を聞けない"],[["plan:paper","shift:often","run"],"いまの閉鎖と回る先"]]];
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
