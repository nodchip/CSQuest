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
export function mountTimetableReaders(container,readings,disabled,onRead){
 const name='csq-workshop-timetable';
 if(!customElements.get(name)){
  customElements.define(name,class extends HTMLElement{
   #read;
   #result;

   constructor(){
    super();
    const root=this.attachShadow({mode:'open',delegatesFocus:true});
    this.#read=document.createElement('button');
    this.#read.type='button';
    this.#read.part.add('read');
    const station=document.createElement('slot');
    station.name='station';
    this.#read.append('時刻を読む ',station);
    this.#read.addEventListener('click',()=>this.dispatchEvent(new Event('readtimetable')));
    this.#result=document.createElement('p');
    this.#result.setAttribute('role','status');
    root.append(this.#read,this.#result);
   }

   showResult(text,disabled){
    this.#result.textContent=text;
    this.#read.disabled=disabled;
   }

   focusRead(){
    this.#read.focus({preventScroll:true});
   }
  });
 }
 for(const [index,side] of ['east','west'].entries()){
  const [label,result]=readings[index];
  const card=document.createElement(name);
  card.dataset.timetableAction=side;
  const text=document.createElement('span');
  text.slot='station';
  text.textContent=label;
  card.append(text);
  card.showResult(result,disabled);
  card.addEventListener('readtimetable',()=>onRead(side));
  container.append(card);
 }
}
