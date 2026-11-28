import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWorkFromTheCommandLineTrials} from '../src/workshop-work-from-the-command-line.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWorkFromTheCommandLineTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[[1,0,2],1,2,0]);
 assert.deepEqual(trials.pipeline.run([trials.pipeline.answer].flat()).plot.rows.map(r=>r[1]),["oil:4、lamp:3、oil:2","oil:4、oil:2","2"]);
 assert.deepEqual(trials.interfaces.run([trials.interfaces.answer].flat()).plot.rows.map(r=>r[2]),["oil:4とoil:2の二行","二行と確認"]);
 assert.deepEqual(trials.results.run([trials.results.answer].flat()).plot.rows.map(r=>r[2]),["workshop","7","読み取った行の数2"]);
 assert.deepEqual(trials.boundaries.run([trials.boundaries.answer].flat()).plot.rows.map(r=>r[0]),["標準出力","終了コード","環境変数"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-work-from-the-command-line';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='tools-under-one-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-before-the-gate-starts-working"]),false);
 assert.equal(visible(["workshop-protect-the-layer-under-the-system"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWorkFromTheCommandLineTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
