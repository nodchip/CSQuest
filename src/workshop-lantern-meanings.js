const make=(lit,test,then,otherwise)=>({kind:'if',lit,test,then,otherwise});
const write=amount=>({kind:'subtract',amount});
const emit=message=>({kind:'emit',message});
export const program=make('oil',2,[write(2),emit('点灯')],[emit('待機')]);

export function execute(tree,initial){
 let oil=initial;
 const events=[],steps=[];
 const passed=oil>=tree.test;
 steps.push(oil+' ≥ '+tree.test+' → '+(passed?'真':'偽'));
 const branch=passed?tree.then:tree.otherwise;
 for(const command of branch){
  if(command.kind==='subtract'){
   oil-=command.amount;
   steps.push(tree.lit+' に '+oil+' を書く');
  }else{
   events.push(command.message);
   steps.push('知らせを送る '+command.message);
  }
 }
 return {oil,events,steps};
}
export function meaning(initial){
 return initial>=2?{oil:initial-2,events:['点灯']}:{oil:initial,events:['待機']};
}

const trees={
 caption:'巻物の記号と、行き先の分かれ方を示す木',
 columns:['見るもの','巻物の内容'],
 rows:[
  ['具体構文','if (oil >= 2) { oil = oil - 2; emit("点灯"); } else { emit("待機"); }'],
  ['読んだ札を残す木に何を置くか','if、括弧、条件、波括弧、区切り記号、elseと二つの文のまとまり'],
  ['仕事のまとまりを残す木の一番上','if の節'],
  ['根につながる条件','≥ (oil, 2)'],
  ['真の枝','代入 oil ← −(oil, 2)、次に「点灯」を送る'],
  ['偽の枝','「待機」を送る'],
 ],
};
const examples=[0,1,2,5];
const operational={
 caption:'同じ規則で、一手ずつ追う',
 columns:['初めの油','操作の順','最後の油'],
 rows:examples.map(initial=>{
  const {oil,steps}=execute(program,initial);
  return [String(initial),steps.join(' ／ '),String(oil)];
 }),
};
const denotational={
 caption:'初めの値と結果の対応',
 columns:['初めの油','意味を表す関数が返す値','一手ずつ実行した結果'],
 rows:examples.map(initial=>{
  const denotation=meaning(initial),trace=execute(program,initial);
  return [String(initial),denotation.oil+' ／ '+denotation.events.join('、'),trace.oil+' ／ '+trace.events.join('、')];
 }),
};
const rules={
 caption:'どんな値から始めれば、どんな値で終わると言えるか',
 columns:['初めに成り立つ条件','最後に成り立つ条件','確かめられる理由'],
 rows:[
  ['油が0以上','油が0以上','2以上の時だけ2を引き、ほかでは油を変えない'],
  ['最初の油は n で、n は2以上','残る油は n−2 で、0以上','条件が真なので、油を2減らす枝だけを通る'],
  ['最初の油は -1','油が0以上、とは言えない','待機の枝では油を変えず、-1のまま'],
 ],
};
export const orderVariants=[
 ['作業A',make('oil',2,[write(2),emit('点灯'),emit('確認')],[emit('待機')])],
 ['作業B',make('oil',2,[write(2),emit('確認'),emit('点灯')],[emit('待機')])],
];
const behaviour={
 caption:'最後の値が等しくても、見える順が異なる',
 columns:['油を3から始めた場合','最後の油','受け手が見た知らせ'],
 rows:orderVariants.map(([label,tree])=>{
  const {oil,events}=execute(tree,3);
  return [label,String(oil),events.join(' → ')];
 }),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopLanternMeaningsTrials={
 trees:{
  choices:[
   '油と2を比べる条件を根につなぐ',
   '括弧と波括弧だけを根につなぐ',
   '選択を表す if の節を根に置く',
   '真なら油を減らして点灯を知らせる枝、偽なら待機を知らせる枝をつなぐ',
   '二つの知らせを油の数の子にする',
  ],
  answer:[2,0,3],
  run(selected){
   const ok=selected.length===3&&selected[0]===2&&selected[1]===0&&selected[2]===3;
   return {ok,lines:[ok?'根に条件と二つの枝をつないで、計算のまとまりを表せました。':'選択を根にして、条件と選択によって実行する二つの枝を分けます。'],plot:trees};
  },
 },
 steps:single([
  '初めが2なら、条件は偽です。待機を知らせて油は2のままです。',
  '初めが2なら、条件が真になり、油を0にしてから点灯を知らせます。初めが1なら油は変わりません。',
  '初めが1なら、油を2減らします。点灯できたかは最後に調べます。',
 ],1,[
  '2 ≥ 2 は真です。その条件で選んだ枝を一手ずつ実行します。',
  '操作的意味論では、条件を評価し、選んだ枝の書き込みや知らせを順に実行します。',
  '初めに条件を確かめて、油が足りないなら待機の枝へ進みます。',
 ],operational),
 mapping:single([
  '選択の初めの値を渡すと、最後の油と知らせの組を返す関数で、巻物の意味を表せます。',
  '油を入れる箱が木製なら、どの巻物でも同じ意味になります。',
  '最後の油だけは書けますが、知らせを意味に含める方法はありません。',
 ],0,[
  '表示的意味論では、この例の巻物を、入力から結果の組への数学的な関数として表します。',
  '箱の素材は、この模型が選ぶ結果には関わりません。',
  '外に出す知らせも、入力に対応する結果に含められます。',
 ],denotational),
 conditions:single([
  '油がいくつで始まっても、必ず0以上になります。',
  '油が0以上で始まれば、必ず最後は0になります。',
  '油が0以上で始まれば、最後も0以上です。2以上で始まったときは、最初の数から2を引いた数が残ります。',
 ],2,[
  '-1から始めると待機の枝へ進み、そのまま残ります。',
  '例えば5から始まると3残ります。条件によって言える範囲を選びます。',
  '公理的意味論で、実行前に必要な条件と、実行後に保証できる条件を対応づけます。',
 ],rules),
 observation:single([
  '最後の油が1なら、受け手に見えることも同じです。',
  '知らせの順が受け手に見えるなら、同じ油1で終わっても、点灯の前後で確認した順の違いを区別できます。',
  '受け手は木の中の全ての計算手順をいつも見られます。',
 ],1,[
  '最後の油を比較するだけでは、知らせの順の違いが残ります。',
  '振る舞いを表すには、選んだ観測で区別できる出来事の順も確かめます。',
  'ここで受け手が見られるのは、外に送った知らせです。どの操作が見えるかを決めます。',
 ],behaviour),
};
