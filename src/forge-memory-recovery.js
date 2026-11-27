import {hammingEncode} from './hamming.js';
import {secdedStatus} from './secded.js';
import {scrubReplay} from './memory-scrub.js';
import {huffmanCodes,huffmanCost,restoreHuffman} from './huffman.js';

const dataBits=[1,0,1,1];
const code=hammingEncode(dataBits);
const parity=code.reduce((sum,bit)=>sum^bit,0);
const receivedCode=[...code,parity];

export function inspectForgeEcc(flips){
 const received=receivedCode.slice();
 for(const position of flips)received[position-1]^=1;
 const diagnosis=secdedStatus(received.slice(0,7),received[7]);
 return {received,...diagnosis};
}

const copies=[
 {address:'元の枠',version:2,checked:false,value:null},
 {address:'別の装置',version:2,checked:true,value:'灯の油は７本'},
 {address:'以前の控え',version:1,checked:true,value:'灯の油は５本'},
];

export function forgeRecoveryCopy(index){
 const copy=copies[index];
 return copy?.checked&&copy.version===2?copy:null;
}

const messages=[
 ['巡回なし',scrubReplay('late',['flip3','flip5','predict:double','read'])],
 ['途中で巡回',scrubReplay('patrol',['flip3','predict:single','scrub','flip5','predict:single','read'])],
];

const text='AAAAABBCCD';
export function forgePackedRecord(){
 const tree=restoreHuffman({history:[['D','B'],['C','N0'],['A','N1']],selected:[]});
 const dictionary=huffmanCodes(tree);
 const packed=[...text].map(symbol=>dictionary[symbol]).join('');
 return {dictionary,packed,dataBits:huffmanCost(tree),fixedBits:text.length*2};
}

export function decodeForgePacked(bits,dictionary){
 const symbols=new Map(Object.entries(dictionary).map(([symbol,pattern])=>[pattern,symbol]));
 let pending='',decoded='';
 for(const bit of bits){
  pending+=bit;
  if(symbols.has(pending)){
   decoded+=symbols.get(pending);
   pending='';
  }
 }
 return pending.length?null:decoded;
}

function select(choices,answer,describe){
 return {
  choices,answer,
  run(selection){
   if(selection.length!==1||choices[selection[0]]===undefined){
    return {ok:false,lines:['試す札を１枚選びましょう。']};
   }
   return {ok:selection[0]===answer,lines:describe(selection[0])};
  },
 };
}

