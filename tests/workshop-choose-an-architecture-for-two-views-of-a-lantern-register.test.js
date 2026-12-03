import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {lanternRegisterArchitectureComparison} from '../src/workshop-choose-an-architecture-for-two-views-of-a-lantern-register.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lanternRegisterArchitectureComparison;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["4点。入力と記録も調べ直す","1点。共有する記録と表示の境目で変更","表示計３回を変更と見積もる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["灯りの設定と条件を管理する","同じ設定を端末の用途に合わせて表示","入力を受けて、対応する更新を頼む"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-an-architecture-for-two-views-of-a-lantern-register';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal"]),false);
 assert.equal(visible(["workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(lanternRegisterArchitectureComparison).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-an-architecture-for-two-views-of-a-lantern-register";
 const trials=[[[["run"],"直す仕事を合わせた量 2"],[["edits:3","run"],"直す仕事を合わせた量 14"],[["design:split","run"],"直す仕事を合わせた量 8"],[["edits:0","run"],"直す仕事を合わせた量 5"]],[[["run"],"広間の知らせ 東門は点いている"],[["choice:record","run"],"広間の知らせ 東門は消えた"],[["choice:appearance","run"],"水晶の知らせ 東門は点いている"]]];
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
