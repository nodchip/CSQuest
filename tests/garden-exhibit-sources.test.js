import test from 'node:test';
import assert from 'node:assert/strict';
import {exhibitMatchRates,exhibitSourceTrials,weatherPlot} from '../src/garden-exhibit-sources.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

const id='garden-exhibit-sources';

test('観測図は時刻と測定値から作り、創作の出力と区別する',()=>{
 assert.deepEqual(weatherPlot('measurements').values,[
  {hour:'朝',temperature:14},{hour:'正午',temperature:21},{hour:'夕方',temperature:17}
 ]);
 for(const wrong of [0,1]){
  assert.equal(exhibitSourceTrials.weather.run([wrong]).ok,false);
  assert.equal(exhibitSourceTrials.weather.run([wrong]).plot,null);
 }
 assert.match(exhibitSourceTrials.weather.run([2]).lines[0],/7 ℃.*4 ℃/);
});

test('顔照合の二種類の誤りは該当する試験組数を分母にする',()=>{
 assert.deepEqual(exhibitMatchRates().map(({matchRate,missRate})=>[matchRate,missRate]),[[1,2],[4,12]]);
 const trial=exhibitSourceTrials.privacy;
 assert.equal(trial.run([1]).ok,false);
 assert.equal(trial.run([2]).ok,true);
 assert.match(trial.run([2]).lines[1],/別人 200 組のうち 8 組（4%）.*同じ人 100 組のうち 12 組（12%）/);
});

test('作品を使う許可、映像の来歴、知らせの内容をそれぞれ判定する',()=>{
 assert.equal(exhibitSourceTrials.rights.run([2]).ok,false);
 assert.match(exhibitSourceTrials.rights.run([2]).lines[0],/使う許可/);
 assert.equal(exhibitSourceTrials.origin.run([2]).ok,false);
 assert.match(exhibitSourceTrials.origin.run([2]).lines[0],/誰|当事者/);
 assert.match(exhibitSourceTrials.origin.run([1]).lines[0],/通常どおり通れます/);
});

test('展示の８工程で試した答えと進行判定が一致する',()=>{
 const trials=Object.values(exhibitSourceTrials);
 const quest=newEntrances[id];
 assert.equal(quest.scenarios.length,8);
 assert.equal(trials.length,8);
 for(const [index,trial] of trials.entries()){
  const stage=quest.scenarios[index];
  assert.match(stage.operationTrial,/^git-exhibit-/);
  for(const selection of [[],[0,1],[0,0],[3],...[0,1,2].map(option=>[option])]){
   assert.equal(checkNewEntrance(id,index,selection),trial.run(selection).ok);
  }
 }
});

test('展示の依頼は庭の視点と見え方の依頼を終えると案内される',()=>{
 const prerequisites=['garden-viewing-geometry','garden-vision-access'];
 const available=completed=>unlockedQuestGroups(lateRegionQuestGroups('garden',completed,false),questGroupPlans.garden,completed)
  .some(group=>group.quests.includes(id));
 assert.equal(available([]),false);
 assert.equal(available(prerequisites.slice(0,1)),false);
 assert.equal(available(prerequisites),true);
 assert.equal(available([id]),true);
});
