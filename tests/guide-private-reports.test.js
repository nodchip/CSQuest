import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {guideResponseCounts,guidePrivateReportTrials} from '../src/guide-private-reports.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('局所ランダム化の一回・二回の確率と、保護の対象を区別する',()=>{
 assert.deepEqual(guideResponseCounts('yes'),{yes:3,no:1});
 assert.deepEqual(guideResponseCounts('no'),{yes:1,no:3});
 assert.deepEqual(guidePrivateReportTrials.repeats.run([0]).plot.rows,[['はい','9 / 16','1 / 16'],['いいえ','1 / 16','9 / 16']]);
 assert.equal(guidePrivateReportTrials.endpoints.run([0]).ok,false);
 assert.equal(guidePrivateReportTrials.endpoints.run([1]).ok,true);
 assert.equal(guidePrivateReportTrials.estimates.run([0]).ok,false);
});

test('通行記録の後に開き、六場面の判定を照合する',()=>{
 const id='guide-private-reports';
 const visible=done=>lateRegionQuestGroups('guide',done,false).find(group=>group.id==='local-20').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(visible(['guide-travel-data']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guidePrivateReportTrials).forEach((trial,i)=>{
  assert.equal(trial.run([trial.answer]).ok,true);
  for(const choice of [[],[0],[1],[2],[3],[0,1]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});

test('trial results determine advancement',()=>{
 const id="guide-private-reports";
 const trials=[[[["run"],"預かり係 開けて読める"],[["seal:recipient","run"],"預かり係 封を開けずに渡す"]],[[["run"],"外の宛先"],[["record:hall","run"],"人に見えない場所"],[["record:stored","run"],"帳面を読む許し"]],[[["run"],"本人の用件は封じて渡す"],[["purpose:group","run"],"集めた札から割合"],[["purpose:raw","run"],"人ごとの願いが見える"]],[[["run"],"届く答えが「はい」 3 / 4"],[["truth:no","run"],"届く答えが「はい」 1 / 4"]],[[["run"],"50％"],[["seen:high","run"],"80％"],[["seen:low","run"],"20％"]],[[["run"],"出やすさの比 3倍"],[["schedule:twice","run"],"出やすさの比 9倍"]]];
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
