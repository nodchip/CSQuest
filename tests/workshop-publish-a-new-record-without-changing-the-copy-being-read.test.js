import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {immutableSnapshotsAndAtomicUpdates} from '../src/workshop-publish-a-new-record-without-changing-the-copy-being-read.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=immutableSnapshotsAndAtomicUpdates;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.readonly.run([trials.readonly.answer].flat()).plot.rows.map(r=>r[2]),["新しい版を用意","版9を公開"]);
 assert.deepEqual(trials.cas.run([trials.cas.answer].flat()).plot.rows.map(r=>r[1]),["いまの状態を覚える","いまも同じ値なら、一度の操作で更新","読み直して次を計算"]);
 assert.deepEqual(trials.lifetime.run([trials.lifetime.answer].flat()).plot.rows.map(r=>r[1]),["読み手が古い版をまだ必要とするか","途中の参照を見せずに変えられるか","実装の内側で鍵を待つか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-publish-a-new-record-without-changing-the-copy-being-read';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-return-the-key-before-asking-for-outside-help"]),false);
 assert.equal(visible(["workshop-agree-how-to-take-both-keys-before-starting"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(immutableSnapshotsAndAtomicUpdates).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-publish-a-new-record-without-changing-the-copy-being-read";
 const trials=[[[["overwrite","publish","read","run"],"読みかけも、新しく開いた人も九番"],[["copy","publish","read","run"],"読みかけの人は七番、新しい人は九番"]],[[["copy","other","apply","run"],"控えと今の数が違うので見送った"],[["copy","apply","run"],"今の数を確かめて11にした"]],[[["lock","hold","publish","run"],"鍵が戻るまで新版は載らない"],[["release","publish","retire","run"],"新版は載ったが、七番は読み手が使っている"],[["finish","retire","run"],"読み手が閉じたので七番を片づけた"]]];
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
