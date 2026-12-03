import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReadableStructureAndFormatsTrials} from '../src/workshop-readable-structure-and-formats.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReadableStructureAndFormatsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.formats.run([trials.formats.answer].flat()).plot.rows.map(r=>r[1]),["1/2/26","1,234.50","USD 1,234.50"]);
 assert.deepEqual(trials.formats.run([trials.formats.answer].flat()).plot.rows.map(r=>r[2]),["02/01/2026","1.234,50","JPY 1,235"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-readable-structure-and-formats';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inclusive-languages')?.available.includes(id)??false;
 assert.equal(visible(["workshop-energy-across-a-language-tool"]),false);
 assert.equal(visible(["workshop-languages-and-reading-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReadableStructureAndFormatsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-readable-structure-and-formats";
 const trials=[[[["run"],"条件の内側 札からは分からない"],[["view:sections","run"],"条件の内側 灯りをつける"]],[[["run"],"日付 1/2/26"],[["locale:day","run"],"日付 02/01/2026"]],[[["advance","run"],"今の手順 品を包む"],[["back","run"],"今の手順 品を選ぶ"],[["advance","advance","run"],"今の手順 村へ渡す"]],[[["run"],"換算した いいえ"],[["unit:yen","run"],"使った通貨名 JPY、換算した いいえ"]]];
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
