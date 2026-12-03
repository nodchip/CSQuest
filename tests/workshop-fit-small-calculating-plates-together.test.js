import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fitCalculatingPlates} from '../src/workshop-fit-small-calculating-plates-together.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=fitCalculatingPlates;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.assemble.run([trials.assemble.answer].flat()).plot.rows.map(r=>r[1]),["計算と入出力を同じダイに作る","計算と入出力を別のダイに作る","複数のダイを上下に重ねる"]);
 assert.deepEqual(trials.yield.run([trials.yield.answer].flat()).plot.rows.map(r=>r[3]),["約24.29","約17.05","約19.54"]);
 assert.deepEqual(trials.constraints.run([trials.constraints.answer].flat()).plot.rows.map(r=>r[3]),["24.29","17.05","19.54","20.68"]);
 assert.deepEqual(trials.inspect.run([trials.inspect.answer].flat()).plot.rows.map(r=>r[2]),["部品単体の不良","接続不良、規格との組合せ","遅延・帯域・熱の集中"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-fit-small-calculating-plates-together';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='divide-the-workshops-orders-among-different-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-the-little-lamp-decide-by-the-water"]),false);
 assert.equal(visible(["workshop-pass-a-signal-when-the-two-pulses-meet"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(fitCalculatingPlates).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-fit-small-calculating-plates-together";
 const trials=[[[["run"],"板をまたぐつなぎ目 0か所"],[["build:side","run"],"印をつないだ場所 二枚の横"],[["build:stack","run"],"印をつないだ場所 二枚の上下"]],[[["run"],"値段 24.29"],[["build:side","run"],"値段 17.05"],[["build:stack","run"],"値段 19.54"]],[[["run"],"一番熱いところ 75"],[["build:side","run"],"知らせが届くまで 8"],[["build:stack","run"],"一番熱いところ 91"],[["build:cool","run"],"注文の条件 両方とも満たした"]],[[["run"],"この点検で見つけた"],[["fault:connection","run"],"この点検では見つからなかった"],[["check:joint","run"],"この点検で見つけた"],[["fault:heat","check:warm","run"],"この点検で見つけた"]]];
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
