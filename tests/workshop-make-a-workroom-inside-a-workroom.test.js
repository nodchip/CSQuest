import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMakeAWorkroomInsideAWorkroomTrials} from '../src/workshop-make-a-workroom-inside-a-workroom.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMakeAWorkroomInsideAWorkroomTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.pressure.run([trials.pressure.answer].flat()).plot.rows.map(r=>r[2]),["9回","3回"]);
 assert.deepEqual(trials.properties.run([trials.properties.answer].flat()).plot.rows.map(r=>r[0]),["同等な振る舞い","資源の管理","効率"]);
 assert.deepEqual(trials.instructions.run([trials.instructions.answer].flat()).plot.rows.map(r=>r[0]),["普通の計算","使う記憶の割当てを変える","実行モードによって結果が変わる命令"]);
 assert.deepEqual(trials.nested.run([trials.nested.answer].flat()).plot.rows.map(r=>r[0]),["ゲストの中で、別のゲストの機械を用意する","古典的な再帰的仮想化の十分条件","どちらの段階でも記憶が足りない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-a-workroom-inside-a-workroom';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='share-one-machine-with-many-workrooms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-give-each-workroom-the-power-it-needs"]),false);
 assert.equal(visible(["workshop-align-two-maps-before-opening-a-box"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMakeAWorkroomInsideAWorkroomTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-make-a-workroom-inside-a-workroom";
 const trials=[[[["run"],"一部屋で取り寄せた回数 9回"],[["space:three","run"],"一部屋で取り寄せた回数 3回"]],[[["run"],"扉と棚の管理 管理人が守る、管理人に渡した仕事 3件"],[["method:needed","run"],"扉と棚の管理 管理人が守る、管理人に渡した仕事 1件"],[["method:free","run"],"扉と棚の管理 割当てを各部屋で変えられる"]],[[["run"],"返事 足し算の答えは5"],[["task:limit","run"],"返事 新しい台を貸せるか管理人が決める"],[["task:status","run"],"返事 内側の部屋に合う印を管理人が返す"]],[[["run"],"内側の部屋 開けない"],[["support:yes","run"],"内側の部屋 開いた、取り寄せた回数 9回"],[["space:three","run"],"内側の部屋 開いた、取り寄せた回数 3回"]]];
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
