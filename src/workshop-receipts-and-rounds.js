import {supports,proposed} from './workshop-consistent-defaults.js';
import {prior,afterwards,pieces} from './workshop-defined-rounds.js';
import {callOrder,difference} from './workshop-expression-rules.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const yes=value=>value?'はい':'いいえ';
const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);
function stages(scenes){
  return {
    prompts:scenes.map(s=>s.prompts[0]),start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(s,a,i)=>scenes[i].apply(s,a,0),view:(s,i)=>scenes[i].view(s,0),
    complete:(i,s)=>scenes[i].complete(0,s),pending:(i,s)=>scenes[i].pending(0,s),
  };
}
const oil={mark:'月',cargo:'灯油'},map={mark:'星',cargo:'地図'};
const needs=stages([
  condition(measurement('月の印が付いた灯油を探します。まず手前の棚を見てね。棚を並べ替えたあと、手前の棚をもう一度調べ、次に印で探してみよう。',
    [['layout','棚の並び',{original:'最初の並び',changed:'手前と奥を替える'}],
      ['find','探し方',{front:'手前の棚を調べる',mark:'月の印を探す'}]],({layout,find})=>{
      const shelves=layout==='original'?[oil,map]:[map,oil];
      const parcel=find==='front'?shelves[0]:shelves.find(p=>p.mark==='月');
      return [['見つけた荷物',parcel.cargo],['札の印',parcel.mark],['月の荷物か',yes(parcel.mark==='月')]];
    },[{layout:'original',find:'front'},{layout:'changed',find:'front'},{layout:'changed',find:'mark'}])),
  event({
    prompt:'旅先へ問い合わせて、返事を待つ仕事を始めます。そのままでは続きへ進めないので、別の荷物を受付帳に書こう。そのあと返事を届けてもらってね。',
    controls:{ask:'旅先に問い合わせる',local:'別の荷札を受付帳に書く',arrive:'旅先からの返事を届ける',continue:'返事を使って続きを進める',reset:'問い合わせる前に戻す'},
    start:()=>({remote:'まだ頼んでいない',logged:false}),
    send(s,a){
      if(a==='reset')return {remote:'まだ頼んでいない',logged:false,note:'問い合わせる前に戻した。'};
      if(a==='local')return {...s,logged:true,note:'別の荷札を受付帳に書いた。'};
      const next={ask:['まだ頼んでいない','返事待ち'],arrive:['返事待ち','返事が届いた'],continue:['返事が届いた','済んだ']}[a];
      return s.remote===next[0]?{...s,remote:next[1],note:next[1]}:{...s,note:'その手順は今は進められない。'};
    },
    read:s=>[['旅先の仕事',s.remote],['受付の記録',s.logged?'別の荷札を記した':'まだ書いていない']],
    checks:{
      '旅先に問い合わせ、返事を待つ':s=>s.remote==='返事待ち',
      '待っている間に別の荷札を書く':s=>s.remote==='返事待ち'&&s.logged,
      '返事が届いてから続きを進める':s=>s.remote==='済んだ'&&s.logged,
    },
  }),
  condition(measurement('工房には台を開ける仕事と、いくつもの控えから数を集める仕事が残っています。それぞれに合う手順を動かそう。',
    [['tool','頼む仕事',{open:'掛け金を外してから台を開ける',count:'三つの控えを倍にして足す'}]],({tool})=>{
      if(tool==='count'){
        const amounts=[2,4,1].map(value=>value*2);
        return [['集めた数',amounts.reduce((sum,amount)=>sum+amount,0)]];
      }
      const device={latch:true,open:false};
      for(const action of ['unlatch','open']){
        if(action==='unlatch')device.latch=false;
        else if(!device.latch)device.open=true;
      }
      return [['台の状態',device.open?'開いた':'閉じた']];
    },[{tool:'open'},{tool:'count'}])),
]);

