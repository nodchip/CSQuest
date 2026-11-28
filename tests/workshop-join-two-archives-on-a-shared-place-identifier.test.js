import test from 'node:test';
import assert from 'node:assert/strict';
import {semanticWebArchiveQueryCases} from '../src/workshop-join-two-archives-on-a-shared-place-identifier.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=semanticWebArchiveQueryCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.join.run([trials.join.answer].flat()).plot.rows.map(r=>r[3]),[":harbor",":harbor",":otherHarbor","湿地地方"]);
 assert.deepEqual(trials.optional.run([trials.optional.answer].flat()).plot.rows.map(r=>r[1]),["北と西が当てはまる","朝と記録した西だけが残る","北の値は空欄で、西は朝。二つの館が残る"]);
 assert.deepEqual(trials.semantics.run([trials.semantics.answer].flat()).plot.rows.map(r=>r[1]),["問い合わせの対象データでは値が結び付かなかった","別のIRIなので、この問い合わせで同じ変数の値として結合しない","追加の記述と、それを推論として利用する設定が必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-join-two-archives-on-a-shared-place-identifier';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-arrive-at-the-same-gate-from-facts-or-from-a-question"]),false);
 assert.equal(visible(["workshop-give-the-guilds-records-meanings-that-can-be-combined"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(semanticWebArchiveQueryCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
