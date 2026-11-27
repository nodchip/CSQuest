import {composeOperations} from './compose-seals.js';

const flowerBeds=[['A','B','C'],['B','C','D'],['C','D','E']];
const flowers=['A','B','C','D','E','F'];
const villages=['北','東','南'];
const colorToTime=new Map([['赤','朝'],['青','昼'],['白','夕']]);
const routeColors=new Map([['北','赤'],['東','赤'],['南','青']]);
const allowedColors=[['北','赤'],['北','青'],['東','白']];

function intersection(a,b){
 return a.filter(flower=>b.includes(flower));
}

export function flowerNumbers(){
 const [a,b,c]=flowerBeds;
 const pairs=[intersection(a,b),intersection(a,c),intersection(b,c)];
 return {
  sizes:flowerBeds.map(set=>set.length),pairs:pairs.map(set=>set.length),
  triple:intersection(pairs[0],c).length,total:new Set(flowerBeds.flat()).size,
  product:a.flatMap(left=>b.map(right=>[left,right])),
 };
}

export function gardenRouteTimes(){
 const composed=composeOperations(village=>routeColors.get(village),color=>colorToTime.get(color));
 return villages.map(village=>[village,routeColors.get(village),composed(village)]);
}

const numbers=flowerNumbers();
const members=values=>'{'+values.join(', ')+'}';

function trial(choices,answer,describe){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['試す札を一つ選びましょう。']};
  return {ok:selected[0]===answer,...describe(selected[0])};
 }};
}

