import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWaitForTheApprenticeToFinishTrials} from '../src/workshop-wait-for-the-apprentice-to-finish.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWaitForTheApprenticeToFinishTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.life.run([trials.life.answer].flat()).plot.rows.map(r=>r[0]),["作成直後","実行可能","実行中","待機中","終了"]);
 assert.deepEqual(trials.structure.run([trials.structure.answer].flat()).plot.rows.map(r=>r[0]),["スレッドの実行状態","OSがスケジュールに使う状態","プロセスが持つ共有資源"]);
 assert.deepEqual(trials.actual.run([trials.actual.answer].flat()).plot.rows.map(r=>r[1]),["is_aliveはfalse","is_aliveはtrue","終了しておらず、is_aliveはtrue","終了してis_aliveはfalse、用意した結果は6","RuntimeError"]);
 assert.deepEqual(trials.join.run([trials.join.answer].flat()).plot.rows.map(r=>r[0]),["join可能にしてpthread_joinを使う","pthread_detachを使う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-wait-for-the-apprentice-to-finish';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-give-the-next-worker-a-turn"]),false);
 assert.equal(visible(["workshop-keep-two-forges-working-safely"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWaitForTheApprenticeToFinishTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
