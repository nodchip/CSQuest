const relations=[
 {left:'冒険者',relation:'所属',right:'村',limits:[1,1,0,null]},
 {left:'冒険者',relation:'紋章の貸出',right:'紋章',limits:[0,1,0,1]},
 {left:'冒険者',relation:'依頼への参加',right:'依頼',limits:[0,null,0,null]},
];
export const diagramChoices=[
 [[0,1,1,null],[0,1,0,1],[0,null,0,null]],
 relations.map(({limits})=>limits),
 [[1,1,0,null],[0,1,0,null],[0,1,0,1]],
];

export const conceptualPartsCards=[
 '冒険者・村・紋章・依頼は、それぞれを識別できる実体の種類',
 '参加受付の時刻は、冒険者の名前と同じように冒険者自体の属性',
 '所属・貸出・参加は、実体どうしをつなぐ関係',
 '参加受付の時刻は、一人の冒険者と一つの依頼の組に付く属性',
];

export const modelPartsCards=[
 '冒険者の番号と名前を並べた1行は、冒険者を表す組（タプル）',
 '表の上から何番目かが、常にその冒険者を指す識別子',
 '冒険者の表の名前・列・キーや制約を定義したものが、関係のスキーマ',
 '受付時刻の列に日付と時刻の値が入るなら、その型が列の値域の一例',
 '同じ値の組が何度登場しても、関係モデルの集合では1組として扱う',
];

const byNames=limit=>limit===null?'多':limit;
const range=([min,max])=>min===max?String(max):min+'〜'+byNames(max);
export const diagramCards=diagramChoices.map(limits=>limits.map((counts,index)=>{
 const {relation}=relations[index];
 return relation+'（冒険者 '+range(counts.slice(0,2))+'・相手 '+range(counts.slice(2))+'）';
}).join(' ／ '));

const parentData={
 member:['A','B','C','D'],village:['東','西'],badge:['月章','星章'],quest:['薬草','地図'],
};
export const modelParents=parentData;
export const modelCases={
 village:{
  title:'所属',other:'village',table:'member',right:'village_id',
  options:[
   {left:true,right:true,required:true,label:'冒険者表に村番号を必須で置き、村番号も一意にする'},
   {left:true,right:false,required:true,label:'冒険者表に村への外部キーを必須で置く。同じ村番号の行を許す'},
   {left:true,right:false,required:false,label:'冒険者表に村への外部キーを置き、村番号の未記入を許す'},
  ],
  rows:[['A','東'],['B','東'],['A','西'],['C',null],['D','山']],
  expected:[true,true,false,false,false],
  notes:'一人は必ず一つの村に所属します。村には複数人が所属でき、村番号は村の表を参照します。',
 },
 badge:{
  title:'貸出',other:'badge',table:'loan',right:'badge_id',
  options:[
   {left:true,right:false,required:true,label:'貸出表で冒険者番号だけを一意にする'},
   {left:false,right:true,required:true,label:'貸出表で紋章番号だけを一意にする'},
   {left:true,right:true,required:true,label:'貸出表で冒険者番号と紋章番号をそれぞれ一意にする'},
  ],
  rows:[['A','月章'],['B','月章'],['A','星章'],['B','星章'],['D','葉章']],
  expected:[true,false,false,true,false],
  notes:'冒険者と紋章をそれぞれ高々1行にします。借りていない冒険者と貸し出されていない紋章は、貸出表に行を作りません。',
 },
 quest:{
  title:'参加',other:'quest',table:'participation',right:'quest_id',time:true,
  options:[
   {left:false,right:false,pair:true,required:true,label:'参加表で冒険者と依頼の組を主キーにし、受付時刻をその行に置く'},
   {left:true,right:false,required:true,label:'参加表で冒険者だけを主キーにし、受付時刻をその行に置く'},
   {left:false,right:false,required:true,label:'参加表に冒険者・依頼・受付時刻を置き、同じ組の重複を許す'},
  ],
  rows:[['A','薬草','09:00'],['A','地図','10:00'],['B','薬草','11:00'],['A','薬草','12:00'],['D','案内','13:00']],
  expected:[true,true,true,false,false],
  notes:'一人が複数の依頼に参加し、同じ依頼に複数人が参加できます。同じ人と依頼の組は一行で、受付時刻はその組に属します。',
 },
};

