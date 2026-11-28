import test from 'node:test';
import assert from 'node:assert/strict';
import {valueOfInformationAgentCases} from '../src/workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valueOfInformationAgentCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.withoutInformation.run([trials.withoutInformation.answer].flat()).plot.rows.map(r=>r[3]),["平均6","平均5"]);
 assert.deepEqual(trials.inspect.run([trials.inspect.answer].flat()).plot.rows.map(r=>r[2]),["遠回り、負担5","近道、負担0","どちらの場合も支払う"]);
 assert.deepEqual(trials.future.run([trials.future.answer].flat()).plot.rows.map(r=>r[1]),["観測結果ごとに、その後の手を選ぶ","手によって次の日の使える状態の確率が変わる","いまの値に、移った先で次に選べる手の期待値を合わせる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-replan-from-the-ridge-when-the-next-road-closes"]),false);
 assert.equal(visible(["workshop-choose-a-helper-that-can-react-and-remember"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(valueOfInformationAgentCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
