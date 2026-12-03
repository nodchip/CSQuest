import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {differentMachinesShareWork} from '../src/workshop-let-different-machines-share-the-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=differentMachinesShareWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.within.run([trials.within.answer].flat()).plot.rows.map(r=>r[2]),["待たない","直前の結果を待つ","束の中では待ち、束同士は待たない"]);
 assert.deepEqual(trials.compiler.run([trials.compiler.answer].flat()).plot.rows.map(r=>r[3]),["19・27","2・467559719"]);
 assert.deepEqual(trials.across.run([trials.across.answer].flat()).plot.rows.map(r=>r[2]),["0〜2","2〜3","3〜5","3〜5","5〜6","6〜7"]);
 assert.deepEqual(trials.decision.run([trials.decision.answer].flat()).plot.rows.map(r=>r[1]),["CPU単独4刻、GPU経由7刻","大きな入力で処理、転送、待機を再比較","どの部品がどの値を待つか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-different-machines-share-the-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-the-circuits-that-run-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-the-load-without-wasting-power"]),false);
 assert.equal(visible(["workshop-follow-the-machines-through-the-ages"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(differentMachinesShareWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-let-different-machines-share-the-work";
 const trials=[[[["run"],"札の答え 19、22、18、21"],[["work:four","run"],"同じ刻に四枚できた"],[["job:previous","run"],"二枚目からは直前の札の答えを待っている"],[["work:one","run"],"札の答え 2、7、8、12"]],[[["run"],"一度に通した札 一枚"],[["rig:bundle","run"],"一度に通した札 四枚"],[["job:previous","run"],"一度に通した札 一枚"]],[[["prepare","send","early","run"],"答えを待つよう止められた"],[["reuse","run"],"前の札が使っている間は止められた"],[["separate","receive","early","run"],"最初の注文 7刻に仕上がった（合計80）"]],[[["run"],"全部にかかる時間 4刻"],[["bench:silver","run"],"全部にかかる時間 7刻"],[["order:large","run"],"全部にかかる時間 9刻"],[["bench:wood","run"],"全部にかかる時間 18刻"]]];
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
