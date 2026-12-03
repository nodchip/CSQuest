import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mendOrReplaceMachine} from '../src/workshop-mend-or-replace-the-guilds-machine.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mendOrReplaceMachine;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.life.run([trials.life.answer].flat()).plot.rows.map(r=>r[3]),["135枚","193枚","部材と電気を数える"]);
 assert.deepEqual(trials.carbon.run([trials.carbon.answer].flat()).plot.rows.map(r=>r[2]),["124 kg CO₂e","61 kg CO₂e","輸送・廃棄は別に確認"]);
 assert.deepEqual(trials.plan.run([trials.plan.answer].flat()).plot.rows.map(r=>r[2]),["出力、稼働時間、維持の条件","製造・修理と使用の内訳","変わった前提で計算し直す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-mend-or-replace-the-guilds-machine';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshops-machines-usable-over-time')?.available.includes(id)??false;
 assert.equal(visible(["workshop-join-the-light-pairs-between-three-towers"]),false);
 assert.equal(visible(["workshop-change-the-valley-slowly-to-find-the-lowest-place"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(mendOrReplaceMachine).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-mend-or-replace-the-guilds-machine";
 const trials=[[[["run"],"代金 75枚"],[["year:3","run"],"代金 135枚"],[["plan:replace","run"],"代金 193枚"],[["year:6","run"],"代金 256枚"]],[[["run"],"三年の煙の目安 132"],[["plan:replace","run"],"三年の煙の目安 124"],[["power:0.1","run"],"三年の煙の目安 61"],[["plan:repair","run"],"三年の煙の目安 42"]],[[["run"],"二つの上限 どちらも守れた"],[["plan:replace","run"],"二つの上限 選び方を見直す"],[["plan:repair","durable:no","run"],"代金 180枚"]]];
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
