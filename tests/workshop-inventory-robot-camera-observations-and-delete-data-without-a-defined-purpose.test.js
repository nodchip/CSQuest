import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewRobotDataRetention} from '../src/workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewRobotDataRetention;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["目の前の人を検知するあいだ、端末で使う","異常の件数など、個人が分からない形を使えるか調べる","必要性と期間を定め、保存先、閲覧と削除を管理する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["利用者への案内、現在許される使い方","適用される法令、関係者、必要な根拠や手続","利用できる会社や期間を確認し、不要な情報は渡さない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit"]),false);
 assert.equal(visible(["workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reviewRobotDataRetention).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose";
 const trials=[[[["watch","run"],"普段の絵 停車に使い、その場で消した"],[["count","run"],"点検の帳面 停車した数だけ3回"],[["incident","run"],"事故の控え 係の戸棚に一日だけ"],[["advance","run"],"事故の控え 期限を過ぎて消した"]],[[["request","run"],"返事 新しい目的のため保留した"],[["checks","ask","run"],"返事 渡す相手と期間が決まるまで保留した"],[["recipient","period","ask","run"],"返事 停車の数だけを渡した"]]];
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
