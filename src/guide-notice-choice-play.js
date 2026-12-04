import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const signs={public:'橋の閉鎖のお知らせ',shop:'街の店のお知らせ'};
const poster=measurement('掲示板で、閉鎖のお知らせを探している旅人がいます。店が買った枠を手前に集める場合と、橋の知らせを先に読む場合で、探しやすさと店の枠の数を比べよう。',
 [['layout','札の並べ方',{shops:'店の枠を先に並べる',safety:'橋の知らせを先に並べる'}]],
 ({layout})=>{
  const posters=layout==='shops'?[signs.shop,signs.shop,signs.shop,signs.public]:[signs.public,signs.shop,signs.shop,signs.shop];
  const notices=posters.indexOf(signs.public)+1;
  return [['閉鎖を見つけるまでに読む札',notices+'枚'],['見つける前に見えた店の枠',notices-1],
   ['掲示板にある店の枠',posters.filter(label=>label===signs.shop).length]];
 },[{layout:'shops'},{layout:'safety'}]);
const uses={
 public:{label:'橋の知らせを読む',required:[]},
 delivery:{label:'次の知らせを届ける',required:['届け先','知らせたい橋']},
 ads:{label:'読み手に合わせて店の札を変える',required:['店の札を見た控え']},
};
const fields=Object.values(uses).flatMap(({required})=>required);
const purpose=measurement('閉鎖を読みに来た人、次も知らせが欲しい人、店の札を自分向けにしたい人がいます。窓口で使う控えを替え、必要なものと余るものを見よう。',
 [['task','何を頼まれたか',Object.fromEntries(Object.entries(uses).map(([id,task])=>[id,task.label]))],
  ['record','求める控え',{all:'控えを一式求める',needed:'必要な分だけ求める'}]],
 ({task,record})=>{
  const needed=uses[task].required,selected=record==='all'?fields:needed;
  const excess=selected.filter(field=>!needed.includes(field));
  return [['渡してほしい控え',selected.join('・')||'なし'],['目的に要らない控え',excess.join('・')||'なし']];
 },[{task:'public',record:'all'},{task:'public',record:'needed'},{task:'delivery',record:'needed'},{task:'ads',record:'needed'}]);
const permissions={
 combined:{label:'配信と店の札を一緒に選ぶ',join:true,defaults:false},
 separated:{label:'どちらも最初は選ばれていない',join:false,defaults:false},
 preset:{label:'店の札は初めから選ばれている',join:false,defaults:true},
};
const terms=measurement('橋の知らせを届けてほしいけど、いつも見た店の控えは渡したくない人が来ました。二つの申込みが同じ札か、それぞれ別の札かを変えて、何が始まるか見よう。',
 [['layout','受付の札',Object.fromEntries(Object.entries(permissions).map(([id,entry])=>[id,entry.label]))]],
 ({layout})=>{
  const {join,defaults}=permissions[layout];
  return [['選んだこと','閉鎖の知らせを受け取る'],['閉鎖の知らせ','届く'],
   ['店を見た控え',join||defaults?'記録が始まる':'集めない'],
   ['配信だけのつもりで申し込めたか',join||defaults?'店の控えも残った':'配信だけが始まった']];
 },[{layout:'combined'},{layout:'separated'},{layout:'preset'}]);
const sample=Array.from({length:100},(_,i)=>({
 wantsDelivery:i<70||i>=98,acceptsJoint:i<70,wantsShop:i%4===0||i===99,
 readsSummary:i<81,opensBook:i<28,
}));
const survey=measurement('100人分の架空の反応を使って、掲示を試運転します。配信に同意すると店の控えも残る窓口と、それぞれ選べて短い説明がある窓口では、何が変わるでしょう。',
 [['layout','受付の仕立て',{combined:'配信と店の記録が一緒で、説明は別冊',separated:'配信と店の記録が別で、短い説明がある'}]],
 ({layout})=>{
  const together=layout==='combined';
  const entries=sample.map(person=>{
   const delivery=person.wantsDelivery&&(!together||person.acceptsJoint);
   return {delivery,ads:together?delivery:person.wantsShop,explains:together?person.opensBook:person.readsSummary};
  });
  return [['橋の掲示を読めた人',entries.length],['配信を選んだ人',entries.filter(row=>row.delivery).length],
   ['店の控えを許可した人',entries.filter(row=>row.ads).length],
   ['控えの用途を説明できた人',entries.filter(row=>row.explains).length]];
 },[{layout:'combined'},{layout:'separated'}]);
const withdraw=measurement('店の控えはもう渡したくないけれど、橋の知らせは引き続き受け取りたい人がいます。止める札と、これまでの控えの扱いを変えて試そう。',
 [['stop','止めるもの',{all:'配信と店の控えを一緒に止める',ads:'店の控えだけ止める'}],
  ['previous','これまでの店の控え',{hold:'そのまま帳面に残す',remove:'期限を迎えた分を外す'}]],
 ({stop,previous})=>[['閉鎖の掲示','読める'],['希望していた配信',stop==='ads'?'届く':'止まる'],
  ['新しく店を見た控え','残さない'],['期限を迎えた控え',previous==='hold'?'帳面に残った':'帳面から外れた']],
 [{stop:'all',previous:'hold'},{stop:'ads',previous:'hold'},{stop:'ads',previous:'remove'}]);

const design=playEvents([{
 prompt:'マルタに新しい掲示を引き渡そう。閉鎖は最初に読めるようにして、店の枠も残してね。橋の知らせだけ申し込めるか、あとから店の控えを止められるかも試そう。',
 controls:{safety:'橋の知らせを先に並べる',split:'配信と店の札を分ける',stop:'店の控えを個別に止められるようにする'},
 start:()=>({safety:false,split:false,stop:false}),
 send:(state,action)=>({...state,[action]:true,note:'新しいやり方を掲示に入れました。'}),
 read(state){
  return [['閉鎖を見つけるまでに読む札',state.safety?'1枚':'4枚'],['掲示板にある店の枠',3],
   ['橋の知らせだけ申し込めるか',state.split?'申し込める':'店の控えも残る'],
   ['店の控えだけを止められるか',state.stop&&state.split?'止められる':'配信まで止まる']];
 },
 checks:{'閉鎖の知らせを先に出し、店の控えを自分で決められるようにする':state=>state.safety&&state.split&&state.stop},
}]);
const comparisons=changingConditions([poster,purpose,terms,survey,withdraw]);
const finalStage=comparisons.prompts.length;
const scene=stage=>stage===finalStage?design:comparisons;
const index=stage=>stage===finalStage?0:stage;
export const guideNoticeChoicePlay={
 'guide-attention-consent':{
  prompts:[...comparisons.prompts,...design.prompts],
  start:stage=>scene(stage).start(index(stage)),
  controls:stage=>scene(stage).controls(index(stage)),
  apply:(state,action,stage)=>scene(stage).apply(state,action,index(stage)),
  view:(state,stage)=>scene(stage).view(state,index(stage)),
  complete:(stage,state)=>scene(stage).complete(index(stage),state),
  pending:(stage,state)=>scene(stage).pending(index(stage),state),
 },
};