export const villageModelCards=modelCases.village.options.map(({label})=>label);
export const badgeModelCards=modelCases.badge.options.map(({label})=>label);
export const questModelCards=modelCases.quest.options.map(({label})=>label);

export function modelSchema(kind,index){
 const model=modelCases[kind],option=model.options[index];
 const left='member_id TEXT NOT NULL'+(option.left?' PRIMARY KEY':'')+
  (kind==='village'?'':' REFERENCES member(member_id)');
 const right=model.right+' TEXT'+(option.required?' NOT NULL':'')+(option.right?' UNIQUE':'')+
  ' REFERENCES '+model.other+'(id)';
 const columns=[left,right];
 if(model.time)columns.push('accepted_at TEXT NOT NULL');
 if(option.pair)columns.push('PRIMARY KEY (member_id, '+model.right+')');
 return 'CREATE TABLE '+model.table+' ('+columns.join(', ')+')';
}

export function modelInsertTrials(kind,index){
 const model=modelCases[kind],option=model.options[index],rows=[];
 const accepted=model.rows.map(row=>{
  const [left,right]=row;
  if((kind!=='village'&&!parentData.member.includes(left))||
   (right===null?option.required:!parentData[model.other].includes(right)))return false;
  const collision=rows.some(([priorLeft,priorRight])=>
   option.left&&left===priorLeft||option.right&&right!==null&&right===priorRight||
   option.pair&&left===priorLeft&&right===priorRight);
  if(collision)return false;
  rows.push(row);
  return true;
 });
 return {accepted,rows};
}

const needOne={ok:false,lines:['試す札を1枚選びましょう。']};
const equalSelection=(choice,expected)=>choice.length===expected.length&&expected.every(index=>choice.includes(index));
export function runConceptualParts(choice){
 return {ok:equalSelection(choice,[0,2,3]),lines:[
  ...choice.map(index=>conceptualPartsCards[index]+'。'),
  '実体の種類は何を記録するか、関係はそれらをどうつなぐかを表します。受付時刻は一人で複数の値を持ちうるので、参加する組ごとに記録します。',
 ]};
}

export function runModelParts(choice){
 return {ok:equalSelection(choice,[0,2,3,4]),lines:[
  '冒険者（番号・名前）という表には、例えば A・アオ という組が入ります。',
  '名前と番号が入る列や、番号の一意性・札が指す場所はスキーマに定めます。列に入ってよい値の集合を、その列の値域と呼びます。',
  '関係は組の集合です。重複や固有の順番はなく、並べ替えても同じ冒険者を番号で識別できます。SQL の検索結果では、同じ行が重複して返る場合があります。',
 ]};
}

export function runDiagramChoice(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice;
 return {ok:index===1,plot:diagramChoices[index],lines:[
  '左と右の最小・最大は、そこにいる一人または一つが何件の関係に参加できるかを表します。',
  '冒険者の所属は必須で一つ。紋章の貸出は双方で任意かつ高々一つ。依頼への参加は双方で任意かつ複数です。',
 ]};
}

export function drawErDiagram(report,limits){
 if(!limits)return;
 const document=report.ownerDocument;
 const figure=document.createElement('figure'),caption=document.createElement('figcaption');
 figure.className='quest-er';
 caption.textContent='実体と関係（選んだ参加件数）';
 figure.append(caption);
 for(const [index,{left,relation,right}] of relations.entries()){
  const row=document.createElement('div');
  row.className='quest-er-row';
  const values=[left+' '+range(limits[index].slice(0,2))+'件',relation,right+' '+range(limits[index].slice(2))+'件'];
  for(const value of values){
   const part=document.createElement('span');
   part.textContent=value;
   row.append(part);
  }
  figure.append(row);
 }
 report.append(figure);
}

export function runRelationalModel(choice,kind){
 if(choice.length!==1)return needOne;
 const [index]=choice,model=modelCases[kind],{accepted}=modelInsertTrials(kind,index);
 return {ok:accepted.every((value,row)=>value===model.expected[row]),lines:[
  modelSchema(kind,index),
  ...model.rows.map((row,i)=>row.map(entry=>entry??'未記入').join('・')+' → '+(accepted[i]?'登録':'拒否')),
  model.notes,
 ]};
}
