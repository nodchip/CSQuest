const outer={lantern:10},caller={lantern:1},centre={lantern:100};
const resolve=(environments,name)=>environments.find(scope=>Object.hasOwn(scope,name))?.[name];
const visibility={
 caption:'呼び出された関数が探す環境を比べる',
 columns:['方式','内側の関数が探す範囲','lantern の値'],
 rows:[
  ['手順を書いた部屋の周りから探す','外側の定義を探す',String(resolve([outer,centre],'lantern'))],
  ['仕事を頼んだ部屋を順にたどる','呼び出した関数を先に探す',String(resolve([caller,outer,centre],'lantern'))],
 ],
};
function runCounters(){
 const rows=[];
 let pin=0;
 for(let call=1;call<=2;call++){
  let temporary=0;
  rows.push([String(call),String(++temporary),String(++pin),'同じ関数の中だけで名前を使える']);
 }
 return rows;
}
const storage={
 caption:'Cの関数を二度呼び、寿命とスコープを分ける',
 columns:['呼んだ回数','int temporary の値','static int pin の値','名前が見える範囲'],
 rows:runCounters(),
};
const uses=[
 ['declare','lantern','行1'],
 ['read','oil','行2'],
 ['block',[
  ['read','lantern','行3'],
  ['declare','lantern','行4'],
  ['read','lantern','行5'],
 ]],
 ['declare','oil','行6'],
 ['read','lantern','行7'],
 ['read','oil','行8'],
];

function bindUses(entries,parent=[],rows=[]){
 const local=new Map(),scopes=[local,...parent];
 for(const [action,name,line] of entries){
  if(action==='block'){
   bindUses(name,scopes,rows);
   continue;
  }
  if(action==='declare'){local.set(name,line);continue;}
  const scope=scopes.find(bindings=>bindings.has(name));
  rows.push([line+' の '+name,scope?.get(name)??'この地点には宣言がない']);
 }
 return rows;
}
const analysis={
 caption:'小さな言語で使用位置から宣言位置を探す',
 columns:['名前を使う場所','その地点で参照する宣言'],
 rows:bindUses(uses),
};
function update(scope){
 const global={lantern:100},enclosing={lantern:10},local={lantern:3};
 ({global,enclosing,local}[scope]).lantern++;
 return [scope,String(local.lantern),String(enclosing.lantern),String(global.lantern)];
}
const choices={
 caption:'手元の札、外側の机の札、工房全体の札のどこに書くか',
 columns:['設定','自分の作業台の札','外側の関数の値','巻物全体で共用する値'],
 rows:['local','enclosing','global'].map(update).map(([key,...counts])=>[
  {local:'自分の作業台で置いた札',enclosing:'外側の作業台の札（Python では nonlocal）',global:'巻物全体で使う札（Python では global）'}[key],...counts,
 ]),
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopBindingPathsTrials={
 visibility:single([
  '手順を書いた部屋の周りから探せば10が見つかる。今回その仕事を頼んだ部屋をたどれば1が見つかる',
  '定義した場所でも呼び出した場所でも、いつも一番外側の100を使います。',
  '手順を書いた部屋から探す場合は頼んだ側の値を使い、頼んだ部屋をたどる場合は手順書の周りの値を使う',
 ],0,[
  'どちらも内側から外へ探しますが、「外側」をどのように決めるかが違います。',
  '名前は、定められた順で最初に見える宣言から使います。',
  '手順を書いた場所を手掛かりにする方法と、仕事を頼んだ順を手掛かりにする方法があります。',
 ],visibility),
 storage:single([
  'static と書くと工房の外のどの関数からも読めるようになります。',
  'どちらも関数内だけで名前が見えます。temporary は呼ぶたび0から始まり、pin は前の呼び出しの値を保持します。',
  '最初の呼び出しで名前が見えたので、temporary の値も次に引き継ぎます。',
 ],1,[
  'ここでは同じブロック内でだけ pin という名前を使えます。どれくらい値が残るかとは別です。',
  'Cのブロック内では、static が示す値の寿命と、名前が見える範囲を区別します。',
  '仕事の間だけ置く札は毎回新しく作ります。この見本では、毎回０から数えます。',
 ],storage),
 update:single([
  '自分の台、外側の机、工房全体のどの札に書いても、同じ名前なら工房全体の値が変わる',
  'nonlocal なら自分の台の札が、global なら直前に仕事を頼んだ場所の札が変わる',
  '自分の台だけで使う札なら、自分の札を書き換えます。Python の見本では、nonlocal は外側の机の札、global は巻物全体で使う札を選びます。',
 ],2,[
  '同じ綴りでも別々に定義した値です。どの宣言を指すかで更新先が変わります。',
  'Python の見本では、nonlocal で外側の手順が持つ札、global で巻物全体で共用する札を選べます。',
  '内側の計算から外側の値が変わることがあります。どの宣言が更新されたかを確かめます。',
 ],choices),
 analysis:{
  choices:[
   '探しても宣言が無い名前を診断し、見つけた名前は最も近い宣言に結びつける',
   '巻物の最後まで見て同じ名前をまとめ、後から書かれた宣言を全ての行に適用する',
   '行を順に進み、宣言を見つけるたび、そのブロックの環境へ登録する',
   '新しいブロックに入ったら環境を積み、出たら外して元の名前を見えるようにする',
   '名前が無いときは実行時に0を割り当て、解析では知らせない',
  ],
  answer:[3,2,0],
  run(selected){
   const ok=selected.length===3&&selected[0]===3&&selected[1]===2&&selected[2]===0;
   return {ok,lines:[ok?'ブロックごとの環境に宣言を登録し、各行の名前が見つかる範囲まで調べました。':'先にブロックを区切り、行の順に宣言を登録して名前を探します。'],plot:analysis};
  },
 },
};
