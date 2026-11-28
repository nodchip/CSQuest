import test from 'node:test';
import assert from 'node:assert/strict';
import {uninformedSearchOrderCases} from '../src/workshop-choose-which-unmarked-trail-to-examine-next.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=uninformedSearchOrderCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.differentOrders.run([trials.differentOrders.answer].flat()).plot.rows.map(r=>r[2]),["S→G、1辺、費用9","S→A→C→G、3辺、費用6","S→B→D→G、3辺、費用3"]);
 assert.deepEqual(trials.deepen.run([trials.deepen.answer].flat()).plot.rows.map(r=>r[2]),["根だけを見る。目標がなければ深さを1へ","小さな範囲を再訪し、深さ2の候補へ","根からの一経路と次の分岐を管理","目標がなければさらに深い候補が急増し得る"]);
 assert.deepEqual(trials.dedup.run([trials.dedup.answer].flat()).plot.rows.map(r=>r[1]),["各頂点を高々一度待機列に入れる","各頂点を出したとき、その頂点から出る辺を調べる","発見済みと待機列、必要なら手前の頂点も保持"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-which-unmarked-trail-to-examine-next';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-arrange-the-archive-of-ideas-about-intelligent-machines"]),false);
 assert.equal(visible(["workshop-discover-the-jug-puzzle-by-generating-its-next-states"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(uninformedSearchOrderCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
