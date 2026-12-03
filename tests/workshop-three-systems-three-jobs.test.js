import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopThreeSystemsThreeJobsTrials} from '../src/workshop-three-systems-three-jobs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopThreeSystemsThreeJobsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,[2,0,3,1],0,1]);
 assert.deepEqual(trials.httpd.run([trials.httpd.answer].flat()).plot.rows.map(r=>r[0]),["MPM","要求を処理する部品","返事を届ける"]);
 assert.deepEqual(trials.spark.run([trials.spark.answer].flat()).plot.rows.map(r=>r[2]),["3","2","1"]);
 assert.deepEqual(trials.vfs.run([trials.vfs.answer].flat()).plot.rows.map(r=>r[1]),["ext4","procfs"]);
 assert.deepEqual(trials.systems.run([trials.systems.answer].flat()).plot.rows.map(r=>r[0]),["Apache HTTP Server","Spark","Linux VFS"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-three-systems-three-jobs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='plan-and-share-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-which-guard-notices-what"]),false);
 assert.equal(visible(["workshop-design-the-shared-depot"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopThreeSystemsThreeJobsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-three-systems-three-jobs";
 const trials=[[[["run"],"次の伝令 係が空くまで待つ"],[["desk:free","run"],"次の伝令 先に別の依頼を進められる"]],[[["collect","run"],"村の数がまだそろっていない"],[["plan","map","shuffle","collect","run"],"色ごとの数 赤3、青2、緑1"]],[[["read","run"],"窓口から札を受け取るまで読めない"],[["open","read","run"],"棚にしまった巻物を読めた"],[["live","open","read","run"],"水位の印を読めた"]],[[["run"],"窓口に届いたもの 伝令と頼みごと"],[["work:cards","run"],"窓口に届いたもの 色札の集計依頼"],[["work:scroll","run"],"窓口に届いたもの 開きたい巻物の場所"]]];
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
