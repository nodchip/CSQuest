import {v,lam,names,substitute,reduce,capture,twice} from './workshop-functions-with-free-names.js';
import {value,leaves,boost} from './workshop-induction-through-trees.js';
import {number,flag,add,choose,type,next,working,stuck} from './workshop-types-along-a-step.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const yes=value=>value?'はい':'いいえ';
const condition=s=>changingConditions([s]);
const event=s=>playEvents([s]);
function stages(scenes){
  return {
    prompts:scenes.map(s=>s.prompts[0]),start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(s,a,i)=>scenes[i].apply(s,a,0),view:(s,i)=>scenes[i].view(s,0),
    complete:(i,s)=>scenes[i].complete(0,s),pending:(i,s)=>scenes[i].pending(0,s),
  };
}
const namesWork=stages([
  condition(measurement('旅人の月印を指示書へ写します。工房の月印が残ると、どちらを指すかが変わります。工房の月印だけを星印へ替えた場合と比べよう。',
    [['label','工房の月印',{keep:'そのまま写す',fresh:'工房の印だけ星印に替える'}]],({label})=>{
      const inner=capture.fn.body;
      const replacement=capture.arg;
      const result=label==='fresh'?reduce(capture):
        lam(inner.parameter,substitute(inner.body,capture.fn.parameter,v(replacement.name)));
      const free=names(result).has(replacement.name);
      return [['工房で使う印',result.parameter==='y'?'月印':'星印'],
        ['旅人の月印',free?'外から来た印のまま':'工房の印と取り違えた']];
    },[{label:'keep'},{label:'fresh'}])),
  condition(measurement('札を道具へ通し、そのまま受け取ります。出てきた札をもう一度同じ道具へ渡す場合も試し、どの札が戻るか確かめてね。',
    [['turns','道具のつなぎ方',{one:'一度だけ道具を通す',two:'出てきた札をもう一度通す'}]],({turns})=>{
      const stamp=lam('z',v('z'));
      let result=v('a'),passages=0;
      for(let i=0;i<(turns==='two'?2:1);i++){
        result=substitute(stamp.body,stamp.parameter,result);
        passages++;
      }
      return [['道具を通った回数',passages+'回'],['戻った札',result.name==='a'?'旅人の札':'別の札']];
    },[{turns:'one'},{turns:'two'}])),
  event({
    prompt:'同じ道具に二度通す指示を、一手ずつ読み解きます。道具と札を指示書に当てはめ、次に掛けた道具を外して、最後にどんな札が残るか見てね。',
    controls:{advance:'指示を一手進める',reset:'最初の指示に戻す'},
    start:()=>({term:twice,steps:0}),
    send(s,a){
      if(a==='reset')return {term:twice,steps:0,note:'最初の指示に戻った。'};
      const term=reduce(s.term);
      if(!term)return {...s,note:'次に進める指示は残っていない。'};
      return {term,steps:s.steps+1,note:'札を渡す指示を一手進めた。'};
    },
    read:s=>[['進めた手順',s.steps+'回'],['残った札',s.term.kind==='name'?'旅人の札':s.steps<2?'道具と札を渡す指示が残る':(4-s.steps)+'回分の道具が残る']],
    checks:{
      '使う道具を指示に入れる':s=>s.steps===1,
      '一度通したところまで調べる':s=>s.steps===3,
      '同じ道具を二度通し、旅人の札を受け取る':s=>s.term.kind==='name'&&s.term.name==='a',
    },
  }),
]);

