import {collect} from './workshop-possible-aliases.js';
import {createFlowFacts,sweepFlow} from './workshop-flow-rounds.js';
import {analyze} from './workshop-possible-branches.js';
import {guards} from './workshop-two-inspections.js';
import {measurement,changingConditions,playEvents} from './workshop-measurements.js';

const yes=value=>value?'はい':'いいえ';
function insertScene(experiment,index,scene){
  const one=playEvents([scene]);
  const select=stage=>stage===index?one:experiment;
  const local=stage=>stage===index?0:stage>index?stage-1:stage;
  return {
    prompts:experiment.prompts.toSpliced(index,0,scene.prompt),
    start:stage=>select(stage).start(local(stage)),
    controls:stage=>select(stage).controls(local(stage)),
    apply:(s,a,stage)=>select(stage).apply(s,a,local(stage)),
    view:(s,stage)=>select(stage).view(s,local(stage)),
    complete:(stage,s)=>select(stage).complete(local(stage),s),
    pending:(stage,s)=>select(stage).pending(local(stage),s),
  };
}

const boxNames={A:'灯油の箱',B:'知らせの箱'};
const labels=values=>[...values].map(key=>boxNames[key]).join('、')||'なし';
function retag(s,a){
  if(a==='reset')return {sign:null,copy:null,note:'どちらの札も書く前に戻した。'};
  if(a==='copy'){
    if(!s.sign)return {...s,note:'先に表札の指し先を書こう。'};
    return {...s,copy:s.sign,note:'今の表札の指し先を控え札に写した。'};
  }
  return {...s,sign:a==='oil'?'A':'B',note:'表札だけを書き直した。'};
}
const signTrace={
  prompt:'表札を灯油の箱に向け、指し先を控え札へ写します。そのあと表札を知らせの箱に向け直して、控え札が何を指すか見てね。',
  controls:{oil:'表札に灯油の箱を書く',copy:'表札の行き先を控え札に写す',news:'表札に知らせの箱を書く',reset:'札を書く前に戻す'},
  start:()=>({sign:null,copy:null}),
  send:retag,
  read:s=>[['表札',boxNames[s.sign]??'まだ書いていない'],['控え札',boxNames[s.copy]??'まだ書いていない']],
  checks:{
    '表札に灯油の箱を書く':s=>s.sign==='A'&&s.copy===null,
    '控え札に写す':s=>s.sign==='A'&&s.copy==='A',
    '表札を書き直したあとも控え札は灯油の箱を指す':s=>s.sign==='B'&&s.copy==='A',
  },
};
const aliases=insertScene(changingConditions([
  measurement('灯油の箱を表札に書き、控え札に写してから、表札を知らせの箱へ替えます。順を見ずに候補を集めるときと、この順で札を書くときの控え札を比べよう。',
    [['order','控えの作り方',{any:'順を見ず、指し先の候補を集める',follow:'札を書く順をたどる'}]],({order})=>{
      if(order==='any'){
        const {p,q}=collect();
        return [['表札が指す箱の候補',labels(p)],['控え札が指す箱の候補',labels(q)]];
      }
      const s=['oil','copy','news'].reduce(retag,signTrace.start());
      return [['表札が指す箱',boxNames[s.sign]],['控え札が指す箱',boxNames[s.copy]]];
    },[{order:'any'},{order:'follow'}]),
  measurement('二つの箱を置き、表札は日によって灯油と知らせのどちらかを指すようにします。二つの箱だけを比べたあと、表札とそれぞれの箱を比べて、同じ箱に行き着けるか確かめよう。',
    [['pair','組み合わせ',{boxes:'灯油の箱と知らせの箱',oil:'表札と灯油の箱',news:'表札と知らせの箱'}]],({pair})=>{
      const {A,B,p}=collect();
      const [left,right]=pair==='boxes'?[A,B]:pair==='oil'?[p,A]:[p,B];
      return [['一つ目が指す箱',labels(left)],['二つ目が指す箱',labels(right)],
        ['同じ箱の候補',labels([...left].filter(key=>right.has(key)))]];
    },[{pair:'boxes'},{pair:'oil'},{pair:'news'}]),
  measurement('最初に灯油の箱の札を読むと3です。そのあと表札が指す箱に9を書きます。表札がどちらを指すかを変えて、灯油の箱を読み直そう。',
    [['target','表札の指し先',{oil:boxNames.A,news:boxNames.B}]],({target})=>{
      const values={A:3,B:7};
      const previous=values.A;
      values[target==='oil'?'A':'B']=9;
      return [['先に読んだ数',previous],['読み直した数',values.A],['前の数で代用できる',yes(previous===values.A)]];
    },[{target:'oil'},{target:'news'}]),
]),1,signTrace);

