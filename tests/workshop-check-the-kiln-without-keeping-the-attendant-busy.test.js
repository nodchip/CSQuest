import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {retryBackoffNotification} from '../src/workshop-check-the-kiln-without-keeping-the-attendant-busy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=retryBackoffNotification;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.backoff.run([trials.backoff.answer].flat()).plot.rows.map(r=>r[2]),["1","次は2","次は4","停止"]);
 assert.deepEqual(trials.notify.run([trials.notify.answer].flat()).plot.rows.map(r=>r[1]),["調べる間隔と期限を決める","通知の後で条件を確かめる","協力が呼び出せ、許される仕事だけ行う"]);
 assert.deepEqual(trials.deadline.run([trials.deadline.answer].flat()).plot.rows.map(r=>r[1]),["まだ利用不可","依頼の期限","そのまま待つと次に調べる予定"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-kiln-without-keeping-the-attendant-busy';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-close-only-after-the-last-bench-has-finished"]),false);
 assert.equal(visible(["workshop-keep-the-incoming-work-within-two-open-slots"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(retryBackoffNotification).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-kiln-without-keeping-the-attendant-busy";
 const trials=[[[["steady","runDay","run"],"8回見て、7刻みに空いたと分かった"],[["backoff","runDay","run"],"4回見て、7刻みに空いたと分かった"]],[[["ring","check","run"],"鈴は鳴ったが窯はまだ使えない"],[["clear","check","run"],"窯が使えることを確かめた"]],[[["ignore","runDay","run"],"期限を1刻み過ぎてから返事した"],[["limit","runDay","run"],"6刻みに、まだ確かめられていないと伝えた"]]];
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
