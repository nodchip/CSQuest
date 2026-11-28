import {original,parityGroups,receivedHamming,flipHamming,hammingSyndrome} from './hamming.js';
import {secdedStatus,overallCheck} from './secded.js';
import {crcOriginal,crcDivision} from './crc-lab.js';
import {raidValues,raidValid} from './raid-lab.js';

const received=receivedHamming('single');
const failed=Object.entries(parityGroups).filter(([,group])=>group.reduce((sum,position)=>sum^received[position-1],0));
const position=hammingSyndrome(received);
const correction={
 caption:'送られてきた七つの印は、一つだけ変わったとする',
 columns:['操作','確認したこと'],
 rows:[
  ['位置ごとの確認用の組を調べる',failed.map(([weight])=>weight).join('・')+'の組が不一致'],
  ['不一致の組の番号を足す',String(position)+'番の印'],
  ['その印を反転する',flipHamming(received,position).join('')],
  ['すべての確認をやり直す',hammingSyndrome(flipHamming(received,position))===0?'確認に一致':'まだ不一致'],
 ],
};
const extended={
 caption:'メモリの記録に全体の確認ビットを追加した模型',
 columns:['変わった印','位置の確認の値','全体の確認','この場合の扱い'],
 rows:[
  ['なし',original,overallCheck],
  ['一箇所',received,overallCheck],
  ['二箇所',receivedHamming('double'),overallCheck],
  ['全体の確認印だけ',original,overallCheck^1],
 ].map(([marker,bits,overall])=>{
  const {syndrome,parity,diagnosis}=secdedStatus(bits,overall);
  const action={none:'そのまま',single:'場所を特定して訂正',double:'検出して知らせ、訂正しない',overall:'全体の確認印を訂正'}[diagnosis];
  return [marker,String(syndrome),parity?'不一致':'一致',action];
 }),
};
const network={
 caption:'通信で、CRCの剰余を確認する場合と、その場で直す場合',
 columns:['場面','受け取った印','確認した結果','次の手'],
 rows:[
  ['変化なし',crcOriginal,'剰余が0ならこの検査に通る'],
  ['4番が変化',crcOriginal.map((bit,index)=>index===3?bit^1:bit),'剰余を調べ、変化を検出したら再送を求められる'],
 ].map(([event,bits,next])=>[event,bits.join(''),crcDivision(bits).at(-1).slice(-3).join(''),next]).concat([
  ['一つだけ変化する七つ組の条件',received.join(''),'位置'+position,'冗長性を使い、返事を待たずにその箇所を直す'],
 ]),
};
const possibilities=[0,1].flatMap(a=>[0,1].filter(b=>raidValid({a,b,p:raidValues.p})).map(b=>''+a+b));
const storage={
 caption:'三つの装置にデータ二枚と、二枚のXORを一枚保存する',
 columns:['失われたもの','使える情報','復元の結果'],
 rows:[
  ['記録Bだけ','記録A='+raidValues.a+'、確認札='+raidValues.p,'B='+String(raidValues.a^raidValues.p)],
  ['記録AとB','確認札='+raidValues.p,'AとBの組は'+possibilities.join('、')],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopRepairTheAlteredMarkTrials={
 correction:step([
  '確認に使う組2と4が不一致なら、位置2と位置4を両方反転します。',
  '確認に使う組2と4が不一致なら、その和6の印を反転し、確認をやり直します。',
  '不一致の組が二つある場合は、七つ全部の印を反転します。',
 ],1,[
  '組の番号は反転する位置を表す印の一部です。足して一箇所を求めます。',
  '冗長な印から変わった位置6を特定し、元の七つ組に直せました。',
  '一箇所の誤りなら、組番号が示した一箇所だけを直します。',
 ],correction),
 extended:step([
  '位置の確認が6でも、全体の結果が違えば一箇所と二箇所を分けます。',
  '一箇所でも二箇所でも、いつも6番を反転してから使います。',
  '全体の確認が一致するなら、位置の確認に不一致があっても異常はありません。',
 ],0,[
  '確認用の印を一つ増やし、二箇所が変わったときに無理に直さず通知できます。',
  '二箇所のときに6番も反転すると、別の誤りを加えてしまいます。',
  '全体の確認が合っても、二箇所反転した場合は組の確認で分かります。',
 ],extended),
 network:step([
  'CRCの剰余だけで、変わった印をすべて正しい値へ直せます。',
  '剰余が0ならどんな種類の誤りも起きていないと断言できます。',
  'CRCの例は誤りの検出に使います。直せる符号を使えば、条件の範囲で返事を待たずに直せます。',
 ],2,[
  'CRCの検査に失敗したことと、誤った場所や値を求められるかは別です。',
  '他の変わり方でも剰余が0になる場合があります。',
  '誤りを見つけて送り直す方式と、その場で訂正する方式を分けられました。',
 ],network),
 storage:step([
  '記録と同じ装置に確認札を置き、全装置が壊れても復元します。',
  'Bの装置だけが壊れたら残り二枚のXORで直せます。AとBが両方ないと候補が二つあります。',
  '確認札が一枚あれば、二枚の記録をいつでも一組に決められます。',
 ],1,[
  '残りの装置に別の記録と確認札があるとき、失われた位置を補います。',
  '一箇所を復元する記憶の仕組みと、二箇所では絞れないことを確認しました。',
  'XORが1になる二枚の組は、01と10の両方です。',
 ],storage),
};
