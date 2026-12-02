const syntaxChoices=['lamp = lamp + 1','lamp + 1','lamp = + 1'];
export const form=/^(lamp|reserve) = (lamp|reserve) \+ \d+$/;
const syntax={
 caption:'決めた文の形に合うかを調べる',
 columns:['札に書いた文字','代入の構文に合うか','調べたこと'],
 rows:syntaxChoices.map(text=>[text,form.test(text)?'合う':'合わない','箱の値はまだ変えない']),
};
export const environment={lamp:'A',reserve:'B',shared:'A'};
const below=['今の値に1を足す','求めた値を箱に記録する','名前から箱を探して今の値を読む'];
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
   return {ok:false,lines:['読む、値を求める、書くの順が必要です。'],plot:assignment(rows)};
  }
  rows.push([below[action],String(memory.A),String(memory.B)]);
 }
 const ok=selected.length===3&&selected.join(',')==='2,0,1';
 return {ok,lines:[ok?'同じ箱を参照するsharedからも4を読めます。':'三つの操作を順に行います。'],plot:assignment(rows)};
}
function assignment(rows){
 return {caption:'名前は箱を指し、記憶の箱が値を持つ',columns:['実行内容','箱 A','箱 B'],rows};
}
const environments={
 caption:'同じ名前でも、別の環境に入ると指し先が変わる場合',
 columns:['場面','名前の指し先','読む値'],
 rows:[
  ['名前 lamp と shared が箱 A を指す','どちらも A','代入の後は両方とも4'],
  ['内側の環境で lamp を箱 B へ結び付ける','lamp は B、shared は A','lamp は8、shared は4'],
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
  '文の形と、箱をどう変えるかを分けられました。',
  '代入の文には、書込み先と代入を表す印が必要です。',
  'この文の形では、足す式の左にも値が必要です。',
 ],syntax),
 allocation:{choices:below,answer:[2,0,1],run:applyAssignment},
 environments:step([
  'lampは名前が同じなので、どの環境でも必ず4を読みます。',
  '内側のlampは箱Bから8を読み、sharedは箱Aから4を読みます。',
  '内側の名前を変えると、箱Aと箱Bの記憶の値は両方0になります。',
 ],1,[
  '名前の見た目だけで決めず、今の環境で指した先を調べます。',
  'どの箱を読むかを環境で求め、箱の値を記憶から読めました。',
  '名前と箱の結び付きを変えても、箱に書いた数字はそのままです。',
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
