import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewDataStructuresAndOperations} from '../src/workshop-choose-a-structure-and-follow-what-its-operations-change.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewDataStructuresAndOperations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.lookup.run([trials.lookup.answer].flat()).plot.rows.map(r=>r[2]),["位置から一件読む","キーで値を探す","要素の有無を調べる"]);
 assert.deepEqual(trials.sequence.run([trials.sequence.answer].flat()).plot.rows.map(r=>r[2]),["最後のBを選ぶ","最初のAを選ぶ","順位の高いBを選ぶ"]);
 assert.deepEqual(trials.shapes.run([trials.shapes.answer].flat()).plot.rows.map(r=>r[2]),["一枚を外した前後をつなぐ","節を外した後も大小の順を保つ","辺の追加で変わった行や一覧を追う"]);
 assert.deepEqual(trials.records.run([trials.records.answer].flat()).plot.rows.map(r=>r[2]),["品名や数量を項目名で読む","場所や値を位置で読む","数量の範囲を守りながら操作"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-structure-and-follow-what-its-operations-change';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-one-entry-for-each-kind-of-flower"]),false);
 assert.equal(visible(["workshop-follow-a-tree-path-or-check-every-branch"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(reviewDataStructuresAndOperations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-a-structure-and-follow-what-its-operations-change";
 const trials=[[[["position","run"],"位置から読んだ札 紐"],[["lookup","run"],"品名から読んだ数 3個"],[["presence","run"],"蝋の印 あり"]],[[["stack","take","run"],"取り出した札 赤"],[["queue","take","run"],"取り出した札 青"],[["priority","take","run"],"取り出した札 金"]],[[["unlink","run"],"ひもの並び 赤 → 金"],[["cut","run"],"木の並び 1、2、3"],[["add","run"],"入口からの道 井戸、塔"]],[[["field","run"],"品名の欄 灯芯"],[["slot","run"],"二番目の欄 3個"],[["tooMuch","run"],"取り置ける数を超えている"],[["reserve","run"],"残った数 1個"]]];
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
