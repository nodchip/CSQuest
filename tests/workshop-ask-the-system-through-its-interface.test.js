import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="workshop-ask-the-system-through-its-interface";
 const trials=[[[["run"],"受け取った写し ABCD"],[["desk:loan","run"],"受け取った写し AB"],[["desk:count","run"],"戻った数 2"]],[[["run"],"帳面を読めた"],[["book:missing","run"],"見つからない知らせ札"],[["desk:all","run"],"見つからないと書いた便り"]],[[["run"],"集計係が仕事を始めた"],[["task:open","run"],"帳面の貸出札を受け取った"],[["task:drawer","run"],"新しい引き出しを使える"],[["task:send","run"],"別の係に知らせが届いた"]],[[["advance","run"],"書庫へ出した使い 0通"],[["borrow","advance","advance","advance","run"],"書庫へ出した使い 3通"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
