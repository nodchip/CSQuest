import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReferToASharedResourceTrials} from '../src/workshop-refer-to-a-shared-resource.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReferToASharedResourceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.abstractions.run([trials.abstractions.answer].flat()).plot.rows.map(r=>r[0]),["プロセス","仕事ごとの番地表","開いたファイル","通信口"]);
 assert.deepEqual(trials.work.run([trials.work.answer].flat()).plot.rows.map(r=>r[1]),["台帳係","集計係","あとで台帳係へ交代"]);
 assert.deepEqual(trials.descriptors.run([trials.descriptors.answer].flat()).plot.rows.map(r=>r[2]),["A","B","A","C"]);
 assert.deepEqual(trials.boundaries.run([trials.boundaries.answer].flat()).plot.rows.map(r=>r[1]),["アプリ","OSへ依頼","OSへ依頼","アプリ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-refer-to-a-shared-resource';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-work-from-the-command-line"]),false);
 assert.equal(visible(["workshop-fit-the-pieces-of-an-operating-system"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReferToASharedResourceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-refer-to-a-shared-resource";
 const returnedAfterReading=replayWorkshopExperiment(id,2,[
  'first','copy','shared','open','separate','first','shared','close','run',
 ]);
 assert.equal(returnedAfterReading.done,false);
 const trials=[[[["run"],"係が預かるもの 道具ごとの作業の続き"],[["resource:address","run"],"道具ごとの記録の位置"],[["resource:book","run"],"しおりと帳面"],[["resource:mail","run"],"便りの行き先"]],[[["read","wait","work","run"],"集計係の進み 1手"],[["arrive","read","run"],"帳面係の進み 2手"]],[[["first","run"],"元の札で読んだ行 A"],[["copy","shared","run"],"写した札で読んだ行 B"],[["open","separate","run"],"別の札で読んだ行 A"],[["first","run"],"元の札で読んだ行 C"],[["close","shared","run"],"写した札で読んだ行 D"]],[[["run"],"仕事の結果 合計6"],[["task:book","run"],"窓口から帳面を受け取った"],[["task:start","run"],"窓口が別の道具を用意した"]]];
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
