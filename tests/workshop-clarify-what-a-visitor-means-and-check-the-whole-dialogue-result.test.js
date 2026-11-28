import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveNaturalLanguageDialog} from '../src/workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveNaturalLanguageDialog;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.intent.run([trials.intent.answer].flat()).plot.rows.map(r=>r[2]),["題名が似た２冊のうちどちらか","前の会話が途切れ、どの本か不明","どちらも目的に合う"]);
 assert.deepEqual(trials.score.run([trials.score.answer].flat()).plot.rows.map(r=>r[2]),["合った","合った","違う","合った","合った"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-to-interpret-and-confirm-a-brain-interface-signal"]),false);
 assert.equal(visible(["workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(archiveNaturalLanguageDialog).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
