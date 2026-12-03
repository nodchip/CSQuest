import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepTheHarborLightsAvailableTrials} from '../src/workshop-keep-the-harbor-lights-available.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepTheHarborLightsAvailableTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[2]),["0回","6回"]);
 assert.deepEqual(trials.repair.run([trials.repair.answer].flat()).plot.rows.map(r=>r[0]),["修理の時間を10刻から1刻にする","故障する回数を減らす","別の道具へ切り替える"]);
 assert.deepEqual(trials.measures.run([trials.measures.answer].flat()).plot.rows.map(r=>r[0]),["24時間のうち正常だった時間","来た1000件のうち正しく処理できた件数","一定時間中断せずに終える必要がある依頼"]);
 assert.deepEqual(trials.os.run([trials.os.answer].flat()).plot.rows.map(r=>r[0]),["異常を検出して他の仕事から分ける","しばらく応答しない機能を監視する","確定した記録を保存しておく"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-harbor-lights-available';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running-through-trouble')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-host-and-each-guest-protected"]),false);
 assert.equal(visible(["workshop-choose-who-runs-the-virtual-machine"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepTheHarborLightsAvailableTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-harbor-lights-available";
 const trials=[[[["run"],"航海の結果 途中で消えた"],[["tower:long","run"],"航海の結果 四刻灯った"],[["start:four","run"],"航海の結果 四刻灯った"],[["tower:frequent","run"],"航海の結果 出発できなかった"]],[[["run"],"港が使えない時間 10刻"],[["plan:fast","run"],"港が使えない時間 1刻"],[["plan:prevent","run"],"次に止まるまで 24刻"],[["plan:spare","run"],"港が使えない時間 0刻、元の灯りの修理 10刻"]],[[["run"],"窓口が開いた時間 23／24時間、受けられた注文 970／1000件"],[["stop:busy","run"],"窓口が開いた時間 23／24時間、受けられた注文 910／1000件"]],[[["detect","run"],"返事 東の灯りが応えない"],[["isolate","recover","reopen","run"],"返事 港の案内を再開した"]]];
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
