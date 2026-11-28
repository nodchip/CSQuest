import test from 'node:test';
import assert from 'node:assert/strict';
import {threePlanningApproachesCases} from '../src/workshop-choose-how-to-plan-the-same-delivery-before-moving.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=threePlanningApproachesCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.knownGraph.run([trials.knownGraph.answer].flat()).plot.rows.map(r=>r[2]),["頂点と辺をたどり、求める経路を選ぶ","現在の事実、行動できる条件、行動の効果、目標を表す","状態から次に移る候補を探索できる"]);
 assert.deepEqual(trials.operators.run([trials.operators.answer].flat()).plot.rows.map(r=>r[1]),["今の事実の組から、合法な行動でできる次の状態を作る","「門 x を開ける」を、鍵を持つ等の前提と開いた効果で表す","既に付いた辺と費用を直接使える"]);
 assert.deepEqual(trials.sat.run([trials.sat.answer].flat()).plot.rows.map(r=>r[1]),["時刻0の事実と、最終時刻の目標を固定","各時刻に行う行動の前提と効果を条件にする","勝手に変わらず、同時に使えない行動は一緒に起きない条件を置く"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-to-plan-the-same-delivery-before-moving';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model"]),false);
 assert.equal(visible(["workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(threePlanningApproachesCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