const factNames={初期化の定義:'最初の記録',繰返しの定義:'積み直しの記録',x:'積み荷の数',n:'残りの回数'};
function factsText(values){
  const facts=new Set(values);
  return Object.keys(factNames).filter(key=>facts.has(key)).map(key=>factNames[key]).join('、')||'なし';
}
function traceFlow(backward,count){
  const facts=createFlowFacts();
  for(let i=0;i<count;i++)sweepFlow(backward,facts);
  return facts;
}
function placeFacts(facts,stop){
  return [['場所に入るとき',factsText(facts[stop].in)],['場所を出るとき',factsText(facts[stop].out)]];
}
const circulation=insertScene(changingConditions([
  measurement('最初に積み荷を数え、積み直すたびに数を書き直します。帳面を一巡と二巡させ、点検に届く記録が増えるか、積み直しの後に何が届くか調べよう。',
    [['stop','見る場所',{test:'途中の点検',body:'積み直す場所'}],
      ['round','帳面を回す回数',{one:'一巡',two:'二巡'}]],({stop,round})=>
      placeFacts(traceFlow(false,round==='one'?1:2),stop),
    [{stop:'test',round:'one'},{stop:'test',round:'two'},{stop:'body',round:'two'}]),
  measurement('最後に積み荷の数を読みます。前の係へ「あとで読む数」を戻して、帳面を閉じた後と、最初に数え直す前にどの数字を残すか確かめてね。',
    [['stop','見る場所',{end:'最後の記入',start:'最初に数える場所',test:'途中の点検'}]],
    ({stop})=>placeFacts(traceFlow(true,3),stop),[{stop:'end'},{stop:'start'},{stop:'test'}]),
  measurement('同じ点検の場所で、どこから記録が届くかと、何を前から残しておくかを切り替えます。帳面のどちらの側から、数字を伝えるか比べよう。',
    [['direction','知りたいこと',{forward:'どこで書いた記録が届くか',back:'どの数を前から残すか'}]],({direction})=>{
      const backward=direction==='back';
      return [['受け渡す向き',backward?'作業の順を逆にたどる':'作業の順に進む'],
        ...placeFacts(traceFlow(backward,3),'test')];
    },[{direction:'forward'},{direction:'back'}]),
]),2,{
  prompt:'帳面を一巡ずつ回します。戻ってきた控えが次の巡回で加わるので、点検の場所だけでなく、どの場所にも新しい記録が加わらなくなるまで回そう。',
  controls:{round:'帳面を一巡回す',reset:'空の帳面に戻す'},
  start:()=>({facts:createFlowFacts(),rounds:0,stable:false}),
  send(s,a){
    if(a==='reset')return {facts:createFlowFacts(),rounds:0,stable:false,note:'空の帳面に取り替えた。'};
    const facts={...s.facts};
    const stable=!sweepFlow(false,facts);
    return {facts,stable,rounds:s.rounds+1,note:stable?'どの場所の記録も変わらなかった。':'前の場所から届いた記録で、帳面を書き足した。'};
  },
  read:s=>[['帳面を回した回数',s.rounds],['点検に届いた記録',factsText(s.facts.test.in)],['どの場所も帳面が変わらない',yes(s.stable)]],
  checks:{
    '一巡目に最初の記録が届く':s=>s.rounds===1&&s.facts.test.in.length===1,
    '二巡目に積み直した記録も届く':s=>s.rounds===2&&s.facts.test.in.length===2,
    'さらに回しても帳面が変わらない':s=>s.stable,
  },
});

