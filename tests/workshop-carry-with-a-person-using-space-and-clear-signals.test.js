import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {HumanRobotWorkshopCarry} from '../src/workshop-carry-with-a-person-using-space-and-clear-signals.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=HumanRobotWorkshopCarry;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.space.run([trials.space.answer].flat()).plot.rows.map(r=>r[2]),["−5 マス","−5 マス"]);
 assert.deepEqual(trials.signals.run([trials.signals.answer].flat()).plot.rows.map(r=>r[2]),["言葉の意味と受信を確認","どちらも見えたと確認","その場で止めて尋ねる"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["時刻と経路の競合","握り直し・力の入れ方・合図の理解"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-carry-with-a-person-using-space-and-clear-signals';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-center-a-lantern-with-new-images-after-each-move"]),false);
 assert.equal(visible(["workshop-share-which-branch-was-seen-before-two-robots-cross"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(HumanRobotWorkshopCarry).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-carry-with-a-person-using-space-and-clear-signals";
 const trials=[[[["run"],"二人の間に残った歩数 1"],[["tick:2","run"],"近づいた結果 触れた"],[["space:6","run"],"二人の間に残った歩数 1"],[["tick:1","run"],"二人の間に残った歩数 3"]],[[["run"],"相手が伝えたこと 布を置こう"],[["signal:card","run"],"相手が伝えたこと 止まろう"],[["signal:step","run"],"どうしたいかまだ聞いていない"],[["action:pull","run"],"相手の考えを聞く前に布が動いた"]],[[["run"],"二人の息がそろったか そろった"],[["team:human","run"],"二人の息がそろったか そろわなかった"],[["rule:wait","run"],"人形が布を動かしたか 待った"]]];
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
