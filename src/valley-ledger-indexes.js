import {bplusKeys,createBplusTree,findBplus,insertBplus} from './bplus-tree.js';
import {createHashDirectory,findHashDirectory,hashKeys,insertHashDirectory} from './hash-directory.js';

export const treeSplitCards=[
 'あふれた葉を二つに分け、右の葉の最初の鍵を根の案内に写す',
 '30 は根だけに記録し、葉には元の二枚だけを残す',
 '10 を消して、20 と30を同じ葉に残す',
];
export const leafStepsCards=[
 '最初から最後まで、案内頁だけを読む',
 '根から20を探し、葉の隣を示すリンクをたどって50まで読む',
 '20と50を一点ずつ探し、その間の葉は読まない',
];
export const treeDeleteCards=[
 '葉が空なら案内を変えず、空の葉に他の札が来るのを待つ',
 '隣に余分な鍵があれば借りて境目を直す。余分がなければ結合して案内を直す',
 '右の葉から鍵を借りる。右に鍵が1枚しかなくても借りる',
];
export const staticBucketCards=[
 '満杯になった桶の札を新しい札で上書きする',
 '桶番号はそのままにし、満杯の桶につながる追加頁を作る',
 '不同の鍵は同じ桶に入らないので、追加頁は不要',
];
export const growHashCards=[
 '全ての桶を分け、どの桶も同じ個数の札にする',
 '満杯の桶を調べ、案内表と同じ桁数なら案内を倍にして、その桶だけ分ける',
 '既存の案内と桶を変えず、満杯なら2番目の札を消す',
];

function buildTree(keys){
 let tree=createBplusTree();
 const traces=[];
 for(const key of keys){
  const inserted=insertBplus(tree,key);
  tree=inserted.tree;
  traces.push(...inserted.trace);
 }
 return {tree,traces};
}
export function ledgerTreeTrial(){
 const split=buildTree([10,20,30]);
 const full=buildTree(bplusKeys);
 return {split,full,point:findBplus(full.tree,20,20),range:findBplus(full.tree,20,50),last:findBplus(full.tree,50,50)};
}

export function repairLedgerLeaf(canBorrow){
 const left=[],right=canBorrow?[20,30]:[20];
 if(right.length>1){
  left.push(right.shift());
  return {action:'移す',leaves:[left,right],separator:right[0]};
 }
 return {action:'結合',leaves:[[...left,...right]],separator:null};
}

const storedRecords=[[0,'薄荷'],[4,'セージ'],[8,'樹皮'],[1,'野ばら'],[2,'月草'],[3,'茶葉']];
export function staticBucketFile(index){
 const buckets=[[[]],[[]]],pages=[];
 for(const row of storedRecords){
  const bucket=buckets[row[0]%2],last=bucket.at(-1);
  if(last.length<2)last.push(row);
  else if(index===1)bucket.push([row]);
  else if(index===0)last[0]=row;
 }
 for(const page of buckets[0]){
  pages.push(page.map(([key])=>key));
  const row=page.find(([key])=>key===8);
  if(row)return {pages,result:row,stored:buckets.flat(2).map(([key])=>key)};
 }
 return {pages,result:null,stored:buckets.flat(2).map(([key])=>key)};
}

export function dynamicHashIndex(){
 let hash=createHashDirectory();
 const trace=[];
 for(const key of [0,4,8,...hashKeys.filter(key=>![0,4,8].includes(key))]){
  const result=insertHashDirectory(hash,key);
  hash=result.tree;
  trace.push(...result.trace);
 }
 return {hash,trace,exact:findHashDirectory(hash,'eight'),range:findHashDirectory(hash,'range')};
}

export const indexFixture=[[1,'E',12],[2,'W',12],[3,'E',8],[4,'N',11],[5,'W',14],[6,'E',10]];
export const indexDefinitions=[
 ['quantity','village'],
 ['village','quantity'],
 ['village'],
];
export const indexSqlCards=indexDefinitions.map(columns=>'CREATE INDEX delivery_search ON delivery ('+columns.join(', ')+')');

export function ledgerSqlIndex(index,anyVillage){
 const fields=indexDefinitions[index];
 const candidates=indexFixture.filter(([,village,quantity])=>{
  if(fields[0]==='quantity')return quantity>=10;
  if(anyVillage)return true;
  return village==='E'&&(fields.length===1||quantity>=10);
 });
 const rows=candidates.filter(([,village,quantity])=>(anyVillage||village==='E')&&quantity>=10);
 return {sql:indexSqlCards[index],fields,candidates:candidates.map(([id])=>id),rows:rows.map(([id])=>id)};
}

