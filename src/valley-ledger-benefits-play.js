import { changingConditions, measurement } from './workshop-measurements.js';
import { benefitCases } from './db-benefits.js';

const cases={solo:['一人が毎朝、蔵の数を書く','一人の控えでも仕事を続けられる'],
 crossroads:['二つの窓口が同じ品を受け付ける','二つの窓口で、同じ注文番号と在庫の控えを見る'],
 permission:['旅人は受付を調べ、係だけが連絡先を読む','入口を分け、必要な係にだけ連絡先のある控えを渡す']};
const work=measurement('村では一人で蔵の数を書く日と、二人で同じ品を受け付ける日があります。仕事ごとに、どの帳面を共有するか決めよう。',
 [['work','受け付ける仕事',Object.fromEntries(Object.entries(cases).map(([id,[label]])=>[id,label]))]],
 ({work})=>[['帳面の置き方',cases[work][1]]],Object.keys(cases).map(work=>({work})));

const rules={unique:'番号が重ならないようにする',access:'連絡先を読める係を限る',
 atomic:'荷を減らす仕事と増やす仕事をそろえる',concurrent:'二人の変更を一件ずつ受け付ける'};
const allOff=Object.fromEntries(Object.keys(rules).map(id=>[id,'off']));
const allOn=Object.fromEntries(Object.keys(rules).map(id=>[id,'on']));
const protection=measurement('帳面が四つの仕事をきちんと受け付けるか試します。何も決まりを入れない時と、仕事に合った決まりを全部入れた時を比べよう。',
 Object.entries(rules).map(([id,title])=>[id,title,{off:'用意しない',on:'用意する'}]),
 details=>{
  const count=Object.values(details).filter(value=>value==='on').length;
  return [['守れた条件',count+' / 4'],...Object.entries(benefitCases).map(([id,item])=>[item.name,details[id]==='on'?item.good:item.issue])];
 },[allOff,allOn]);

const movement=measurement('西の蔵の10束から、東の蔵に3束渡します。東には今2束あります。西から出した後で仕事が止まると、両方の帳面にいくつ残るか確かめよう。',
 [['event','受け渡しの進み方',{split:'別々に記し、西の帳面を書いたところで止まる',interrupted:'一緒に記すと決め、西から出したところで止まる',done:'一緒に記すと決め、東へ渡し終える'}]],
 ({event})=>{
  const west=10-(event==='interrupted'?0:3),east=2+(event==='done'?3:0);
  return [['西の帳面',west+'束'],['東の帳面',east+'束'],['二つ合わせた数',west+east+'束']];
 },[{event:'split'},{event:'interrupted'},{event:'done'}]);

const orders={overlap:['read1','read2','write1','write2'],one:['read1','write1','read2','write2'],two:['read2','write2','read1','write1']};
const concurrency=measurement('二人の係が、帳面にある0を1ずつ増やします。書く前にどちらも数字を読んだ時と、一人ずつ読み書きした時を比べよう。',
 [['turn','二人が作業する順',{overlap:'二人とも数を読んでから書く',one:'先の係が書き終えて、次の係が読む',two:'後の係が先に読み書きし、残った係が続ける'}]],
 ({turn})=>{
  const before={},trace=[];
  let record=0;
  for(const step of orders[turn]){
   const worker=step.at(-1);
   if(step.startsWith('read')){
    before[worker]=record;
    trace.push(worker+'番の係が'+record+'を読む');
   }else{
    record=before[worker]+1;
    trace.push(worker+'番の係が'+record+'を書く');
   }
  }
  return [['帳面で起きた順',trace.join('、')],['最後に書いてある数',String(record)]];
 },Object.keys(orders).map(turn=>({turn})));
const choose=measurement('一度だけ使う控えと、来年もいくつかの窓口で使う帳面を比べます。どの仕事なら、維持を任せる係や予備の写しが要るか調べよう。',
 [['record','預かる記録',{notes:'今日だけ一人が使う控え',reusable:'毎日二つの窓口で読む注文の帳面',winter:'同じ帳面を来年まで使い、冬も書き続ける'}]],
 ({record})=>[['村が用意すること',{notes:'一人用の控えなら、複雑な道具を増やさずに保管できる',
  reusable:'同じ決まりで読み書きできる帳面と、書ける係を決める',winter:'写しを残して戻す練習をし、交代して維持する係を決める'}[record]]],
 [{record:'notes'},{record:'reusable'},{record:'winter'}]);

export const valleyLedgerBenefitsPlay={
 'valley-ledger-benefits':changingConditions([work,protection,movement,concurrency,choose]),
};
