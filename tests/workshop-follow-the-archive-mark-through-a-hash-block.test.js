import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {sha256AlgorithmStages} from '../src/workshop-follow-the-archive-mark-through-a-hash-block.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=sha256AlgorithmStages;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.pad.run([trials.pad.answer].flat()).plot.rows.map(r=>r[1]),["61 62 63","80、区切りの1ビットと必要な0","元の入力の長さ24ビット","64バイト"]);
 assert.deepEqual(trials.words.run([trials.words.answer].flat()).plot.rows.map(r=>r[1]),["61626380","00000018","61626380。前の語から作る例","はじめの16語から64語に広げる"]);
 assert.deepEqual(trials.digest.run([trials.digest.answer].flat()).plot.rows.map(r=>r[1]),["作った語や定数で、八つの32ビットの値を変える","元の状態に結果を加え、次に進む","256ビット。abcの答えの先頭はba7816bf"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-the-archive-mark-through-a-hash-block';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pick-an-archive-design-the-next-keeper-can-maintain"]),false);
 assert.equal(visible(["workshop-review-seven-specialized-ways-to-solve-archive-tasks"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(sha256AlgorithmStages).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-the-archive-mark-through-a-hash-block";
 const trials=[[[["run"],"先頭の四枠 61 62 63 80"],[["text:short","run"],"いちばん後ろの長さ 16"]],[[["run"],"その組の印 61626380"],[["slot:15","run"],"その組の印 00000018"],[["slot:16","run"],"その組の印 61626380"],[["slot:17","run"],"決められた規則で増やした組 48"]],[[["run"],"一つ目の印"],[["round:64","run"],"ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"],[["text:changed","run"],"a52d159f262b2c6ddb724a61840befc36eb30c88877a4030b65cbe86298449c9"]]];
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
