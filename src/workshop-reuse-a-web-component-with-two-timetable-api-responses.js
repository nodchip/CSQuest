function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}

export const componentAndTimetableApi={
 observe:step(["同じ部品に別々の見出しと状態を渡し、古い時刻は現在と区別して表示する","東で時刻が取れたら、応答が違う西も同じ時刻を表示する","見た目が同じなら、どの値が利用不可かという約束は決めなくてよい"],0,["同じ部品でも、受け取った窓口・状態によって結果が変わります。","共有するのは部品の構造で、東と西のデータは別です。","値を理解するために、どんな応答が来るかを決めます。"],{caption:"部品に渡す情報",columns:["場所","役割"],rows:[["案内を置く画面","東・西の窓口名を、部品の名前の枠へ渡す"],["受付の応答の例","東は運航の時刻、西は利用できず最後に確認した案内を渡す"],["表示する部品","同じ構造と操作を使い、窓口ごとの応答を表示"]]}),
 review:step(["窓口の約束と部品の入力を別に確認し、既存の画面と新しい応答を試す","部品の内部を変えれば、ほかの道具が読み取る返事の項目も勝手に変えてよい","受付が新しくなるので、案内の操作の名前やキーボードは確認しなくてよい"],0,["何を頼めてどんな返事が来るかを、使う側と受付で取り決めます。部品はそれを使い、状態を理解できる形で表示します。","以前から使うほかの画面が壊れないようにします。","閲覧の道具で名前と操作の結果を確認します。"],{caption:"公開の約束と内部",columns:["項目","考えること"],rows:[["窓口","返す項目の型、成功や利用できないときの状態を決める"],["部品","文書の見える部分を組み、適切な名前のボタンで操作できる"],["以前の使い手","使う項目が変わらないか、以前の状態でも読めるかを確認"]]}),
};
import {drawNoticeLogicTable} from './garden-notice-logic.js';

export function drawTimetableComponentComparison(container,plot){
 drawNoticeLogicTable(container,plot);
 const name='csq-workshop-timetable';
 if(!customElements.get(name)){
  customElements.define(name,class extends HTMLElement{
   #result;

   constructor(){
    super();
    const root=this.attachShadow({mode:'open',delegatesFocus:true});
    const read=document.createElement('button');
    read.type='button';
    const area=document.createElement('slot');
    area.name='station';
    read.append('時刻を読む ',area);
    read.addEventListener('click',()=>this.dispatchEvent(new Event('readtimetable')));
    this.#result=document.createElement('p');
    this.#result.setAttribute('role','status');
    this.#result.textContent='まだ確認していません。';
    root.append(read,this.#result);
   }

   showResult(text){
    this.#result.textContent=text;
   }
  });
 }
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const title=document.createElement('figcaption');
 title.textContent='同じ部品で、二つの受付の応答を比べます。';
 figure.append(title);
 const stations=[
  {label:'東の受付',current:'09:10'},
  {label:'西の受付',lastKnown:'08:50'}
 ];
 for(const station of stations){
  const element=document.createElement(name);
  const label=document.createElement('span');
  label.slot='station';
  label.textContent=station.label;
  element.append(label);
  element.addEventListener('readtimetable',()=>{
   const text=station.current?'運航予定 '+station.current:'利用できません。前回の確認 '+station.lastKnown+'。';
   element.showResult(text);
  });
  figure.append(element);
 }
 container.append(figure);
}
