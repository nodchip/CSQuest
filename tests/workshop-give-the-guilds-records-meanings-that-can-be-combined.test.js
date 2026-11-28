import test from 'node:test';
import assert from 'node:assert/strict';
import {guardedArchiveOntologyCases} from '../src/workshop-give-the-guilds-records-meanings-that-can-be-combined.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guardedArchiveOntologyCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0,2]);
 assert.deepEqual(trials.classification.run([trials.classification.answer].flat()).plot.rows.map(r=>r[1]),["書庫であり、少なくとも一人の番人が付くものは、見張り付き書庫","種類は書庫。番人みなとが付く","種類は番人"]);
 assert.deepEqual(trials.openWorld.run([trials.openWorld.answer].flat()).plot.rows.map(r=>r[1]),["種類は分かる","番人がいない、とは断定できない","関係の先が必ず番人と定義されているなら、矛盾を調べる"]);
 assert.deepEqual(trials.link.run([trials.link.answer].flat()).plot.rows.map(r=>r[1]),["北の館は港の町にある","港の町は湿地の地方の一部","北の館には番人みなとが付く"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["新しい種類を導く規則が別に必要な場合がある","設計と矛盾の調査が必要","例外の扱いを決める必要がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-give-the-guilds-records-meanings-that-can-be-combined';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-clauses-that-keep-the-gate-rules-equivalent"]),false);
 assert.equal(visible(["workshop-arrive-at-the-same-gate-from-facts-or-from-a-question"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(guardedArchiveOntologyCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
