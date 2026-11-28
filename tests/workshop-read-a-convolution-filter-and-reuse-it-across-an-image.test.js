import test from 'node:test';
import assert from 'node:assert/strict';
import {SharedConvolutionWindows} from '../src/workshop-read-a-convolution-filter-and-reuse-it-across-an-image.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=SharedConvolutionWindows;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.filter.run([trials.filter.answer].flat()).plot.rows.map(r=>r[2]),["−1、0、1","−2、0、2","−1、0、1"]);
 assert.deepEqual(trials.reuse.run([trials.reuse.answer].flat()).plot.rows.map(r=>r[2]),["似た局所パターンに反応する","正確な位置の情報は少し減る"]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[2]),["ラベル全部を一つのフィルターで決めない","役割は学んだ重みやデータで変わる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-a-convolution-filter-and-reuse-it-across-an-image';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-a-readable-model-and-find-what-it-cannot-see"]),false);
 assert.equal(visible(["workshop-check-real-handwriting-data-for-bias-at-each-decision-stage"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(SharedConvolutionWindows).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
