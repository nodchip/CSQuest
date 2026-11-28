import test from 'node:test';
import assert from 'node:assert/strict';
import {believableAgentCommunicationCases} from '../src/workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=believableAgentCommunicationCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.display.run([trials.display.answer].flat()).plot.rows.map(r=>r[2]),["状態に合わせて用意した表現","結果ごとに表現を変える","沈黙だけでは意図を確かめられない"]);
 assert.deepEqual(trials.ambiguity.run([trials.ambiguity.answer].flat()).plot.rows.map(r=>r[1]),["荷を運ぶ合図、または待ってほしいという合図","右の荷を指すことも、右の受け取り口を指すこともある","指した場所や予定の動作を示し、はっきり選べる形で聞き返す"]);
 assert.deepEqual(trials.channels.run([trials.channels.answer].flat()).plot.rows.map(r=>r[1]),["短い案内を読み上げる","同じ結果を文字と読み分けられる印で示す","選べる答えと、やり直せる手段を残す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-learn-from-the-route-you-chose-before-choosing-again"]),false);
 assert.equal(visible(["workshop-let-two-scouts-collect-different-facts-for-one-courier"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(believableAgentCommunicationCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
