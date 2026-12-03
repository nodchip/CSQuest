import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {PowerSeriesCleaned} from '../src/workshop-keep-power-outages-missing-and-build-an-hourly-record.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=PowerSeriesCleaned;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.parse.run([trials.parse.answer].flat()).plot.rows.map(r=>r[2]),["日・月・年の順で読み、時刻と結ぶ","１分の平均値","値が分からないとする"]);
 assert.deepEqual(trials.distribution.run([trials.distribution.answer].flat()).plot.rows.map(r=>r[2]),["全体では約1.25%","ほとんど残っている","欠測がまとまっている"]);
 assert.deepEqual(trials.population.run([trials.population.answer].flat()).plot.rows.map(r=>r[2]),["他の家、設備、時期の資料","欠けた時間がどう違うかの確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-power-outages-missing-and-build-an-hourly-record';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy"]),false);
 assert.equal(visible(["workshop-define-what-the-next-hours-power-forecast-must-answer"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(PowerSeriesCleaned).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-power-outages-missing-and-build-an-hourly-record";
 const trials=[[[["run"],"一時間の平均の強さ 3.3290"],[["sample:one","run"],"残った測定の数 59／60"],[["missing:zero","run"],"一時間の平均の強さ 0.8651"],[["sample:many","run"],"残った測定の数 2／60"],[["missing:keep","run"],"一時間の平均の強さ 分からない"]],[[["run"],"測れなかった分 25979"],[["window:july","run"],"測れなかった分 1"],[["window:august","run"],"測れなかった分 7226"]],[[["run"],"測定が残る時間は比べられる"],[["question:elsewhere","run"],"ほかの家の測定が必要"],[["question:missing","run"],"未記録の値は帳面から確定できない"]]];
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
