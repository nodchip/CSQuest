import {changingConditions,measurement} from './workshop-measurements.js';

const phrasing={mixed:'工房ごとに違う見出しにする',shared:'仕事の名と、そろえた字下げを使う'};
const tidy=measurement('別の係が受付を引き継ぎます。指示書の見出しと段のそろえ方を替え、残った席を数える仕事がどこにあるか確かめよう。',
 [['style','指示書の書き方',phrasing],['request','頼まれた席の数',{one:'一席',four:'四席'}]],({style,request})=>{
  const requested=request==='one'?1:4;
  return [['受付の欄',style==='shared'?'残りの席を数える':'受付2'],
   ['指示の置き方',style==='shared'?'見出しと、その下に一段下げた指示':'小さな字で一行続き'],
   ['受付の後に残った席',requested<=3?3-requested:3]];
 },[{style:'mixed',request:'one'},{style:'shared',request:'one'},{style:'shared',request:'four'}]);

const benches={seats:'席が足りなければ減らさない',limited:'足りなくても残りをすべて渡す'};
const published=measurement('指示書から写した掲示を入口に置きます。あとから受付の決まりを変えたとき、以前の掲示を見た旅人は同じ結果を予想できるでしょうか。',
 [['rule','新しい受付の指示',benches],['posted','掲示の作り方',{prior:'前の掲示をそのまま使う',fresh:'今の指示書から掲示を写す'}],
  ['need','三席しかないときの申し込み',{two:'二席を申し込む',four:'四席を申し込む'}]],({rule,posted,need})=>{
   const requested=need==='two'?2:4;
   const expected=requested<=3?3-requested:3;
   const acted=requested<=3?3-requested:rule==='limited'?0:3;
   const shown=posted==='prior'?expected:acted;
   return [['掲示から予想できる残りの席',shown],['受付を試した後に残った席',acted],
    ['掲示と受付が同じか',shown===acted?'掲示と同じ':'掲示と違う'],
    ['元の約束を守るか',acted===expected?'元の約束どおり':'元の約束とは違う']];
 },[{rule:'seats',posted:'prior',need:'two'},{rule:'limited',posted:'prior',need:'four'},{rule:'limited',posted:'fresh',need:'four'},{rule:'seats',posted:'fresh',need:'four'}]);

const drawMark={one:'始めの印は6',two:'始めの印は7'};
function drawNumbers(mark, upper){
 let state=mark==='one'?6:7;
 return Array.from({length:6},()=>{
  state=(state*7+3)%31;
  return state%(upper+1);
 });
}
const draw=measurement('受付を試す申し込みの数を、印をつけたくじ台から出します。同じ印と範囲でもう一度回す場合と、印や範囲を替える場合を比べよう。',
 [['mark','くじ台を回す前の印',drawMark],['range','くじから出す数',{small:'0から8',wide:'0から9'}]],({mark,range})=>{
  const row=drawNumbers(mark,range==='small'?8:9),initial=drawNumbers('one',8);
  return [['くじを六回引いた順',row.join('、')],
    ['最初の控えと同じ順か',row.every((value,i)=>value===initial[i])?'同じ順に出た':'別の順になった']];
 },[{mark:'one',range:'small'},{mark:'two',range:'small'},{mark:'one',range:'wide'}]);

const inspections={draw:'くじの数だけ使う',edges:'くじと、端の0と9を試す',replay:'残しておいた9をもう一度試す'};
const boundary=measurement('申し込みは0席から9席まで受け付ける約束ですが、受付台が9席を断ることがあります。何の数で試せば、後から同じ拒否を確かめられるでしょう。',
 [['cases','今回使う数',inspections],['desk','受付台',{old:'9席で閉まる受付台',repaired:'9席も受けるように直した受付台'}]],({cases,desk})=>{
  const row=cases==='replay'?[9]:drawNumbers('one',8).concat(cases==='edges'?[0,9]:[]);
  const rejected=row.filter(value=>desk==='old'&&value===9);
  return [['確かめた数',row.join('、')],['受け付けてもらえなかった数',rejected.length?rejected.join('、'):'拒否された数はなかった'],
   ['9席を試したか',row.includes(9)?'9席での結果を控えた':'9席の動きは分からない']];
 },[{cases:'draw',desk:'old'},{cases:'edges',desk:'old'},{cases:'replay',desk:'old'},{cases:'replay',desk:'repaired'}]);

export const workshopHandoversAndDraws={
 'workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide':changingConditions([tidy,published]),
 'workshop-repeat-a-bounded-random-test-with-the-same-seed-and-input-range':changingConditions([draw,boundary]),
};
