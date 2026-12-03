import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {statusBeforeTakingParcel} from '../src/workshop-read-the-status-before-taking-the-parcel.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=statusBeforeTakingParcel;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.register.run([trials.register.answer].flat()).plot.rows.map(r=>r[2]),["読めるデータがあるか","準備0の間は読まない","同じデータを読んだことにしない"]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[3]),["前の値のまま","前の値のまま","65","65"]);
 assert.deepEqual(trials.timeout.run([trials.timeout.answer].flat()).plot.rows.map(r=>r[3]),["前の値123を残し、時間切れを報告","値65を記録して終わり"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["CPUが装置を読み、記憶に置く","通知を受けたCPUが読み書きする","設定した転送機構が値を移す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-status-before-taking-the-parcel';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='connect-the-workshops-devices-without-losing-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-where-each-workpiece-lives"]),false);
 assert.equal(visible(["workshop-pass-each-parcel-once-through-the-hatch"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(statusBeforeTakingParcel).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-the-status-before-taking-the-parcel";
 const trials=[[[["take","run"],"札を取った回数 0、台帳にある数 123"],[["check","check","check","take","run"],"札を取った回数 1、台帳にある数 65"],[["take","run"],"札を取った回数 1、台帳にある数 65"]],[[["run"],"確かめた回数 1、札を取った回数 0"],[["limit:2","run"],"確かめた回数 2、札を取った回数 0"],[["limit:3","run"],"札を取った回数 1、台帳にある数 65"]],[[["run"],"受け取りへの返事 札を受け取った"],[["day:shut","run"],"台帳にある数 123、受け取りへの返事 待つ時間が切れた"]],[[["run"],"札を運んだ人 窓口の係"],[["plan:notice","run"],"知らせを知った時点の台帳 まだ札がない"],[["plan:automatic","run"],"知らせを知った時点の台帳 65、札を運んだ人 運び役"]]];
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
