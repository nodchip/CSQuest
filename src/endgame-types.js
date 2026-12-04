export const cards={n0:{type:'number',value:0},n1:{type:'number',value:1},n2:{type:'number',value:2},yes:{type:'boolean',value:true},no:{type:'boolean',value:false}};
export const typeCases={
 tools:[{kind:'add',target:3},{kind:'add',target:2},{kind:'gate',target:true},{kind:'gate',target:false}],
 record:[{kind:'record',target:{level:2,signal:true}},{kind:'record',target:{level:0,signal:false}}]
};
export function tryTypeCards(task,slots){
 if(!task||!Array.isArray(slots)||slots.length!==2)return {ok:false,reason:'札を確かめましょう。'};
 const a=cards[slots[0]],b=cards[slots[1]];
 if(!a||(task.kind!=='gate'&&!b))return {ok:false,reason:'必要な欄に札を入れましょう。'};
 if(task.kind==='add'){
  if(a.type!=='number'||b.type!=='number'){
   const wrong=a.type!=='number'?a:b,side=a.type!=='number'?'一つ目':'二つ目';
   return {ok:false,reason:`${side}の口に入れた「${wrong.value?'はい':'いいえ'}」は門へ送る合図です。数として足せないので、両方の口に数札を入れます。`};
  }
  const value=a.value+b.value,ok=value===task.target;
  return {ok,reason:`数${a.value}と数${b.value}を足すと${value}です。${ok?'両方が数札なので、この道具で足せます。':`札の種類は合っていますが、目標の${task.target}とは違う数になります。`}`,value};
 }
 if(task.kind==='gate'){
  if(a.type!=='boolean')return {ok:false,reason:`数${a.value}は足し算に使う札です。この門は「はい」で開き、「いいえ」で閉じるため、数の札を読んでも動きません。`};
  const ok=a.value===task.target;
  return {ok,reason:`「${a.value?'はい':'いいえ'}」は門を${a.value?'開く':'閉じる'}合図です。${ok?'今回の目標に合いました。':`今回は門を${task.target?'開く':'閉じる'}必要があるため、逆の合図を使います。`}`,value:a.value};
 }
 if(task.kind==='record'){
  if(a.type!=='number')return {ok:false,reason:`水位に「${a.value?'はい':'いいえ'}」を入れると、水がどこまであるかを数字で読めません。水位には数札を使います。`};
  if(b.type!=='boolean')return {ok:false,reason:`合図に数${b.value}を入れると、点検後の「はい」と「いいえ」のどちらか分かりません。合図には二つのどちらかを選びます。`};
  const signal=b.value?'はい':'いいえ',ok=a.value===task.target.level&&b.value===task.target.signal;
  return {ok,reason:`水位は${a.value}、合図は「${signal}」です。${ok?'水位を数で、合図を「はい」か「いいえ」で残したため、次の係がどの欄も読めます。':`今回残すのは水位${task.target.level}と合図「${task.target.signal?'はい':'いいえ'}」なので、違う欄の札を入れ替えます。`}`,value:{level:a.value,signal:b.value}};
 }
 return {ok:false,reason:'道具を確かめましょう。'};
}
export function replayTypeCards(kind,history){
 const cases=typeCases[kind];if(!cases||!Array.isArray(history))return null;
 let scene=0,slots=[null,null],results=[];
 for(const action of history){
  const task=cases[scene];if(!task||typeof action!=='string')return null;
  if(action==='run'){const result=tryTypeCards(task,slots);if(!result.ok)return null;results.push({kind:task.kind,slots:[...slots],value:result.value});scene++;slots=[null,null];continue;}
  const match=/^put:([01]):(n0|n1|n2|yes|no)$/.exec(action);if(!match||task.kind==='gate'&&match[1]==='1')return null;slots[Number(match[1])]=match[2];
 }
 return {scene,slots,results,done:scene===cases.length};
}
// The miniature checks both branches before execution or just the selected one.
export function inspectBranch({condition,repaired,mode}){
 if(typeof condition!=='boolean'||typeof repaired!=='boolean'||!['static','dynamic'].includes(mode))return null;
 if(mode==='static')return repaired?'pass':'type-error';
 return condition||repaired?'3':'type-error';
}

export function typeBranchReason({condition,repaired,mode}){
 if(mode==='static')return repaired
  ?'動かす前に両方の道を調べると、どちらも足すのは数1と数2でした。両方に数札がそろっているので、検査を通ります。'
  :'動かす前の検査では、通る予定の道に加えてもう一方も調べます。「いいえ」の道に合図の「はい」が混じっているため、ここで止まります。';
 if(condition||repaired)return `実際に通った「${condition?'はい':'いいえ'}」の道の札だけを調べます。この道では数1と数2を足せるので、答えは3です。`;
 return '実際に通った「いいえ」の道では、数1と合図の「はい」を足そうとします。合図は数札ではないので、動いてその道へ進んだ時点で止まります。';
}
export const branchCases=[
 {condition:true,repaired:false,mode:'static'},
 {condition:true,repaired:false,mode:'dynamic'},
 {condition:false,repaired:false,mode:'dynamic'},
 {condition:false,repaired:true,mode:'static'},
 {condition:false,repaired:true,mode:'dynamic'}
];
export function replayTypeBranch(history){
 if(!Array.isArray(history))return null;let scene=0,settings={condition:true,repaired:false,mode:'static'},results=[];
 for(const action of history){
  const task=branchCases[scene];if(!task||typeof action!=='string')return null;
  if(action==='run'){if(Object.keys(task).some(k=>task[k]!==settings[k]))return null;results.push({...settings,result:inspectBranch(settings)});scene++;settings={condition:true,repaired:false,mode:'static'};}
  else if(action==='condition:yes')settings.condition=true;
  else if(action==='condition:no')settings.condition=false;
  else if(action==='repair:yes')settings.repaired=true;
  else if(action==='repair:no')settings.repaired=false;
  else if(action==='mode:static')settings.mode='static';
  else if(action==='mode:dynamic')settings.mode='dynamic';
  else return null;
 }
 return {scene,settings,results,done:scene===branchCases.length};
}
