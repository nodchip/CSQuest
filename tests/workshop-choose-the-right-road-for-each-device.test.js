import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="workshop-choose-the-right-road-for-each-device";
 const trials=[[[["run"],"棚から読み返した数 42"],[["action:write","run"],"棚から読み返した数 9"],[["spot:other","run"],"棚から読み返した数 9"],[["action:read","run"],"棚から読み返した数 16"]],[[["read","receive","run"],"読取りの答え 42"],[["ack","run"],"書いたという返事 まだ受け取っていない"],[["value","write","commit","ack","run"],"書いたという返事 受け取った"]],[[["run"],"温度を測る棒と灯りが同じ札に返事した"],[["symbol:two","run"],"温度を測る棒だけが返事した"],[["path:image","run"],"分かれ道の二番にある鏡"],[["symbol:old","run"],"分かれ道の一番にある文字の板"],[["path:ledger","run"],"根元の二番から表示の板に着いた"],[["symbol:two","run"],"根元の一番から記録庫に着いた"],[["path:memory","run"],"計算をした台の近くの棚"],[["symbol:old","run"],"別々の器具の入口に届いた"]],[[["run"],"同じ名札に二つの返事が来た"],[["issue:image","run"],"この場所からは原因が分からない"],[["part:branches","run"],"鏡は枝分かれの二番につながっている"],[["issue:reply","part:ack","run"],"書き付けをしたという札がまだ届いていない"]]];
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
