import test from 'node:test';
import assert from 'node:assert/strict';
import {memoryBoundedAStarCases} from '../src/workshop-search-again-when-the-small-workbench-fills.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=memoryBoundedAStarCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.ida.run([trials.ida.answer].flat()).plot.rows.map(r=>r[2]),["一番小さい5を次の上限にする","次の上限は6","その経路を選ぶ"]);
 assert.deepEqual(trials.sma.run([trials.sma.answer].flat()).plot.rows.map(r=>r[1]),["4と5","7。今ある葉の中で最も良くなさそう","忘れた候補の評価を保持し、必要になったら作り直す"]);
 assert.deepEqual(trials.rbfs.run([trials.rbfs.answer].flat()).plot.rows.map(r=>r[2]),["Bの5を上限にしてAへ","上限5を越え、根へ7を戻す","Bを先へ進める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-search-again-when-the-small-workbench-fills';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-two-route-candidates-until-the-searches-meet"]),false);
 assert.equal(visible(["workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(memoryBoundedAStarCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
