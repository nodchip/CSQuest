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
    return {ok:false,lines:['試す札を1枚選んでください。']};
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
  '新しい札XからAへつなぎ、もとの版はAから読めるようにしておく',
  'もとの版の先頭を置き換え、どちらの版もXから読むことにする',
  'Xの後ろにすべての札を写し、もとの束は二度と使わない',
 ],0,index=>{
  const {lists}=listState('persistent',1);
  const duplicate=lists.front.map((node,position)=>position===0?node:{...node,id:['J','K','L'][position-1]});
  const views=[lists,{old:lists.front,front:lists.front},{front:duplicate}];
  return {
   lines:[
    ['新しく用意するのは、次にAへ進む札Xの1枚です。もとの版はAから、追加した版はXから読みます。',
     'どちらもXから読むと、もとの版だけを読み直せません。',
     'すべて写すとXを含めて4枚必要です。もとの束への入口も手放すと、以前の版は取り出せません。'][index],
    'もとの札に書いた値と次の札を変えない約束なら、二つの版から同じA・B・Cを参照できます。',
   ],plot:{caption:'選んだつなぎ方で残った版',lists:views[index]},
  };
 }),
 change:select([
  'もとのBの値を9に上書きして、どの版でも同じBを使い続ける',
  'Bの代わりを作り、もとのCとつなぐ。前にあるAの代わりも作って、新しいBの代わりを指すようにする',
  'Cも含めてすべての札の代わりを作る。値が同じでも、複数の版で同じ札を使うことはできない',
 ],1,index=>{
  const mode=index===0?'mutable':'persistent';
  const {lists,newForChange}=listState(mode,2);
  if(index===2)lists.changed=lists.changed.map(node=>node.id==='C'?{...node,id:'Q'}:node);
  return {
   lines:[
    index===0?'Bを上書きすると、もとの版も先頭に足した版もBの値が9に変わります。':
     index===1?'値9の札Dを作り、Cにつなぎます。新しい先頭PがDを指すので、用意した札は '+newForChange+' 枚です。':
     'すべて写しても元の版は残せます。この例では変わらない札Cを共有し、新しい札を2枚だけ用意できます。',
    '札Cの先は変えていないので、元の記録からも新しい記録からも同じ札を使えます。',
   ],plot:{caption:['元の札を上書きした場合','札Cを共有して二つの版を残した場合','新しい版の札を全部作った場合'][index],lists},
  };
 }),
 equality:select([
  '札Aを見る席だけを数えて2席',
  '札Aを見る2席と、同じ本数が書かれた札Bを見る席で3席',
  '最初の本数が1なら数える。札Cを見る席も入れて4席',
 ],1,()=>{
  const identity=identityCount('A');
  return {lines:[
   `札Aを見る席は${identity.same}つです。札Aと札Bには${identityCompare('copy').equal?'同じ本数が同じ順で書いてあるので':'違う本数が書いてあるので'}、「1、2」を読める席は${identity.equal}つです。`,
   '札Cは最初の本数だけが同じです。「1、3」なので数に入れません。',
  ]};
 }),
 plain:select([
  '元の札を変えず、必要な値を選び、新しい列の値を足す。合計は0から始める',
  '元の札の不要な値を消す。同じ束を見る他の仕事にも、減った束をそのまま渡す',
  '前の呼出しで残った合計から始め、今回の値を足す',
 ],0,index=>{
  const values=[3,1,5,3];
  const approved=values.filter(value=>value>=3);
  const [total]=runWorkshopTotals(approved);
  return {lines:[
   '3以上を選んだ結果は '+approved.join('・')+'、0から足すと '+total+'。'+
    (index===1?'元の束から消すと、他の仕事でも数 '+values[1]+' が見えなくなります。':
     index===2?'前回の '+total+' から始めると、同じ値をもう一度数えて '+total*2+' になります。':
     'もとの '+values.join('・')+' を別の仕事でも読めます。'),
   '入力が空なら合計は0。選ぶ処理と足す処理を分けると、それぞれの結果を順に確かめられます。',
  ]};
 }),
 repeat:select([
  'どちらの道具も6、6と答える',
  '毎回0から足す道具は6、12、前の合計を引き継ぐ道具は6、6と答える',
  '毎回0から足す道具は6、6、前の合計を引き継ぐ道具は6、12と答える',
 ],2,()=>{
  const record=[1,2,3];
  return {lines:[
   'その場で0から数える方は '+runWorkshopTotals(record).join(' → ')+'。外に合計を残す方は '+runWorkshopTotals(record,true).join(' → ')+'。',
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