const permit=['permit','許可札',{no:'なし',yes:'あり'}];
const order=['order','注文札',{no:'なし',yes:'あり'}];
const permitYes=['permit','許可札',{yes:'あり',no:'なし'}];
function cart({permit,order='yes',rule='both'}){
  const result=analyze(permit==='yes',order==='yes',rule==='both');
  return [['許可札',permit==='yes'?'あり':'なし'],['注文札',order==='yes'?'あり':'なし'],['桶',result.count+'個'],
    ['分け場',!result.attempt?'入口で止まった':result.count===0?'桶がなくて分けられない':'粉を分けられた']];
}
const branches=changingConditions([
  measurement('許可札のない荷車には桶を渡しません。注文札を持たせたまま、同じ許可札を分け場でも確かめ、許可がある日とない日を比べよう。',
    [permit],cart,[{permit:'no'},{permit:'yes'}]),
  measurement('分け場は許可札と注文札の両方を見ます。札の四つの組を全部のせて、桶がない荷車や注文を受けていない荷車がどこで止まるか確かめよう。',
    [permit,order],cart,[{permit:'no',order:'no'},{permit:'no',order:'yes'},{permit:'yes',order:'no'},{permit:'yes',order:'yes'}]),
  measurement('注文札は荷車にのせておきます。分け場で許可札を見る決まりを外すと、桶のない荷車はどこに着くかな。許可札がある場合も試してね。',
    [permit,['rule','分け場で見る札',{both:'許可札と注文札',short:'注文札だけ'}]],cart,
    [{permit:'no',rule:'both'},{permit:'no',rule:'short'},{permit:'yes',rule:'short'}]),
  measurement('注文札だけを見る分け場で、次の係に渡す記録を作ろう。許可札がある場合とない場合を動かし、桶なしで着いたときの道を控えてね。',
    [permitYes],({permit})=>{
      const {count,attempt}=analyze(permit==='yes',true,false);
      return [['記録する手順',attempt&&count===0?'許可なし → 桶を受け取れない → 注文ありで進む → 桶がない':'なし']];
    },[{permit:'yes'},{permit:'no'}]),
]);

function lookAtPlan(excluded){
  return excluded(0)?'相手が0人なら袋を分けない':'相手が0人でも袋を分け始める';
}
function splitBags(input,excluded){
  const n=input==='people'?2:-1;
  return [['渡す相手',n===2?'二人':'注文を取り消した'],
    ...(excluded(n)?[['結果','袋を分けずに止めた']]:[['一人分',20/n+'袋']])];
}
const input=['input','注文の札',{people:'二人で分ける',cancel:'注文を取り消す'}];
const inspections=changingConditions([
  measurement('袋を分ける道具の手順図と、棚札が指す箱を描いた図があります。「二枚の札が同じ箱を指すか」と「どこで書き込むか」に合う図を用意しよう。',
    [['focus','調べること',{boxes:'二枚の棚札の指し先',writes:'数字を書き込む場所'}],
      ['sheet','開く図',{steps:'作業の手順図',boxes:'札が指す箱の図'}]],({focus,sheet})=>{
      if(focus==='boxes'&&sheet==='boxes'){
        const {p,q}=collect();
        return [['調べた結果',[...p].some(box=>q.has(box))?'表札と控え札が同じ箱を指す場合がある':'表札と控え札の指し先は重ならない']];
      }
      if(focus==='writes'&&sheet==='steps')return [['調べた結果','出発所と小屋に別々の書き込みがある']];
      return [['調べた結果',focus==='boxes'?'箱の指し先は札の図で調べる':'書き込む場所は手順図で調べる']];
    },[{focus:'boxes',sheet:'steps'},{focus:'boxes',sheet:'boxes'},{focus:'writes',sheet:'steps'}]),
  measurement('袋を二人で分ける札を差し込みます。次に、注文取り消しの札でも動かし、袋を分ける前に止まるか確かめよう。',
    [input],({input})=>splitBags(input,guards[0].excluded),[{input:'people'},{input:'cancel'}]),
  measurement('今度は道具を動かさず、相手が0人の場合の通り道を見取り図で確かめます。取り消しのときだけ止める決まりに加え、相手が一人もいないときにも止めるよう直そう。',
    [['guard','分ける前の決まり',{old:'取り消しの札で止める',fixed:'取り消しや相手が0人のときに止める'}]],
    ({guard})=>[['見取り図',lookAtPlan(guards[guard==='old'?0:1].excluded)]],[{guard:'old'},{guard:'fixed'}]),
  measurement('決まりを直した道具で、同じ二つの札を試し直そう。そのあと、見取り図でも相手がいない場合の通り道を確かめて、何を調べたか帳面に残してね。',
    [['view','確かめ方',{try:'道具を動かす',plan:'見取り図でたどる'}],input],({view,input})=>{
      const {excluded}=guards[1];
      return view==='try'?splitBags(input,excluded):[['見取り図',lookAtPlan(excluded)],['帳面に残す範囲','相手がいないときの道と、試した二枚の札']];
    },[{view:'try',input:'people'},{view:'try',input:'cancel'},{view:'plan'}]),
]);

export const workshopShelvesAndInspections={
  'workshop-possible-aliases':aliases,
  'workshop-flow-rounds':circulation,
  'workshop-possible-branches':branches,
  'workshop-two-inspections':inspections,
};
