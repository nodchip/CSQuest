import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {followQuantumJob} from '../src/workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=followQuantumJob;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["依頼番号。まだ結果なし","同じ番号で調べる。間隔や上限を決めて次の確認を待つ","依頼番号に対応する観測回数と各結果の件数を受け取る"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["00と11各50％","全1000回で00が493、11が507","装置、モデル、雑音や設定が違う場合は条件を分ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel"]),false);
 assert.equal(visible(["workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(followQuantumJob).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report";
 const trials=[[[["send","check","read","run"],"試験がまだ終わっていない"],[["wait","check","run"],"確認した進み具合 試験中"],[["wait","check","read","run"],"結果の札 41番／1000回"]],[[["previous","check","run"],"受付番号が違うので、この控えは使えない"],[["partial","check","run"],"足すと千回にならない"],[["correct","check","keep","run"],"測った493回・507回を分けて残した"]]];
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
