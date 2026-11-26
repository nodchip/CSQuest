export const stockRows=[['S1','A','mint',5],['S2','A','sage',2],['S3','B','mint',3]];
export const stockTowns=['A','B'];

export const schemaCards=[
 'id TEXT NOT NULL PRIMARY KEY',
 'town_id TEXT NOT NULL REFERENCES town(id)',
 'herb TEXT NOT NULL',
 'quantity INTEGER NOT NULL CHECK (quantity >= 0)',
 'UNIQUE (town_id, herb)',
 'UNIQUE (herb)',
];
const baseColumns=['id TEXT','town_id TEXT','herb TEXT','quantity INTEGER'];
const requiredSchema=[0,1,2,3,4];
const sqlInsert="INSERT INTO stock VALUES";
const sqlDelete="DELETE FROM stock WHERE id = 'S2'";
const rowValues=row=>row.map(value=>typeof value==='string'?"'"+value+"'":String(value??'NULL')).join(', ');
const describeRow=row=>row.map(value=>value??'NULL').join('・');
const describeRows=rows=>rows.length?rows.map(describeRow).join(' ／ '):'なし';

const schemaProbes=[
 {name:'０束の新しい札',row:['S4','B','sage',0]},
 {name:'札番号が NULL',row:[null,'B','sage',4]},
 {name:'札番号が重複',row:['S2','B','sage',4]},
 {name:'存在しない村',row:['S4','C','sage',4]},
 {name:'薬草が NULL',row:['S4','B',null,4]},
 {name:'束数が NULL',row:['S4','B','sage',null]},
 {name:'束数が負',row:['S4','B','sage',-1]},
 {name:'同じ村と薬草の組が重複',row:['S4','A','mint',4]},
];

export const stockInsertRows=[['S4','B','mint',4],['S4','B','sage',0],['S4','C','sage',4]];
export const stockInsertCards=stockInsertRows.map(row=>sqlInsert+' ('+rowValues(row)+')');
export const stockUpdateCards=[
 "UPDATE stock SET quantity = quantity + 2 WHERE town_id = 'A'",
 'UPDATE stock SET quantity = quantity + 2',
 "UPDATE stock SET quantity = quantity + 2 WHERE id = 'S2'",
];
export const conditionCards=[
 "UPDATE stock SET quantity = quantity - 4 WHERE id = 'S1'",
 "UPDATE stock SET quantity = quantity - 4 WHERE id = 'S2'",
 'UPDATE stock SET quantity = quantity - 4',
];
const afterQuantity='AFTER UPDATE OF quantity ON stock WHEN OLD.quantity != NEW.quantity';
const quantityTrigger=(event,after)=>event+' BEGIN INSERT INTO quantity_log VALUES (OLD.id, OLD.quantity, '+after+'); END';
export const quantityTriggerCards=[
 quantityTrigger('AFTER UPDATE ON stock','NEW.quantity'),
 quantityTrigger(afterQuantity,'NEW.quantity'),
 quantityTrigger('AFTER DELETE ON stock','OLD.quantity'),
 quantityTrigger(afterQuantity,'OLD.quantity'),
];
const archiveTrigger=(event,id,quantity)=>event+' BEGIN INSERT INTO archived_stock VALUES ('+id+', '+quantity+'); END';
export const deleteTriggerCards=[
 archiveTrigger('AFTER DELETE ON stock','OLD.id','OLD.quantity'),
 archiveTrigger('AFTER INSERT ON stock','NEW.id','NEW.quantity'),
 archiveTrigger('AFTER UPDATE OF quantity ON stock','OLD.id','OLD.quantity'),
 archiveTrigger('AFTER DELETE ON stock','OLD.id','0'),
];

function describeError(row,choice){
 const [id,town,herb,quantity]=row;
 if(choice.includes(0)&&(id===null||stockRows.some(record=>record[0]===id)))return '札番号';
 if(choice.includes(1)&&!stockTowns.includes(town))return '村の参照';
 if(choice.includes(2)&&herb===null)return '薬草名';
 if(choice.includes(3)&&(quantity===null||quantity<0))return '束数';
 if(choice.includes(4)&&stockRows.some(record=>record[1]===town&&record[2]===herb))return '村と薬草の組';
 if(choice.includes(5)&&herb!==null&&stockRows.some(record=>record[2]===herb))return '薬草名の一意性';
 return '';
}

export function buildStockSchema(choice){
 const columns=baseColumns.map((column,index)=>choice.includes(index)?schemaCards[index]:column);
 return 'CREATE TABLE stock ('+[...columns,...[4,5].filter(index=>choice.includes(index)).map(index=>schemaCards[index])].join(', ')+') STRICT';
}

export function probeStockSchema(choice){
 // These two legitimate rows intentionally repeat a herb in different towns.
 if(choice.includes(5))return {setup:false,probes:[]};
 return {setup:true,probes:schemaProbes.map(({name,row})=>{
  const error=describeError(row,choice);
  return {name,sql:sqlInsert+' ('+rowValues(row)+')',error};
 })};
}

