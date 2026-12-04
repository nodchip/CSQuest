const syntaxChoices=['lamp = lamp + 1','lamp + 1','lamp = + 1'];
export const form=/^(lamp|reserve) = (lamp|reserve) \+ \d+$/;
const syntax={
 caption:'決めた文の形に合うかを調べる',
 columns:['札に書いた文字','代入の構文に合うか','調べたこと'],
 rows:syntaxChoices.map(text=>[text,form.test(text)?'合う':'合わない','黒板の数はまだ変えない']),
};
export const environment={lamp:'A',reserve:'B',shared:'A'};
const below=['読んだ数に1を足す','計算した数を同じ黒板に書く','名前から黒板を探し、今の数を読む'];
function applyAssignment(selected){
 const memory={A:3,B:8};
 let address,oldValue,result;
 const rows=[['初めの記録','3','8']];
 for(const action of selected){
  if(action===2){
   address=environment.lamp;
   oldValue=memory[address];
  }else if(action===0&&oldValue!==undefined){
   result=oldValue+1;
  }else if(action===1&&result!==undefined){
   memory[address]=result;
  }else{
   return {ok:false,lines:['まず黒板の数を読み、1を足してから、答えを同じ黒板に書きます。'],plot:assignment(rows)};
  }
  rows.push([below[action],String(memory.A),String(memory.B)]);
 }
 const ok=selected.length===3&&selected.join(',')==='2,0,1';
 return {ok,lines:[ok?'「shared」も同じ黒板を使うので、4を読みます。':'3つの操作を順に選びましょう。'],plot:assignment(rows)};
}
function assignment(rows){
 return {caption:'名前から使う黒板を探す',columns:['実行内容','黒板 A','黒板 B'],rows};
}
const environments={
 caption:'部屋が変わると、同じ名前で使う黒板が変わる',
 columns:['場面','名前の指し先','読む数'],
 rows:[
  ['名前 lamp と shared が黒板 A を指す','どちらも A','代入の後は両方とも4'],
  ['別の部屋では lamp が黒板Bを指す','lamp は B、shared は A','lamp は8、shared は4'],
 ],
};
export function countdown(initial){
 const rows=[];
 let counter=initial;
 while(true){
  const active=counter>0;
  rows.push([String(counter),active?'真':'偽',active?'1を引いて条件へ戻る':'終える']);
  if(!active)return rows;
  counter--;
 }
}
const loops={
 caption:'条件を評価した結果から、次の命令を選ぶ',
 columns:['在庫の値','0より大きいか','次の処理'],
 rows:countdown(2),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopRulesAndStorageTrials={
 syntax:step(syntaxChoices,0,[
  '文の形と、黒板をどう変えるかを分けられました。',
  '代入の文には、書込み先と代入を表す印が必要です。',
  'この文の形では、足す式の左にも値が必要です。',
 ],syntax),
 allocation:{choices:below,answer:[2,0,1],run:applyAssignment},
 environments:step([
  '名前が同じ「lamp」は、どちらの部屋でも4を読みます。',
  '別の部屋では「lamp」が黒板Bから8を、「shared」が黒板Aから4を読みます。',
  '別の部屋に入ると、黒板Aも黒板Bも数が0になります。',
 ],1,[
  '名前の見た目だけで決めず、今の環境で指した先を調べます。',
  'その部屋で使う黒板を探し、書いてある数を読みます。',
  '名前と黒板の結び付きを変えても、黒板に書いた数字はそのままです。',
 ],environments),
 loops:step([
  '条件を一度だけ調べて、2から一度引いたら終了します。',
  '条件が真でも作業せず、すぐ終えます。',
  '値2、1では減らして条件へ戻り、値0では作業せず終了します。',
 ],2,[
  '処理の後でもう一度、変わった値から条件を調べます。',
  '条件が真の場合は処理へ進みます。',
  '条件で選ぶ次の処理と、値を変える処理を別々に追えました。',
 ],loops),
};
