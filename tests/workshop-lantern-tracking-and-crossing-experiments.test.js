import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-center-a-lantern-with-new-images-after-each-move computes records before advancing",()=>{
  const id="workshop-center-a-lantern-with-new-images-after-each-move";
  const scenes=[[[["light:left", "run"], "人形が動いた位置 -1"], [["light:right", "run"], "動いたあとの窓 1"], [["light:outside", "run"], "動いたあとの窓 灯は見えない"]], [[["mode:fresh", "count:1", "run"], "最後の窓 1"], [["count:3", "run"], "中央に灯が見える"], [["mode:old", "run"], "人形の足取り 0 → 1 → 2 → 3"]], [[["mode:old", "run"], "今の灯 見つからなかった"], [["mode:stop", "run"], "探した場所 0"], [["mode:look", "run"], "今の灯 新しい窓で見つけた"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,result] of trials){
      actions.push(...trial);
      const view=replayWorkshopExperiment(id,stage,actions);
      assert.match(view.observations.at(-1),new RegExp(result));
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
test("workshop-share-which-branch-was-seen-before-two-robots-cross computes records before advancing",()=>{
  const id="workshop-share-which-branch-was-seen-before-two-robots-cross";
  const scenes=[[[["records:old", "run"], "採用した東口の控え 1番目の見回り"], [["records:updated", "run"], "二台の出発 まだ待つ"], [["records:cleared", "run"], "採用した東口の控え 6番目の見回り"]], [[["plan:center", "run"], "中央でぶつかる"], [["plan:swap", "run"], "同じ道ですれ違ってぶつかる"], [["plan:clear", "run"], "二台とも通れる"]], [[["west:old", "east:open", "run"], "同じ番号が届くまで待つ"], [["west:current", "east:blocked", "run"], "東口が空くまで待つ"], [["east:open", "run"], "同じ計画で出発できる"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,result] of trials){
      actions.push(...trial);
      const view=replayWorkshopExperiment(id,stage,actions);
      assert.match(view.observations.at(-1),new RegExp(result));
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
