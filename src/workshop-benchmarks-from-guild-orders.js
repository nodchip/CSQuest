import {benchmarkPair,benchmarkChecksum} from './actual-benchmark.js';

const workloads=[['短い依頼が9割',9,1],['大きな依頼が9割',1,9]];
const totals={
 caption:'処理が得意な依頼の種類が違う二つの装置',
 columns:['実際に届く量','短い依頼','大きな依頼','装置Aの合計','装置Bの合計'],
 rows:workloads.map(([name,small,large])=>[
  name,String(small),String(large),(small+6*large)+'拍',(4*small+2*large)+'拍',
 ]),
};
const planning={
 caption:'速さだけが変わる比較にする',
 columns:['考えること','そろえる、または記録する条件'],
 rows:[
  ['比較する入力','同じ大きさと種類で試し、正しい出力を得たか確認する'],
  ['手順の準備','計測前に両方を試し、同じ回数だけ実行する'],
  ['順番の偏り','先に走る側を交互にし、同じ条件で繰り返す'],
  ['結果のまとめ','中央値だけでなく、ばらつきと実行環境も残す'],
 ],
};
const interpretation={
 caption:'ベンチマークに含まれた仕事と、それだけでは分からない仕事',
 columns:['試験に含んだこと','この結果が使える条件','別に試したい条件'],
 rows:[
  ['整列した棚を探す','同じ規模、同じ探す品、同じ棚の内容','探す品がない、棚が整列していない'],
  ['計算の開始から終了まで測る','関連データが用意された後の処理時間','作り始めから片付けまで、通信の待ちもある'],
  ['両方の見つけた位置の合計を確かめる','用意した問い合わせ集合の結果を照合','他の入力で早く、正しく動くか'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
const measurementChoices=[
 'どちらも一度試してから、先に試す方を交互に替えて五組測る。',
 '甲は使い始めの一回を測り、乙は何度か使って慣らしてから測る。',
 'どちらも五組測る。毎回、甲を先にしてから乙を動かす。',
];
function statistics(values){
 const sorted=values.toSorted((a,b)=>a-b);
 return [sorted[0],sorted[2],sorted[4]].map(value=>value.toFixed(3)+' ms');
}
export const workshopBenchmarksFromGuildOrdersTrials={
 totals:step([
  '実際の注文の比率に合わせて時間を集計すると、短い依頼中心ではA、大きい依頼中心ではBが速いです。',
  '短い依頼だけで装置Aが速ければ、すべての仕事でAを選びます。',
  '速さを比べるときに実際の依頼の種類は無視し、いつも装置Bを選びます。',
 ],0,[
  '仕事の割合が変わると結果も変わるので、代表する負荷を選べました。',
  '大きい依頼が9割の場合は、装置Bの方が全体を早く終えます。',
  '実際の仕事にどの種類がどれだけ含まれるかをそろえます。',
 ],totals),
 planning:step([
  '二つの方法で別の棚を使い、早く終わった方だけを残します。',
  '同じ入力と出力、繰り返した値、測った順番を残します。',
  '先に出た値を必ず採用し、その後のばらつきは調べません。',
 ],1,[
  '方法の効果を比較するため、処理するデータと正しさをそろえます。',
  '同じ負荷で正しさも確かめ、順序とばらつきを見られる計画にしました。',
  '一度では偶然の待ちや実行開始直後の違いを分けられません。',
 ],planning),
 measure:{choices:measurementChoices,
  answer:0,
  run(selected){
   if(selected.length!==1||measurementChoices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
   if(selected[0]!==0)return {ok:false,lines:[selected[0]===1
    ?'使い始めの時間を含むのは甲だけです。準備をそろえると、探し方の違いを比べられます。'
    :'毎回同じ順だと、先に探す方にだけ準備直後の影響が重なります。順を入れ替えてみよう。']};
   const clock=()=>performance.now();
   benchmarkPair(0,clock);
   const samples=Array.from({length:5},(_,index)=>benchmarkPair(index,clock));
   return {ok:true,
    lines:['この端末で両方を5回ずつ測り、同じ探索結果であることを確かめました。'],
    plot:{
     caption:'この端末で測った探索時間と、正しさの照合',
     columns:['調べたもの','最小','中央値','最大'],
     rows:[
      ['順番に調べる',...statistics(samples.map(sample=>sample.linearMs))],
      ['半分ずつ絞る',...statistics(samples.map(sample=>sample.binaryMs))],
      ['探索結果の照合',String(benchmarkChecksum),'5回一致','同じ入力'],
     ],
    },
   };
  },
 },
 interpretation:step([
  '棚を整列する時間や通信の費用も、この探索時間に自動で入ります。',
  'この結果を、この棚、この入力、この環境での比較に使います。別の種類の仕事では改めて試します。',
  '五回ずつ測れば、あらゆる端末と入力の結果が決まりました。',
 ],1,[
  '時計で囲んだ操作以外は別に測る必要があります。',
  '測定の条件と、実際の負荷を代表できる範囲を説明できました。',
  '同じ手順で繰り返しても、環境や負荷が違えば別の結果になることがあります。',
 ],interpretation),
};
