import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {clangStaticDynamicComparison} from '../src/workshop-compare-a-clang-static-finding-and-three-dynamic-observations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=clangStaticDynamicComparison;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["estimate の初期値を使う箇所がないと、Clang が指摘","1人は12字、8人は68字、9人は範囲外を示す0","1〜8人の数量と、範囲外の扱いを保つ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["解析器が辿った条件や規則について指摘を得た","選んだ三つの値で出力を観測した","他の境界や、実装が採らない経路も対象を決めて調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-a-clang-static-finding-and-three-dynamic-observations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-classify-reported-malware-behavior-and-rebuild-an-affected-notice-desk"]),false);
 assert.equal(visible(["workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(clangStaticDynamicComparison).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-a-clang-static-finding-and-three-dynamic-observations";
 const trials=[[[["run"],"まだ人数の札は入れていない"],[["mode:run","run"],"12字を使う"],[["people:eight","run"],"68字を使う"],[["people:nine","run"],"人数が範囲を越えたので伝票を書かない"]],[[["run"],"動かした結果はまだ調べていない"],[["plan:run","run"],"12・68・0字"]]];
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