const needOne={ok:false,lines:['試す札を1枚選びましょう。']};
export function runTreeSplit(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,{split}=ledgerTreeTrial();
 const root=split.tree.pages[split.tree.root],leaves=root.children.map(id=>split.tree.pages[id]);
 const point=index===2?'10 を検索できなくなります。':index===1?'30 に対応する葉の項目がありません。':
  '新しい根の境目 '+root.keys.join('・')+'。葉は ［'+leaves.map(leaf=>leaf.keys.join('・')).join('］ → ［')+'］。';
 return {ok:index===0,lines:[
  point,...(index===0?split.traces.slice(-3):[]),
  '案内の境目と葉のキーは役割が違います。案内から進む方向を決め、葉の項目から行を参照します。',
 ]};
}

export function runLeafSteps(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,{full,point,range,last}=ledgerTreeTrial();
 const found=index===1?range.found:index===2?[...point.found,...last.found]:[];
 const pages=index===1?range.pages:index===2?[...point.pages,...last.pages]:range.pages.filter(page=>!full.tree.pages[page].leaf);
 return {ok:index===1,lines:[
  '選んだ方法で読んだ案内・葉の頁　'+pages.join('・')+'。見つかった鍵　'+(found.join('・')||'なし')+'。',
  ...(index===1?range.trace:[]),
  '範囲の最初の鍵を木で探し、あとは隣の葉をつなぐリンクで、順序を保って読みます。',
 ]};
}

export function runTreeDeletion(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,borrow=repairLedgerLeaf(true),merge=repairLedgerLeaf(false);
 return {ok:index===1,lines:[
  index===0?'左の葉が空のままだと、葉に鍵を1枚以上置く決まりを守れません。':
   index===2?'右に鍵20しかないときに借りると、今度は右の葉が空になります。':'どちらの場合も、削除していない鍵を残します。',
  '隣が ［20・30］ なら20を空の葉へ'+borrow.action+'。葉は ［'+borrow.leaves.map(keys=>keys.join('・')).join('］・［')+'］、新しい境目は '+borrow.separator+'。',
  '隣が ［20］ なら空の葉と'+merge.action+'。葉は ［'+merge.leaves[0].join('・')+'］、この2葉だけの根は不要になります。',
 ]};
}

export function runStaticBucket(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,trial=staticBucketFile(index);
 return {ok:index===1,lines:[
  '8番は2で割った余りが0なので、桶0から探します。読んだ頁　'+trial.pages.map(keys=>'［'+keys.join('・')+'］').join(' → ')+'。',
  trial.result?'取得した行　'+trial.result.join('・')+'。':'8番の行は見つかりません。',
  '残っている全ての番号　'+[...trial.stored].sort((a,b)=>a-b).join('・')+'。固定の桶数で満杯のときは、つないだ追加頁にも同じ桶の行を置けます。',
  'ここでは桶に行本体を置くハッシュファイルです。ハッシュ索引なら桶から行本体のページやスロットを参照します。',
 ]};
}

export function runGrowHash(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,{hash,trace,exact,range}=dynamicHashIndex();
 const occupied=Object.values(hash.buckets).map(bucket=>'桶'+bucket.id+' ［'+bucket.keys.join('・')+'］、下'+bucket.depth+'桁').join(' ／ ');
 return {ok:index===1,lines:[
  index===1?'満杯の桶の深さが案内の深さと同じときだけ、案内を倍にします。':'全部の桶の同時分割や、古い札の削除は必要ありません。',
  '振り分けには番号を2進数にしたときの末尾の桁を使います。全体で使う桁数と、各桶で共通する桁数を別々に持ちます。',
  ...trace.filter(line=>line.includes('倍にし')||line.includes('に分け')),
  occupied+'。',
  '8番に一致する検索は '+exact.buckets.length+' 桶、1〜4を探す範囲検索は '+range.buckets.length+' 桶を読みます。',
 ]};
}

export function runLedgerSqlIndex(choice,anyVillage){
 if(choice.length!==1)return needOne;
 const [index]=choice,trial=ledgerSqlIndex(index,anyVillage);
 return {ok:index===(anyVillage?0:1),lines:[
  trial.sql,
  '並べた列　'+trial.fields.join(' → ')+'。この模型で調べた候補　'+trial.candidates.join('・')+'。返る札　'+trial.rows.join('・')+'。',
  anyVillage?'村を指定しない場合、束数を先頭にすると束数の範囲へ直接進めます。':
   '同じ村に絞ってから束数の範囲をたどる場合は、村番号、束数の順に並べます。',
  '実 DB は統計やほかの索引も見て経路を決めます。索引を増やすと、追加や更新の際にその索引も保つ必要があります。',
 ]};
}
