import {changingConditions,measurement} from './workshop-measurements.js';

const moreSigns=measurement('西門が閉まっていたら、申し込みを断って東門を案内します。窓口が門の状態を調べる場所と、実際に試す門を変えよう。',
 [['gate','いまの西門',{open:'開いている',closed:'閉まっている'}],
  ['flow','窓口で最初にすること',{stamp:'予約の控えを先に書く',guard:'門の状態を先に聞く'}]],({gate,flow})=>{
   const open=gate==='open', checked=flow==='guard';
   return [['申し込み帳に新しく書いた件数',open||!checked?1:0],
    ['旅人への返事',open?'申し込みを受け付けた':checked?'申し込みを断り、東門を示した':'申し込めたが、西門は閉まっている']];
 },[{gate:'open',flow:'stamp'},{gate:'closed',flow:'stamp'},{gate:'closed',flow:'guard'},{gate:'open',flow:'guard'}]);

const trace=measurement('窓口を直しました。閉まった門へ旅人を通さない決まりと、どの案内を試したかを控えに結ぼう。',
 [['plan','控えに添えるもの',{diagram:'窓口と門番のやりとりの図',
  part:'図と、門が開いていた時の結果',
  full:'図と、開いていた時・閉まっていた時の結果、使った案内の版'}]],({plan})=>[
   ['開いている時の試し',plan==='diagram'?'図はあるが、試した記録はない':'申し込みが帳面に載った'],
   ['閉まっている時の試し',plan==='full'?'申し込みの記録なし。東門を示した':'閉まっている時の記録は添えていない'],
   ['次の係が確かめられること',plan==='full'?'どの版で門の約束を守れたか分かる':'閉鎖時にどの版で動いたかは分からない'],
 ],[{plan:'diagram'},{plan:'part'},{plan:'full'}]);

function reservation(available,wanted,label){
 const enough=available>=wanted;
 return {label, enough, remaining:enough?available-wanted:available};
}
const pauseAtDesk=measurement('受け付け台の扉を途中で止められます。空き札は3枚です。5枚と2枚を頼み、止めた時に見える数と、動かし終えた時に旅人へ出る返事を比べよう。',
 [['request','旅人が頼む枚数',{five:'5枚',two:'2枚'}],
  ['point','見る時',{pause:'数を照らし合わせたところで止める',end:'台が返事を出し終えたところ'}]],({request,point})=>{
   const wanted=request==='five'?5:2;
   const result=reservation(3,wanted,'空き札');
   return point==='pause' ? [['台が見比べている数',result.label+'3枚、申し込み'+wanted+'枚'],
    ['空きは足りるか',result.enough?'足りる':'足りない'],['旅人への返事','台はまだ返事を出していない']] :
    [['旅人への返事',result.enough?'申し込みを受けた':'申し込みを断った'],['空き札',result.remaining+'枚']];
 },[{request:'five',point:'pause'},{request:'five',point:'end'},{request:'two',point:'pause'},{request:'two',point:'end'}]);

const rename=measurement('控えで「枚数」とだけ書くと、空き札なのか頼んだ数なのか迷います。空き札の名前を直しても、受け付けの決まりは同じか確かめよう。',
 [['edit','工房で書き直すこと',{old:'名前は枚数のまま',clear:'名前を空き札にする',compare:'空き札に替え、比べ方も入れ替える'}],
  ['request','頼む数',{five:'5枚',three:'3枚'}]],({edit,request})=>{
   const wanted=request==='five'?5:3;
   const result=edit==='compare'?reservation(wanted,3,'空き札'):reservation(3,wanted,edit==='old'?'枚数':'空き札');
   return [['控えに書いた名前',result.label],
    ['申し込みの結果',result.enough?'札を渡した':'札は出さなかった'],
    ['表示を直しても元の結果と同じか',result.enough===reservation(3,wanted,'枚数').enough?'元の返事と同じ':'札が足りないのに受け付けた']];
 },[{edit:'old',request:'five'},{edit:'clear',request:'five'},{edit:'clear',request:'three'},{edit:'compare',request:'five'}]);

const seatRule=measurement('旅人は空きのある便を選びたいそうです。一人が申し込んだ時、空きが2つ、1つ、0のそれぞれで、窓口が何を見るか決めよう。',
 [['seats','申し込む便の空き',{two:'2つ',one:'最後の1つ',zero:'なし'}],
  ['rule','窓口の決まり',{message:'申し込んだ人に札を渡す',limit:'一枠あれば申し込み、なければ次の便を示す'}]],({seats,rule})=>{
  const remaining={two:2,one:1,zero:0}[seats], canBook=remaining>0||rule==='message';
  return [['旅人への返事',canBook?'この便の札を渡した':'満員。次の便を示した'],
   ['帳面に残る空き',remaining-Number(canBook)]];
 },[{seats:'zero',rule:'message'},{seats:'zero',rule:'limit'},{seats:'one',rule:'limit'},{seats:'two',rule:'limit'}]);

const acceptance=measurement('組合の人に、空きがある時と満員の時の約束を見てもらいます。受け付けを使った結果の控えに、どちらの例も載せよう。',
 [['plan','組合に見せる例',{normal:'二つ空いていた便を申し込む',full:'満員の便を申し込む',
  both:'空いていた便と満員の便を一つずつ申し込む'}]],({plan})=>{
   const examples=plan==='both'?[2,0]:[plan==='normal'?2:0];
   return [['空きがある例',examples.includes(2)?'札を渡して空きが2から1へ減った':'この例を見せていない'],
    ['満員の例',examples.includes(0)?'空きは0のままで別の便を示した':'この例を見せていない']];
 },[{plan:'normal'},{plan:'full'},{plan:'both'}]);

export const workshopFerryInstructions={
 'workshop-link-a-requirement-a-design-diagram-and-a-test-result':changingConditions([moreSigns,trace]),
 'workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor':changingConditions([pauseAtDesk,rename]),
 'workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement':changingConditions([seatRule,acceptance]),
};
