import test from 'node:test';
import assert from 'node:assert/strict';
import {cfgChartSpanCases} from '../src/workshop-build-a-sentence-one-adjacent-span-at-a-time.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cfgChartSpanCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.lexical.run([trials.lexical.answer].flat()).plot.rows.map(r=>r[2]),["NP（名詞句）","V（動詞）","NP（名詞句）"]);
 assert.deepEqual(trials.chart.run([trials.chart.answer].flat()).plot.rows.map(r=>r[2]),["VP","札なし","S"]);
 assert.deepEqual(trials.choice.run([trials.choice.answer].flat()).plot.rows.map(r=>r[1]),["規則に従って一つの構造を読む","複数の構造を残し、規則の確率で比べる","どの構造が文法で作れるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-sentence-one-adjacent-span-at-a-time';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-account-for-the-crates-already-due-before-ordering-more"]),false);
 assert.equal(visible(["workshop-show-who-is-answering-and-keep-the-choice-with-the-person"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(cfgChartSpanCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
