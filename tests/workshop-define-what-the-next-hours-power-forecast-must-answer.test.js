import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {PowerForecastProblem} from '../src/workshop-define-what-the-next-hours-power-forecast-must-answer.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=PowerForecastProblem;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.goal.run([trials.goal.answer].flat()).plot.rows.map(r=>r[2]),["その１時間が始まる時刻","年の始め","供給を決める時刻"]);
 assert.deepEqual(trials.features.run([trials.features.answer].flat()).plot.rows.map(r=>r[2]),["基準の予測に使える","曜日の繰り返しを比べる","正解としてだけ使う"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[2]),["高い時間帯の見逃しを調べる","過大予測の回数や幅を調べる","絶対誤差の平均を比べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-define-what-the-next-hours-power-forecast-must-answer';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-only-the-records-needed-and-protect-the-training-data"]),false);
 assert.equal(visible(["workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(PowerForecastProblem).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-define-what-the-next-hours-power-forecast-must-answer";
 const trials=[[[["run"],"後から同じ家の実測と比べられる"],[["field:town","run"],"町のほかの家を測った記録がない"],[["field:peak","run"],"この帳面の平均からは決められない"]],[[["run"],"昨日の使い方を今日の目安にする"],[["record:week","run"],"先週の使い方を今日の目安にする"],[["record:later","run"],"一刻を終えた後に届く"]],[[["run"],"見込んだ量と実際の量の差の平均 0"],[["focus:busy","run"],"ずれの大きさの平均 1"],[["method:week","run"],"ずれの大きさの平均 2"],[["focus:all","run"],"少なすぎた刻 1"]]];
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
