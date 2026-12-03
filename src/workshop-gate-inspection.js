import {bootChainStep,bootExpectation,createBootTrial} from './boot-chain.js';
import {createProtection,setProtection,testProtection} from './layered-protection.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const inspectionLabels={loader:'起こす係の封印',kernel:'中心の封印',version:'部品の版'};
const initial=kind=>({kind,trial:createBootTrial()});
const boot=playEvents([{
  prompt:'仕掛けを起こす係、中心の部品、部品の版を順に見ます。合わない箇所が見つかったら、門番がそこで止めます。新しい部品、二か所の封印がそれぞれ合わない場合、古い部品を試そう。',
  controls:{inspect:'今の封印か版を門番と点検する',
    fresh:'新しい部品で初めに戻す',outer:'起こす係の封印が合わない例に替える',inner:'中心の封印が合わない例に替える',old:'古い部品に替える'},
  start:()=>initial('good'),
  send(s,action){
    const cases={fresh:'good',outer:'badLoader',inner:'badKernel',old:'oldBlocked'};
    if(Object.hasOwn(cases,action))return {...initial(cases[action]),note:'部品を替えた。'};
    const t=s.trial;
    if(t.result)return {...s,note:'点検は終わった。別の部品で試せる。'};
    const expected=bootExpectation(s.kind,t.stage);
    const inspected=bootChainStep(s.kind,t,'inspect');
    const trial=bootChainStep(s.kind,inspected,expected?'allow':'block');
    return {...s,trial,note:inspectionLabels[t.stage]+'は'+(expected?'使える':'使えない')};
  },
  read:s=>[['今確かめるところ',s.trial.result?'点検を終えた':inspectionLabels[s.trial.stage]],
    ['門の仕掛け',s.trial.result==='booted'?'動き始めた':s.trial.result==='blocked'?'止めた':'まだ起こしていない'],
    ['止めた場所',s.trial.result==='blocked'?inspectionLabels[s.trial.stage]:'なし'],['点検の知らせ',s.note??'まだ調べていない']],
  checks:{
    '新しい部品で動かす':s=>s.kind==='good'&&s.trial.result==='booted',
    '起こす係の封印で止める':s=>s.kind==='badLoader'&&s.trial.result==='blocked',
    '中心の封印で止める':s=>s.kind==='badKernel'&&s.trial.result==='blocked',
    '古い部品を版の点検で止める':s=>s.kind==='oldBlocked'&&s.trial.result==='blocked',
  },
}]);

const places={shelf:'しまった帳面',boot:'門の仕掛け',desk:'受付で渡す帳面'};
const scope={
  shelf:'受付が閉じていても帳面を守る',
  boot:'仕掛けが動く前に封印を見る',
  desk:'頼んだ人と帳面の持ち場を確かめる',
};
const guards=changingConditions([
  measurement('記録庫の三か所へ行ってみよう。受付が閉じていても確かめることと、人が帳面を取りに来たときに確かめることを聞いてね。',
    [['check','行く先',places]],({check})=>[['担当の仕事',scope[check]]],Object.keys(places).map(check=>({check}))),
  measurement('受付には倉庫の帳面を開ける鍵があります。名前と持ち場が分かる係が自分の帳面を頼むとき、ほかの持ち場を頼むとき、名前を確かめられないときで、受付の返事を比べよう。',
    [['person','頼む人',{known:'名前を確かめた係',unknown:'名前を確かめられない人'}],
      ['ledger','頼んだ帳面',{own:'自分の持ち場',other:'ほかの持ち場'}]],
    ({person,ledger})=>{
      const reply=person==='unknown'?'誰か分かるまでは渡さない':ledger==='other'?'持ち場が違うので渡さない':'帳面を渡す';
      return [['窓口の返事',reply]];
    },[{person:'known',ledger:'own'},{person:'known',ledger:'other'},{person:'unknown'}]),
  measurement('しまった帳面に鍵をかける係、門の仕掛けの封印を確かめる係、窓口で帳面を確かめる係を置きます。一部だけ用意して点検し、足りない場所を埋めよう。',
    [['shelf','しまった帳面',{off:'鍵を用意していない',on:'鍵を用意する'}],
      ['boot','門の仕掛け',{off:'封印を確かめていない',on:'封印を確かめる'}],
      ['desk','受付で渡す帳面',{off:'持ち場を確かめていない',on:'持ち場を確かめる'}]],
    conditions=>{
      const ids={shelf:'disk',boot:'boot',desk:'api'};
      const model=Object.entries(ids).reduce((state,[place,id])=>setProtection(state,id,conditions[place]==='on'),createProtection());
      return Object.entries(places).map(([place,label])=>[label,testProtection(model,ids[place]).results[ids[place]]==='blocked'?'点検を通った':'点検が足りない']);
    },[{shelf:'off',boot:'off',desk:'off'},{shelf:'on',boot:'on',desk:'off'},{shelf:'on',boot:'on',desk:'on'}]),
]);
const at=stage=>stage===1?boot:guards;
const pos=stage=>[0,0,1,2][stage];
export const workshopGateInspection={
  'workshop-before-the-gate-starts-working':{
    prompts:[guards.prompts[0],boot.prompts[0],...guards.prompts.slice(1)],
    start:stage=>at(stage).start(pos(stage)),controls:stage=>at(stage).controls(pos(stage)),
    apply:(s,a,stage)=>at(stage).apply(s,a,pos(stage)),view:(s,stage)=>at(stage).view(s,pos(stage)),
    complete:(stage,s)=>at(stage).complete(pos(stage),s),pending:(stage,s)=>at(stage).pending(pos(stage),s),
  },
};
