import {watch,parts} from './workshop-delayed-decisions.js';
import {feePolicies,samples} from './workshop-modular-workbenches.js';
import {externalLength} from './workshop-system-library-links.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const yes=value=>value?'はい':'いいえ';
const timing=['timing','仕掛けを動かす時点',{before:'先に両方を動かす',needed:'使う方を選んでから動かす'}];
function tryLantern(timing,choice,broken=false){
  const [trace,result]=watch(choice==='on',timing==='before',broken);
  return [['動いた順',trace],['結果',result]];
}
const lantern=changingConditions([
  measurement('最初は灯りをつけたい日です。先に両方の仕掛けを動かす場合と、どちらを使うか決めたあとに動かす場合を試そう。消したい日にも動かしてね。',
    [timing,['choice','必要な仕事',{on:'灯りをつける',off:'灯りを消す'}]],({timing,choice})=>tryLantern(timing,choice),
    [{timing:'before',choice:'on'},{timing:'needed',choice:'on'},{timing:'needed',choice:'off'}]),
  measurement('消す方の仕掛けは外れていて、動かすと仕事が止まります。灯りをつけたい日に両方を先に動かす場合と、使う方が決まってから動かす場合を比べよう。',
    [timing],({timing})=>tryLantern(timing,'on',true),[{timing:'before'},{timing:'needed'}]),
]);
const slips=playEvents([{
  prompt:'道具は頼まれるたびに次の数字の札を一枚作ります。二枚取り出したところ、三枚、五枚のところで、それぞれ何枚作ったか確かめよう。',
  controls:{take:'次の札を一枚取り出す',reset:'最初の札に戻す'},
  start:()=>({values:[]}),
  send(s,a){
    if(a==='reset')return {values:[],note:'最初の札を取り出す前に戻した。'};
    const values=[...s.values];
    if(values.length===5)return {...s,note:'頼まれた五枚をすべて取った。'};
    const source=parts(values.length+1);
    return {values:[...values,source.next().value],note:'次の札を一枚作った。'};
  },
  read:s=>[['取り出した札',s.values.join('、')||'まだ取り出していない'],['作った札',s.values.length+'枚']],
  checks:{
    '二枚だけ作ったときの札を確かめる':s=>s.values.length===2,
    '次に三枚目を作る':s=>s.values.length===3,
    '五枚目まで取り出す':s=>s.values.length===5,
  },
}]);
const at=i=>i===2?0:i;
const runner=i=>i===2?slips:lantern;
const delayed={
  prompts:[...lantern.prompts,...slips.prompts],
  controls:i=>runner(i).controls(at(i)),start:i=>runner(i).start(at(i)),
  apply:(s,a,i)=>runner(i).apply(s,a,at(i)),view:(s,i)=>runner(i).view(s,at(i)),
  complete:(i,s)=>runner(i).complete(at(i),s),pending:(i,s)=>runner(i).pending(at(i),s),
};

