const parent=new Map([['COLOR','amber']]);
const local=new Map([['LOCAL','hidden']]);
export const child=(environment,override)=>new Map([...environment,...override]);
const show=(environment,name)=>environment.has(name)?environment.get(name)||'空':'未設定';
const inherited=child(parent,[]);
const prefixed=child(parent,[['COLOR','blue']]);
const changed=child(parent,[]);
changed.set('COLOR','green');
const scope={
 caption:'最初の作業室の札と、次の作業室へ引き渡すものを比べる',
 columns:['起動または設定','親の COLOR','親の LOCAL','子の COLOR','子の LOCAL'],
 rows:[
  ['COLOR は export、LOCAL はシェルだけ',show(parent,'COLOR'),show(local,'LOCAL'),show(inherited,'COLOR'),show(inherited,'LOCAL')],
  ['その起動だけ COLOR=blue',show(parent,'COLOR'),show(local,'LOCAL'),show(prefixed,'COLOR'),show(prefixed,'LOCAL')],
  ['子の中で COLOR=green',show(parent,'COLOR'),show(local,'LOCAL'),show(changed,'COLOR'),show(changed,'LOCAL')],
 ],
};
const empty={
 caption:'名前の札はあるが中身が空の場合と、札自体がない場合',
 columns:['渡した環境','COLOR の状態','未設定の場合だけ代替','未設定か空なら代替'],
 rows:[['COLOR= を export',new Map([['COLOR','']])],['COLOR を unset',new Map()]].map(([label,env])=>[
  label,show(env,'COLOR'),env.has('COLOR')?'空':'代わりの値','代わりの値',
 ]),
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopCourierEnvironmentTrials={
 inheritance:step([
  '子の環境には COLOR と、export していない LOCAL が両方入ります。',
  '親から子に渡すのは export した COLOR です。LOCAL は親のシェルに残ります。',
  '親のシェルで export した COLOR は、親でしか使えません。',
 ],1,[
  '別のシェルを起動する例では、export した値を受け継ぎます。',
  '親だけの値と子へ渡す値を分けられました。',
  '新しく起動した子は、渡された COLOR を読めます。',
 ],scope),
 override:step([
  'その起動の COLOR を blue にし、子の中でも green にできます。別の起動や親の COLOR は amber のままです。',
  '子が COLOR を green にしたら、親や先に起動した子にも同じ値が広がります。',
  '一回だけ COLOR=blue を渡しても、子からは親と同じ amber に見えます。',
 ],0,[
  '起動ごとに渡す環境を変えられ、子での変更は親に戻りません。',
  '別々のプロセスが持つ環境は、この操作では共有しません。',
  '起動する命令の前に COLOR=blue を置いた場合、その子へ blue を渡します。',
 ],scope),
 empty:step([
  '中身が空の札を渡しても、札そのものを抜いても、COLOR は必ず見つかる',
  '中身が空の札に、代わりの値を使う方法は一切ない',
  '名前が付いた札の中身が空の場合と、札自体がない場合があります。どちらに代わりの値を使うか、決まりで選べます。',
 ],2,[
  '変数を除く場合は子の環境に COLOR がありません。',
  'Bash では未設定か空なら代替を使う展開があります。',
  '空と未設定を区別して、代替が選ばれる条件を検証できました。',
 ],empty),
};
