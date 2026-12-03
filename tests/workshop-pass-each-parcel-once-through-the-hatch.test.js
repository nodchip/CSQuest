import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parcelThroughHatch} from '../src/workshop-pass-each-parcel-once-through-the-hatch.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parcelThroughHatch;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.handshake.run([trials.handshake.answer].flat()).plot.rows.map(r=>r[2]),["渡さない","渡さない","渡さない","渡す"]);
 assert.deepEqual(trials.buffer.run([trials.buffer.answer].flat()).plot.rows.map(r=>r[4]),["Aを入れる","Aを保持。Bは待つ","Aを渡し、同じ立上りでBを入れる","Bを渡して空になる","空のまま"]);
 assert.deepEqual(trials.capacity.run([trials.capacity.answer].flat()).plot.rows.map(r=>r[3]),["B、C","C"]);
 assert.deepEqual(trials.confirm.run([trials.confirm.answer].flat()).plot.rows.map(r=>r[1]),["Aの後にB","AもBも、受け渡しまでは変わらない","Bを一度だけ受け取った後、空になる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pass-each-parcel-once-through-the-hatch';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='connect-the-workshops-devices-without-losing-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-answer-the-bell-and-resume-the-work"]),false);
 assert.equal(visible(["workshop-choose-where-each-workpiece-lives"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(parcelThroughHatch).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-pass-each-parcel-once-through-the-hatch";
 const trials=[[[["run"],"受け手の控え 受取りなし"],[["ready:ready","run"],"受け手の控え 受取りなし"],[["offer:offer","run"],"荷Aを一つ受け取った"],[["ready:wait","run"],"渡し手に残った荷 荷A"]],[[["tick","tick","run"],"受け口の荷 A、渡し手に残った荷 B"],[["ready","tick","run"],"受け口の荷 B、渡し手に残った荷 なし、受け手の控え A"],[["tick","run"],"受け手の控え A、B"]],[[["run"],"受け口の荷 A、渡し手に残った荷 B、C"],[["space:two","run"],"受け口の荷 A、B、渡し手に残った荷 C"],[["state:drain","run"],"受け手の控え A、B、C"],[["space:one","run"],"受け手の控え A、B、C"]],[[["run"],"渡し手が合図を出していた刻 2、実際に渡した荷の数 2"],[["pause:three","run"],"渡し手が合図を出していた刻 4、実際に渡した荷の数 2"]]];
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
