import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {pipeReadStates} from '../src/workshop-read-the-chute-until-all-its-writers-have-left.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pipeReadStates;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1]);
 assert.deepEqual(trials.empty.run([trials.empty.answer].flat()).plot.rows.map(r=>r[2]),["いま読める情報なし","ABCを読める","入力の終わり"]);
 assert.deepEqual(trials.read.run([trials.read.answer].flat()).plot.rows.map(r=>r[2]),["3バイト","いま読める情報なし"]);
 assert.deepEqual(trials.eof.run([trials.eof.answer].flat()).plot.rows.map(r=>r[2]),["ABC","長さ0（入力の終わり）"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-chute-until-all-its-writers-have-left';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-the-workshops-pass-a-value"]),false);
 assert.equal(visible(["workshop-choose-an-interface-for-a-distant-calculation"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(pipeReadStates).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-read-the-chute-until-all-its-writers-have-left";
 const trials=[[[["take","run"],"いま取れる札はない。書き口は開いている"],[["send","take","run"],"「月・星・雲」の3枚を取った"]],[[["two","take","run"],"「月・星」の2枚を取った"],[["sixteen","take","run"],"「雲」の1枚を取った"],[["take","run"],"いま取れる札はない。書き口は開いている"]],[[["close","take","run"],"いま取れる札はない。書き口は開いている"],[["send","close","take","run"],"「月・星・雲」の3枚を取った"],[["take","run"],"これで伝言は終わり"]]];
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