const actionNames={view:'確認だけ',write:'記録する'};
const orderNames={arrival:'受付順',name:'名前順'};
const applyDefaults=(action,order)=>proposed({action:actionNames[action],order:orderNames[order]});
function receipt(action,order){
  const [job,sequence]=applyDefaults(action,order);
  const ledger=['道','灯り'];
  const view=sequence==='名前順'?ledger.toSorted():[...ledger];
  return {job,sequence,view,stored:job==='記録する'?view:ledger};
}
const pairings=Object.keys(actionNames).flatMap(action=>Object.keys(orderNames).map(order=>({action,order})));
const receipts=changingConditions([
  measurement('二つの並べ方を、見るだけの場合と帳面に記す場合の両方で試します。見えた控えの順と、帳面に残った順を比べてね。',
    [['action','帳面の仕事',actionNames],['order','控えの順',orderNames]],({action,order})=>{
      const result=receipt(action,order);
      return [['並んだ札',result.view.join(' → ')],['帳面を書き換えた',yes(result.job==='記録する')],['帳面の順',result.stored.join(' → ')]];
    },pairings),
  measurement('設定を省いても、この受付では控えを見られます。何も指定しない場合、片方だけ、両方を指定する場合を試してね。',
    [['action','帳面の仕事',{skip:'指定しない',write:actionNames.write}],['order','控えの順',{skip:'指定しない',name:orderNames.name}]],
    ({action,order})=>{
      const [job,sequence]=applyDefaults(action,order);
      return [['行った仕事',job],['並べ方',sequence]];
    },['skip','write'].flatMap(action=>['skip','name'].map(order=>({action,order})))),
  measurement('二つの受付の案を、同じ四通りで調べます。見るだけでは名前順にできず、省くと書き込む案と、仕事と順を別々に指定できる案を比べよう。',
    [['design','受付の案',{linked:'仕事と順に制限がある案',separate:'仕事と順を別々に決められる案'}]],({design})=>{
      const linked=design==='linked';
      const available=pairings.filter(({action,order})=>!linked||supports(actionNames[action],orderNames[order]));
      const defaults=receipt(linked?'write':'skip','skip');
      return [['使える組',available.length+'組'],['省略して書き込む',yes(defaults.job==='記録する')]];
    },[{design:'linked'},{design:'separate'}]),
  measurement('四通りの動きと、省略したときに帳面が変わらないことを調べました。調査記録に、仕掛けの動きと、使う人が迷わず仕事を進められるかのどちらを残せるか見てね。',
    [['focus','調べたいこと',{rules:'帳面の動き',ease:'迷わず使えるか'}]],({focus})=>{
      const available=pairings.map(({action,order})=>receipt(action,order));
      const tested=available.length===4&&receipt('skip','skip').job==='確認だけ';
      return [['確かめた組',available.length],['帳面に残せること',focus==='rules'&&tested?'確認した動き':'使う人の試験が必要']];
    },[{focus:'rules'},{focus:'ease'}]),
]);

