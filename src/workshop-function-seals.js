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
    return {ok:false,lines:['試す札を１枚選びましょう。']};
   }
   return {ok:selection[0]===answer,...describe(selection[0])};
  },
 };
}

export const functionSealTrials={
 compose:select([
  '先に２倍、次に１を足す。二つの作業をその順に行う封印を返す',
  '先に１を足し、次に２倍する封印を返す',
  '受け取った作業を使わず、最初に選んだ一つの数だけを返す',
 ],1,index=>{
  const make=[composeOperations(double,increment),composeOperations(increment,double),()=>4];
  return {lines:[
   '選んだ封印に１を渡すと '+make[index](1)+'、３を渡すと '+make[index](3)+' です。',
   '関数を二つ受け取って、後から数を渡せる新しい関数を返します。「１を足す」を先にすると、足した１も２倍になります。',
  ]};
 }),
 reuse:select([
  '「１を足してから２倍」を渡し、すべての数に同じ順に適用する',
  '二つのうち、最初に登録した作業だけを各数に呼ぶ',
  '前の数を変えた結果を次の入力として使い、同じ数を順に変える',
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
   '列の変換は、受け取った一つの関数を、元の各要素へそれぞれ呼びます。関数を替えれば同じ列処理を使い回せます。',
   'たとえば「２乗」を渡すと '+amounts.map(square).join('・')+' になります。',
  ]};
 }),
 register:select([
  '登録のときに案内を一度実行し、その結果の文字だけ各札に置く',
  '押されたら読む関数は作るが、各関数は同じ一つの名前欄を使う',
  '各札に、その札の名前を覚えた関数を登録する。札が押されてから呼ぶ',
 ],2,index=>{
  const mode=['immediate','shared','separate'][index];
  const handlers=createSignHandlers(mode);
  return {
   lines:[
    '月・星・太陽を順に登録してから押すと、'+callbackOrder.map(sign=>readSign(handlers,sign)??'呼ぶ関数がない').join('・')+' と表示されます。',
    '登録は仕事の関数を保存する操作です。札が押された知らせを受けて、そのとき保存されている関数を呼びます。',
    '一つの名前欄を共有すると、後で登録した名前が他の札にも表示されます。',
   ],
   plot:{mode,caption:'実際に札を押して、登録した関数を呼ぶ見本'},
  };
 }),
 boundary:select([
  '工房の中の基準も、案内を返す関数も、どちらも外へ公開する',
  '必要な集計を返す関数だけを外へ公開し、基準は作った関数の中に保つ',
  '基準も操作も外へ出さない。外から注文されたときは常に０を返す',
 ],1,index=>{
  const mode=['editable','public-operation','fixed-answer'][index];
  const market=createSealModule(3,mode),garden=createSealModule(5,mode);
  const values=[3,1,5];
  const first=market.summarize(values);
  if(market.rewrite)market.rewrite(0);
  const second=market.summarize(values);
  return {lines:[
   '水辺の窓口の基準は３、庭の窓口は５。３・１・５を渡すと、初めの合計は水辺 '+first+'、庭 '+garden.summarize(values)+' です。',
   market.rewrite?'公開していた変更操作を使うと、水辺の合計は '+second+' に変わります。':
    '外へ出した操作から基準は直接変更できません。水辺の合計は '+second+' のままです。',
   '窓口を作るごとに基準を捕捉し、外から呼べる操作だけを決めます。この例では「合計を受け取る」がモジュールの公開部分です。',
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
   status.textContent=callbackSigns[sign]+'の札。'+(value===null?'呼ぶ関数がありません。':value+'の案内を表示しました。');
  };
  actions.append(button);
 }
 figure.append(caption,actions,status);
 report.append(figure);
}