const branches=[[1,4],[1,[2,3]]];
const gain=tree=>value(boost(tree))-value(tree);
const treeWork=changingConditions([
  measurement('枝の先に一枚だけ札がある場合を調べます。0と4の札を用意し、一つ増やすとどうなるか確かめてね。',
    [['leaf','札にある数',{zero:'0',four:'4'}]],({leaf})=>{
      const tree=leaf==='zero'?0:4;
      return [['元の数',value(tree)],['増やした後',value(boost(tree))]];
    },[{leaf:'zero'},{leaf:'four'}]),
  measurement('左の枝の先には札が一枚、右の枝には二枚あります。増えた数をまとめるとき、右の控えを落とした場合と、左右両方の控えを使う場合を比べよう。',
    [['join','集める控え',{one:'左の控えだけ',both:'左と右の控えを両方'}]],({join})=>{
      const [left,right]=branches[1];
      const added=gain(left)+(join==='both'?gain(right):0);
      return [['左の増え方',gain(left)],['右の増え方',gain(right)],['枝の先の枚数',leaves(branches[1])],['合わせた増え方',added]];
    },[{join:'one'},{join:'both'}]),
  measurement('枝の先にある札が二枚の場合と三枚の場合を試します。全部の札を一つずつ増やした後で、枝全体の数を比べてね。',
    [['tree','枝の形',{two:'先の札が二枚',three:'先の札が三枚'}]],({tree})=>{
      const branch=branches[tree==='two'?0:1];
      return [['元の数',value(branch)],['増やした後',value(boost(branch))],['先の札の枚数',leaves(branch)]];
    },[{tree:'two'},{tree:'three'}]),
  measurement('1と2の札をつないだところで、足す決まりを掛ける決まりに替えます。先の札を一つずつ増やしたとき、全体の増え方が同じか比べよう。',
    [['rule','枝が分かれるところ',{plus:'二つの数を足す',times:'二つの数を掛ける'}]],({rule})=>{
      const tree=[1,2],after=boost(tree);
      const apply=rule==='plus'?value:([left,right])=>left*right;
      return [['増えた数',apply(after)-apply(tree)],['先の札の枚数',leaves(tree)]];
    },[{rule:'plus'},{rule:'times'}]),
]);

const label=kind=>kind==='数'?'数字':kind==='真偽'?'合図':'台に合わない';
function describe(s){
  if(s.kind==='number')return String(s.value);
  if(s.kind==='flag')return s.value?'進んでよい合図':'止まる合図';
  if(s.kind==='add')return describe(s.left)+'と'+describe(s.right)+'を足す';
  return '合図を確かめて道を選ぶ';
}
const typeWork=stages([
  condition(measurement('足し算の台に数字の札を二枚渡します。最初の札を「進んでよい」という合図に替え、同じように使えるか調べよう。',
    [['left','最初に渡す札',{number:'数字2',signal:'進んでよい合図'}]],({left})=>{
      const term=add(left==='number'?number(2):flag(true),number(3));
      return [['札の種類',label(type(term))]];
    },[{left:'number'},{left:'signal'}])),
  event({
    prompt:'「進んでよい」の道には2と3を足す台があります。「止まる」の道には数字0の札があります。まず道を選び、選んだ仕事を動かしてね。',
    controls:{advance:'今の指示を一つ進める',reset:'道を選ぶ前に戻す'},
    start:()=>({term:working,steps:0}),
    send(s,a){
      if(a==='reset')return {term:working,steps:0,note:'最初の指示に戻った。'};
      const term=next(s.term);
      return term?{term,steps:s.steps+1,note:'指示を一つ進めた。'}:{...s,note:'数字が出て仕事は終わった。'};
    },
    read:s=>[['今の仕事',describe(s.term)],['札の種類',label(type(s.term))]],
    checks:{
      '合図を読んで片方の道を選ぶ':s=>s.steps===1&&type(s.term)==='数',
      '足し算をして同じ種類の札を得る':s=>s.steps===2&&type(s.term)==='数',
    },
  }),
  condition(measurement('数字だけの札、合図を足そうとする札、二つの数を足す札を渡します。次へ進める場合、仕事を終えた場合、台が動けない場合を見てね。',
    [['card','渡す札',{done:'数字5',jam:'合図と1を足す札',work:'2と3を足す札'}]],({card})=>{
      const term={done:number(5),jam:stuck,work:add(number(2),number(3))}[card];
      const onward=next(term);
      return [['札の種類',label(type(term))],['次に進めるか',onward?'一手進める':term.kind==='number'?'答えが出た':'台が札を受け付けない']];
    },[{card:'done'},{card:'jam'},{card:'work'}])),
  condition(measurement('道を選ぶ台が、数字を返す仕事と合図を返す仕事を引き受けます。それぞれ、道を選ぶ前と後で札の種類を比べよう。',
    [['card','道の先にある札',{numbers:'どちらの道も数字',flag:'どちらの道も合図'}]],({card})=>{
      const term=card==='numbers'?working:choose(flag(false),flag(true),flag(false));
      const before=type(term),after=type(next(term));
      return [['進む前の種類',label(before)],['進んだ後の種類',label(after)],['手を進めた後も同じ種類',yes(before===after)]];
    },[{card:'numbers'},{card:'flag'}])),
]);

