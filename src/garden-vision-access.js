import {relativeLuminance} from './endgame-text-contrast.js';
import {flickerStudyThreshold} from './flicker-study.js';
import {halftonePattern} from './halftone-press.js';
import {exposureAverage} from './motion-exposure.js';
import {toneEncode} from './tone-mapping.js';

const gray=value=>'rgb('+[value,value,value].join(', ')+')';
export function grayContrast(foreground,background){
 const a=relativeLuminance(Array(3).fill(foreground));
 const b=relativeLuminance(Array(3).fill(background));
 return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}

function rampAt(position){
 const blend=Math.min(1,Math.max(0,(position-.25)*2));
 return toneEncode(.12+.64*blend);
}
export function visionRamp(){
 return Array.from({length:9},(_,index)=>rampAt(index/8));
}

export function pathLabels(method){
 return ['東の門','西の門'].map((name,index)=>({
  name,
  state:method==='text'?['通行可','閉鎖'][index]:'',
  shape:method==='text'?['○','×'][index]:'●',
  tint:['#246641','#9c322d'][index],
 }));
}

const singleSelection={ok:false,lines:['試す札を１枚選びましょう。']};
function trial(choices,answer,describe){
 return {choices,answer,run:choice=>choice.length===1?
  {ok:choice[0]===answer,...describe(choice[0])}:singleSelection};
}
function shades(samples,caption){
 return {columns:samples.length,samples:samples.map(gray),caption};
}

export const visionTrials={
 blur:trial(['時刻０だけで写す','最初と最後だけを写し、間の位置は足さない','動く間の４時刻を均等に写し、各場所で光を平均する'],2,index=>{
  const values=['instant','sparse','dense'].map(exposureAverage);
  const chosen=values[index];
  return {lines:[
   '一瞬の出力は '+values[0].join('・')+'、両端だけは '+values[1].join('・')+'、４時刻は '+values[2].join('・')+' です。',
   '出力の値は場所ごとの強さの割合です。露光中に光がいくつかの場所を通ると、１枚の中で軌跡がぼけて見えます。時刻が少ないと通ったはずの位置を写し損ねます。',
  ],plot:shades(chosen.map(value=>Math.round(value/100*255)),'選んだ写し方の左からの値 '+chosen.join('・')+'。')};
 }),
 flicker:trial(['見る条件が同じなら、判定基準や灯の大きさを変えても境は同じ','同じ観察記録でも、どの頻度で見えたら判定するかや、灯の大きさで境が変わる','誰もちらつきを感じなくなる周波数を、この一つの記録だけで決められる'],1,()=>({
  lines:[
   '架空の観察記録で、ちらつきが10回中５回以下になる最小の値は、小さい灯 '+flickerStudyThreshold('small','half')+
    ' Hz、大きい灯 '+flickerStudyThreshold('large','half')+' Hz。',
   '10回中１回以下では、小さい灯 '+flickerStudyThreshold('small','rare')+
    ' Hz、大きい灯 '+flickerStudyThreshold('large','rare')+' Hz。',
   '時間方向の変化が見えるかは、明るさや面積などにもよります。ちらつきが目立たないことと、静止画から動きを感じることは、別の観察で確かめられます。',
  ],
 })),
 contrast:trial(['中央の灰色は二つで同じ。周りが違うと、同じ灰色でも明るさが違って見えることがある','周りを暗くすると、同じ中央の表示値が自動で大きくなる','中央が同じ値なら、周りを変えても同じ見え方になる'],0,()=>({
  lines:[
   'どちらの中央も RGB 128・128・128です。背景が24の場合のコントラスト比は '+grayContrast(128,24).toFixed(2)+
    ':1、背景が235の場合は '+grayContrast(128,235).toFixed(2)+':1です。',
   '周りによって変わるのは中央との明暗差です。標識の文字を見分けられるかは、文字と背景の両方を調べます。',
  ],plot:{backgrounds:[24,235],foreground:128,caption:'両方の中央が同じ灰色。左は暗い背景、右は明るい背景。'},
 })),
 mach:trial(['明暗の帯が見えたら、カメラで測った値も必ずそこで急に変わっている','値が増えて一定になる所に帯が見えることがあるので、画面へ渡した値も調べる','途中で値が下がる所がないので、明暗の帯を見る人はだれもいない'],1,()=>{
  const numbers=visionRamp();
  return {lines:[
   '暗い側から、sRGB の見本の値は '+numbers.join('・')+' です。一定の部分と、明るさが次第に変わる部分があります。',
   '明るさが変わり始める側が暗く、変わり終わる側が明るく見えることがあります。この帯をマッハバンドと呼びます。見え方を確かめるときは、実際に指定した値も並べて示します。',
  ],plot:{caption:'暗い側と明るい側に一定の区間があり、その間が連続に変わる見本。'}};
 }),
 dither:trial(['灰色をすべて白に置き換え、境目も同じ明るさにする','近い灰色の間隔を広げ、より少ない段階だけで思い切って色を分ける','白と黒の小さな点の割合を変えて、真ん中の濃さを表す'],2,index=>{
  const dots=halftonePattern([0,4,2][index]);
  const count=dots.filter(Boolean).length;
  return {lines:[
   '４点のうち黒は '+count+' 点です。中間の濃さを表すには、この見本では面積の半分を黒にします。',
   'ディザは近くの小さな点の組合せで濃淡などを表します。画素が粗く、境界や模様を別の形に読んでしまうエイリアシングとは、原因と対処が異なります。',
  ],plot:{columns:2,samples:dots.map(dot=>dot?'#322f2c':'#fff8e9'),caption:'黒点 '+count+'、白点 '+(4-count)+'。'}};
 }),
 design:trial(['「通行可」「閉鎖」の文字と異なる形を付け、色を追加の手がかりにする','開いている門を緑、閉じている門を赤にするだけ','赤と緑の代わりに青と紫だけを使う'],0,index=>{
  const signs=pathLabels(index===0?'text':'color');
  if(index===2){
   signs[0].tint='#2d4ca8';
   signs[1].tint='#68338c';
  }
  return {lines:[
   '色が同じ表示になった場合。'+signs.map(({name,state,shape})=>name+' は '+(state||'状態の文字なし')+'、形 '+shape).join('。')+'。',
   '区別できる文字や形があると、色で見分けにくい場合でも門の状態を読めます。',
  ],plot:{signs,caption:'作った案内を色のない見本で確かめる'}};
 }),
 steady:trial(['閉鎖を知らせる画面では、状態が変わらなくても何度も明滅させる','「閉鎖」の文字と記号を持続して示し、状態が変わったときに表示を更新する','動く見本の途中でしか注意を表示しない'],1,()=>({
  lines:[
   '案内に必要なのは、いつ見ても現在の通行状態が分かることです。文字と記号をその場に保ち、状態に変化があったら更新します。',
   '点滅の安全性を、普段見ている人に見えるかどうかだけで判断しません。この展示では強い明暗の切替えを繰り返しません。',
  ],
 })),
 flat:trial(['左右別々の絵から奥行きを見つける方法だけを使う','音が聞こえるときだけ門までの順を知らせる','平らな地図と、目印までの順序を文字で示す案内も用意する'],2,()=>({
  lines:[
   '右の小道から、手前の鉢、石の橋、東の門の順に進みます。左右の像の違いを感じにくい人も、地図や道順から目的地を確かめられます。',
   '見え方や使う環境に合う手がかりを用意し、実際に使う人にも分かるか確かめます。',
  ],
 })),
};

