import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {coresTheForgeCanFeed} from '../src/workshop-light-only-the-cores-the-forge-can-feed.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=coresTheForgeCanFeed;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.budget.run([trials.budget.answer].flat()).plot.rows.map(r=>r[2]),["24.0 W","19.0 W","16.5 W","16.0 W"]);
 assert.deepEqual(trials.cap.run([trials.cap.answer].flat()).plot.rows.map(r=>r[2]),["8核・処理量4.8","6核・処理量3.6","使う核には設定別に電力を追加"]);
 assert.deepEqual(trials.idle.run([trials.idle.answer].flat()).plot.rows.map(r=>r[2]),["3","0","2"]);
 assert.deepEqual(trials.confirm.run([trials.confirm.answer].flat()).plot.rows.map(r=>r[2]),["一刻の総処理量","完了時間・同時に使える核","電力・温度・実際の周波数"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-light-only-the-cores-the-forge-can-feed';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-bench-for-each-kind-of-order"]),false);
 assert.equal(visible(["workshop-turn-the-clock-to-match-the-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(coresTheForgeCanFeed).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-light-only-the-cores-the-forge-can-feed";
 const trials=[[[["run"],"力の合計 4"],[["count:8","run"],"炉の上限 超えた"],[["count:5","run"],"進んだ仕事 5"],[["mode:slow","count:8","run"],"進んだ仕事 4.8"]],[[["run"],"炉の上限 収まった"],[["count:3","run"],"進んだ仕事 3"],[["count:4","run"],"炉の上限 超えた"],[["mode:slow","count:6","run"],"進んだ仕事 3.6"],[["count:7","run"],"炉の上限 超えた"]],[[["run"],"仕事ができた台 0"],[["count:5","run"],"仕事ができた台 5"],[["orders:linked","run"],"灯したまま手が空いた台 2"],[["count:3","run"],"灯したまま手が空いた台 0"]],[[["run"],"炉の上限 収まった"],[["count:5","run"],"進んだ仕事 5"],[["time:long","run"],"炉の上限 超えた"],[["mode:slow","count:6","run"],"炉の上限 収まった"]]];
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
