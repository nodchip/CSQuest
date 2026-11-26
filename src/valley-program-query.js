import {stockRows,stockTowns} from './valley-schema-cards.js';

const columns='SELECT id, quantity FROM stock WHERE town_id = ';
const tail=' ORDER BY id';
export const hostQuery=columns+'? AND quantity >= ?'+tail;
export const namedHostQuery=columns+':town AND quantity >= :minimum'+tail;
export const hostTrials=[['A',2],['B',2],['A',6]];

export const hostBindCards=[
 'cursor.execute(sql, (minimum, town))',
 'cursor.execute(sql, (town, minimum))',
 'cursor.execute(sql, (town,))',
];

export const hostLoopCards=[
 'fetchone() を１回だけ呼び、返った束数を足す',
 '行を１件ずつ取り、終端まで各行の束数を足す',
 '行を１件ずつ取り、束数のかわりに行数を数える',
];

export const hostFlowCards=[
 '接続からカーソルを作る',
 '問い合わせの文と値を渡して実行する',
 '取得できた行を集計し、終端まで進める',
 'finally でカーソルを閉じる',
];
export const embeddedCards=[
 'EXEC SQL DECLARE parcels CURSOR FOR '+columns+"':town'"+' AND quantity >= :minimum'+tail+';',
 'EXEC SQL DECLARE parcels CURSOR FOR '+namedHostQuery+';',
 'EXEC SQL DECLARE parcels CURSOR FOR '+columns+':town AND quantity >= 2'+tail+';',
];

const inner='SELECT 1 FROM stock AS s WHERE ';
const outer='SELECT t.id FROM town AS t WHERE ';
export const hostCorrelationCards=[
 outer+'EXISTS ('+inner+'s.quantity >= 4) ORDER BY t.id',
 outer+'EXISTS ('+inner+'s.town_id = t.id AND s.quantity >= 4) ORDER BY t.id',
 outer+'t.id IN (SELECT s.town_id FROM stock AS s WHERE s.quantity >= 4) ORDER BY t.id',
];

const showRows=rows=>rows.length?rows.map(row=>row.join('・')).join(' ／ '):'行なし';
const needOne={ok:false,lines:['試す札を１枚選びましょう。']};

export function rowsForOrder(town,minimum){
 return stockRows.filter(row=>row[1]===town&&row[3]>=minimum).map(([id,,,quantity])=>[id,quantity]);
}

export function hostBinding(index,town,minimum){
 const args=[[minimum,town],[town,minimum],[town]][index];
 if(args.length!==2)return {args,rows:null};
 return {args,rows:rowsForOrder(...args)};
}

export function sumOrderRows(rows,index){
 const taken=index===0?rows.slice(0,1):rows;
 const total=index===2?taken.length:taken.reduce((sum,[,quantity])=>sum+quantity,0);
 return {taken,total};
}

export function correlateStock(index,empty=false){
 const source=empty?[]:stockRows;
 const eligible=source.filter(row=>row[3]>=4);
 const rows=stockTowns.filter(town=>index===0?eligible.length>0:eligible.some(row=>row[1]===town));
 return {sql:hostCorrelationCards[index],rows:rows.map(town=>[town])};
}

export function runHostBind(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice;
 return {ok:index===1,lines:[
  hostQuery,
  ...hostTrials.map(([town,minimum])=>{
   const {args,rows}=hostBinding(index,town,minimum);
   return town+' 村・'+minimum+' 束以上。値 ('+args.join(', ')+') → '+
    (rows?showRows(rows):'値の個数が合わず、実行できません。');
  }),
  '文と値は別々に渡します。１番目の ? に村番号、２番目の ? に最低の束数を結び付けます。',
 ]};
}

export function runHostLoop(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice;
 return {ok:index===1,lines:[
  ...hostTrials.map(([town,minimum])=>{
   const rows=rowsForOrder(town,minimum);
   const {taken,total}=sumOrderRows(rows,index);
   return town+' 村・'+minimum+' 束以上。取得 '+showRows(taken)+'。計算した合計 '+total+
    (taken.length!==rows.length?'。残りの行はまだ読んでいません。':'。');
  }),
  '行がなくなるまで繰り返し、各行の数量を加えます。行が０件なら、初期値の０が合計です。',
  'Python の sqlite3 ではカーソルを for で反復できます。fetchone() を使う場合は、None で終端を判定します。',
 ]};
}

export function runHostFlow(choice){
 if(choice.length!==hostFlowCards.length)return {ok:false,lines:['４つの操作を順に並べましょう。']};
 const expected=[0,1,2,3];
 const mismatch=choice.findIndex((index,step)=>index!==expected[step]);
 if(mismatch!==-1){
  const explain=['先にカーソルを作ります。','行を読む前に問い合わせを実行します。',
   'カーソルを閉じる前に行を読み取ります。','作業を終えたら、カーソルを閉じます。'];
  return {ok:false,lines:[...expected.slice(0,mismatch).map(index=>hostFlowCards[index]),explain[mismatch]]};
 }
 return {ok:true,lines:[
  '通常の処理　取得と集計まで終えてから、finally でカーソルを閉じます。',
  '取得中にエラーが起きた処理　集計を中断し、finally に進んでカーソルを閉じます。',
  'カーソルの解放とデータベース接続の解放は別です。接続を使い終えたら接続も閉じます。',
 ]};
}

export const embeddedTrials=[['A',2],['A',4],['A',6]];
export function embeddedOrder(index,town,minimum){
 return rowsForOrder(index===0?':town':town,index===2?2:minimum);
}

export function runEmbeddedQuery(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice;
 return {ok:index===1,lines:[embeddedCards[index],
  ...embeddedTrials.map(([town,minimum])=>{
   const rows=embeddedOrder(index,town,minimum);
   return town+' 村・'+minimum+' 束以上の依頼 → '+showRows(rows);
  }),
  'C の埋め込み SQL では :town と :minimum が C 側の変数です。引用符を付けると、その文字の並び自体が値になります。',
  'C では前処理した文のカーソルから FETCH し、読み終えたら CLOSE します。Python の例では、ライブラリのメソッドに文と値を渡します。',
 ]};
}

export function runHostCorrelation(choice,answer){
 if(choice.length!==1)return needOne;
 const [index]=choice;
 const {sql,rows}=correlateStock(index),empty=correlateStock(index,true).rows;
 return {ok:index===answer,lines:[
  sql,
  '４束以上がある台帳　'+showRows(rows)+'。空の台帳　'+showRows(empty)+'。',
  '内側の SELECT が外側の村 t.id を参照すると相関します。t.id が IN の左側にだけ出る場合、内側の SELECT は外側を参照しません。',
  '村ごとに EXISTS で調べる式と、先に作った村番号の集合に入るかを調べる式は、この台帳では同じ村を返します。',
 ]};
}
