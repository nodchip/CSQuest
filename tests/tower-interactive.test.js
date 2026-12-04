import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('tower trials calculate the frame and observations before advancing',()=>{
 const cases=[[[["sender","run"],"1枚目に届け先の印が必要"],[["clear","destination","sender","kind","text","seal","run"],"順に読めた"]],[[["run"],"46ます、受け手の返事 まだ短い"],[["pad:exact","run"],"64ます、受け手の返事 必要な長さがある"]],[[["run"],"C0018DF7、受け手の返事 印が一致した"],[["damage:changed","run"],"B706BD61、受け手の返事 印が違うので受け取らない"]],[[["run"],"甲→乙・乙→甲、重なった知らせ なし"],[["wire:shared","run"],"どちらも届かない"]],[[["run"],"残り 2刻、Bが送れたか 空いてから送れた"],[["count:keep","run"],"残り 0刻、Bが送れたか Aの知らせと重なった"]],[[["run"],"聞き取れた声 なし、声が重なった刻 1刻"],[["time:later","run"],"聞き取れた声 A、C、声が重なった刻 0刻"]],[[["run"],"渡った、送り手の次の仕事 返事を確認して終了"],[["loss:letter","run"],"渡らなかった、送り手の次の仕事 成功が分からない"],[["loss:reply","run"],"渡った、送り手の次の仕事 成功が分からない"]],[[["run"],"灯台の範囲外で届かない"],[["tower:b","run"],"つなぎ直してから送れた"]]];
 for(const [stage,comparisons] of cases.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment('tower-wired-wireless',stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment('tower-wired-wireless',stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});

test('two relay routes calculate delivery and preserve separate groups',()=>{
 const cases=[[[["run"],"西の待ち 9通、東の待ち 0通"],[["split:equal","run"],"西の待ち 0通、東の待ち 0通"],[["split:westTwo","run"],"西の待ち 0通、東の待ち 3通"]],[[["run"],"西で止まった 12通、東で渡せた 12通"],[["plan:east","run"],"東で渡せた 15通、東の待ち 9通"],[["plan:limit","run"],"東の待ち 0通、受付で止めた 9通"]],[[["run"],"村にある地図、書庫への往復 0回"],[["request:record","run"],"書庫から取り寄せた記録、書庫への往復 1回"]],[[["run"],"村の西の窓口、本文 門では読めない"],[["number:18","run"],"村の東の窓口、本文 門では読めない"],[["number:99","run"],"届け先の控えがない"],[["number:18","envelope:open","run"],"村の東の窓口、本文 本文を確かめられる"]],[[["count:eight","run"],"予定の控え 4通、次に確かめること 予定と違う"],[["day:market","run"],"予定の控え 8通、次に確かめること 予定どおり届いた"]],[[["run"],"東の書庫、新しい指図 受け取れない"],[["request:newOffice","run"],"決まりの札が来るまで待つ"],[["signal:fits","run"],"新しい窓口の札を受け取れる"]],[[["east","send","run"],"東の塔に書庫への札がない"],[["reset","rule","east","send","run"],"知らせの行方 書庫へ届いた"]],[[["run"],"一番目の学び舎、元の送り先と合うか 合う"],[["tag:200","run"],"二番目の学び舎、元の送り先と合うか 別の学び舎へ着く"]],[[["run"],"一番目の学び舎の南の机"],[["outer:keep","run"],"学び舎や机が分からない"]],[[["rule:mix","run"],"二つの学び舎が混ざらないか 未確認"],[["check:isolate","run"],"二つの学び舎が混ざらないか 混ざる"],[["rule:separate","run"],"二つの学び舎が混ざらないか 混ざらない"]]];
 for(const [stage,comparisons] of cases.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment('tower-programmable-relay',stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment('tower-programmable-relay',stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});

test("学び舎へ送った知らせの行方と進行を照合する",()=>{
 const id="tower-campus-lan";
 const cases=[
  [
   [["run"],"手紙が出た口 2と3、Cへの手紙 届いた"],
   [["group:red","run"],"手紙が出た口 2、Cへの手紙 別の組なので届かない"],
  ],
  [
   [["run"],"まだ覚えていなかった、返事が出た口 1と3"],
   [["seen:before","run"],"口1を覚えていた、返事が出た口 1、今の控えにあるB 2"],
  ],
  [
   [["run"],"10番の学び舎、机まで運ぶときの札 組の札を外す"],
   [["tag:twenty","run"],"20番の学び舎"],
   [["tag:missing","run"],"どの学び舎か判別できず預かる"],
  ],
  [
   [["run"],"起点 A、止まる口 BC:C"],
   [["order:second","run"],"起点 B"],
  ],
  [
   [["run"],"待機したまま、Cが使える道 切れた道の手前で止まる"],
   [["rules:revised","run"],"進める、Cが使える道 C→B→A"],
  ],
  [
   [["merge","run"],"1枚目でつながらない"],
   [["reset","local","merge","central","run"],"知らせの行方 別の学び舎へ向かう道に出た"],
  ],
  [
   [["run"],"学び舎A 書庫へ届く、学び舎B 書庫へ届く"],
   [["fault:switch","run"],"学び舎A 書庫へ届かない、学び舎B 書庫へ届かない"],
  ],
  [
   [["run"],"一刻に届く数 6、運んだ合計 24、運べずに残った数 0"],
   [["sources:together","run"],"一刻に届く数 12、運んだ合計 40、運べずに残った数 8"],
  ],
  [
   [["run"],"学び舎の箱からまとめ塔へ"],
   [["review:fault","run"],"片道の故障 別の道がある、まとめる塔の故障 届かなくなる"],
   [["review:capacity","run"],"三つの学び舎から来る数 18、運びきれない数 8"],
   [["review:loop","run"],"輪ができる接続は使う口を決めておく"],
  ],
 ];
 for(const [stage,comparisons] of cases.entries()){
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

test("移動中の呼び出し結果と進行を照合する",()=>{
 const id="tower-mobile-handoff";
 const cases=[
  [
   [["run"],"3目盛り、自分あての合図 重なって聞き取れない"],
   [["gap:far","run"],"1目盛り、自分あての合図 聞き取れる"],
   [["gap:near","note:different","run"],"0目盛り、自分あての合図 聞き取れる"],
  ],
  [
   [["page","run"],"帳面にある所 まだない"],
   [["detect","register","page","run"],"水晶が呼び出されたか 返事をした"],
  ],
  [
   [["run"],"北の区域の中、伝令が次にすること 今の控えで待てる"],
   [["destination:south1","run"],"北の区域の外、伝令が次にすること 南に着いたと届ける"],
  ],
  [
   [["move","page","run"],"前の区域で呼んだため届かなかった"],
   [["detect","register","page","run"],"今いる所 南の区域、帳面にある所 南の区域、水晶が呼び出されたか 返事をした"],
  ],
  [
   [["run"],"南で話せない"],
   [["listen:b","run"],"水晶を待つ塔が違う"],
   [["route:b","run"],"南の塔で続けられる"],
  ],
  [
   [["run"],"ここで聞ける灯台 AとB、水晶が返事をできるか 返事が届く"],
   [["tower:b","run"],"ここで聞ける灯台 AとB、水晶が返事をできるか 返事が届く"],
   [["place:valley","tower:a","run"],"ここで聞ける灯台 B、水晶が返事をできるか 範囲を出たので届かない"],
  ],
  [
   [["run"],"探す時間 5刻、つなぐ時間 4刻、続きが届くまで 9刻"],
   [["map:have","run"],"探す時間 2刻、つなぐ時間 4刻、続きが届くまで 6刻"],
   [["map:none","record:have","run"],"探す時間 5刻、つなぐ時間 2刻、続きが届くまで 7刻"],
   [["map:have","run"],"探す時間 2刻、つなぐ時間 2刻、続きが届くまで 4刻"],
  ],
  [
   [["run"],"今の水晶の番号 4、前の返事は使えるか 同じ番号で続けられる"],
   [["area:other","run"],"今の水晶の番号 9、前の返事は使えるか 今の番号でつなぎ直す"],
  ],
 ];
 for(const [stage,comparisons] of cases.entries()){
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

test("伝令路を共用する試行結果と進行を照合する",()=>{
 const id="tower-shared-channel";
 const cases=[
  [
   [["run"],"その刻は空いた"],
   [["count:one","run"],"Aが届いた"],
   [["count:two","run"],"声が重なった"],
  ],
  [
   [["win","loss","run"],"手元にある、今回の便 届いたと分からず次のくじを待つ"],
   [["win","ack","run"],"もうない、今回の便 届いたと確認できた"],
  ],
  [
   [["run"],"空いた組 1、一人だけ送った組 2、二人以上送った組 1、全部のくじの組 4、届いた割合 50.00％"],
   [["draw:shared","run"],"一人だけ送った組 0、二人以上送った組 1、全部のくじの組 2、届いた割合 0.00％"],
  ],
  [
   [["run"],"全部のくじの組 16、届いた割合 25.00％"],
   [["lot:quarter","run"],"全部のくじの組 256、届いた割合 42.19％"],
   [["lot:eighth","run"],"全部のくじの組 4096、届いた割合 33.50％"],
  ],
  [
   [["run"],"各刻に送った人 A、B、C、D、届いた知らせ 4通"],
   [["load:first","run"],"各刻に送った人 A、B、空き、空き、届いた知らせ 2通"],
  ],
  [
   [["run"],"各刻に送った人 A、空き、空き、空き、Aが送れた数 1通"],
   [["rule:shared","run"],"各刻に送った人 A、A、A、空き、Aが送れた数 3通"],
  ],
  [
   [["run"],"分かる、そろっている場合に空く刻 3刻"],
   [["clock:shift","run"],"刻の境目がずれ、知らせが重なることがある"],
   [["clock:same","rule:shared","run"],"分かる、そろっている場合に空く刻 1刻"],
  ],
 ];
 for(const [stage,comparisons] of cases.entries()){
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
