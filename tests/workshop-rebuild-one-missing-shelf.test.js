import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRebuildOneMissingShelfTrials} from '../src/workshop-rebuild-one-missing-shelf.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRebuildOneMissingShelfTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[0]),["ハードウェア","OSや記憶装置の制御","アプリや運用"]);
 assert.deepEqual(trials.parity.run([trials.parity.answer].flat()).plot.rows.map(r=>r[2]),["1","1","0と1、または1と0"]);
 assert.deepEqual(trials.levels.run([trials.levels.answer].flat()).plot.rows.map(r=>r[1]),["200単位","300単位","200単位"]);
 assert.deepEqual(trials.tradeoff.run([trials.tradeoff.answer].flat()).plot.rows.map(r=>r[0]),["書き込むとき","装置が壊れて、別の装置へ戻すとき","台帳を間違って上書きした場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rebuild-one-missing-shelf';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running-through-trouble')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-who-runs-the-virtual-machine"]),false);
 assert.equal(visible(["workshop-keep-the-harbor-lights-available"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRebuildOneMissingShelfTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
