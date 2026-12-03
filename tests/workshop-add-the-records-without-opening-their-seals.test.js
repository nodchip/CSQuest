import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {recordsWithoutOpeningSeals} from '../src/workshop-add-the-records-without-opening-their-seals.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recordsWithoutOpeningSeals;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.roles.run([trials.roles.answer].flat()).plot.rows.map(r=>r[2]),["記録を暗号化して渡す","暗号文へ合計の計算を行う","合計だけ復号して使う"]);
 assert.deepEqual(trials.actual.run([trials.actual.answer].flat()).plot.rows.map(r=>r[2]),["13・8・8・9","36・12・7・0","暗号文は変わり、復号した値は同じ"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[2]),["45ビット","44ビット","14ビット"]);
 assert.deepEqual(trials.publish.run([trials.publish.answer].flat()).plot.rows.map(r=>r[1]),["整数の取りうる範囲と、計算後の復号","結果を見る人、問い合わせの単位と回数","鍵の保護、入力の確認、結果の正しさを確かめる方法"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-add-the-records-without-opening-their-seals';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-room-before-sending-the-key"]),false);
 assert.equal(visible(["workshop-open-only-the-right-parcel-at-the-guarded-bench"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(recordsWithoutOpeningSeals).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-add-the-records-without-opening-their-seals";
 const trials=[[[["run"],"引き受けられる"],[["actor:clerk","job:combine","run"],"引き受けられる"],[["job:open","run"],"別の係に頼む"],[["actor:reader","run"],"引き受けられる"]],[[["run"],"開いた答え 13、8、8、9"],[["op:mul","run"],"開いた答え 36、12、7、0"],[["op:add","wrapping:again","run"],"開いた答え 13、8、8、9"]],[[["run"],"目盛り 45"],[["operation:add","run"],"目盛り 44"],[["operation:mul","run"],"大きさ 196721"]],[[["run"],"外へ届けるもの 13、8、8、9"],[["request:detail","run"],"届ける前に係へ確認する"],[["request:missing","run"],"届ける前に係へ確認する"]]];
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
