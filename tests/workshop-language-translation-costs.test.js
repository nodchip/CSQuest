import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLanguageTranslationCostsTrials} from '../src/workshop-language-translation-costs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLanguageTranslationCostsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.observations.run([trials.observations.answer].flat()).plot.rows.map(r=>r[3]),["799999980000000","799999980000000"]);
 assert.deepEqual(trials.estimates.run([trials.estimates.answer].flat()).plot.rows.map(r=>r[1]),["120","300"]);
 assert.deepEqual(trials.estimates.run([trials.estimates.answer].flat()).plot.rows.map(r=>r[2]),["125","170"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-language-translation-costs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='design-principles')?.available.includes(id)??false;
 assert.equal(visible(["workshop-four-design-questions"]),false);
 assert.equal(visible(["workshop-checks-at-the-boundary"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopLanguageTranslationCostsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-language-translation-costs";
 const trials=[[[["run"],"答え 10、仕事の手数 4"],[["plan:prepare","run"],"答え 10、仕事の手数 2"]],[[["run"],"答え 3、仕事の手数 4"],[["plan:prepare","run"],"答え 3、仕事の手数 5"]],[[["run"],"合わせた刻 120"],[["plan:prepare","run"],"合わせた刻 125"],[["count:many","run"],"合わせた刻 170"],[["plan:direct","run"],"合わせた刻 300"]],[[["run"],"作った時点 先に用意した"],[["plan:during","run"],"作った時点 二度目の仕事を始める前に用意した"]]];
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
