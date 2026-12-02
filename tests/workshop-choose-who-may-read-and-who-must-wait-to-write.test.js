import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readWriteLocksAndAlternatives} from '../src/workshop-choose-who-may-read-and-who-must-wait-to-write.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=readWriteLocksAndAlternatives;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.readers.run([trials.readers.answer].flat()).plot.rows.map(r=>r[1]),["同時に読める","書込み側は読取りが済むまで待つ","一人ずつ"]);
 assert.deepEqual(trials.variant.run([trials.variant.answer].flat()).plot.rows.map(r=>r[1]),["読みの間に書き替えられたら読み直す","新しい版を公開し、古い読み手が終わるまで旧版を保つ","すでに持つ同じ活動が、同じ鍵をもう一度取得できる"]);
 assert.deepEqual(trials.wait.run([trials.wait.answer].flat()).plot.rows.map(r=>r[1]),["どの人が次か決める","待ちが短い場合など。処理装置を使う","待ちの間の装置利用を抑え、戻る費用がかかる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-who-may-read-and-who-must-wait-to-write';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-see-who-can-finish-while-the-shared-work-progresses"]),false);
 assert.equal(visible(["workshop-pass-the-instrument-to-one-responsible-workbench"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(readWriteLocksAndAlternatives).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-who-may-read-and-who-must-wait-to-write";
 const trials=[[[["a","b","write","run"],"二人が読んでいるので書き手は待つ"],[["leaveA","leaveB","write","run"],"読み手がいなくなり、書き手が一人で使う"]],[[["sequence","start","change","check","run"],"読む間に数が変わり、読み直す"],[["oldCopy","start","change","check","run"],"読み手は前の控えの7を使える"],[["reenter","start","change","check","run"],"同じ係はもう一度取れたが、別の係は待つ"]],[[["spin","tick","tick","tick","run"],"一番の係が次。確かめに行った回数は3"],[["sleep","tick","tick","tick","run"],"一番の係が次。確かめに行った回数は1"]]];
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
