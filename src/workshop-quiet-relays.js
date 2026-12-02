export const reports=[
 {name:'担当が停止',working:false,replies:[]},
 {name:'返事だけが失われる',working:true,replies:[]},
 {name:'通信が遅れる',working:true,replies:[4]},
];
const fault={
 caption:'異なる故障や遅れが、時刻2まで同じに見える',
 columns:['仮定した現象','相手の作業','2までの返事','4までの返事'],
 rows:reports.map(({name,working,replies})=>[
  name,working?'続く':'止まる',replies.some(t=>t<=2)?'ある':'ない',replies.some(t=>t<=4)?'ある':'ない',
 ]),
};
const snapshots=[
 {name:'前の作業から知らせが移動中',active:[false,false],messages:['仕上げを依頼']},
 {name:'別の係が受け取って作業中',active:[false,true],messages:[]},
 {name:'両方が作業を終え、残る知らせがない',active:[false,false],messages:[]},
];
const completion={
 caption:'新しい依頼が外から来ないときに、残っている作業を数える',
 columns:['時点','作業中の係','移動中の知らせ','終了を記録できる'],
 rows:snapshots.map(({name,active,messages})=>[
  name,String(active.filter(Boolean).length),String(messages.length),active.some(Boolean)||messages.length?'いいえ':'はい',
 ]),
};
const waiting={
 caption:'作業する係が動いていない理由を区別する',
 columns:['状況','残る仕事','どう判断するか'],
 rows:[
  ['作業を終えた','なし','終了を記録'],
  ['知らせが移動中','受け取ってから作るものがある','仕事を続ける'],
  ['二人が互いの鍵を待つ','作業は両方とも残る','待ちが循環し、手順を変える必要'],
  ['中止を受け取り、片付けた','担当の片付けが終わり、受領を返した','中止後に終了を確認'],
 ],
};
const cancel={
 caption:'送信側の中止と、作業側の終了を分ける',
 columns:['順','何が起きるか','作業が終わったことを確認'],
 rows:[
  ['1','中止の知らせを送る','まだ'],
  ['2','担当が中止を読み、進行中の仕事を止める','まだ'],
  ['3','担当が道具を片付けてから終了を返す','確認できる'],
 ],
};
function step(choices,answer,feedback,plot){
 return {choices,answer,reference:plot,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopQuietRelaysTrials={
 fault:step([
  '時刻2に返事がなければ、相手の担当が停止したと断定できます。',
  '停止、返事の損失、遅れのいずれでも、その時刻まで返事がなく見えることがあります。',
  '返事が届かない場合は、送り手が仕事を続けていると断定できます。',
 ],1,[
  '届くまで時間がかかる場合や返事だけが失われる場合もあります。',
  '違う故障や遅れが同じ観測になることを確かめました。',
  '送り手が動いているかは、返事の有無だけで決まりません。',
 ],fault),
 completion:step([
  '全員が作業中でなく、移動中の依頼もなければ、この模型では終了を記録できます。',
  '終了の時点では、全員が休んだことだけを見れば十分です。',
  '移動中の依頼さえなければ、作業中の係がいても終了です。',
 ],0,[
  '誰も手を動かしておらず、後から仕事を始める知らせもない場合を確かめられました。',
  '途中の知らせを受け取ると、休んだ人が再び動きます。',
  '仕事が残る係の作業も終える必要があります。',
 ],completion),
 waiting:step([
  '鍵を互いに待つ二人が止まっているなら、全ての作業が終了したことにします。',
  '知らせを待っているだけでも、仕事がなければ絶対に終了できません。',
  '互いの鍵を待つ場合は作業が残っています。作業がなくなった状態と、前に進めない状態を分けます。',
 ],2,[
  '鍵を得られず作業が止まった場合、予定の仕事は残っています。',
  'この模型では、移動中も作業中もなければ終了できます。',
  '仕事が終わって止まったときと、まだ仕事が残っているのに止まったときを見分けられました。',
 ],waiting),
 cancel:step([
  '送信側が中止を送った時点で、担当も終了したと記録します。',
  '担当の手順が中止に対応し、片付けと終了の返事を終えたあとで確認します。',
  '片付けと関係なく、時刻2を過ぎたら必ず中止を確認できます。',
 ],1,[
  '送ったことと、受け取って処理を終えたことは別です。',
  '中止の依頼から、作業側の終了確認までを追えました。',
  '一定の時間が過ぎても、別の場所の状態はそれだけでは分かりません。',
 ],cancel),
};
