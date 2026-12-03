import { changingConditions, measurement } from './workshop-measurements.js';

const routes={
 booth:['広場の窓口と話す','旅人から窓口までの便','窓口で開く。先へ転送される時は別の封が要る'],
 letter:['途中で保管される手紙を渡す','手紙を作った人から、指定した受取人まで','保管する棚や途中の係には封を開ける鍵を渡さない'],
 bind:['目の前の道具と鍵を結び付ける','目の前の道具と控え','目の前の台に書かれた印を見てから、控えと照らす'],
};
const custody=measurement('窓口へ問い合わせる旅人、保管庫を経て手紙を送る人、新しい道具を結び付ける係が来ました。三つの封じ方で、どこからどこまで守るか見よう。',
 [['use','広場で頼まれたこと',Object.fromEntries(Object.entries(routes).map(([key,[label]])=>[key,label]))]],
 ({use})=>[['どこを守るか',routes[use][1]],['当番が確かめること',routes[use][2]]],
 Object.keys(routes).map(use=>({use})));
const duties={
 trade:['銅貨の代わりに譲る札を使う','譲る許しがあり、同じ札を使った記録がないか確かめる'],
 vote:['集いで一人に一票を渡す','票を持てることと、どこに入れたかを別に扱う'],
 hidden:['手紙がある場所を目立たなくする','場所を隠すことと、見つかった手紙を読まれないことを分ける'],
};
const contexts=measurement('港で価値のある札を渡す、集いで票を入れる、手紙の置き場を人目につかないようにする。場面ごとに守ってほしいことを読み比べよう。',
 [['use','港の用件',Object.fromEntries(Object.entries(duties).map(([key,[label]])=>[key,label]))]],
 ({use})=>[['守ること',duties[use][1]]],Object.keys(duties).map(use=>({use})));

const custodyRoles={
 create:['新しい印を作る','用途を分け、よく確かめられた道具で鍵を作る'],
 handoff:['使う係に印を届ける','渡す相手と、鍵を使う棚を確かめる'],
 rotate:['今の鍵を使わなくなる日を決める','切り替える日と、どこまでの古い記録を確かめるか分ける'],
};
const keyPlan=measurement('船着き場で印を付ける鍵を用意します。作る前、守れる棚に移す時、切り替える日で、何を決めておくか確認しよう。',
 [['step','窓口で読む決まり',Object.fromEntries(Object.entries(custodyRoles).map(([key,[label]])=>[key,label]))]],
 ({step})=>[['係が決めること',custodyRoles[step][1]]],Object.keys(custodyRoles).map(step=>({step})));

const lost = measurement('古い鍵をなくしたと今日知らせが来ました。明日の新しい手紙と、昨日までの受け付けを別々に調べ、前の印をどこまで使えるか確かめよう。',
 [['event','いま読んでいる手紙',{future:'これから受け取る手紙',old:'前に付いた印と、受け付けの時刻が独立した控えに残る',unknown:'前の印だけがあり、いつ押されたか分からない'}],
  ['rule','鍵の扱い',{keep:'前の鍵を使い続ける',revoke:'前の鍵を止め、確かめた経路で新しい鍵を届ける'}]],
 ({event,rule})=>[['受け付けること',{future:rule==='keep'?'なくした鍵で明日の手紙も使えるまま':'新しい鍵で押した印だけを確認する',
  old:'いつ受け取ったかと、その時の鍵の扱いを控えで照合する',
  unknown:'前の印だけで受け付けたとは決められない'}[event]]],
 [{event:'future',rule:'keep'},{event:'future',rule:'revoke'},{event:'old',rule:'revoke'},{event:'unknown',rule:'revoke'}]);

const transforms={
 replace:['札の数字を、決めた表で置き換える',([a,b])=>[[0,1,2,4,3,7,5,6][a],[0,1,2,4,3,7,5,6][b]]],
 mix:['二枚の数を、一枚目と二枚目に混ぜる',([a,b])=>[a^b,a]],
 key:['別の鍵の札で、二枚を変える',([a,b])=>[a^2,b^3]],
};
const rounds=measurement('二枚の数字を封じる模型を見ます。数字を別の印に替える、隣と混ぜる、鍵の札を合わせる。最初の一枚だけ違うと、どこまで変わるか調べよう。',
 [['rule','使う道具',Object.fromEntries(Object.entries(transforms).map(([key,[label]])=>[key,label]))]],
 ({rule})=>{
  const [,action]=transforms[rule];
  const first=action([1,3]),different=action([2,3]);
  return [['最初の二枚を変えた結果',first.join('、')],['一枚目だけ違う札を変えた結果',different.join('、')],
   ['二枚目に変化が届いたか',first[1]===different[1]?'同じまま':'変わった']];
 },Object.keys(transforms).map(rule=>({rule})));

const published={
 patterns:['同じ形の札で、数の移り方の偏りを調べた控え','同じ印が出やすい条件や、変化が片寄るかを別の係も調べられる'],
 old:['小さい鍵を使う、昔の道具の控え','歴史の展示で違いを読める。今の手紙を守れる根拠にはしない'],
 checked:['今も使う封じ方を決めた、公開の冊子','使い方と想定を確かめ、対象の手紙に合う方法を選ぶ'],
};
const standards=measurement('工房では、昔の封印と、いま封をする時に使う決まりを分けています。調べた範囲と、道具を使う仕事に合うか確かめよう。',
 [['record','開く資料',Object.fromEntries(Object.entries(published).map(([key,[label]])=>[key,label]))]],
 ({record})=>[['次に読むこと',published[record][1]]],Object.keys(published).map(record=>({record})));

export const secCryptoChoices={
 'workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots':changingConditions([custody,contexts]),
 'workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification':changingConditions([keyPlan,lost]),
 'workshop-compare-symmetric-round-structure-and-choose-a-current-standard':changingConditions([rounds,standards]),
};
