import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopGatheredLanternsTrials} from '../src/workshop-gathered-lanterns.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopGatheredLanternsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[[1,3,0,4],1,2,0]);
 assert.equal(trials.order.run([3,1,0,4]).ok,false);
 assert.equal(trials.order.run([1,3,0,4]).plot.rows[3][2],'東 2 ／ 西 4');
 assert.deepEqual(trials.sequences.run([1]).plot.rows.map(r=>r[2]),['東 2 ／ 西 4','東 2 ／ 西 1']);
 assert.match(trials.styles.run([2]).plot.rows[0][3],/6 件/);
 assert.match(trials.styles.run([2]).plot.rows[1][3],/1 件/);
 assert.deepEqual(trials.containers.run([0]).plot.rows.map(r=>r[1]),['Set','Map','配列と反復子']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-gathered-lanterns';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='functional-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-four-trays"]),false);
 assert.equal(visible(["workshop-three-styles"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopGatheredLanternsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