export function stockInsert(index){
 const row=stockInsertRows[index],error=describeError(row,requiredSchema);
 return {sql:stockInsertCards[index],error,rows:error?stockRows:[...stockRows,row]};
}

export function stockUpdate(index,subtract=false){
 const matches=[
  row=>row[1]==='A',
  ()=>true,
  row=>row[0]==='S2',
 ];
 const repairs=[
  row=>row[0]==='S1',
  row=>row[0]==='S2',
  ()=>true,
 ];
 const changes=stockRows.map(row=>(subtract?repairs:matches)[index](row)?
  [row[0],row[1],row[2],row[3]+(subtract?-4:2)]:row);
 const error=changes.some(row=>row[3]<0)?'束数':'';
 return {sql:(subtract?conditionCards:stockUpdateCards)[index],error,rows:error?stockRows:changes};
}

const quantityUpdates=[
 "UPDATE stock SET quantity = quantity + 2 WHERE id = 'S2'",
 "UPDATE stock SET quantity = quantity WHERE id = 'S2'",
 "UPDATE stock SET herb = 'rosemary' WHERE id = 'S2'",
 "UPDATE stock SET quantity = -1 WHERE id = 'S2'",
];

export function stockQuantityTrigger(index){
 return {
  sql:'CREATE TRIGGER log_quantity '+quantityTriggerCards[index],
  trials:quantityUpdates.map((sql,i)=>{
   const fires=index!==2&&(i===0||index===0&&i!==3);
   return {sql,log:fires?[['S2',2,i===0&&index!==3?4:2]]:[]};
  }),
 };
}

export function stockDeleteTrigger(index){
 const log=index===0?[['S2',2]]:index===3?[['S2',0]]:[];
 return {
  sql:'CREATE TRIGGER archive_stock '+deleteTriggerCards[index],trials:[{sql:sqlDelete,log}],
  rows:stockRows.filter(row=>row[0]!=='S2'),
 };
}

export function runSchemaCards(choice){
 const outcome=probeStockSchema(choice);
 const passed=choice.length===requiredSchema.length&&requiredSchema.every(index=>choice.includes(index));
 return {ok:passed,lines:[
  buildStockSchema(choice),
  ...(outcome.setup?outcome.probes.map(({name,error})=>name+' → '+(error?'拒否（'+error+'）':'保存')):
   ['元の札を取り込めません。同じ薬草を異なる村で扱う２行が、薬草名の UNIQUE に違反します。']),
  '札番号は主キー、村番号は外部キーです。必須欄に NOT NULL、束数に CHECK を付け、村番号と薬草名の組を UNIQUE にします。',
  'SQLite の CHECK だけでは NULL を防げません。束数の未記入も防ぐため、NOT NULL を併用します。',
 ]};
}

const needOne=['試す札を１枚選びましょう。'];
function reportChange(result,ok,notes){
 return {ok,lines:[result.sql,result.error?'変更できません（'+result.error+'）。元の札を保持しました。':'変更を受け付けました。',
  '残った札　'+describeRows(result.rows),...notes]};
}

export function runStockInsert(choice){
 if(choice.length!==1)return {ok:false,lines:needOne};
 return reportChange(stockInsert(choice[0]),choice[0]===1,[
  'INSERT は新しい行を作ります。S4 は新しい札番号でも、存在する村と、村ごとの薬草の重複を確認します。',
 ]);
}

export function runStockUpdate(choice){
 if(choice.length!==1)return {ok:false,lines:needOne};
 return reportChange(stockUpdate(choice[0]),choice[0]===2,[
  'UPDATE の SET 句で新しい値を指定し、WHERE 句で既存の対象行を絞ります。WHERE がなければ全行が対象です。',
 ]);
}

export function runStockCondition(choice){
 if(choice.length!==1)return {ok:false,lines:needOne};
 return reportChange(stockUpdate(choice[0],true),choice[0]===0,[
  'この台帳では、どれか１行で束数の条件に違反すると、その UPDATE 文で途中まで行った変更も取り消します。',
 ]);
}

export function runStockQuantityTrigger(choice){
 if(choice.length!==1)return {ok:false,lines:needOne};
 const {sql,trials}=stockQuantityTrigger(choice[0]);
 const cases=['束数を２から４に変更','束数に元の値を代入','薬草名だけ変更','束数をマイナス１に変更（拒否）'];
 return {ok:choice[0]===1,lines:[sql,...trials.map(({log},i)=>cases[i]+'。記録　'+describeRows(log)),
  '量が変わったときだけ記録します。UPDATE OF は変更文の SET 句にその列があるかを見ます。WHEN で実際に値が変わったことを確かめます。',
 ]};
}

export function runStockDeleteTrigger(choice){
 if(choice.length!==1)return {ok:false,lines:needOne};
 const {sql,trials,rows}=stockDeleteTrigger(choice[0]);
 return {ok:choice[0]===0,lines:[sql,trials[0].sql,'保管箱　'+describeRows(trials[0].log),
  '残った札　'+describeRows(rows),'AFTER DELETE は削除した後に動きます。削除された行の値は OLD から読み取れます。',
 ]};
}