export const flowerRouteTrials={
 members:trial([
  '札 C は花壇Ⅰの元。{A,C} は花壇Ⅰの部分集合。札を並べ替えたり同じ札を写したりしても、元の集まりは同じ',
  '札 C は花壇Ⅰの部分集合。{A,C} は花壇Ⅰの一枚の札',
  '花壇Ⅰでは札を置く順番が違うと別の集合。C を写すと異なる元が増える',
 ],0,index=>({lines:[
  ['一枚の札が含まれることと、二枚の集まりが丸ごと含まれることを区別します。','C は花壇Ⅰに入る札、{A,C} は、その花壇に含まれる札から作る集まりです。','集合は、入っている元で決まります。並ぶ順や同じ元の繰り返しで変わりません。'][index],
  '花壇Ⅰの集合は {A,B,C}。C ∈ Ⅰ は元として入ること、{A,C} ⊆ Ⅰ は集まりの全てが入ることを表します。',
 ]})),
 operations:trial([
  'ⅠとⅡに両方ある札は D。Ⅰにだけある札は B と C。Ⅱの外には F だけ',
  'ⅠとⅡに両方ある札は B と C。Ⅰにだけある札は A。庭全体でⅡの外にある札は A、E、F',
  'ⅠとⅡに両方ある札は A、B、C、D。Ⅰにだけある札は D',
 ],1,index=>({lines:[
  ['B と C はどちらにもあります。D はⅡだけで、二つの共通の札には入らないことが分かります。','共通部分、ⅠからⅡを取り除く差集合、庭全体からⅡを取り除く補集合を区別します。','A、B、C、D はどちらかにある札の和集合です。共通部分では両方にあるか確かめます。'][index],
  '共通部分は '+members(intersection(flowerBeds[0],flowerBeds[1]))+'。ⅠからⅡを取り除くと '+members(flowerBeds[0].filter(value=>!flowerBeds[1].includes(value)))+'。庭全体でⅡに含まれないのは '+members(flowers.filter(value=>!flowerBeds[1].includes(value)))+' です。',
 ],plot:{caption:'札を置く花壇',columns:['花壇','札'],rows:flowerBeds.map((bed,index)=>[index+1,bed.join('、')])}})),
 counts:trial([
  '三つの花壇の札は重なっていても、３＋３＋３で９種類',
  'それぞれの数を足して対ごとの重複を引くと４。３組に共通の札はそのままでよい',
  '合計９から対の重複２、１、２を引き、三つに共通する１を足す。届く花は５種類',
 ],2,index=>({lines:[
  ['同じ札がいくつもの花壇にあるので、足すだけでは何度も数えます。','対ごとの重複を引いたとき、C は３回足され３回引かれます。一度だけ数えるように足し直します。','各集合の大きさを足し、二つの共通部分を引いて、三つの共通部分を足します。'][index],
  '包除原理で 9 − (2 + 1 + 2) + 1 = '+numbers.total+'。花壇のどこかにあれば送る札は A、B、C、D、E。どの花壇にもない F は入りません。',
 ]})),
 tagged:trial([
  'ⅠだけかⅡだけの札は、重ならない二つを足して 1+1=2。Ⅰから一枚とⅡから一枚を位置を区別して取るなら 3×3=9',
  'ⅠだけかⅡだけの札の種類は 3+3=6。ⅠとⅡから選ぶ組は和集合と同じで４',
  '二つの花壇から一枚ずつ取っても、(A,B) と (B,A) はいつも同じ組になる',
 ],0,index=>({lines:[
  ['「どちらか一方」の二択は和の法則、「両方から一枚ずつ」は積の法則を使います。','片方だけの札は A と D。例えば B と C は両方の花壇にあるのでここでは数えません。','一番目をⅠ、二番目をⅡと決めます。順番のある組は位置を入れ替えると一般に別です。'][index],
  '直積 Ⅰ×Ⅱ は '+numbers.product.length+' 組です。(B,C) と (C,B) は異なる組で、(B,B) のように両方から同じ種類を選ぶこともできます。',
 ]})),
 relation:trial([
  '許される組は関数。どの村にも必ず一色だけがつながる',
  '花の札の種類は集合、村と許される色の組は関係として扱う。北には二色、南には無しなのでこの関係は関数ではない',
  '村と色を別々に集合にすると、許される村と色の組もそのまま分かる',
 ],1,index=>({lines:[
  ['北の村には赤と青の二つがあります。南の村につながる色はありません。','組で記録すれば、どの村にどの色を届けられるかを確かめられます。','それぞれの集合の大きさからは、どの村でどの色を受け付けるかは分かりません。'][index],
  '許される関係は (北,赤)、(北,青)、(東,白)。村の集合と色の集合の直積の一部です。逆の関係では、例えば赤から北を引けます。関数では、定義域の全ての元に対して値がちょうど一つ決まります。',
 ],plot:{caption:'記録された村と色の組',columns:['村','色'],rows:allowedColors}})),
 compose:trial([
  '色が赤の村を一つに決めて、赤から必ず北へ戻す。いつでも逆向きも関数になる',
  '色は赤と青しか使わないので、白を含む終域では村から色の規則が関数にならない',
  '村から色、色から時刻の順にたどれば、北は朝、東は朝、南は昼。赤を逆向きにたどると二つの村を得る',
 ],2,index=>({lines:[
  ['赤に決まる村は北と東です。逆向きの関係は値が一つに決まりません。','決められた色の集合を終域、実際につながる色を値域と呼びます。使わない色があっても関数です。','各村から一つの色、その色から一つの時刻を選びます。この順に関数を合成します。'][index],
  '村から色への関数の定義域は北・東・南、終域は赤・青・白、値域は赤・青。色から時刻への関数と合成すると、村から時刻への一つの関数になります。',
 ],plot:{caption:'村から色を経て時刻を決める',columns:['村','色','時刻'],rows:gardenRouteTimes()}})),
};

export function drawFlowerRouteRecords(report,data){
 if(!data)return;
 const headers=data.columns.map(label=>'<th scope="col">'+label+'</th>').join('');
 const rows=data.rows.map(([label,...values])=>'<tr><th scope="row">'+label+'</th>'+values.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('');
 report.insertAdjacentHTML('beforeend','<table class="quest-study-table"><caption>'+data.caption+'</caption><thead><tr>'+headers+'</tr></thead><tbody>'+rows+'</tbody></table>');
}
