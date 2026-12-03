import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {operatingRoomOverlaySpecification} from '../src/workshop-write-display-requirements-for-a-healers-synthetic-training-room.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=operatingRoomOverlaySpecification;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.applications.run([trials.applications.answer].flat()).plot.rows.map(r=>r[2]),["位置がずれたときに気づけるか","場面の違いに適応できるか","形の違いを説明できるか"]);
 assert.deepEqual(trials.spec.run([trials.spec.answer].flat()).plot.rows.map(r=>r[2]),["基準を再確認でき、ずれを記録する","古い目印を外し、表示を使えないことを伝える","重ねた表示を消せ、権限を決めて記録を扱う"]);
 assert.deepEqual(trials.verification.run([trials.verification.answer].flat()).plot.rows.map(r=>r[2]),["既知の位置との差","警告までの時間や誤表示","確認の手順と利用者の報告"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-write-display-requirements-for-a-healers-synthetic-training-room';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-agree-on-a-shared-model-when-two-visitors-act-at-once"]),false);
 assert.equal(visible(["workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(operatingRoomOverlaySpecification).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-write-display-requirements-for-a-healers-synthetic-training-room";
 const trials=[[[["run"],"目印が人形の場所に合う"],[["show:room","run"],"通れる道を選び直せる"],[["show:bridge","run"],"回り込んで橋の高さや形を確かめられる"]],[[["run"],"人形に印を合わせた"],[["pose:offset","run"],"基準からのずれ 2.24"],[["setting:safe","run"],"目印を消して、位置の確認を待つ"],[["pose:lost","run"],"基準からのずれ 場所が分からない"],[["pose:true","setting:off","run"],"表示を消した"]],[[["run"],"目印 人形に合っている"],[["scene:covered","run"],"目印 消えた"],[["setting:paper","run"],"この練習では使わない"]]];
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