const nextStep={begin:'初めの回数を決める',test:'まだ見回るか確かめる',work:'一回見回る',count:'済んだ回数を一つ進める',done:'見回りを終えた'};
const roundStart=()=>({step:'begin',index:null,finished:0,blocked:false});
const rounds=stages([
  condition(measurement('必要な見回りが0回の日に、作業の前と後で条件を見ると、何回歩くかな。そのあと、三回の日でも確かめよう。',
    [['limit','必要な見回り',{zero:'0回',three:'3回'}],['when','条件を調べる時点',{before:'見回る前',after:'見回った後'}]],({limit,when})=>{
      const count=limit==='zero'?0:3;
      return [['実際の見回り',(when==='before'?prior(count):afterwards(count))+'回']];
    },[{limit:'zero',when:'before'},{limit:'zero',when:'after'},{limit:'three',when:'after'}])),
  condition(measurement('読めない札と壊れた札で、見回りを終えるか、その一枚だけ飛ばすか選びます。そのあとの札へ進むか確かめてね。',
    [['unread','読めない札',{stop:'そこで終える',skip:'一枚だけ飛ばす'}],
      ['broken','壊れた札',{stop:'そこで終える',skip:'一枚だけ飛ばす'}]],({unread,broken})=>{
      const log=[];
      let stop=null;
      for(const [i,tag] of pieces.entries()){
        if(tag==='通常'){log.push(i+1);continue;}
        const decision=tag==='読めない'?unread:broken;
        if(decision==='stop'){stop=i+1;break;}
      }
      return [['記録した札',log.join('、')||'なし'],['終えた札',stop??'最後まで見た']];
    },[{unread:'stop',broken:'stop'},{unread:'skip',broken:'stop'},{unread:'skip',broken:'skip'}])),
  event({
    prompt:'二回分の見回りを組みます。何回済んだかを決めずに先へ進むとどうなるかな。初めの数を決めたら、条件を見て歩き、回数を進めよう。',
    controls:{...Object.fromEntries(Object.entries(nextStep).filter(([key])=>key!=='done')),reset:'最初から組む'},
    start:roundStart,
    send(s,a){
      if(a==='reset')return {...roundStart(),note:'見回りを組む前に戻した。'};
      if(a!==s.step)return {...s,blocked:s.step==='begin'&&a==='work',note:'先に別の札が要る。'};
      const next={...s,blocked:false,note:'作業を一手進めた。'};
      if(a==='begin')return {...next,step:'test',index:0};
      if(a==='test')return {...next,step:s.index<2?'work':'done'};
      if(a==='work')return {...next,step:'count',finished:s.finished+1};
      return {...next,step:'test',index:s.index+1};
    },
    read:s=>[['次にすること',nextStep[s.step]],['札に書かれた回数',s.index??'まだ決めていない'],
      ['終えた見回り',s.finished+'回'],['見回りは終わり',yes(s.step==='done')]],
    checks:{
      '回数を決める前は歩かない':s=>s.blocked,
      '条件を確かめて一回目を歩く':s=>s.finished===1&&s.step==='count',
      '回数を進め、二回で見回りを終える':s=>s.step==='done'&&s.finished===2,
    },
  }),
]);

const groupModes=['group','先にまとめる計算',{mul:'3と4を掛ける',add:'2と3を足す'}];
const expression=changingConditions([
  measurement('2、3、4の札で、先に3と4を掛ける場合と、2と3を足す場合を比べよう。',
    [groupModes],({group})=>[['答え',callOrder(group==='add').value]],[{group:'mul'},{group:'add'}]),
  measurement('4から2を引いたあとで1を引く場合と、2から1を引いた数を4から引く場合を比べよう。',
    [['group','先にまとめる札',{left:'4と2を先に使う',right:'2と1を先に使う'}]],({group})=>{
      const result=group==='left'?(4-2)-1:4-(2-1);
      return [['答え',result]];
    },[{group:'left'},{group:'right'}]),
  measurement('数を読んだ時点を帳面に記します。先にまとまる計算を替え、数を読んだ順まで変わるか調べよう。',
    [groupModes],({group})=>{
      const {trace,value}=callOrder(group==='add');
      return [['読んだ順',trace.join(' → ')],['先にまとめた計算',group==='mul'?'3 × 4':'2 + 3'],['答え',value]];
    },[{group:'mul'},{group:'add'}]),
  measurement('棚の数は4です。片方の係は今の数を読み、もう片方の係は1を足した後の数を返します。読む方の数から、増やす方が返した数を引きます。係の順を替えて差を比べよう。',
    [['order','先にする仕事',{read:'今の数を読む',grow:'品を一つ増やす'}]],({order})=>[
      ['差',difference(order==='grow')],
    ],[{order:'read'},{order:'grow'}]),
]);

export const workshopReceiptsAndRounds={
  'workshop-changing-language-needs':needs,
  'workshop-consistent-defaults':receipts,
  'workshop-defined-rounds':rounds,
  'workshop-expression-rules':expression,
};
