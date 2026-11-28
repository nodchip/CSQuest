import test from 'node:test';
import assert from 'node:assert/strict';
import {wovenFrequencyBands} from '../src/workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=wovenFrequencyBands;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.bands.run([trials.bands.answer].flat()).plot.rows.map(r=>r[2]),["全画素へ128","左右の大きな濃淡、振れ幅32","隣で明暗が交互、振れ幅24"]);
 assert.deepEqual(trials.implement.run([trials.implement.answer].flat()).plot.rows.map(r=>r[2]),["同じ明るさだけの絵では出力が０","対は一緒に残すか一緒に捨てる","低域と高域を足すと元の濃淡が戻る"]);
 assert.deepEqual(trials.evaluate.run([trials.evaluate.answer].flat()).plot.rows.map(r=>r[2]),["消える","残る","境界とノイズが両方残る場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample"]),false);
 assert.equal(visible(["workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(wovenFrequencyBands).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {clothFrequencyImages} from '../src/workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency.js';

test('two-dimensional frequency selection reconstructs the known image components', () => {
 const {original,low,high,spectrum}=clothFrequencyImages();
 const close=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8);
 for (let i=0;i<256;i++) {
  const x=i%16, y=Math.floor(i/16);
  close(low[i],128+32*Math.cos(x*Math.PI/8));
  close(high[i],24*(-1)**(x+y));
  close(low[i]+high[i],original[i]);
 }
 for (const [i,value] of [[0,32768],[1,4096],[15,4096],[136,6144]]) {
  close(spectrum[i].re,value);
  close(spectrum[i].im,0);
 }
});