const badgeNames={water:'水',lamp:'灯り'};
const seals={water:['water'],lamp:['lamp'],both:['water','lamp']};
const counts={two:2,three:3,empty:0};
const arrange=n=>Array.from({length:n},()=>'灯り');
const proofWork=stages([
  condition(measurement('最初の関所は水と灯りの印を両方調べます。水の印だけと、二枚ある場合を試そう。次の関所では一方の印で足りる決まりです。',
    [['rule','関所の決まり',{both:'二枚とも必要',either:'どちらか一枚で通れる'}],
      ['seal','渡す印',{water:'水の印だけ',lamp:'灯りの印だけ',both:'水と灯りの印'}]],({rule,seal})=>{
      const contents=seals[seal];
      const received=rule==='both'?(contents.length===2?'印がそろった':'もう一枚の印が必要'):badgeNames[contents[0]]+'の印を受け取った';
      return [['関所の受け取り',received]];
    },[{rule:'both',seal:'water'},{rule:'both',seal:'both'},{rule:'either',seal:'water'}])),
  event({
    prompt:'水、灯りの順に並ぶ印が届きました。控えでは灯り、水の順で包みます。届いた印を一枚ずつ控えへ移そう。',
    controls:{first:'灯りの印を控えに移す',second:'水の印を控えに移す',reset:'控えを空に戻す'},
    start:()=>({original:['水','灯り'],taken:[]}),
    send(s,a){
      if(a==='reset')return {original:['水','灯り'],taken:[],note:'控えを空に戻した。'};
      const badge=s.original[a==='first'?1:0];
      if(s.taken.includes(badge))return {...s,note:'その印はもう控えにある。'};
      return {...s,taken:[...s.taken,badge],note:'届いた組から印を一枚移した。'};
    },
    read:s=>[['控えの並び',s.taken.join(' → ')||'まだ移していない'],['届いた印',s.original.join(' → ')]],
    checks:{'控えの先に灯りの印を置く':s=>s.taken.join()===s.original[1],
      '灯り、水の順で二枚とも置く':s=>s.taken.join()===s.original.toReversed().join()},
  }),
  condition(measurement('荷札に2、3、0と書いてあります。札を選び、書かれた数だけ灯りを並べてね。',
    [['count','荷札に書かれた数',{two:'2',three:'3',empty:'0'}]],({count})=>{
      const lights=arrange(counts[count]);
      return [['並べた灯り',lights.length+'個'],['並び',lights.join(' → ')||'なし']];
    },Object.keys(counts).map(count=>({count})))),
  condition(measurement('荷札の数と、灯りの実際の数が同じときだけ包みます。数の合わない荷を試したあと、札と灯りをそろえて受け取ろう。',
    [['count','荷札の数',{three:'3',two:'2',empty:'0'}],['size','並べた灯り',{two:'2個',three:'3個',empty:'0個'}]],({count,size})=>{
      const quantity=counts[count],lights=arrange(counts[size]);
      const parcel=quantity===lights.length?{quantity,lights}:null;
      return [['包んだ結果',parcel?'荷札'+parcel.quantity+'と灯り'+parcel.lights.length+'個を受け取った':'数が合わず包めない']];
    },[{count:'three',size:'two'},{count:'two',size:'two'},{count:'empty',size:'empty'}])),
]);

export const workshopNamesAndEvidence={
  'workshop-functions-with-free-names':namesWork,
  'workshop-induction-through-trees':treeWork,
  'workshop-types-along-a-step':typeWork,
  'workshop-proofs-and-sized-rows':proofWork,
};
