import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLanguagesAndReadingToolsTrials} from '../src/workshop-languages-and-reading-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLanguagesAndReadingToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.names.run([trials.names.answer].flat()).plot.rows.map(r=>r[2]),["名前なし。何を開くか分からない","配達の手順を開く","「次へ」では対象を特定しにくい"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-languages-and-reading-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inclusive-languages')?.available.includes(id)??false;
 assert.equal(visible(["workshop-energy-across-a-language-tool"]),false);
 assert.equal(visible(["workshop-task-languages","workshop-four-design-questions"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopLanguagesAndReadingToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