export const exhibitCards=[
 '同じ灰色を暗い背景と明るい背景へ置く',
 '後から描いた濃い帯を本物の測定値として示す',
 '中央の表示値と背景の値を書く',
 '左右の明暗差と、同じ値でも見え方が変わる理由を記す',
 '色が違って見えた人だけが読めるように説明を隠す',
];
export const exhibitAnswer=[0,2,3];
export function runVisionExhibit(selection){
 const chosen=new Set(selection);
 return {
  ok:selection.length===exhibitAnswer.length&&exhibitAnswer.every(index=>chosen.has(index)),
  lines:[
   chosen.has(0)?'二つの灰色の見本を並べました。':'同じ灰色を二つの背景で見る見本を用意しましょう。',
   chosen.has(2)?'中央は128、背景は24と235と示しました。':'比較できるよう、変えた値と同じままの値を書きます。',
   chosen.has(3)?'明暗差と見え方の関係を説明しました。':'見え方だけで値が変わったと決めないよう、説明を添えます。',
  ],
  plot:chosen.has(0)?{backgrounds:[24,235],foreground:128,caption:chosen.has(2)?
   '中央は両方128。背景だけ24と235に変えた見本。':'二つの灰色を比べる見本。'}:undefined,
 };
}

export function drawGrayPair(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const pair=document.createElement('div');
 pair.className='garden-gray-pair';
 pair.setAttribute('aria-hidden','true');
 for(const value of plot.backgrounds){
  const outside=document.createElement('span');
  const center=document.createElement('span');
  outside.style.background=gray(value);
  center.style.background=gray(plot.foreground);
  outside.append(center);
  pair.append(outside);
 }
 figure.append(caption,pair);
 report.append(figure);
}

export function drawVisionRamp(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const ramp=document.createElement('canvas');
 ramp.className='garden-projection-example';
 ramp.width=280;
 ramp.height=52;
 ramp.setAttribute('aria-hidden','true');
 figure.append(caption,ramp);
 report.append(figure);
 const context=ramp.getContext('2d');
 if(!context)return;
 for(let x=0;x<ramp.width;x++){
  context.fillStyle=gray(rampAt(x/(ramp.width-1)));
  context.fillRect(x,0,1,ramp.height);
 }
}

export function drawPathLabels(report,plot){
 if(!plot)return;
 const figure=document.createElement('figure');
 figure.className='garden-output-example';
 const caption=document.createElement('figcaption');
 caption.textContent=plot.caption;
 const list=document.createElement('ul');
 list.className='garden-wayfinding-sample';
 for(const {name,state,shape,tint} of plot.signs){
  const item=document.createElement('li');
  const mark=document.createElement('span');
  mark.textContent=shape;
  mark.style.setProperty('--sign-color',tint);
  mark.setAttribute('aria-hidden','true');
  item.append(mark,document.createTextNode(name+(state?' '+state:'')));
  list.append(item);
 }
 const toggle=document.createElement('button');
 toggle.textContent='見本の色をなくす';
 toggle.type='button';
 toggle.setAttribute('aria-pressed','false');
 toggle.onclick=()=>{
  const active=list.classList.toggle('without-color');
  toggle.setAttribute('aria-pressed',String(active));
 };
 figure.append(caption,list,toggle);
 report.append(figure);
}
