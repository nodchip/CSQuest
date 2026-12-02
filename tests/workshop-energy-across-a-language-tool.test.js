import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopEnergyAcrossALanguageToolTrials} from '../src/workshop-energy-across-a-language-tool.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopEnergyAcrossALanguageToolTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.totals.run([trials.totals.answer].flat()).plot.rows.map(r=>r[1]),["34 J","160 J"]);
 assert.deepEqual(trials.totals.run([trials.totals.answer].flat()).plot.rows.map(r=>r[2]),["46 J","100 J"]);
 assert.deepEqual(trials.carbon.run([trials.carbon.answer].flat()).plot.rows.map(r=>r[2]),["0.0100 g","0.0025 g"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-energy-across-a-language-tool';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='design-principles')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-delivery-language"]),false);
 assert.equal(visible(["workshop-one-binary-two-hosts"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopEnergyAcrossALanguageToolTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-energy-across-a-language-tool";
 const trials=[[[["run"],"合わせた水量 34"],[["plan:tuned","run"],"合わせた水量 46"],[["count:many","run"],"合わせた水量 100"],[["plan:basic","run"],"合わせた水量 160"]],[[["run"],"準備した回数 2回"],[["reuse:keep","run"],"準備した回数 1回"],[["job:changed","run"],"準備した回数 2回"]],[[["run"],"川へ戻る濁り 0.0100"],[["intake:clear","run"],"川へ戻る濁り 0.0025"]],[[["run"],"数えた水 100"],[["scope:delivery","run"],"数えた水 115"],[["scope:making","run"],"数えた水 工房の道具を作った記録が必要"]]];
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
