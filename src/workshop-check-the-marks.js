import {original,parityGroups,receivedHamming,flipHamming,hammingSyndrome,hammingEncode} from './hamming.js';
import {secdedStatus,overallCheck} from './secded.js';
import {crcData,crcOriginal,crcDivision} from './crc-lab.js';
import {raidValues,raidValid} from './raid-lab.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const flip=(bits,index)=>bits.map((bit,i)=>i===index?bit^1:bit);
const parity=bits=>bits.reduce((value,bit)=>value^bit,0);
const remainder=bits=>crcDivision(bits).at(-1).slice(-3).join('');
const damaged=receivedHamming('single');
const repairLamp=playEvents([{
  prompt:'七つの灯りのうち、一つだけ変わりました。まず今の並びを記します。不一致だった組の番号の一つだけを反転して試したら、届いた並びに戻し、二つの組の番号を合わせて直そう。',
  controls:{...Object.fromEntries(original.map((_,i)=>['flip:'+(i+1),(i+1)+'番の灯りを反転する'])),reset:'届いた並びに戻す'},
  start:()=>({bits:damaged}),
  send(state,action){
    if(action==='reset')return {bits:damaged,note:'届いた並びに戻した。'};
    return {bits:flipHamming(state.bits,Number(action.slice(5))),note:'選んだ灯りを反転した。'};
  },
  read:({bits})=>{
    const groups=Object.entries(parityGroups).filter(([,positions])=>parity(positions.map(i=>bits[i-1]))).map(([id])=>id);
    const syndrome=hammingSyndrome(bits);
    return [['灯りの並び',bits.join('')],['不一致の組',groups.join('、')||'なし'],['不一致の組の番号を足した数',syndrome],
      ['点検した結果',bits.join('')===original.join('')?'元の並びに戻った':syndrome?'まだ不一致':'点検は通ったが元の並びとは異なる']];
  },
  checks:{
    '届いた時の不一致を見る':s=>s.bits===damaged,
    '組の番号を一つだけ使って、まだ直らないことを試す':s=>s.bits.join('')===flipHamming(damaged,2).join('')||s.bits.join('')===flipHamming(damaged,4).join(''),
    '一つ変わった灯りを元に戻す':s=>s.bits.join('')===original.join(''),
  },
}]);
const check=changingConditions([
  measurement('全体を確かめる八番目の印を加えました。一つ変わったとき、二つ変わったとき、八番目だけが変わったときに、何を直せるか見よう。',
    [['damage','届いた灯り',{single:'六番だけ変わった',double:'三番と五番が変わった',last:'八番目だけ変わった'}]],
    ({damage})=>{
      const bits=damage==='last'?original:receivedHamming(damage);
      const status=secdedStatus(bits,damage==='last'?overallCheck^1:overallCheck);
      const action={single:'変わった位置を直せる',double:'変化は見つかった。送り直しを頼む',overall:'全体の印だけ直せる'};
      return [['組の点検',status.syndrome],['全体の点検',status.parity?'合わない':'合う'],['次にすること',action[status.diagnosis]]];
    },['single','double','last'].map(damage=>({damage}))),
  measurement('知らせには決まったやり方で点検の印を付けてあります。四番目が変わった知らせと、変わらず届いた知らせを点検してね。',
    [['mark','届いた知らせ',{changed:'四番目の印が変わった',clean:'そのまま届いた'}]],
    ({mark})=>{
      const bits=mark==='changed'?flip(crcOriginal,3):crcOriginal;
      const rest=remainder(bits);
      return [['届いた印',bits.join('')],['点検に残った印',rest],['窓口の案内',rest==='000'?'この点検を通った':'送り直しを頼む']];
    },[{mark:'changed'},{mark:'clean'}]),
  measurement('倉庫に甲と乙の札を置き、二枚を照らし合わせた確認札も別に保管しました。乙だけなくなった場合と、甲も乙もなくなった場合を調べよう。',
    [['loss','なくなった札',{one:'乙だけ',both:'甲と乙の両方'}]],
    ({loss})=>{
      const candidates=[0,1].flatMap(a=>[0,1]
        .filter(b=>(loss==='both'||a===raidValues.a)&&raidValid({a,b,p:raidValues.p})).map(b=>''+a+b));
      return [['確認札',raidValues.p],['復元候補',candidates.join('、')],['復元',candidates.length===1?'一組に決まる':'一組に決められない']];
    },[{loss:'one'},{loss:'both'}]),
]);
const repair={
  prompts:[repairLamp.prompts[0],...check.prompts],
  start:i=>i===0?repairLamp.start(0):check.start(i-1),
  controls:i=>i===0?repairLamp.controls(0):check.controls(i-1),
  apply:(s,a,i)=>i===0?repairLamp.apply(s,a,0):check.apply(s,a,i-1),
  view:(s,i)=>i===0?repairLamp.view(s,0):check.view(s,i-1),
  complete:(i,s)=>i===0?repairLamp.complete(0,s):check.complete(i-1,s),
  pending:(i,s)=>i===0?repairLamp.pending(0,s):check.pending(i-1,s),
};

