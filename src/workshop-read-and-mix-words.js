import {changingConditions,measurement} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

function drawStamps(place,words){
  const [a,b]=words==='gold'?[8,2]:[2,8];
  const scores=place==='top'?[Math.log(2),0]:place==='bottom'?[0,Math.log(2)]:[0,0];
  const masses=scores.map(Math.exp);
  const sum=masses[0]+masses[1];
  const tint=(masses[0]*a+masses[1]*b)/sum;
  return {tint,masses,sum};
}
function tintLabels({place,words}){
  const {tint,masses,sum}=drawStamps(place,words);
  return [['一つ目の言葉から取る割合',(masses[0]/sum).toFixed(3)],
    ['二つ目の言葉から取る割合',(masses[1]/sum).toFixed(3)],['混ざった絵の明るさ',tint]];
}
function tintPicture({place,words}){
  const {tint}=drawStamps(place,words);
  return workshopCanvasPicture('灯りの下絵。選んだ場所の明るさは'+tint+'目盛り。',ctx=>{
    const {width:w,height:h}=ctx.canvas;
    const red=Math.round(50+20*tint),green=Math.round(40+18*tint);
    ctx.fillStyle='#181d30';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='rgb('+red+','+green+',73)';
    const y=place==='top'?h*.28:place==='bottom'?h*.72:h*.50;
    ctx.beginPath();ctx.arc(w*.5,y,h*.16,0,2*Math.PI);ctx.fill();
  });
}
const placeOptions={top:'上の灯り',bottom:'下の灯り',even:'ひとつに重ねた灯り'};
const brightness=measurement('上と下の灯りを描く札があります。それぞれで、二つの言葉から取る色の量を計算してみよう。',
  [['place','描きたい場所',placeOptions],['words','書いてある順番',{gold:'金色、青',blue:'青、金色'}]],tintLabels,
  [{place:'top',words:'gold'},{place:'bottom',words:'gold'},{place:'top',words:'blue'},{place:'even',words:'blue'}],tintPicture);
const render=measurement('小さな下絵から、壁に掛ける大きさの絵を起こします。途中のどこで言葉を使うか、絵だけを拡げた場合と比べよう。',
  [['size','絵を用意する段階',{draft:'小さな下絵を用意する',color:'言葉を見て下絵の色を決める',paint:'色の決まった下絵から絵を起こす'}],
   ['words','使う言葉',{gold:'金色、青',blue:'青、金色'}]],({size,words})=>{
    const {tint}=drawStamps('top',words);
    return [['灯りの色を決める材料',size==='draft'?'形を写した下絵':size==='color'?'上の灯りの場所と、二つの言葉':'色を決めた下絵'],
      ['できたもの',size==='draft'?'場所だけが決まった下絵':size==='color'?'混ぜた後の明るさ '+tint:'広げた絵の上の灯りの明るさ '+tint]];
  },[{size:'draft',words:'gold'},{size:'color',words:'gold'},{size:'paint',words:'gold'},{size:'paint',words:'blue'}]);

const compareDescription=measurement('上と下の灯りを描いた下絵と、置きたい明るさを書いた札を並べます。札の順が変わった場合、その位置に合うか確かめよう。',
  [['words','渡す色の順',{gold:'金色、青',blue:'青、金色'}],['want','壁に描く指定',{upper:'上が明るい',lower:'下が明るい'}]],({words,want})=>{
    const upper=drawStamps('top',words).tint;
    const lower=drawStamps('bottom',words).tint;
    return [['上／下の明るさ',upper+'／'+lower],['注文と合うか',(want==='upper'?upper>lower:lower>upper)?'合う':'合わない']];
  },[{words:'gold',want:'upper'},{words:'blue',want:'upper'},{words:'blue',want:'lower'}]);

const messages=[
  {words:['北の門','の箱へ','預ける','小さな','包みを','今夜','届ける','鐘が鳴る前に']},
  {words:['南の門','の箱へ','預ける','小さな','包みを','今夜','届ける','鐘が鳴る前に']},
];
const scrolls={north:'最初に北の門と書いた知らせ',south:'最初に南の門と書いた知らせ'};
const ranges={local:'書いたすぐ前の三枚だけ',global:'書いた札をすべて'};
const positionOptions={first:'前半を書いているところ',late:'知らせの末尾'};
function readWords(scroll,position,scope){
  const {words}=messages[scroll==='north'?0:1];
  const limit=position==='first'?3:6;
  const visible=scope==='local'?words.slice(limit-3,limit):words.slice(0,limit);
  return {visible,gate:visible.includes(words[0])?words[0]:null};
}
function showOrder({scroll,position,scope}){
  const {visible,gate}=readWords(scroll,position,scope);
  return [['読み返せた札',visible.join('、')],['書き足した言葉',gate?gate+'へ届ける':'どの門か、書き手に確かめる']];
}
const scrollWriting=measurement('書記は札を一枚ずつ継いで知らせを書きます。「どの門へ」と書き足すとき、初めの札まで読み返せるか、途中の三枚だけかを比べよう。',
  [['scroll','読む知らせ',scrolls],['position','書いている場所',positionOptions],['scope','読み返す範囲',ranges]],showOrder,
  [{scroll:'north',position:'first',scope:'local'},{scroll:'north',position:'late',scope:'local'},
    {scroll:'north',position:'late',scope:'global'},{scroll:'south',position:'late',scope:'global'}]);
const checkOrders=measurement('行き先をいくつか入れ替えて、書き足した場所が合うか調べます。同じ区切りで読み返し方だけを替え、遠い札と近い札の両方を試そう。',
  [['position','どこに行き先の札があるか',{first:'書き足す欄の三枚前',late:'知らせの初め'}],['scope','読み返す範囲',ranges]],({position,scope})=>{
    const count=['north','south'].filter(sc=>readWords(sc,position,scope).gate!==null).length;
    return [['行き先に合っていた知らせ',count+'／2'],['行き先が分からなかった知らせ',2-count]];
  },[{position:'first',scope:'local'},{position:'first',scope:'global'},{position:'late',scope:'global'},{position:'late',scope:'local'}]);

const noFutureWords=measurement('知らせが途中までできました。最後の欄に入れる行き先を、まだ書いていない札を伏せたまま考えます。未着の札が見えた場合と比べよう。',
  [['time','知らせを書き足す時点',{early:'門の訂正が届く前',later:'門の訂正が届いたあと'}],
   ['access','書記が開く机',{prior:'その時点で書いた札だけ',future:'後で書く訂正の札ものぞく'}]],({time,access})=>{
    const seen=time==='later'||access==='future';
    return [['書き足す行き先',seen?'南の門':'北の門'],['その時点の返事で確認できるか',time==='early'&&seen?'後から届く札を使っている':'その時点で届いた札を使った']];
  },[{time:'early',access:'prior'},{time:'early',access:'future'},{time:'later',access:'prior'}]);

export const workshopReadAndMixWords={
  'workshop-condition-image-generation-on-the-words-that-matter-at-a-location':changingConditions([render,brightness,compareDescription]),
  'workshop-follow-local-and-global-attention-while-generating-a-long-notice':changingConditions([scrollWriting,noFutureWords,checkOrders]),
};
