import test from 'node:test';
import assert from 'node:assert/strict';
import {messengerImitationAndModalCases} from '../src/workshop-check-the-messenger-when-words-and-pictures-disagree.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=messengerImitationAndModalCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0,2]);
 assert.deepEqual(trials.imitation.run([trials.imitation.answer].flat()).plot.rows.map(r=>r[2]),["人間だと思った","機械だと思った","判定係の推測はどちらも外れた"]);
 assert.deepEqual(trials.modal.run([trials.modal.answer].flat()).plot.rows.map(r=>r[1]),["行き先を表す緑のひもが見える","赤のひもと聞こえた","絵記号と読み上げで注意を知らせ、係に確認を頼む"]);
 assert.deepEqual(trials.simulate.run([trials.simulate.answer].flat()).plot.rows.map(r=>r[2]),["近くの橋を渡ってください","案内できません","近くの橋を渡ってください"]);
 assert.deepEqual(trials.room.run([trials.room.answer].flat()).plot.rows.map(r=>r[1]),["筋の通った返答が返る","規則表で印を別の印に換える。印が何を意味するかは知らない","係と規則表を含む仕組み全体について、理解があると言えるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-messenger-when-words-and-pictures-disagree';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='recognize-where-intelligent-tools-can-help')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-work-and-stake-before-adopting-a-shared-ledger"]),false);
 assert.equal(visible(["workshop-match-three-ai-research-examples-to-their-tasks"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(messengerImitationAndModalCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
