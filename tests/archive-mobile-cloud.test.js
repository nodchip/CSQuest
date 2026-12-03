import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveMobileCloudTrials} from '../src/archive-mobile-cloud.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveMobileCloudTrials;
 assert.equal(trials.cloud.run([0]).ok,false);
 assert.equal(trials.models.run([0,1,2]).ok,false);
 assert.equal(trials.models.run([2,0,1]).plot.rows.length,3);
 assert.equal(trials.portable.run([1]).plot.rows.length,3);
 assert.equal(trials.continuity.run([0]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='archive-mobile-cloud';
 const visible=(done,endgame=true)=>unlockedQuestGroups(archiveQuestGroups(done,endgame),questGroupPlans.archive,done).find(group=>group.id==='history-mobile')?.available.includes(id)??false;
 assert.equal(visible(["archive-network-history"],true),false);
 assert.equal(visible(["archive-personal-computers","archive-network-history"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(archiveMobileCloudTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="archive-mobile-cloud";
 const trials=[[[["run"],"短い札"],[["tool:touch","run"],"案内の絵を開けた"],[["place:hill","run"],"受け取れない"]],[[["run"],"実際にその場で持ち帰れた銅貨 6"],[["desk:none","run"],"実際にその場で持ち帰れた銅貨 0"],[["way:stop","desk:coin","run"],"村の帳面に届いた銅貨の数 0"]],[[["day:exhibit","run"],"足りなかった机 4台"],[["lease:pool","run"],"使えた机 6台"],[["day:common","run"],"使えた机 2台"]],[[["run"],"案内箱と、箱を動かす道具"],[["type:place","run"],"箱を動かすための道具と棚"],[["type:parts","run"],"計算机と保管の部品"]],[[["run"],"港には道の控えを追加できない"],[["device:keep","run"],"道具を閉じても道の控えが残る"],[["path:on","run"],"届いたことを確かめられる"]],[[["run"],"絵を出した場所も伝わった"],[["publish:friends","run"],"選んだ二人の友だち"],[["place:hide","run"],"場所の印は渡らなかった"]]];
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
