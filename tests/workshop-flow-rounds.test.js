import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFlowRoundsTrials} from '../src/workshop-flow-rounds.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFlowRoundsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.reach.run([1]).plot.rows[1].slice(1),['初期化の定義、繰返しの定義','初期化の定義、繰返しの定義']);
 assert.deepEqual(trials.life.run([0]).plot.rows[0],['初期化','n','n、x']);
 assert.deepEqual(trials.life.run([0]).plot.rows.at(-1),['終了','x','空']);
 assert.equal(trials.rounds.run([2]).plot.rows[0][1],'初期化の定義');
 assert.equal(trials.rounds.run([2]).plot.rows.at(-1)[1],'初期化の定義、繰返しの定義');
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-flow-rounds';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-bounded-claims"]),false);
 assert.equal(visible(["workshop-possible-aliases"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFlowRoundsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-flow-rounds";
 const trials=[[[["run"],"場所に入るとき 最初の記録"],[["round:two","run"],"場所に入るとき 最初の記録、積み直しの記録"],[["stop:body","run"],"場所を出るとき 積み直しの記録"]],[[["run"],"場所を出るとき なし"],[["stop:start","run"],"場所に入るとき 残りの回数"],[["stop:test","run"],"場所に入るとき 積み荷の数、残りの回数"]],[[["round","run"],"点検に届いた記録 最初の記録"],[["round","run"],"点検に届いた記録 最初の記録、積み直しの記録"],[["round","run"],"どの場所も帳面が変わらない はい"]],[[["run"],"受け渡す向き 作業の順に進む"],[["direction:back","run"],"受け渡す向き 作業の順を逆にたどる"]]];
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
