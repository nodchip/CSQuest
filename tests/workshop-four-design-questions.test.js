import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFourDesignQuestionsTrials} from '../src/workshop-four-design-questions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFourDesignQuestionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.orthogonality.run([trials.orthogonality.answer].flat()).plot.rows.map(r=>r[2]),["使える","使える","使える","使える"]);
 assert.deepEqual(trials.completeness.run([trials.completeness.answer].flat()).plot.rows.map(r=>r[3]),["選んだ品を1個処理","1、2、3、4","1、3、4"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-four-design-questions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='design-principles')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-verification-method"]),false);
 assert.equal(visible(["workshop-consistent-defaults","workshop-task-languages"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFourDesignQuestionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-four-design-questions";
 const trials=[[[["run"],"必要な決まり 4個"],[["plan:independent","run"],"必要な決まり 2個"]],[[["run"],"仕上げた品 灯りを磨いた"],[["work:tie","run"],"仕上げた品 灯りを束ねた"],[["item:sign","run"],"仕上げた品 標識を束ねた"],[["work:polish","run"],"仕上げた品 標識を磨いた"]],[[["run"],"待った時間 単位がなく決められない"],[["unit:seconds","run"],"待った時間 5秒"],[["unit:minutes","run"],"待った時間 300秒"]],[[["run"],"仕上げた品 1"],[["plan:batch","run"],"仕上げた品 1、3、4"],[["count:three","run"],"仕上げた品 1、3"]]];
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
