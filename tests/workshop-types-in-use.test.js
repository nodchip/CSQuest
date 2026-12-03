import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTypesInUseTrials} from '../src/workshop-types-in-use.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTypesInUseTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0]);
 assert.deepEqual(trials.permit.run([1]).plot.rows.map(r=>r[3]),['この規則では使えない','灯りの珠を同じ種類で返す']);
 assert.deepEqual(trials.trade.run([0]).plot.rows.map(r=>r.slice(1)),[['通る','通る'],['拒む','拒む'],['通る','通る'],['拒む','拒む']]);
 assert.match(trials.lower.run([2]).plot.rows[1][2],/u8用・u64用/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-types-in-use';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compatible-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-lamp-dispatch"]),false);
 assert.equal(visible(["workshop-matching-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTypesInUseTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-types-in-use";
 const trials=[[[["run"],"返ったもの 数の石"],[["item:word","run"],"返ったもの 言葉の札"],[["item:light","run"],"この入口では通れない"]],[[["run"],"返ったもの 数の石"],[["item:word","run"],"返ったもの 言葉の札"],[["item:light","run"],"返ったもの 灯りの珠"]],[[["run"],"二つの袋で同じ札を使う"],[["plan:specialize","run"],"袋に入れる品ごとの札を使う"],[["item:pp","run"],"作る前の品の確認 合う"]],[[["run"],"合わないので作る前に止める"],[["plan:specialize","run"],"手順の札には進まない"],[["item:pr","run"],"合わないので作る前に止める"]]];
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
