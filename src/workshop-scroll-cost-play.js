import {costs} from './workshop-execution-plans.js';
import {changingConditions,followWith,measurement,playEvents} from './workshop-measurements.js';

const methods={read:'巻物を毎回読み解く',prepared:'初めに札をそろえる',received:'札を受け取る',adapt:'仕事の途中で札を作る'};
const columns={read:1,prepared:2,received:3,adapt:4};
const prepare=measurement('作業台を一つずつ見て、いつ巻物から作業の札を作るかを調べよう。工房の札を受け取る台では、リラが準備を済ませてあります。',
 [['method','見る台',methods]],
 ({method})=>[
  ['始める前',{read:'札を作らない',prepared:'札を10刻で作り、２刻で台へ置く',received:'届いた札を２刻で台へ置く',adapt:'札を作らない'}[method]],
  ['仕事が始まったら',{read:'そのたびに巻物を５刻で読み解く',prepared:'用意した札で１回１刻',received:'届いた札で１回１刻',adapt:'３回までは巻物を読む。４回目の前に札を４刻で作る'}[method]],
 ],[{method:'read'},{method:'prepared'},{method:'received'},{method:'adapt'}]);
const priced=measurement('同じ仕事を一度頼む日と、二十回頼む日があります。毎回巻物を読む台、先に札を用意する台、よく使う手順だけ途中で札にする台を比べよう。用意した札を受け取る場合も試せます。',
 [['method','仕事を頼む台',methods],['times','頼む回数',{'1':'１回','20':'20回'}]],
 ({method,times})=>[['台の仕事',methods[method]],['頼む回数',times+'回'],['全部終わるまで',costs(Number(times))[columns[method]]+'刻']],
 [{method:'read',times:'1'},{method:'prepared',times:'1'},{method:'received',times:'1'},{method:'adapt',times:'1'},
  {method:'read',times:'20'},{method:'prepared',times:'20'},{method:'adapt',times:'20'}]);

const booking=measurement('いま手元にある札で、刻限までに終えられる台を探そう。市の小仕事は１回で、刻限は４刻です。屋根の大仕事は20回で、使えるのは37刻です。',
 [['method','台',methods],['job','頼む仕事',{small:'市で１回',large:'屋根で20回'}]],
 ({method,job})=>{
  const times=job==='small'?1:20,limit=job==='small'?4:37;
  const available=job==='small'||method!=='received';
  const time=Number(costs(times)[columns[method]]);
  return [['台に掛かる時間',time+'刻'],['この台を使えるか',available?'使える':'屋根の台で使える札は届いていない'],
   ['刻限までに終わるか',available&&time<=limit?'間に合う':'間に合わない']];
 },[{method:'read',job:'small'},{method:'received',job:'small'},{method:'adapt',job:'large'},{method:'prepared',job:'large'}]);

const sequence=playEvents([{
 prompt:'同じ形の受け皿を三度渡そう。次も同じ形なら専用の札を用意して速く数えられます。そのあと飾りつきの受け皿を渡し、数え方を確かめよう。',
 controls:{plain:'豆が３粒の丸い受け皿を渡す',decorated:'豆が７粒の飾りつきの受け皿を渡す'},
 start:()=>({plain:0,special:false,time:0,returned:null,fallback:false}),
 send(state,action){
  const plain=action==='plain',made=plain&&state.plain>=3&&!state.special;
  const special=state.special||made,fast=plain&&special;
  const returned=(plain?3:7)*5;
  const spent=(fast?1:5)+(made?4:0);
  const note=made?'丸い受け皿向けに札を作り、豆を数えました。':fast?'用意した札で豆を数えました。':
   special?'形が違うので、巻物を読み直しました。':'巻物を読んで豆を数えました。';
  return {...state,plain:state.plain+Number(plain),special,returned,time:state.time+spent,
   fallback:state.fallback||special&&!plain,note};
 },
 read:state=>[['丸い受け皿を渡した回数',state.plain+'回'],['丸い受け皿向けの札',state.special?'用意できた':'まだない'],
  ['今回、数を五倍した答え',state.returned??'まだ数えていない'],['今まで使った時間',state.time+'刻']],
 checks:{'丸い受け皿向けの札を作り、違う形では元の巻物で数えられた':state=>state.fallback},
}]);

export const workshopScrollCostPlay=followWith(changingConditions([prepare,priced,booking]),sequence);
