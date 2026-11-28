import test from 'node:test';
import assert from 'node:assert/strict';
import {cooperativeAndCompetitiveTeamsCases} from '../src/workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cooperativeAndCompetitiveTeamsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.teams.run([trials.teams.answer].flat()).plot.rows.map(r=>r[2]),["運び役ふたりへ知らせる","持つ準備ができた合図","持つ準備ができた合図"]);
 assert.deepEqual(trials.reservedPath.run([trials.reservedPath.answer].flat()).plot.rows.map(r=>r[1]),["一方が使う間は、もう一方を待たせる","同じ区画に同じ時刻で向かう場合がある","どちらがいつ通るかをもう一度共有"]);
 assert.deepEqual(trials.compete.run([trials.compete.answer].flat()).plot.rows.map(r=>r[2]),["9を示した役が使い、9を支払う","9を示した役が使い、7を支払う","共通の目標への達成を確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you"]),false);
 assert.equal(visible(["workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(cooperativeAndCompetitiveTeamsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