const fees=policy=>samples.map(feePolicies[policy].fee);
const total=values=>values.reduce((sum,value)=>sum+value,0);
function followWork(start,links){
  const path=[];
  let current=start;
  while(current&&!path.includes(current)){
    path.push(current);
    current=links[current];
  }
  return {path:current?[...path,current]:path,cycled:!!current};
}
const workbenches=changingConditions([
  measurement('重さ0、2、4の荷物に料金を付けます。配達係だけ新しい料金の道具を使う場合と、両方の係が同じ道具を使う場合で、数字がそろうか確かめよう。',
    [['link','道具のつなぎ方',{separate:'二つの机で別々の道具を使う',common:'同じ道具を使う'}]],({link})=>{
      const delivery=fees(0),ledger=fees(link==='common'?0:2);
      return [['配達の料金',delivery.join('、')],['台帳の合計',total(ledger)],['料金がそろった',yes(delivery.every((fee,i)=>fee===ledger[i]))]];
    },[{link:'separate'},{link:'common'}]),
  measurement('料金の道具を取り替えます。基本料金を忘れた道具や、足し方だけ変えた道具を付け、同じ重さで合計とそれぞれの料金を比べよう。',
    [['policy','使う料金の道具',{old:'元の道具',wrong:'基本料金を足さない道具',alternate:'足し方だけを変えた道具'}]],({policy})=>{
      const original=fees(0),current=fees({old:0,wrong:2,alternate:1}[policy]);
      return [['配達の料金',current.join('、')],['台帳の合計',total(current)],['元の料金と同じ',yes(original.every((fee,i)=>fee===current[i]))]];
    },[{policy:'old'},{policy:'wrong'},{policy:'alternate'}]),
  measurement('台帳が料金の道具へ仕事を頼み、道具がまた台帳へ重さを聞きに行くとどうなるかな。次に、最初から重さの札を渡して、台帳を置かずに料金を出してみよう。',
    [['link','重さを知る方法',{back:'料金の道具から台帳に聞く',values:'最初に重さの札を渡す'}]],({link})=>{
      const linked=link==='back';
      const {path,cycled}=followWork('台帳',linked?{台帳:'料金の道具',料金の道具:'台帳'}:{台帳:'料金の道具'});
      return [['頼む順',path.join(' → ')],['頼む順が一周する',yes(cycled)],
        ['料金の道具だけで出た答え',cycled?'台帳がないと出せない':feePolicies[0].fee(2)]];
    },[{link:'back'},{link:'values'}]),
]);

const readers={river:'長さ調べ',hill:'札の升目調べ'};
const forms={plain:'LAMP',lantern:'灯',inside:'A\0B'};
function readAt(place,label,marked,text){
  if(label!==readers[place])return '道具が見つからない';
  if(!marked)return '終わりの印がないため渡せない';
  return externalLength(text)[2];
}
const readersWork=changingConditions([
  measurement('川辺の工房で「長さ調べ」を借ります。最初に道具の名前を伝え、次に札の終わりを示す印を付けると、道具に渡せるか確かめよう。',
    [['label','伝える名前',{wrong:'文字調べ',measure:readers.river}],
      ['tail','札の終わり',{bare:'印を付けない',marked:'終わりの印を付ける'}]],({label,tail})=>
      [['返ってきたもの',readAt('river',label==='measure'?readers.river:'文字調べ',tail==='marked',forms.plain)]],
    [{label:'wrong',tail:'bare'},{label:'measure',tail:'bare'},{label:'measure',tail:'marked'}]),
  measurement('文字を升目に写した札を渡します。「灯」は一文字でも升目を三つ使います。AとBの間に終わりの印がある札も試し、道具がどこまで数えたか見てね。',
    [['card','渡す札',{plain:'LAMPの札',lantern:'「灯」の札',inside:'AとBの間に終わりの印がある札'}]],({card})=>{
      const text=forms[card];
      const [chars,cells]=externalLength(text);
      return [['文字の数',card==='inside'?Number(chars)-1:chars],['使った升目',cells],
        ['読み取った長さ',readAt('river',readers.river,true,text)]];
    },Object.keys(forms).map(card=>({card}))),
  measurement('川辺と丘の工房には、同じように札を数える道具があります。川辺で使った名前を丘でも伝え、見つからない場合は丘の工房で使う名前に替えてね。',
    [['place','借りる工房',{river:'川辺の工房',hill:'丘の工房'}],['label','伝える名前',{river:readers.river,hill:readers.hill}]],
    ({place,label})=>[['返ってきたもの',readAt(place,readers[label],true,forms.lantern)]],
    [{place:'river',label:'river'},{place:'hill',label:'river'},{place:'hill',label:'hill'}]),
]);

export const workshopLanternsAndFees={
  'workshop-delayed-decisions':delayed,
  'workshop-modular-workbenches':workbenches,
  'workshop-system-library-links':readersWork,
};
