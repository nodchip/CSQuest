import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-save-effort-for-the-next-larger-packing-crate records computed observations before advancing',()=>{
  const scenes=[[[["n:4","run"],"最後の一個を入れる手間 1回"],[["n:5","run"],"最後に移した品 4個"],[["n:9","run"],"最後の一個を入れる手間 9回"]],[[["n:8","run"],"置く仕事も含めた合計 15回"],[["n:9","run"],"置く仕事も含めた合計 24回"],[["n:16","run"],"置く仕事も含めた合計 31回"]],[[["n:8","fee:2","run"],"5個目で足りなくなった"],[["n:9","run"],"最後の作業札 6枚足りない"],[["fee:3","run"],"途中で札が足りるか 足りた"],[["n:16","run"],"最後の作業札 17枚残った"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-save-effort-for-the-next-larger-packing-crate',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-save-effort-for-the-next-larger-packing-crate',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-save-effort-for-the-next-larger-packing-crate',stage,actions).done,true);
  }
});

test('workshop-count-transitions-per-path-before-counting-all-paths records computed observations before advancing',()=>{
  const scenes=[[[["band:even","run"],"赤の印 偶数"],[["band:odd","run"],"赤の印 奇数"],[["band:long","run"],"端を読むまでの合計 9歩"]],[[["route:left","run"],"調べた道にはなかった"],[["route:right","run"],"着いた道にあった"],[["route:all","run"],"合わせて 12歩"]],[[["n:2","run"],"道順一つの歩数 5歩"],[["n:3","run"],"道順の数 512通り"],[["n:4","run"],"全部を順に歩くと 1114112歩"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-count-transitions-per-path-before-counting-all-paths',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-count-transitions-per-path-before-counting-all-paths',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-count-transitions-per-path-before-counting-all-paths',stage,actions).done,true);
  }
});
