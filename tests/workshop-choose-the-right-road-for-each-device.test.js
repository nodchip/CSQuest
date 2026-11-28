import test from 'node:test';
import assert from 'node:assert/strict';
import {rightRoadForEachDevice} from '../src/workshop-choose-the-right-road-for-each-device.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rightRoadForEachDevice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.signals.run([trials.signals.answer].flat()).plot.rows.map(r=>r[2]),["どの場所を読むか","どの操作をいつ行うか","指定した場所から戻った値か"]);
 assert.deepEqual(trials.axi.run([trials.axi.answer].flat()).plot.rows.map(r=>r[2]),["Rでデータと応答","Bで書込みの応答","readyもそろった立上りでその道の受け渡し"]);
 assert.deepEqual(trials.topology.run([trials.topology.answer].flat()).plot.rows.map(r=>r[1]),["同じSDAとSCLを2装置で使う","ホストからハブを通じ、鍵盤とカメラに分かれる","CPU側のルートポートと装置の間をリンクでつなぐ","メモリコントローラーとRAMの間"]);
 assert.deepEqual(trials.decide.run([trials.decide.answer].flat()).plot.rows.map(r=>r[2]),["接続範囲と装置ごとの設定","ホスト、ハブ、装置までの経路","要求・データの受渡しとBの結果"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-the-right-road-for-each-device';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='connect-the-workshops-devices-without-losing-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-the-devices-to-what-they-sense-and-do"]),false);
 assert.equal(visible(["workshop-choose-how-to-keep-the-outside-archives"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(rightRoadForEachDevice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
