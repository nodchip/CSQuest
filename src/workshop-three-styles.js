const start={used:1,capacity:5};
const requests=[2,4,1];
const allowed=(used,amount,capacity)=>Number.isInteger(amount)&&amount>=0&&used+amount<=capacity;

function addInPlace(bin,amount){
 if(!allowed(bin.used,amount,bin.capacity))return false;
 bin.used+=amount;
 return true;
}
function nextState(current,amount,rule=allowed){
 if(!rule(current.used,amount,current.capacity))return {state:current,ok:false};
 return {state:{...current,used:current.used+amount},ok:true};
}
class LampBin{
 #used;
 #capacity;
 constructor({used,capacity}){
  this.#used=used;
  this.#capacity=capacity;
 }
 count(){return this.#used;}
 add(amount){
  if(!allowed(this.#used,amount,this.#capacity))return false;
  this.#used+=amount;
  return true;
 }
 addWith(amount,rule){
  if(!allowed(this.#used,amount,this.#capacity))return false;
  const {state,ok}=nextState({used:this.#used,capacity:this.#capacity},amount,rule);
  this.#used=state.used;
  return ok;
 }
}
const procedural={...start},object=new LampBin(start);
let current={...start};
function view(ok,count){return (ok?'受け取る':'断る')+' ／ '+count;}
const compared={
 caption:'同じ依頼で三つの作り方を動かす',
 columns:['足したい数','手続き型（帳面を渡す）','関数型（新しい値を返す）','箱ごとに中身と操作を持たせる書き方'],
 rows:requests.map(amount=>{
  const old=current;
  const {state,ok}=nextState(current,amount);
  current=state;
  return [
   String(amount),
   view(addInPlace(procedural,amount),procedural.used),
   view(ok,state.used)+'（元の値 '+old.used+'）',
   view(object.add(amount),object.count()),
  ];
 }),
};
const data={
 caption:'仕事で扱う値と変更を頼む場所',
 columns:['作り方','データの表し方','この例での保護'],
 rows:[
  ['手続き型','外にある帳面と、帳面を渡す手続き','この帳面は見えるので、渡す相手が容量の約束を守る'],
  ['関数型','元の値を読み、新しい値を作る','元の状態は直接変えず、前の値をそのまま保てる'],
  ['オブジェクト指向','状態は箱の内側、公開する操作は add と count','箱が守るべき容量を公開操作で検査する'],
 ],
};
const hybrid=new LampBin(start),reserved=new LampBin(start);
const keepTwo=(used,amount,capacity)=>used+amount<=capacity-2;
const integration={
 caption:'書き込みをする箱に、値を決める関数を渡す',
 columns:['箱に渡す規則','2を足す結果','次に1を足す結果'],
 rows:[
  ['上限まで使う',hybrid,allowed],['二つ分を予備に残す',reserved,keepTwo],
 ].map(([label,bin,rule])=>[label,view(bin.addWith(2,rule),bin.count()),view(bin.addWith(1,rule),bin.count())]),
};
const right={
 caption:'使う側に見える操作と、その内側で行うこと',
 columns:['場所','命令や関数','効果'],
 rows:[
  ['箱に処理を頼む','box.add(2)','実物の箱が持っている値を処理する'],
  ['箱の内側で書き換える','used ← used + 2','箱の公開操作の中で命令型の更新を行う'],
  ['値を調べるだけ','count()','今ある数 '+object.count()+' を返す'],
  ['箱の外から値を変更する','外から直接は変更しない','灯りの箱の公開した操作で容量を確かめる'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopThreeStylesTrials={
 study:single([
  '三つとも、同じ入力を同じ順に渡せば3、3、4になります。どこで状態を変えるかが違います。',
  '関数型では、一度断ったらその後の値もすべて0にします。',
  '同じ入力でも、オブジェクトなら容量を超えて必ず全てを受け取ります。',
 ],0,[
  '結果がそろっても、帳面を変える手続き、新しい値を返す関数、箱の操作を呼ぶ形を区別できます。',
  '受け取れないときも既存の状態を残します。次の入力はそこから判定します。',
  'どの設計にも同じ容量の約束を持たせました。結果が一致するかを調べます。',
 ],compared),
 safety:single([
  'どの作りでも、数を守るには工房全体で使う札にすべて置く',
  '手続き型のこの例は帳面を渡し、関数型は前の値を変えません。箱の状態を隠す方法では、公開操作に変更を任せます。',
  'オブジェクト指向なら、外から容量の値を直接変更するほうが常に安全です。',
 ],1,[
  '同じ記録をどこからでも変えられると、変更の範囲を決めにくくなります。',
  'この例の保護の方法は違います。手続き型でも、モジュールの公開を絞るなどの別の方法を取れます。',
  '変更を公開操作に通すと、箱が守るべき容量を一か所で確かめられます。',
 ],data),
 imperative:single([
  'オブジェクトの中では、外の変数まで書き換える手続きだけを使います。',
  'オブジェクトの操作には、値を書き換える命令を使えません。',
  '箱のメソッドの中にも、条件を見て値を書き換える命令を書けます。何を受け手の状態にするかが違います。',
 ],2,[
  'この箱の手続きは、その箱に閉じた状態だけを使います。',
  '箱の操作で、数を確かめてから、命令として数を増やせます。',
  '命令型の処理をオブジェクトの操作の中でも使い、使う側からは箱の操作を呼びます。',
 ],right),
 integration:single([
  '容量を決める規則を値を返す関数にし、箱から呼びます。箱が決まった結果を使って状態を変える方法なら、二つの規則を交換できます。',
  '一つの言語では一つの書き方しか使えないので、箱から関数を呼べません。',
  '手順を取り替えるときは、どの箱も工房全体で使う同じ札に書いてから判断する',
 ],0,[
  '関数が決める値と、受け手が状態を変える所を分けて、二種類の規則を使えました。',
  '残りの数は作業台の帳面に置いたまま、いくつ渡すかを決める札だけ取り替えられます。',
  '関数に必要な値を渡せば、箱の外の値を変更しなくても判断できます。',
 ],integration),
};
