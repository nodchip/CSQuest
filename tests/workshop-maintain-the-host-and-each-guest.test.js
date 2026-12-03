import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMaintainTheHostAndEachGuestTrials} from '../src/workshop-maintain-the-host-and-each-guest.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMaintainTheHostAndEachGuestTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.timeline.run([trials.timeline.answer].flat()).plot.rows.map(r=>r[0]),["GNU計画の1983年の告知","Linux 0.01の1991年の公開","Linux 0.12のリリースノート"]);
 assert.deepEqual(trials.distribution.run([trials.distribution.answer].flat()).plot.rows.map(r=>r[0]),["公開された変更を取り込む","管理の土台と、利用する人に必要な道具を組み合わせる","異なる工房で別の版を使う"]);
 assert.deepEqual(trials.host.run([trials.host.answer].flat()).plot.rows.map(r=>r[0]),["ホストOSと仮想化の仕組み","仮想化の管理係","ゲストOS"]);
 assert.deepEqual(trials.guest.run([trials.guest.answer].flat()).plot.rows.map(r=>r[0]),["ホストのLinuxだけを更新した","一つのゲストのLinuxだけを更新した","同じ公開ソースを使う二つのゲスト"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-maintain-the-host-and-each-guest';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-maintain-the-workshops-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restart-only-the-stalled-work"]),false);
 assert.equal(visible(["workshop-check-the-public-repair-notice"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMaintainTheHostAndEachGuestTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-maintain-the-host-and-each-guest";
 const trials=[[[["start","run"],"並べた記録 共同で作る知らせ"],[["draft","terms","run"],"並べた記録 共同で作る知らせ、最初の土台、配り方の変更"]],[[["run"],"修理の知らせ 取り込み済み"],[["supplier:cedar","run"],"修理の知らせ 試験中"]],[[["host","run"],"建物の土台 新しくなった、東の部屋 前のまま、西の部屋 前のまま"],[["east","run"],"建物の土台 新しくなった、東の部屋 新しくなった、西の部屋 前のまま"]],[[["run"],"手入れが残る場所 東の部屋、西の部屋"],[["scope:east","run"],"手入れが残る場所 西の部屋"],[["scope:all","run"],"手入れが残る場所 なし"]]];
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
