import {predicateMask,predicatePeople} from './predicate-quantifiers.js';
import {hmTruth} from './horn-meaning.js';
import {facts,shortcuts,paths,places} from './workshop-two-step-clauses.js';
import {changingConditions,measurement} from './workshop-measurements.js';

const spirits=Object.keys(predicatePeople);
const names=members=>members.map(spirit=>predicatePeople[spirit]).join('、')||'なし';
const blue=spirit=>spirit==='A';
const permit=spirit=>spirits.includes(spirit);

const search=measurement('青い灯りを持つ係を探します。一人でも見つかれば通す決まりと、全員が青いときだけ通す決まりを、同じ二人に使って比べよう。',
  [['scope','通す決まり',{any:'一人でも青い',all:'全員が青い'}]],
  ({scope})=>{
    const found=spirits.filter(blue);
    return [['青い灯りを持つ精霊',names(found)],['門の判定',(scope==='any'?found.length>0:found.length===spirits.length)?'通れる':'通れない'],
      ['青い灯りを持たない精霊',names(spirits.filter(spirit=>!blue(spirit)))]];
  },[{scope:'any'},{scope:'all'}]);

const badge=measurement('アオだけが入れる仕事場に、目印の札を作ります。二人に札を渡すか一人ずつ決めて、門が誰を通すか確かめてね。',
  [['a','アオに札を',{no:'渡さない',yes:'渡す'}],['b','ビオに札を',{no:'渡さない',yes:'渡す'}]],
  ({a,b})=>{
    const result=predicateMask(Number(a==='yes')+2*Number(b==='yes'));
    return [['門を通れる精霊',names(spirits.filter((spirit,i)=>[result.a,result.b][i]))],
      ['アオだけが通れたか',result.separate?'通れた':'通れなかった']];
  },[{a:'no',b:'no'},{a:'yes',b:'no'},{a:'no',b:'yes'},{a:'yes',b:'yes'}]);

const checks={
  both:spirit=>blue(spirit)&&permit(spirit),
  either:spirit=>blue(spirit)||permit(spirit),
  noBlue:spirit=>!blue(spirit),
};
const gate=measurement('二人とも通行証を持ち、アオだけが青い灯りを持っています。門の決まりを替えて、誰が通れるかを比べよう。「どちらか」は両方そろっていても通れます。',
  [['rule','通す決まり',{both:'青い灯りも通行証も必要',either:'青い灯りか通行証があればよい',noBlue:'青い灯りを持たない'}]],
  ({rule})=>[['門を通れる精霊',names(spirits.filter(checks[rule]))]],
  Object.keys(checks).map(rule=>({rule})));

const officials={A:'橋の係',B:'森の係'};
const guides=measurement('橋の係はアオを、森の係はビオを案内できます。二人に別々の係を割り当てる場合と、同じ係に頼む場合を試そう。',
  [['a','アオの案内を頼む先',officials],['b','ビオの案内を頼む先',officials]],
  ({a,b})=>{
    const guided=spirits.filter((spirit,i)=>spirit===[a,b][i]);
    return [['案内できた精霊',names(guided)],['二人とも案内できたか',guided.length===spirits.length?'できた':'できなかった']];
  },[{a:'A',b:'A'},{a:'B',b:'B'},{a:'A',b:'B'}]);

const marks={bridge:places.bridge,forest:places.forest};
const leg=(from,to)=>facts.some(([start,end])=>start===from&&end===to);
const route=(first,second,to)=>leg('mill',first)&&first===second&&leg(second,to);
const finalLegs={bridge:'gate',forest:'market'};
const build=measurement('二枚の道の札をつなぎ、水車から二歩で進める道を作ります。一歩目が終わる場所と二歩目が始まる場所をそろえたとき、どこに着くか確かめてね。',
  [['first','一歩目の終わり',marks],['second','二歩目の道',{bridge:'橋から門',forest:'森から広場'}]],
  ({first,second})=>{
    const to=finalLegs[second];
    return [['一歩目','水車 → '+places[first]],['二歩目',places[second]+' → '+places[to]],
      ['二歩つなぐと',route(first,second,to)?places[to]+'に着いた':'継ぎ目が違うのでつながらない']];
  },[{first:'bridge',second:'forest'},{first:'bridge',second:'bridge'}]);

const trace=measurement('水車から門へ行く人と、広場へ行く人がいます。どちらも一つの中継点を選んで二歩でたどり着けるかな。場所と行き先を入れ替えて試そう。',
  [['middle','通る場所',marks],['to','行き先',{gate:places.gate,market:places.market}]],
  ({middle,to})=>[['たどった道','水車 → '+places[middle]],
    ['次の一歩',leg(middle,to)?places[middle]+' → '+places[to]:places[middle]+'から'+places[to]+'へ一歩では行けない'],
    ['たどり着いたか',route(middle,middle,to)?'着いた':'着かなかった']],
  [{middle:'bridge',to:'gate'},{middle:'forest',to:'gate'},{middle:'forest',to:'market'}]);

const travel=measurement('水車と塔から出発し、二歩で着く道と近道を探そう。道をどちらか見つけたら通す決まりと、両方が必要な決まりを比べてね。',
  [['from','出発地点',{mill:places.mill,tower:places.tower}],['rule','通るための決まり',{either:'二歩の道か近道があればよい',both:'二歩の道も近道も必要'}]],
  ({from,rule})=>{
    const two=new Set(paths(from).map(([,to])=>to));
    const direct=new Set(shortcuts.filter(([start])=>start===from).map(([,to])=>to));
    const found=[...new Set([...two,...direct])].filter(to=>rule==='either'||(two.has(to)&&direct.has(to)));
    const placeNames=items=>[...items].map(to=>places[to]).join('、')||'なし';
    return [['二歩で行ける先',placeNames(two)],['近道で行ける先',placeNames(direct)],['決まりに合う行き先',placeNames(found)]];
  },[{from:'mill',rule:'either'},{from:'tower',rule:'either'},{from:'tower',rule:'both'}]);

const states={no:'ない',yes:'ある'};
const agreement=measurement('「前後の道が両方あるなら、二歩の印を出す」という決まりを点検します。前の道、後ろの道、印を切り替えて、どんな記録が決まりに反するか確かめてね。',
  [['first','前の道',states],['second','後ろの道',states],['mark','二歩の印',states]],
  ({first,second,mark})=>{
    const {rule,clause}=hmTruth(first==='yes',second==='yes',mark==='yes');
    return [['両方の道があるなら印が必要',rule?'決まりを守っている':'印が必要なのに出ていない'],
      ['道が欠けているか印があればよい',clause?'決まりを守っている':'決まりに反している']];
  },[{first:'no',second:'yes',mark:'no'},{first:'yes',second:'yes',mark:'no'},{first:'yes',second:'yes',mark:'yes'}]);

export const workshopLogicRoutes={
  'workshop-spirits-and-properties':changingConditions([search,badge,gate,guides]),
  'workshop-two-step-clauses':changingConditions([build,trace,travel,agreement]),
};
