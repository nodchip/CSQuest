import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRestartOnlyTheStalledWorkTrials} from '../src/workshop-restart-only-the-stalled-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRestartOnlyTheStalledWorkTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,1,2]);
 assert.deepEqual(trials.signals.run([trials.signals.answer].flat()).plot.rows.map(r=>r[0]),["子プロセスが定期的に返事をする","新しい注文の確定を知らせる"]);
 assert.deepEqual(trials.restart.run([trials.restart.answer].flat()).plot.rows.map(r=>r[1]),["終了コード31","oil:4、ink:2","終了コード0"]);
 assert.deepEqual(trials.scope.run([trials.scope.answer].flat()).plot.rows.map(r=>r[0]),["一つのサービスの処理","記憶装置や通信装置の状態","管理の土台や機器に問題があり、全体が使えない"]);
 assert.deepEqual(trials.policy.run([trials.policy.answer].flat()).plot.rows.map(r=>r[0]),["いつ終了・再開を試すか","続けて失敗したらどうするか","再開したと判断するには何を見るか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restart-only-the-stalled-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running-through-trouble')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-catalog-before-reopening"]),false);
 assert.equal(visible(["workshop-restore-the-record-and-resume-safely"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRestartOnlyTheStalledWorkTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-restart-only-the-stalled-work";
 const trials=[[[["run"],"返事 3回、仕上げた注文 0件"],[["state:normal","run"],"返事 3回、仕上げた注文 3件"]],[[["inspect","run"],"次の油の注文 進んでいない"],[["replace","load","send","run"],"次の油の注文 一件進んだ、墨の受付 開いている"]],[[["run"],"仕事が戻る 油の受付が戻った"],[["fault:tool","run"],"仕事が戻る 道具の故障は残った"],[["plan:alternate","run"],"仕事が戻る 予備の道具で続けられた"],[["fault:whole","plan:whole","run"],"仕事が戻る 別の工房で仕事を再開した"]],[[["run"],"交代した回数 1回、最後の結果 上限に達して当番を呼んだ"],[["limit:two","run"],"交代した回数 2回、最後の結果 一件の注文を受けた"]]];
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
