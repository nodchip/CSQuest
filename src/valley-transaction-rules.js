import {acidCases,acidProperties,acidRun} from './acid-workshop.js';

const acidOptions=[
 {property:'atomic',fix:acidCases.atomic.fix},
 {property:'atomic',fix:'北を減らした分だけ確定し、南の札はあとで直す'},
 {property:'consistency',fix:acidCases.consistency.fix},
 {property:'isolation',fix:acidCases.isolation.fix},
 {property:'durability',fix:'確定を伝えたあと、時間のあるときに変更を保存する'},
 {property:'durability',fix:acidCases.durability.fix},
];
export const acidRuleCards=acidOptions.map(({property,fix})=>acidProperties[property]+'。'+fix+'。');

const protectionCards={atomic:0,consistency:2,isolation:3,durability:5};
export const isolationLevelCards=['READ UNCOMMITTED','READ COMMITTED','REPEATABLE READ','SERIALIZABLE'];

export function selectedAcidRules(choice){
 return Object.entries(protectionCards).map(([property,index])=>{
  const protectedCase=choice.includes(index)&&choice.every(i=>i===index||acidOptions[i].property!==property);
  return {property,protectedCase,broken:acidRun(property,false),protectedTrial:acidRun(property,protectedCase)};
 });
}

export function readUncommittedTimeline(level){
 const original=5,pending=1;
 return [original,level===0?pending:original,original];
}

export function snapshotTimeline(level){
 const existing={id:'S1',quantity:5};
 const before=[existing,{id:'S2',quantity:2}];
 const committed=[{...existing,quantity:4},before[1],{id:'S4',quantity:6}];
 const after=level>=2?before:committed;
 const range=rows=>rows.filter(row=>row.quantity>=3).map(row=>row.id);
 return {quantities:[before[0].quantity,after[0].quantity],ranges:[range(before),range(after)]};
}

export function staffTransactions(level){
 const initial=['北','南'];
 const northSaw=[...initial],southSaw=[...initial];
 const leave=(staff,person,seen)=>seen.length>1?staff.filter(name=>name!==person):staff;
 const afterNorth=leave(initial,'北',northSaw);
 const conflict=level===3&&northSaw.includes('南')&&southSaw.includes('北');
 const beforeRetry=conflict?afterNorth:leave(afterNorth,'南',southSaw);
 return {northSaw,southSaw,conflict,beforeRetry,final:conflict?leave(beforeRetry,'南',beforeRetry):beforeRetry};
}

const oneLevel=['分離水準を１つ選びましょう。'];
const report=(ok,lines)=>({ok,lines});
export function runAcidRules(choice){
 const cases=selectedAcidRules(choice);
 return report(choice.length===4&&cases.every(item=>item.protectedCase),[
  ...cases.map(({property,broken,protectedTrial})=>acidProperties[property]+'。'+acidCases[property].story+
   ' 対策なしでは '+broken.after+'。選んだ対策では '+protectedTrial.after+'。'+protectedTrial.explanation),
  '原子性は変更をまとめ、一貫性は規則を守り、分離性は取引同士の干渉を抑え、永続性は確定した変更を障害から守ります。',
 ]);
}

export function runDirtyRead(choice){
 if(choice.length!==1)return report(false,oneLevel);
 const [level]=choice,[before,during,after]=readUncommittedTimeline(level);
 return report(level===0,[
  isolationLevelCards[level]+' の読み取り。最初 '+before+' 束、別の取引の未確定中 '+during+' 束、取り消した後 '+after+' 束。',
  '取り消される値を一度でも読めれば、ダーティーリードです。SQL 標準では READ UNCOMMITTED がこれを許します。',
  'PostgreSQL では READ UNCOMMITTED を指定しても READ COMMITTED のように動き、この未確定値は読みません。',
 ]);
}

export function runSnapshot(choice,answer){
 if(choice.length!==1)return report(false,oneLevel);
 const [level]=choice,{quantities,ranges}=snapshotTimeline(level);
 return report(level===answer,[
  isolationLevelCards[level]+'。札 S1 は１回目 '+quantities[0]+' 束、２回目 '+quantities[1]+' 束。',
  '３束以上の札は１回目 '+ranges[0].join('・')+'、２回目 '+ranges[1].join('・')+'。',
  'READ COMMITTED の読み取りは、文の開始時ごとに確定済みのデータを見ます。同じ行の値が変わる場合は反復不能読取り、範囲に新しい行が見える場合はファントムです。',
  'PostgreSQL の REPEATABLE READ は同じ取引で同じスナップショットを使い、この２つを防ぎます。SQL 標準の最低条件では REPEATABLE READ にファントムが許されています。',
 ]);
}

export function runStaffTransactions(choice){
 if(choice.length!==1)return report(false,oneLevel);
 const [level]=choice,trial=staffTransactions(level);
 const showStaff=staff=>staff.length?staff.join('と')+'の担当者':'誰もいない';
 return report(level===3,[
  '北と南がそれぞれ休憩を判断するとき、どちらも '+showStaff(trial.northSaw)+' を見ました。',
  trial.conflict?'この試行では北が休憩を確定し、南の取引は直列化できず取り消しました。':'二つの取引が別々の行を変え、両方で休憩が確定しました。',
  '確定後の窓口　'+showStaff(trial.beforeRetry)+'。'+(trial.conflict?'南が取引を最初からやり直すと、自分しかいないので休憩せず、担当が残ります。':'どちらかが先にすべて終われば、他方は１人しかいないと分かり、持ち場に残るはずです。'),
  'このように両方が休憩する結果はどの直列順でも起きません。SERIALIZABLE はそのような確定を防ぎます。',
 ]);
}
