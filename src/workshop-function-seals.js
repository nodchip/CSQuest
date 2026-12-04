import {callbackOrder,callbackSigns} from './callback-signs.js';
import {composeOperations,sealSpells} from './compose-seals.js';

const increment=sealSpells.increment.apply;
const double=sealSpells.double.apply;
const square=sealSpells.square.apply;

export function createSignHandlers(mode){
 let latest=null;
 return Object.fromEntries(callbackOrder.map(sign=>{
  latest=sign;
  if(mode==='immediate')return [sign,callbackSigns[sign]];
  const handler=mode==='shared'?()=>callbackSigns[latest]:()=>callbackSigns[sign];
  return [sign,handler];
 }));
}

export function readSign(handlers,sign){
 const handler=Object.hasOwn(handlers,sign)?handlers[sign]:null;
 return typeof handler==='function'?handler():null;
}

export function createSealModule(limit,mode='public-operation'){
 let minimum=limit;
 const summarize=values=>values.filter(value=>value>=minimum).reduce((sum,value)=>sum+value,0);
 if(mode==='editable')return {summarize,rewrite(value){minimum=value;}};
 if(mode==='fixed-answer')return {summarize:()=>0};
 return {summarize};
}

function select(choices,answer,describe){
 return {
  choices,answer,
  run(selection){
   if(selection.length!==1||choices[selection[0]]===undefined){
    return {ok:false,lines:['試す手順を1つ選びましょう。']};
   }
   return {ok:selection[0]===answer,...describe(selection[0])};
  },
 };
}

export const functionSealTrials={
 compose:select([
  '先に2倍し、次に1を足す手順を残す',
  '先に1を足し、次に2倍する手順を残す',
  '最初の数1で計算し、その結果の4を答えとして残す',
 ],1,index=>{
  const make=[composeOperations(double,increment),composeOperations(increment,double),()=>4];
  return {lines:[
   '選んだ手順を使うと、元の数1からは'+make[index](1)+'、元の数3からは'+make[index](3)+' です。',
   '手順として残しておくと、あとから別の数にも使えます。',
  ]};
 }),
 reuse:select([
  '元の数それぞれに「1を足してから2倍」する手順を使う',
  '元の数それぞれに「1を足す」操作だけを行う',
  '最初の数を変え、その結果を次の計算の元の数にする',
 ],0,index=>{
  const amounts=[1,3,2];
  const composed=composeOperations(increment,double);
  let previous=amounts[0];
  const transforms=[composed,increment,()=>{
   previous=composed(previous);
   return previous;
  }];
  const result=amounts.map(transforms[index]);
  return {lines:[
   '元の数は '+amounts.join('・')+'。選んだ処理で出る数は '+result.join('・')+' です。',
   '使う手順を入れ替えると、元の数を変えずに別の計算を試せます。',
   'たとえば「元の数を2乗する」手順を使うと、'+amounts.map(square).join('・')+' になります。',
  ]};
 }),
 register:select([
  '登録のときに案内を一度出し、その文字だけを札に書いておく',
  '押したら案内を出す手順を登録し、全ての札で同じ名前欄を見る',
  'それぞれの札に、その札の名前で案内を出す手順を登録する',
 ],2,index=>{
  const mode=['immediate','shared','separate'][index];
  const handlers=createSignHandlers(mode);
  return {
   lines:[
    '月・星・太陽を順に登録してから押すと、'+callbackOrder.map(sign=>readSign(handlers,sign)??'案内が出ない').join('・')+' と表示されます。',
    '手順を登録した札は、押したときに案内を出します。',
    '全ての札が同じ名前欄を見ると、最後に書いた名前がどの札にも表示されます。',
   ],
   plot:{mode,caption:'登録後の案内札'},
  };
 }),
 boundary:select([
  '来訪者が合計を聞き、数える基準も変えられるようにする',
  '来訪者は合計を聞ける。数える基準は窓口ごとに保つ',
  '基準は窓口に置き、来訪者にはどの束でも合計0と答える',
 ],1,index=>{
  const mode=['editable','public-operation','fixed-answer'][index];
  const market=createSealModule(3,mode),garden=createSealModule(5,mode);
  const values=[3,1,5];
  const first=market.summarize(values);
  if(market.rewrite)market.rewrite(0);
  const second=market.summarize(values);
  return {lines:[
   '水辺は3以上、庭は5以上の束を数えます。3、1、5の束を持ち込むと、最初の合計は水辺が'+first+'、庭が'+garden.summarize(values)+' です。',
   market.rewrite?'来訪者が基準を0に変えると、水辺の合計は'+second+' に変わります。':
    '来訪者は基準を変えられません。水辺の合計は'+second+' のままです。',
   '窓口ごとの基準で数え、来訪者には合計を伝える窓口を作りましょう。',
  ]};
 }),
};

export function drawSealCallbacks(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='quest-trial-figure';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const actions=document.createElement('div');
 actions.className='actions';
 const status=document.createElement('p');
 status.setAttribute('role','status');
 status.textContent='まだ札を押していません。';
 const handlers=createSignHandlers(plot.mode);
 for(const sign of callbackOrder){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=callbackSigns[sign]+'の札を押す';
  button.onclick=()=>{
   const value=readSign(handlers,sign);
   status.textContent=callbackSigns[sign]+'の札。'+(value===null?'押しても案内が出ません。':value+'の案内を表示しました。');
  };
  actions.append(button);
 }
 figure.append(caption,actions,status);
 report.append(figure);
}
