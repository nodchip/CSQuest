import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {dmaComparisonCases,dmaComparisonTimes,replayDmaGems as replay,advanceDmaGems as advance} from '../src/endgame-dma-gems.js';
const cpu=[...Array(4).fill('do:copy'),...Array(3).fill('do:work')],dma=['do:setup',...Array(3).fill('do:work'),'do:wait','do:finish'];
test('independent fixed-schedule timing and completion',()=>{const a=replay('cpu',cpu).trial,b=replay('dma',dma).trial;assert.deepEqual([a.time,a.transferred,a.work],[7,4,3]);assert.deepEqual([b.time,b.transferred,b.work,b.serviced],[6,4,3,true]);assert.ok(replay('cpu',[...cpu,'check']).done);assert.ok(replay('dma',[...dma,'check']).done);});
test('reject premature completion, disabled waiting, invalid actions, reset and resume',()=>{assert.equal(replay('dma',['do:wait']),null);assert.equal(replay('dma',['do:setup','do:finish']),null);assert.equal(replay('cpu',['do:setup']),null);assert.equal(replay('dma',[...dma,'check','do:wait']),null);let h=[];for(let i=0;i<30;i++){h=advance('dma',h,'do:setup');h=advance('dma',h,'reset');assert.deepEqual(h,[]);}h=advance('dma',h,'do:setup');assert.equal(replay('dma',JSON.parse(JSON.stringify(h))).trial.started,true);});

test('setup and confirmation change the elapsed time, while DMA leaves the CPU free during transfer',()=>{
 assert.deepEqual(dmaComparisonTimes({gems:4,work:3}),{direct:7,dma:6,dmaCpuWork:5,shorter:'dma'});
 assert.deepEqual(dmaComparisonCases.map(dmaComparisonTimes),[
  {direct:1,dma:3,dmaCpuWork:2,shorter:'direct'},
  {direct:4,dma:4,dmaCpuWork:4,shorter:'tie'},
  {direct:8,dma:10,dmaCpuWork:2,shorter:'direct'},
  {direct:13,dma:10,dmaCpuWork:7,shorter:'dma'}
 ]);
});

test('the former completion history starts the new comparisons and each answer is required',()=>{
 const history=['answer:example'];
 assert.equal(replay('compare',history).comparisonStep,0);
 assert.equal(replay('compare',history).done,false);
 assert.equal(replay('compare',['time:direct']),null);
 for(const [answer,wrong] of [['direct','dma'],['tie','direct'],['direct','dma'],['dma','tie']]){
  assert.equal(replay('compare',[...history,`time:${wrong}`]),null);
  history.push(`time:${answer}`);
 }
 assert.equal(replay('compare',JSON.parse(JSON.stringify(history))).done,true);
 assert.equal(replay('compare',[...history,'time:dma']),null);
 assert.deepEqual(advance('compare',history.slice(0,-1),'reset'),[]);
});