export const forgeRecoveryTrials={
 encode:select([
  '位置１・２・４に、順に０・１・０',
  '位置１・２・４に、順に１・０・１',
  '確認用の３つには、すべて１',
 ],0,()=>{
  return [
   '確認用の位置１・２・４は '+[code[0],code[1],code[3]].join('・')+'。７ビットは '+code.join('')+' になります。',
   'それぞれの組にある１が偶数個になるように確認用のビットを加えます。全体でも偶数個になるよう、８番目に '+parity+' を加えます。',
  ];
 }),
 correct:select([
  '８番目だけを変え、位置６はそのまま',
  '位置６を反転し、確認が通ってから利用する',
  '位置６と７を反転してから使う',
 ],1,index=>{
  const error=inspectForgeEcc([6]);
  const tried=error.received.slice();
  for(const position of [[8],[6],[6,7]][index])tried[position-1]^=1;
  const after=secdedStatus(tried.slice(0,7),tried[7]);
  return [
   '届いた８ビットは '+error.received.join('')+'。不一致の番号を合わせると '+error.syndrome+'、全体の１の個数は奇数です。',
   '選んだ修正後の符号は '+tried.join('')+'。不一致を合わせた数は '+after.syndrome+'、全体は '+(after.parity?'奇数':'偶数')+' です。',
   'この符号で１ビットだけが変わった場合は、不一致を合わせた数で該当の位置を求めます。',
  ];
 }),
 reject:select([
  '確認で出た番号が６なので、全体の１の個数を確かめずに位置６を直す',
  '１は偶数個なので、届いた記録に誤りはないと判断して使う',
  '２ビットの誤りを検出したと判断し、この写しを使わず係へ知らせる',
 ],2,()=>{
  const error=inspectForgeEcc([3,5]);
  return [
   '届いた８ビットは '+error.received.join('')+'。不一致を合わせた数は '+error.syndrome+'、全体は偶数です。',
   '位置３と５が変わったときも不一致を合わせると６です。８番目を含めた確認によって、位置６だけが変化した場合と区別できます。',
   'この場合は訂正せず、壊れた値を配らないよう使用を止めます。',
  ];
 }),
 patrol:select([
  '前の１ビットの誤りが残っているうちに別の誤りが加わらないよう、途中で点検して訂正し書き戻す',
  '２ビットの誤りをためておき、最後に一度の点検で同時に直す',
  '点検でどんな誤りでも直せるから、記録を別の場所へ保つ必要はない',
 ],0,()=>[
  ...messages.map(([name,trial])=>name+'では、'+trial.observations.map(({action,diagnosis})=>
   (action==='scrub'?'巡回':'読取り')+'で'+(diagnosis==='single'?'１ビット':'２ビット')+'の誤り').join('、')+
   '。最後は記録の'+(trial.output==='delivered'?'受取りができました。':'利用を止めました。')),
  '巡回で直せるうちに書き戻すことで、誤りが重なる状況を減らします。２ビットが先に変われば、この模型では検出しても訂正できません。',
 ]),
 integrity:select([
  '同じ物理枠で誤りが繰り返し出ても、直せた回だけ数えて使い続ける',
  '問題のある枠の利用を止め、別の場所の検査済みの控えから、必要な版を復旧する',
  '近くにある古い控えを、内容が読めるという理由だけで新しい版として配る',
 ],1,index=>{
  const copy=forgeRecoveryCopy(index);
  return [
   copy?'元の枠を隔離しました。'+copy.address+'にあった検査済みの版 '+copy.version+' を戻しました。「'+copy.value+'」。':
    index===0?'同じ場所で訂正後に誤りが繰り返されました。元の枠の内容を確かめられないので、復旧できません。':
     '版１の控えは正しく読めますが、最後に確定した版２の内容は戻りません。',
   '誤りを検出すること、記録の内容を確認できること、必要な版であること、故障した場所から離すことをそれぞれ確かめます。',
  ];
 }),
 compress:select([
  '短い符号は重なっていてもよいので、すべての印に０を割り当てる',
  'よく出る印に短い符号を割り当て、どの符号も別の符号の先頭にならない表を使う',
  '一番よく出る印に最長の符号を付けると、合計のビット数が最小になる',
 ],1,()=>{
  const {dictionary,packed,dataBits,fixedBits}=forgePackedRecord();
  return [
   '４つの印の符号は '+Object.entries(dictionary).map(([symbol,value])=>symbol+' は '+value).join('、')+' です。',
   text+' は '+packed+'。同じ表で左から読み、'+decodeForgePacked(packed,dictionary)+' に戻せます。',
   'データ部分は '+dataBits+' ビット。４つの印に同じ長さを割り当てる場合の '+fixedBits+' ビットと比べます。',
  ];
 }),
 format:select([
  'この短い記録を１件だけ保存して表も必要なら、固定長が小さい。表を共有して何件も保存すると条件が変わる',
  'データが２ビット短くなったので、表を記録する分を足しても必ず小さい',
  '表を共有しても、送る記録の数が増えれば短い符号の効果はなくなる',
 ],0,()=>{
  const {dataBits,fixedBits}=forgePackedRecord();
  return [
   '表を残す費用を仮に８ビットとすると、１件は '+(dataBits+8)+' ビット。固定長の '+fixedBits+' ビットより大きいです。',
   '表を１回だけ置く５件なら '+(dataBits*5+8)+' ビット、固定長は '+(fixedBits*5)+' ビット。表を使い回すと１件当たりの費用が減ります。',
   '保存するデータ本体と、読み戻すための付帯情報を合わせて比べます。実際の表の大きさや処理時間は方式と入力によって変わります。',
  ];
 }),
};
