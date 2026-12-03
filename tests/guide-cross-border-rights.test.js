import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideCrossBorderRightsTrials} from '../src/guide-cross-border-rights.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideCrossBorderRightsTrials;
 assert.equal(trials.roles.run([1,3,0,2]).plot.rows.length,4);
 assert.equal(trials.local.run([0]).ok,false);
 assert.equal(trials.piracy.run([0]).ok,false);
 assert.match(trials.evidence.run([1]).lines[0],/約0.9回/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-cross-border-rights';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-46')?.available.includes(id)??false;
 assert.equal(visible(["guide-reading-permissions","guide-source-review"]),false);
 assert.equal(visible(["guide-reading-permissions","guide-source-review","guide-training-sources"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideCrossBorderRightsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="guide-cross-border-rights";
 const trials=[[[["run"],"机で絵を開ける"],[["action:send","run"],"写しを川辺へ渡す許しは読めない"],[["permit:copy","run"],"名を添えて川辺で渡せる"]],[[["run"],"同じ土地の作者とどう扱うか"],[["shelf:trade","run"],"申し立てられる手段"],[["shelf:distance","run"],"好きな時に絵を開ける"],[["shelf:desk","run"],"例外・異議の扱い"]],[[["run"],"受け付けた時刻を控える"],[["record:reply","run"],"見直しの手順を確認する"],[["record:leave","run"],"その町の窓口と規則"]],[[["run"],"無償で配ってよい"],[["copy:quiet","run"],"配る許しがあるかは調べる"],[["copy:fake","run"],"印では出どころを信じられない"]],[[["run"],"写した数や購入した数は数えていない"],[["report:hill","run"],"町全体の数は分からない"],[["report:river","run"],"無断の写しの数は分からない"]],[[["run"],"今も開けるもの 0枚"],[["policy:linked","run"],"置いた人も知らせを送れる"],[["policy:wait","run"],"確かめ直す絵で、開けるもの 3枚"]]];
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
