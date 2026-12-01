import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-offer-a-quiet-mode-without-demanding-private-health-records compares the observed results before it advances',()=>{
  const id='workshop-offer-a-quiet-mode-without-demanding-private-health-records';
  const scenes=[
    [[["mode:quiet","gate:proof","remember:no","run"],"証がなく見られない"],[["gate:choice","run"],"来場者が見られた案内 静かな案内"],[["remember:yes","run"],"選んだ案内の種類だけ"],[["mode:normal","remember:no","run"],"来場者が見られた案内 いつもの案内"]],
    [[["format:rows","run"],"誰がどちらの案内を見たか推測できる"],[["format:totals","run"],"静かな案内は二人だけだと分かる"],[["format:only","run"],"すべての案内 5件"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});

test('workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim compares the observed results before it advances',()=>{
  const id='workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim';
  const scenes=[
    [[["picture:signed","record:none","run"],"確かめる材料が足りない"],[["record:ledger","run"],"当時の帳面にもある"],[["picture:unsigned","record:none","run"],"署名がなく、別に確かめる"],[["record:mixed","run"],"どちら側か見えなかった"]],
    [[["label:actual","person:hold","run"],"後から描いたと伝わらない"],[["label:recreated","person:claim","run"],"裏付けのない行動を断定する"],[["person:hold","run"],"確かめられた範囲だけ伝える"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});

test('workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause compares the observed results before it advances',()=>{
  const id='workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause';
  const scenes=[
    [[["set:a","run"],"見落とした割合 5%"],[["set:b","run"],"見落とした割合 20%"],[["set:both","run"],"見落とした割合 12.5%"]],
    [[["light:original","fallback:no","run"],"最後まで入れなかった人 10人"],[["light:same","run"],"乙で見落とした割合 10%"],[["fallback:yes","run"],"最後まで入れなかった人 0人"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