const codes={simple:[...crcData,parity(crcData)],crc:crcOriginal,extended:hammingEncode(crcData)};
codes.extended=[...codes.extended,parity(codes.extended)];
const names={simple:'全体の点検印を一つ',crc:'決まったやり方で点検印を三つ',extended:'組別と全体の点検印を四つ'};
const schemeField=[ 'scheme','点検印の付け方',names ];
function diagnose(scheme,damage){
  const received=(damage==='single'?[2]:[2,4]).reduce(flip,codes[scheme]);
  if(scheme==='extended'){
    const {diagnosis}=secdedStatus(received.slice(0,7),received[7]);
    return {received,found:diagnosis!=='none',repairable:diagnosis==='single'};
  }
  const found=scheme==='crc'?remainder(received)!=='000':parity(received)!==0;
  return {received,found,repairable:false};
}

const costs=changingConditions([
  measurement('同じ四つの印から三種類の札を作ります。出来上がった札の印と、点検のために増えた印はいくつか見よう。',
    [schemeField],({scheme})=>{
      const code=codes[scheme];
      return [['元の印',crcData.join('')],['出来上がった札',code.join('')],['増えた印',code.length-crcData.length+'個']];
    },Object.keys(codes).map(scheme=>({scheme}))),
  measurement('届いた札の三番目か、三番目と五番目が変わりました。全体の点検印一つの札と、四つの点検印の札を使い、変化が分かるか・直せるか試してね。',
    [schemeField,['damage','変わり方',{single:'三番目だけ変わった',pair:'三番目と五番目が変わった'}]],
    ({scheme,damage})=>{
      const result=diagnose(scheme,damage);
      const response=result.repairable?'一つをその場で直せる':result.found?'変わった印を知らせる':'検査では分からない';
      return [['届いた印',result.received.join('')],['窓口の案内',response]];
    },['simple','extended'].flatMap(scheme=>['single','pair'].map(damage=>({scheme,damage})))),
  measurement('三番目が変わった伝言です。三つの印で点検して送り直す方法と、四つの印でその場で直す方法を試します。送り直すと八拍かかる道です。',
    [['scheme','用意した札',{crc:names.crc,extended:names.extended}]],
    ({scheme})=>{
      const {found,repairable}=diagnose(scheme,'single');
      const checks=scheme==='crc'?1:4,repair=repairable?1:0,resend=found&&!repairable?8:0;
      return [['読み取る点検の結果',checks+'つ'],['その場で直す',repair?'一箇所':'なし'],['送り直し',resend+'拍']];
    },[{scheme:'crc'},{scheme:'extended'}]),
  measurement('近い届け先の札には点検印一つの場所があり、送り直せます。遠い届け先には四つ書けますが、送り直せません。どちらも印一つが変わった札で試そう。',
    [['job','届け先',{near:'近い窓口・空き一つ',remote:'遠い窓口・空き四つ'}],schemeField],
    ({job,scheme})=>{
      const fits=codes[scheme].length-crcData.length<=(job==='near'?1:4);
      const {found,repairable}=diagnose(scheme,'single');
      const message=!fits?'札に書き切れない':repairable?'札に書け、その場で直せる':
        found?(job==='near'?'札に書ける。送り直しを頼める':'その場では直せない'):'変わった場所は分からない';
      return [['窓口の案内',message]];
    },[{job:'near',scheme:'simple'},{job:'remote',scheme:'simple'},{job:'remote',scheme:'extended'}]),
]);
export const workshopCheckTheMarks={
  'workshop-repair-the-altered-mark':repair,
  'workshop-choose-which-check-to-pay-for':costs,
};
