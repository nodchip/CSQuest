import {changingConditions,measurement} from './workshop-measurements.js';

const gateAnswer=measurement('塔の扉では、通る時に見張りが一枚だけ問いの札を渡します。昨日の札と今日の札を替えて、控えから写した返事も受け取るか比べよう。',
 [['gate','見張りが渡す問いの札',{old:'昨日と同じ月の札',new:'今日だけの星の札'}],
  ['reply','扉に渡す返事',{old:'昨日の月の返事を写す',new:'今日の星の問いに合う返事'}],
  ['rule','返事を確かめる決まり',{any:'形の合う札なら、いつのものか問わない',bound:'いま出した一枚の問いに合う返事だけ受け取る'}]],({gate,reply,rule})=>{
  const accepted=rule==='any'||gate===reply;
  return [['見張りが受け取った返事',reply==='old'?'昨日の月の返事':'今日の星の返事'],
   ['扉の動き',accepted?'通れた':'いまの問いの返事が来るまで閉じている'],
   ['今回、昨日の返事で通ったか',reply==='old'&&accepted?'前に使った返事が通った':'前の返事では通っていない']];
 },[{gate:'old',reply:'old',rule:'any'},{gate:'new',reply:'old',rule:'any'},{gate:'new',reply:'old',rule:'bound'},
    {gate:'new',reply:'new',rule:'bound'}]);
const promise=measurement('届け物の色を先に選び、塔の係に封を預けます。受け取った係は、開く時まで色が分からず、開いた時には選び直していないか確かめたいそうです。',
 [['mark','先に残した印',{blue:'青を選んだ印',gold:'金を選んだ印'}],['open','後で開く札の色',{blue:'青を開く',gold:'金を開く'}],
  ['record','封の作り方',{open:'色が外から見える',fixed:'外から色は見えず、先に預けた印で照合する'}]],({mark,open,record})=>{
  return [['預けた時に係が知ったこと',record==='open'?'選んだ色が見えた':'封の中の色までは分からない'],
   ['後で開いた色を照合した結果',mark===open?'先に預けた印と同じ色だった':'先に預けた印と色が合わない']];
 },[{mark:'blue',open:'blue',record:'open'},{mark:'blue',open:'blue',record:'fixed'},
    {mark:'blue',open:'gold',record:'fixed'},{mark:'gold',open:'gold',record:'fixed'}]);

const agreed=measurement('届け物を引き取る人は、どれを受け取ったかを渡した係に知らせたくないそうです。別の人たちは、それぞれ持つ数を伏せたまま合計を求めたいと言っています。',
 [['job','頼まれたこと',{choice:'一つ選んだ品だけ受け取る',sum:'持っている数の合計を得る'}],
  ['share','関係する人に見せるもの',{raw:'一人ずつの控えをそのまま見せる',result:'頼まれた品か計算で出た合計だけを届ける',known:'合計を届けるが、自分の数を知る人は二人だけ'}]],({job,share})=>{
  const total=5+7;
  const known=share==='known'&&job==='sum';
  return [['受け取るもの',job==='choice'?'選んだ品一つ':total+'個'],
   ['残る見え方',share==='raw'?'他の人の控えも見えている':known?'合計'+total+'と自分の5から、相手の'+(total-5)+'が分かる':
    job==='choice'?'渡した係に選んだ品を知らせない条件を置いた':'合計だけを知らせる条件で比べる']];
 },[{job:'choice',share:'raw'},{job:'choice',share:'result'},{job:'sum',share:'result'},{job:'sum',share:'known'}]);

const pieces=[[1,7],[2,10],[3,2]];
const nums=Array.from({length:11},(_,i)=>i);
const mod11=n=>((n%11)+11)%11;
function possible(cards){
 return nums.flatMap(value=>nums.filter(step=>cards.every(([x,y])=>mod11(value+step*x)===y)).map(step=>[value,step]));
}
const twoCards=measurement('塔では、十一を超える数は十一で割った余りを書きます。位置1の札は7、位置2は10、位置3は2です。合わせた札を替え、位置0の数が一つに決まるか調べよう。',
 [['read','机に出す札',{single:'位置1の札だけ',pair:'位置1と2の札',other:'位置2と3の札'}]],({read})=>{
  const cards=read==='single'?pieces.slice(0,1):read==='pair'?pieces.slice(0,2):pieces.slice(1);
  const answers=possible(cards);
  return [['位置0としてあり得る数の個数',new Set(answers.map(([value])=>value)).size],
   ['位置0の数と、一つ進むごとの数',answers.length===1?answers[0].join('と'):'どちらも一つには決まらない']];
 },[{read:'single'},{read:'pair'},{read:'other'}]);

const compareAndKeep=measurement('塔には、書き写した札が元の控えと同じか確かめる印と、数を取り戻すために分けた札があります。どちらで何ができるか試そう。',
 [['tool','係から受け取るもの',{ink:'元の控えと照らし合わせる目印',single:'位置1の札だけ',pair:'別々の係から受け取った位置1と2の札'}]],({tool})=>{
  const alternatives=tool==='ink'?null:possible(pieces.slice(0,tool==='pair'?2:1));
  return [['もとの数を読み戻せるか',tool==='ink'?'照合する印を受け取った。元の数を戻す札はない':alternatives.length===1?
   '位置0の数 '+alternatives[0][0]+'を読み戻せた':'位置0にあり得る数は '+alternatives.length+'個'],
   ['保管する時に気を付けること',tool==='pair'?'二枚が同じ渡し先に集まった':'一人の係に全部の札を預けない']];
 },[{tool:'ink'},{tool:'single'},{tool:'pair'}]);

export const towerSealExperiments={
 'workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret':changingConditions([gateAnswer,promise]),
 'workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares':changingConditions([agreed,twoCards,compareAndKeep]),
};
