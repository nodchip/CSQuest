import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {moveValueWithoutChangingIt} from '../src/workshop-move-a-value-without-changing-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=moveValueWithoutChangingIt;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.bases.run([trials.bases.answer].flat()).plot.rows.map(r=>r[1]),["1011 0101","181","B5"]);
 assert.deepEqual(trials.extend.run([trials.extend.answer].flat()).plot.rows.map(r=>r[3]),["0x00D2","0xFFD2"]);
 assert.deepEqual(trials.fraction.run([trials.fraction.answer].flat()).plot.rows.map(r=>r[1]),["0x34","0x40500000","このままでは表せない"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["4","3","格納用の整数212が上限127を超える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-move-a-value-without-changing-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-the-codes-inside-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-the-right-scale-for-the-gauge"]),false);
 assert.equal(visible(["workshop-keep-small-and-large-readings"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(moveValueWithoutChangingIt).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-move-a-value-without-changing-it";
 const trials=[[[["run"],"束ねた数を書く印 10110101"],[["group:b10","run"],"合計 181"],[["group:b16","run"],"束ねた数を書く印 B5"]],[[["run"],"長い帯から読んだ数 210、読み比べた結果 違う数"],[["fill:lit","run"],"長い帯から読んだ数 −46、読み比べた結果 同じ数"],[["sign:none","run"],"長い帯から読んだ数 65490、読み比べた結果 違う数"],[["fill:dark","run"],"長い帯から読んだ数 210、読み比べた結果 同じ数"]],[[["run"],"読み比べた結果 高さが変わった"],[["copy:decode","run"],"長い帯の印 40500000"],[["copy:count","run"],"小数部があるので、整数だけの札には書けません"]],[[["run"],"写した結果 4"],[["method:trunc","run"],"写した結果 3"],[["value:large","method:small","run"],"帯の端を越え、書けなかった"],[["method:wide","run"],"写した結果 13.25"]]];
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
