import test from 'node:test';
import assert from 'node:assert/strict';
import {eachWorkroomSeparateMap} from '../src/workshop-give-each-workroom-a-separate-map.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=eachWorkroomSeparateMap;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.map.run([trials.map.answer].flat()).plot.rows.map(r=>r[3]),["H12・読み書き","H29・読み取り専用","利用を止める"]);
 assert.deepEqual(trials.rights.run([trials.rights.answer].flat()).plot.rows.map(r=>r[2]),["認められた範囲で直接進められる","他の部屋への影響を制限","割り当てた記憶にだけ届くようにする"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[2]),["同じOSの仕組みでアプリの実行環境を分ける","作業場ごとに別々の管理の土台を手入れする","何を信頼するかを決めて使う"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[2]),["実際の機器とファームウェアの構成","実際の監督役の運用、装置を使う設定","復元時の分離、記録と監視"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-give-each-workroom-a-separate-map';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='guard-the-workshops-calculating-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-guard-the-assets-that-keep-it-running"]),false);
 assert.equal(visible(["workshop-seal-the-records-at-the-right-workbench"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(eachWorkroomSeparateMap).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
