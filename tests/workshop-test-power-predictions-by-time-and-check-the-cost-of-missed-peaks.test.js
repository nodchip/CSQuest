import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {PowerForecastEvaluation} from '../src/workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=PowerForecastEvaluation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.month.run([trials.month.answer].flat()).plot.rows.map(r=>r[3]),["0.4838","0.5020"]);
 assert.deepEqual(trials.peaks.run([trials.peaks.answer].flat()).plot.rows.map(r=>r[3]),["+0.0683","−1.4501"]);
 assert.deepEqual(trials.effects.run([trials.effects.answer].flat()).plot.rows.map(r=>r[2]),["高負荷の見逃しと、その影響","設備の運転記録、負担する人"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-define-what-the-next-hours-power-forecast-must-answer"]),false);
 assert.equal(visible(["workshop-keep-power-outages-missing-and-build-an-hourly-record"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(PowerForecastEvaluation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks";
 const trials=[[[["run"],"ずれの大きさの平均 0.5092"],[["method:week","run"],"ずれの大きさの平均 0.4838"],[["period:test","run"],"ずれの大きさの平均 0.5020"],[["method:day","run"],"ずれの大きさの平均 0.4287"]],[[["run"],"見込みから実際を引いた平均 0.0176"],[["scope:peak","run"],"見込みから実際を引いた平均 -1.4153"],[["method:week","run"],"見込みから実際を引いた平均 -1.4501"],[["scope:all","run"],"見込みから実際を引いた平均 0.0683"]],[[["run"],"備えが足りなかった時間 14／15"],[["reserve:one","run"],"備えが足りなかった時間 12／15"],[["reserve:two","run"],"備えが足りなかった時間 4／15"],[["method:week","reserve:one","run"],"備えが足りなかった時間 10／15"]]];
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
