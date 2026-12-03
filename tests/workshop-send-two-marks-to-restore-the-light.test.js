import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {restoreLightTwoMarks} from '../src/workshop-send-two-marks-to-restore-the-light.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=restoreLightTwoMarks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.copy.run([trials.copy.answer].flat()).plot.rows.map(r=>r[2]),["空の量子ビットは同じ","二つ分の内積を掛ける","この差は作れない"]);
 assert.deepEqual(trials.correct.run([trials.correct.answer].flat()).plot.rows.map(r=>r[2]),["25%","25%","25%","25%"]);
 assert.deepEqual(trials.deliver.run([trials.deliver.answer].flat()).plot.rows.map(r=>r[2]),["対のもう片方","届くまで補正を選べない","元の状態を復元する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-two-marks-to-restore-the-light';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='follow-the-workshops-quantum-experiments')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-three-gates-to-guide-the-light"]),false);
 assert.equal(visible(["workshop-follow-the-control-between-two-light-rails"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(restoreLightTwoMarks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-two-marks-to-restore-the-light";
 const trials=[[[["run"],"似かより方 0.707107"],[["work:after","run"],"似かより方 0.5"]],[[["run"],"送り手の光と照合 同じ"],[["source:one","symbol:b","run"],"送り手の光と照合 違う"],[["apply:swap","run"],"送り手の光と照合 同じ"],[["source:plus","symbol:c","apply:turn","run"],"送り手の光と照合 同じ"],[["source:minus","symbol:d","apply:both","run"],"送り手の光と照合 同じ"]],[[["run"],"送り手の光 元の光がある"],[["stage:waiting","run"],"受け手の門 二つの印を待つ"],[["stage:received","run"],"受け手の光 元の光と同じ"]]];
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
