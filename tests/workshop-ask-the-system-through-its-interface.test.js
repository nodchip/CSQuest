import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAskTheSystemThroughItsInterfaceTrials} from '../src/workshop-ask-the-system-through-its-interface.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAskTheSystemThroughItsInterfaceTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[0]),["Java標準ライブラリ","Win32 API","POSIX API"]);
 assert.deepEqual(trials.contract.run([trials.contract.answer].flat()).plot.rows.map(r=>r[1]),["AB","ABCD","エラー2","NoSuchFileException"]);
 assert.deepEqual(trials.purposes.run([trials.purposes.answer].flat()).plot.rows.map(r=>r[1]),["プロセス管理","ファイル入出力","記憶管理","プロセス間通信"]);
 assert.deepEqual(trials.entry.run([trials.entry.answer].flat()).plot.rows.map(r=>r[2]),["まだ通らない","実装と操作による","通る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-ask-the-system-through-its-interface';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-fit-the-pieces-of-an-operating-system"]),false);
 assert.equal(visible(["workshop-refer-to-a-shared-resource"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopAskTheSystemThroughItsInterfaceTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
