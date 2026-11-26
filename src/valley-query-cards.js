export const queryTowns=[['A','東の村'],['B','北の村'],['C','川の村'],['D','丘の村']];
export const queryDeliveries=[
 ['A','mint',12],['A','sage',10],['B','mint',8],['B','mint',13],['C','sage',null],
];
export const queryRequests=['mint','sage'];

const querySource='FROM town AS t';
const deliveryJoin='JOIN delivery AS d ON d.town_id = t.id';
const setSources=['SELECT town_id FROM morning','SELECT town_id FROM evening'];
const missingHerb='FROM required AS r WHERE NOT EXISTS ('+
 'SELECT 1 FROM delivery AS d WHERE d.town_id = t.id AND d.herb = r.herb)';

export const queryJoinCards=[
 'WHERE d.quantity >= 10',querySource,'SELECT t.name AS village, d.quantity',
 deliveryJoin,'CROSS JOIN delivery AS d','WHERE d.quantity > 10',
];
export const queryProjectionCards=['SELECT t.name','SELECT DISTINCT t.name','SELECT DISTINCT t.name, d.herb'];
export const querySetCards=['UNION ALL','UNION','INTERSECT','EXCEPT'];
export const queryDivisionCards=[
 'WHERE EXISTS (SELECT 1 '+missingHerb+')',
 'WHERE NOT EXISTS (SELECT 1 '+missingHerb+')',
 'WHERE EXISTS (SELECT 1 FROM delivery AS d WHERE d.town_id = t.id AND d.herb IN (SELECT herb FROM required))',
];

const villages=new Map(queryTowns);
const morning=queryDeliveries.filter(row=>row[1]==='mint').map(row=>row[0]);
const evening=queryDeliveries.filter(row=>row[1]==='sage').map(row=>row[0]);
const sameChoice=(choice,answer)=>choice.length===answer.length&&choice.every((index,step)=>index===answer[step]);

export function joinedQuery(choice){
 const [select,from,join,where]=choice;
 if(choice.length!==4||select!==2||from!==1||![3,4].includes(join)||![0,5].includes(where))return null;
 const rows=queryTowns.flatMap(([id,name])=>queryDeliveries
  .filter(([town])=>join===4||town===id)
  .filter(([, ,quantity])=>quantity!==null&&(where===0?quantity>=10:quantity>10))
  .map(([, ,quantity])=>[name,quantity]));
 return {sql:choice.map(index=>queryJoinCards[index]).join(' '),rows};
}

export function projectedQuery(index){
 const rows=queryDeliveries.map(([id,herb])=>index===2?[villages.get(id),herb]:[villages.get(id)]);
 return {
  sql:[queryProjectionCards[index],querySource,deliveryJoin].join(' '),
  rows:index===0?rows:rows.filter((row,i)=>rows.findIndex(other=>row.every((value,j)=>value===other[j]))===i),
 };
}

export function setQuery(index){
 const distinctMorning=[...new Set(morning)];
 const rows=[
  [...morning,...evening],
  [...new Set([...morning,...evening])],
  distinctMorning.filter(town=>evening.includes(town)),
  distinctMorning.filter(town=>!evening.includes(town)),
 ][index].map(town=>[town]);
 return {sql:setSources.join(' '+querySetCards[index]+' '),rows};
}

export function divisionQuery(index,empty=false){
 const requests=empty?[]:queryRequests;
 const towns=queryTowns.filter(([id])=>{
  const delivered=requests.map(herb=>queryDeliveries.some(row=>row[0]===id&&row[1]===herb));
  return [()=>delivered.some(found=>!found),()=>delivered.every(Boolean),()=>delivered.some(Boolean)][index]();
 });
 return {sql:['SELECT t.name',querySource,queryDivisionCards[index]].join(' '),rows:towns.map(([,name])=>[name])};
}

const showRows=rows=>rows.length?rows.map(row=>row.join('・')).join(' ／ '):'該当なし';
const withResult=(query,ok,notes)=>({ok,lines:['実行した文　'+query.sql,'返った行　'+showRows(query.rows),...notes]});

export function runQueryJoin(choice){
 const query=joinedQuery(choice);
 if(!query)return {ok:false,lines:['文を実行できません。SELECT、FROM、結び方、WHERE の順に１枚ずつ置きましょう。']};
 return withResult(query,sameChoice(choice,[2,1,3,0]),[
  '実行時には FROM と JOIN で対応する行を組にし、WHERE で行を選択してから、SELECT で必要な列を射影します。',
  'CROSS JOIN は村４行と配達５行の全20組を作ります。同じ村番号という条件を加えた結合では５組です。',
  'AS は表や列に別名を付けます。数量が NULL（不明）の行は、この比較を満たすと判断できません。',
 ]);
}

export function runQueryProjection(choice){
 if(choice.length!==1)return {ok:false,lines:['列の取り出し方を１枚選びましょう。']};
 const [index]=choice;
 return withResult(projectedQuery(index),index===1,[
  '村名だけを取り出して重複を残すと５行、DISTINCT で重複を除くと３行です。村名と薬草名の組で重複を除くと４行です。',
  '集合を扱う関係代数の射影では重複を除きます。SQL の SELECT では、DISTINCT を指定しなければ同じ行も残ります。',
 ]);
}

export function runQuerySet(choice,answer){
 if(choice.length!==1)return {ok:false,lines:['朝夕の表の合わせ方を１枚選びましょう。']};
 const [index]=choice;
 return withResult(setQuery(index),index===answer,[
  'UNION はどちらかにある村の和、INTERSECT は両方にある村の共通部分、EXCEPT は左にあり右にない村の差です。',
  'これらは重複を除きます。UNION ALL は重複を残します。差は引く順を入れ替えると結果も変わります。',
 ]);
}

export function runQueryDivision(choice){
 if(choice.length!==1)return {ok:false,lines:['必要な薬草が届いたかを調べる条件を１枚選びましょう。']};
 const [index]=choice;
 const empty=divisionQuery(index,true);
 return withResult(divisionQuery(index),index===1,[
  '２つの NOT EXISTS で「その村に届いていない必需品が一つもない」を表します。必要な薬草をすべて受け取った村を求める、関係代数の除算に対応する考え方です。',
  '必需品を０種類にすると、同じ文の結果は '+showRows(empty.rows)+'。すべて届いたかを調べる文では、候補の村がすべて当てはまります。',
  'この文は村の表を候補にするため、配達が１件もない丘の村もその場合は含みます。',
 ]);
}
