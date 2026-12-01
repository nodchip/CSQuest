import {identityCompare,identityCount} from './identity-values.js';
import {listState} from './persistent-list.js';

const titles={old:'もとの版',front:'先頭に加えた版',changed:'途中を直した版'};

function showVersion(lists,key){
 return titles[key]+'。'+lists[key].map(({id,value})=>id+'（'+value+'）').join(' → ')+'。';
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

export function runWorkshopTotals(numbers,retained=false){
 let stored=0;
 return Array.from({length:2},()=>{
  const value=numbers.reduce((sum,number)=>sum+number,retained?stored:0);
  stored=value;
  return value;
 });
}

export const workshopPureListTrials={
 front:select([
  '新しい札ＸからＡへつなぎ、もとの版はＡから読めるようにしておく',
  'もとの版の先頭を置き換え、どちらの版もＸから読むことにする',
  'Ｘの後ろにすべての札を写し、もとの束は二度と使わない',
 ],0,index=>{
  const {lists}=listState('persistent',1);
  const duplicate=lists.front.map((node,position)=>position===0?node:{...node,id:['J','K','L'][position-1]});
  const views=[lists,{old:lists.front,front:lists.front},{front:duplicate}];
  return {
   lines:[
    ['新しく用意するのは、次にＡへ進む札Ｘの１枚です。もとの版はＡから、追加した版はＸから読みます。',
     'どちらもＸから読むと、もとの版だけを読み直せません。',
     'すべて写すとＸを含めて４枚必要です。もとの束への入口も手放すと、以前の版は取り出せません。'][index],
    'もとの札に書いた値と次の札を変えない約束なら、二つの版から同じＡ・Ｂ・Ｃを参照できます。',
   ],plot:{caption:'選んだつなぎ方で残った版',lists:views[index]},
  };
 }),
 change:select([
  'もとのＢの値を９に上書きして、どの版でも同じＢを使い続ける',
  'Ｂの代わりを作り、もとのＣとつなぐ。前にあるＡの代わりも作って、新しいＢの代わりを指すようにする',
  'Ｃも含めてすべての札の代わりを作る。値が同じでも、複数の版で同じ札を使うことはできない',
 ],1,index=>{
  const mode=index===0?'mutable':'persistent';
  const {lists,newForChange}=listState(mode,2);
  if(index===2)lists.changed=lists.changed.map(node=>node.id==='C'?{...node,id:'Q'}:node);
  return {
   lines:[
    index===0?'Ｂを上書きすると、もとの版も先頭に足した版もＢの値が９に変わります。':
     index===1?'値９の札Ｄを作り、Ｃにつなぎます。新しい先頭ＰがＤを指すので、用意した札は '+newForChange+' 枚です。':
     'すべて写しても元の版は残せます。この例では変わらない札Ｃを共有し、新しい札を２枚だけ用意できます。',
    'もとの版と新しい版を、どちらからでも読み直せる構造を永続データ構造と呼びます。ここでの永続性は版を使い続けられることです。',
   ],plot:{caption:['元の札を上書きした場合','札Ｃを共有して二つの版を残した場合','新しい版の札を全部作った場合'][index],lists},
  };
 }),
 equality:select([
  '同じ札の置き場所だけで調べると、Ａを使う入口は２つなので２件',
  '中の値の並びが同じかを比べる。Ａを使う入口２つと、同じ値を持つＢを合わせて３件',
  'よく似たＣの並びも同じ記録として加えるので４件',
 ],1,()=>{
  const identity=identityCount('A');
  return {lines:[
   'ＡとＢは別の札です。中の値は'+(identityCompare('copy').equal?'一致します':'一致しません')+
    '。別の入口からＡを読めるものも含め、同じ置き場所は '+identity.same+' 件、値が同じ並びは '+identity.equal+' 件です。',
   'ここでは入口ごとに検査し、どの並びかだけで数えます。保管場所が異なることは、値が異なる理由になりません。',
  ]};
 }),
 plain:select([
  '元の札を変えず、必要な値を選び、新しい列の値を足す。合計は０から始める',
  '元の札の不要な値を消す。同じ束を見る他の仕事にも、減った束をそのまま渡す',
  '前の呼出しで残った合計から始め、今回の値を足す',
 ],0,index=>{
  const values=[3,1,5,3];
  const approved=values.filter(value=>value>=3);
  const [total]=runWorkshopTotals(approved);
  return {lines:[
   '３以上を選んだ結果は '+approved.join('・')+'、０から足すと '+total+'。'+
    (index===1?'元の束から消すと、他の仕事でも数 '+values[1]+' が見えなくなります。':
     index===2?'前回の '+total+' から始めると、同じ値をもう一度数えて '+total*2+' になります。':
     'もとの '+values.join('・')+' を別の仕事でも読めます。'),
   '入力が空なら合計は０。選ぶ処理と足す処理を分けると、それぞれの結果を順に確かめられます。',
  ]};
 }),
 repeat:select([
  '合計を次の呼出しにも残す仕掛けと、その場で０から数える仕掛けは、呼出しごとの結果が常に同じになる',
  '同じ入力なら、結果を値に置き換えると合計を残す仕掛けでも必ず同じ結果になる',
  '合計を残さない方は６と６。合計を次へ持ち越す方は６と12になる',
 ],2,()=>{
  const record=[1,2,3];
  return {lines:[
   'その場で０から数える方は '+runWorkshopTotals(record).join(' → ')+'。外に合計を残す方は '+runWorkshopTotals(record,true).join(' → ')+'。',
   '外に途中の記録を残さず、同じ数を渡すと同じ答えになる手順は、式の中でその答えに置き換えられます。合計を持ち越す手順では、それまでに何をしたかも見ます。',
  ]};
 }),
};

export function drawWorkshopVersions(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='quest-trial-figure';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const records=document.createElement('ul');
 for(const key of Object.keys(plot.lists)){
  const line=document.createElement('li');
  line.textContent=showVersion(plot.lists,key);
  records.append(line);
 }
 figure.append(caption,records);
 report.append(figure);
}
