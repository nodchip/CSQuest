import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {independentOrdersFirst} from '../src/workshop-run-the-independent-orders-first.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=independentOrdersFirst;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.schedule.run([trials.schedule.answer].flat()).plot.rows.map(r=>r[3]),["6","7","9"]);
 assert.deepEqual(trials.rename.run([trials.rename.answer].flat()).plot.rows.map(r=>r[1]),["書いた後で読む依存（RAW）","読んだ後で書く名前の競合（WAR）","書いた後で書く名前の競合（WAW）"]);
 assert.deepEqual(trials.model.run([trials.model.answer].flat()).plot.rows.map(r=>r[2]),["803","404","資源の理論上の目安は両方とも1組2刻"]);
 assert.deepEqual(trials.commit.run([trials.commit.answer].flat()).plot.rows.map(r=>r[2]),["処理を重ねても順序どおりの結果になる","予測が外れれば確定前に取り消す","どの値が最後に見えるかを保つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-run-the-independent-orders-first';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-path-that-runs-the-workshops-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-a-control-card-at-each-step"]),false);
 assert.equal(visible(["workshop-choose-how-deep-the-calculation-line-goes"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(independentOrdersFirst).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-run-the-independent-orders-first";
 const trials=[[[["B","run"],"Bの答え まだない"],[["A","C","tick","run"],"Cの答え 9"],[["tick","tick","B","tick","run"],"Aの答え 6、Bの答え 7、Cの答え 9"]],[[["run"],"みんなが最後に棚で読んだ数 6"],[["method:separate","run"],"みんなが最後に棚で読んだ数 9"],[["finish:A","run"],"Bが使えた数 6"],[["method:shared","run"],"Bが使えた数 9"]],[[["run"],"札の枚数 40、それぞれの列を終えるまで 80刻"],[["chains:two","run"],"札の枚数 40、それぞれの列を終えるまで 40刻"],[["sets:large","run"],"札の枚数 400、それぞれの列を終えるまで 400刻"],[["chains:one","run"],"札の枚数 400、それぞれの列を終えるまで 800刻"]],[[["run"],"数字が合った"],[["route:wrong","run"],"違う道の数が残った"],[["rule:later","run"],"棚で最後に読めた数字 7"]]];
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
