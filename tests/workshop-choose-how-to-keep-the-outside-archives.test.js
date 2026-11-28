import test from 'node:test';
import assert from 'node:assert/strict';
import {outsideArchives} from '../src/workshop-choose-how-to-keep-the-outside-archives.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=outsideArchives;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.physical.run([trials.physical.answer].flat()).plot.rows.map(r=>r[2]),["ヘッドを動かし、位置が回って来るのを待つ","制御装置が読み書きの場所を変換し、書換え用にブロックを管理","物理的な位置の選択は装置に任せる"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[1]),["約12.187 ms","約347.711 ms","位置決め8 ms、回転平均約4.167 ms、200 MB/s"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[1]),["4 TB、80枚","容量は足りる。模型では4 KiBに約12.187 ms","故障した時の復元方法を用意"]);
 assert.deepEqual(trials.verify.run([trials.verify.answer].flat()).plot.rows.map(r=>r[1]),["同じ小さい読取りと連続読取り、混み具合、応答の分布","書込みの量、機種の記録、空きの量","別の場所に持つ予備と復元できる検査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-to-keep-the-outside-archives';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='connect-the-workshops-devices-without-losing-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-which-bell-to-answer-first"]),false);
 assert.equal(visible(["workshop-match-the-devices-to-what-they-sense-and-do"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(outsideArchives).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
