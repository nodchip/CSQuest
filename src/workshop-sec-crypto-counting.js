import { changingConditions, measurement } from './workshop-measurements.js';

const roles={
 rule:['封じ方を選んだ計算の根拠','この計算が頼っている約束や、調べるのにどれだけ手間がかかるか'],
 instructions:['封じる前と後の手順の控え','どの札と鍵を渡すか、どの順で計算するか、いくつの仕事をするか'],
 people:['鍵を渡す窓口の控え','誰が何の鍵を持ち、どこに置いて、何に使うか'],
};
const review=measurement('新しい封印を港で使う前に、何を誰に確かめてもらうか調べよう。計算の約束、封じる手順、鍵を使う係の紙を読んでみよう。',
 [['record','開く控え',Object.fromEntries(Object.entries(roles).map(([key,[label]])=>[key,label]))]],
 ({record})=>[['この控えで調べること',roles[record][1]]],Object.keys(roles).map(record=>({record})));
const trust=measurement('手順を公開することと、使う鍵を渡すことは別です。別の係が調べられる封じ方なのか、誰に鍵まで見えるか試そう。',
 [['design','工房が手渡す封じ方',{public:'誰でも調べられる手順と、確かめた例を掲げた',secret:'使う係にだけ手順を伝え、別の係は調べていない'}],
  ['key','鍵を置く場所',{private:'必要な係の棚',notice:'広場の掲示'}]],
 ({design,key})=>[['別の係が調べられるか',design==='public'?'手順と例を読める':'手順を調べた別の係の記録がない'],
  ['鍵を読める人',key==='private'?'鍵を使う係だけ':'広場の人にも見える']],
 [{design:'public',key:'private'},{design:'secret',key:'private'},{design:'public',key:'notice'}]);

const modulo=(n,d)=>((n%d)+d)%d;
const residue=measurement('5で割った余りが書かれた札を作ります。2、3、4の札を3倍して、どこに戻るか確かめましょう。',
 [['number','3倍する数',{two:'2',three:'3',four:'4'}]],
 ({number})=>{
  const value={two:2,three:3,four:4}[number]*3;
  return [['3倍した数',value],['5で割った余り',modulo(value,5)]];
 },[{number:'two'},{number:'three'},{number:'four'}]);
const matrices={mixed:[[1,1],[1,0]],repeat:[[1,1],[1,1]]};
const mix=measurement('二つの数字の札は3と1です。別の足し方で混ぜ、混ぜた後の二つの数字から、元の札に一通りで戻せるか確かめよう。',
 [['plan','二枚の作り方',{mixed:'一枚目は二つを足す。二枚目は最初の数',repeat:'一枚目も二枚目も二つを足す'}]],
 ({plan})=>{
  const [[a,b],[c,d]]=matrices[plan],mixed=[modulo(a*3+b,5),modulo(c*3+d,5)];
  const originals=[0,1,2,3,4].flatMap(x=>[0,1,2,3,4].map(y=>[x,y])).filter(([x,y])=>
   modulo(a*x+b*y,5)===mixed[0]&&modulo(c*x+d*y,5)===mixed[1]);
  return [['混ぜて出た数字',mixed.join('、')],['当てはまる元の札の組',originals.length+'通り'],
   ['戻せた元の札',originals.length===1?originals[0].join('、'):'元を一つに決められない']];
 },[{plan:'mixed'},{plan:'repeat'}]);

const kinds=measurement('さいころが1になる回数と、二つの数で同じように束ねられる大きさでは、数え方が違います。一つ振る、別々に二つ振る、84と30を束ねる場合を調べよう。',
 [['work','工房で使うもの',{single:'一つのさいころが1になるところ',pair:'二つのさいころが両方1になるところ',
  divisor:'84枚と30枚を、同じ大きさの束にする'}]],
 ({work})=>{
  if(work==='divisor'){
   let a=84,b=30;
   const residual=[];
   while(b){const remain=a%b;residual.push(remain);a=b;b=remain;}
   return [['割り続けた余り',residual.join('、')],['同じ大きさで作れる一番大きい束',a+'枚']];
  }
  const sides=[1,2,3,4,5,6];
  const possibilities=work==='single'?sides.map(a=>[a]):sides.flatMap(a=>sides.map(b=>[a,b]));
  return [['全部の出方',possibilities.length+'通り'],['どのさいころも1',possibilities.filter(values=>values.every(value=>value===1)).length+'通り']];
 },[{work:'single'},{work:'pair'},{work:'divisor'}]);

const products={small:[5,11],different:[3,7],notPrime:[4,11]};
function divisors(value){return Array.from({length:value},(_,i)=>i+1).filter(choice=>value%choice===0);}
const primes=measurement('工房の小さな数の遊びに、掛け算の束を作ります。二つの数を替えて、1と自分以外でも束ねられるものがあるか確かめよう。',
 [['pair','掛け合わせる札',{small:'5と11',different:'3と7',notPrime:'4と11'}]],
 ({pair})=>{
  const [a,b]=products[pair];
  return [['掛け合わせた札',a*b],
   ['各数を割り切れる数',a+'：'+divisors(a).join('、')+'。'+b+'：'+divisors(b).join('、')],
   ['二つとも1と自分だけで割れるか',divisors(a).length===2&&divisors(b).length===2?'そうなる':'別の数で割れる札があった']];
 },Object.keys(products).map(pair=>({pair})));

function onChart([x,y]){return modulo(y*y,17)===modulo(x*x*x+2*x+2,17);}
function double([x,y]){
 const inverse=Array.from({length:17},(_,i)=>i).find(value=>modulo(value*2*y,17)===1);
 const slope=modulo((3*x*x+2)*inverse,17);
 const nextX=modulo(slope*slope-2*x,17);
 return [nextX,modulo(slope*(x-nextX)-y,17)];
}
const points=measurement('工房の数字の地図は、端に来ると余りを使って戻る地図です。印を置ける場所かを確かめ、一つの印を二度使って次に付く印の場所を比べよう。',
 [['mark','地図に置く位置',{given:'横5・縦1',other:'横6・縦3',wrong:'横5・縦2'}],
  ['work','地図で行うこと',{check:'点が地図の並びに載るかを見る',twice:'同じ印を二度使う'}]],
 ({mark,work})=>{
  const point={given:[5,1],other:[6,3],wrong:[5,2]}[mark];
  const [x,y]=point;
  const accepted=onChart(point);
  return [['横と縦から出た余り',modulo(x*x*x+2*x+2,17)+'と'+modulo(y*y,17)],
   ['地図に乗る印か',accepted?'乗る':'乗らない'],
   ['次の印',accepted&&work==='twice'?double(point).join('、'):'まだ置かない']];
 },[{mark:'given',work:'check'},{mark:'given',work:'twice'},{mark:'other',work:'check'},{mark:'wrong',work:'check'}]);

export const secCryptoCounting={
 'workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key':changingConditions([review,trust]),
 'workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing':changingConditions([residue,mix,kinds]),
 'workshop-compare-small-primes-and-curve-points-used-in-public-key-systems':changingConditions([primes,points]),
};
