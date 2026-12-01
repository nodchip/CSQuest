const closure=(parameter,body)=>['LDF',parameter,body];
const variable=name=>['LD',name];
const constant=n=>['LDC',n];
const apply=['AP'],ret=['RET'],stop=['STOP'];
const add=['ADD'];
const inner=[variable('x'),variable('y'),add,ret];
const createAdder=[closure('y',inner),ret];
const returnOnly=[closure('x',createAdder),constant(3),apply,stop];
const callLater=[...returnOnly.slice(0,-1),constant(4),apply,stop];

function liveEnvironments(stack,environment,dump){
 const seen=new Set();
 function scan(frame){
  if(!frame||seen.has(frame.id))return;
  seen.add(frame.id);
  scan(frame.parent);
 }
 function scanStack(values){
  for(const value of values)if(typeof value==='object')scan(value.environment);
 }
 scan(environment);
 scanStack(stack);
 for(const saved of dump){
  scan(saved.environment);
  scanStack(saved.stack);
 }
 return [...seen].sort();
}
function label(value){
 return typeof value==='number'?String(value):'関数 '+value.parameter+'（'+(value.environment?.id??'E0')+'）';
}
function execute(program){
 let S=[],E=null,C=[...program],D=[],created=0;
 const trace=[];
 for(;;){
  const [op,operand,body]=C.shift();
  let action=op;
  switch(op){
   case 'LDF':
    S.push({parameter:operand,body,environment:E});
    action+=' '+operand;
    break;
   case 'LDC':
    S.push(operand);
    action+=' '+operand;
    break;
   case 'LD':{
    let frame=E;
    while(frame?.parameter!==operand)frame=frame.parent;
    S.push(frame.value);
    action+=' '+operand+' を '+frame.id+' から読む';
    break;
   }
   case 'AP':{
    const value=S.pop(),fn=S.pop();
    D.push({stack:S,environment:E,control:C});
    S=[];
    E={id:'E'+(++created),parameter:fn.parameter,value,parent:fn.environment};
    C=[...fn.body];
    action+=' '+fn.parameter+'='+value;
    break;
   }
   case 'ADD':{
    const right=S.pop(),left=S.pop();
    S.push(left+right);
    break;
   }
   case 'RET':{
    const result=S.pop(),saved=D.pop();
    S=[...saved.stack,result];
    E=saved.environment;
    C=saved.control;
    break;
   }
   case 'STOP':
    return {result:S[0],kept:liveEnvironments(S,E,D),trace};
  }
  trace.push({
   action,stack:S.map(label).join(' ／ ')||'空',
   environment:E?.id??'E0',control:C[0][0],dump:String(D.length),
   live:liveEnvironments(S,E,D),
  });
 }
}
const result=execute(callLater),returned=execute(returnOnly);
const machine={
 caption:'小さなSECD機械の四つの部分',
 columns:['部品','入る情報','今回の使い方'],
 rows:[
  ['S（スタック）','計算の途中の値','関数と渡す値を積み、応用や足し算で取り出す'],
  ['E（環境）','名前に対応する値','内側では y、そこから外側の環境の x も読む'],
  ['C（制御）','これから行う命令','呼ぶときは関数の本体へ、戻るときは続きへ'],
  ['D（ダンプ）','仕事を頼んだ場所のS、E、C','関数から戻ったら復元する'],
 ],
};
const nested={
 caption:'3を渡して手順を作り、その手順に4を渡す',
 columns:['行った命令','残ったSの値','E','次のC','Dの数'],
 rows:result.trace.map(e=>[e.action,e.stack,e.environment,e.control,e.dump]),
};
const kept={
 caption:'呼び出しが終わったあと、環境が必要か調べる',
 columns:['場面','根から届く環境','理由'],
 rows:[
  ['外側が内側の関数を返した所',returned.kept.join('、'),'返した関数が x を覚えている'],
  ['内側を呼んで y=4 を使う所',result.trace.find(e=>e.action==='AP y=4').live.join('、'),'yを読む環境から、xの環境もたどれる'],
  ['最後に 7 だけが残る所',result.kept.join('、')||'なし','xとyの環境を指す関数が残らず、回収候補になる'],
 ],
};
function single(choices,answer,feedback,plot){
 return {choices,answer,run(selected){
  if(selected.length!==1||choices[selected[0]]===undefined)return {ok:false,lines:['一つ選んでから試しましょう。']};
  return {ok:selected[0]===answer,lines:[feedback[selected[0]]],plot};
 }};
}
export const workshopFourTraysTrials={
 parts:single([
  'Dには、内側の関数で今計算中の値だけ入ります。戻るために前の情報は使いません。',
  'Sは途中の値、Eは名前の値、Cは次の命令です。Dは呼ぶ前のS、E、Cを保存します。',
  'Eには命令を置き、Cには名前の値を保存します。',
 ],1,[
  '仕事を頼んだ場所の状態をDに残し、内側から戻ったときに復元します。',
  '計算する値、値の環境、これから実行する命令、戻るための記録を区別できました。',
  'Eは名前を読むための環境、Cはこれから動かす命令です。',
 ],machine),
 nested:{
  choices:[
   'x=3 の環境を保つ、内側の関数を返す',
   'xのある枠を最初に全部消してから、xを読む',
   '外側を渡す値3で呼び、xの値を環境に入れる',
   '返された関数を4で呼び、y=4と保ったx=3から7を返す',
   '内側でyを定義する代わりに、外側にxだけを二つ作る',
  ],
  answer:[2,0,3],
  run(selected){
   const ok=selected.length===3&&selected[0]===2&&selected[1]===0&&selected[2]===3;
   return {ok,lines:[ok?'二回の呼び出しを追い、返された関数の環境からxを読み、7を求められました。':'先にxを持つ外側を呼び、xを覚えた内側の関数を返してからyを渡します。'],plot:nested};
  },
 },
 kept:single([
  '外側から戻った時点で、xを使う関数が残っていても環境はすぐ捨てられます。',
  '一度関数の環境に入れた値は、二度と回収できません。',
  '返した関数が使う間はxの環境を残します。最後に数だけが残れば環境は回収できる候補になります。',
 ],2,[
  '関数が後で使う環境は、始めにその環境を使った呼び出しの後も必要です。',
  'スタックや戻る記録、残っている関数から届くかを調べます。',
  '同じ実行の中でも、どの値と関数が根から届くかは変わります。',
 ],kept),
};
