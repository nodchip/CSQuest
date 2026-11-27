import {bufferPoolStep,createBufferPool} from './buffer-pool.js';
import {heapFileState} from './heap-file.js';

const capacity=64,headerBytes=8,slotBytes=4;
const firstPage=[{id:'P1',size:12,offset:52},{id:'P2',size:9,offset:43},{id:'P3',size:10,offset:33}];
export const pagePartsCards=[
 'ページのヘッダーで空き領域の境界などを記録する',
 'スロットには、行のページ内の位置と長さを記録する',
 '索引には、行の値を置いたページ内の位置だけ残し、スロットは使わない',
 'ページの残りに、長さの異なる行の本体を置く',
];
export const pageRoomCards=[
 '空きの合計が足りるので、そのまま P4 を入れる',
 '行の本体を詰めて空きをつなげ、空いたスロットに P4 を入れる',
 'スロット一覧を捨て、P3 の索引に新しい位置を直接書き直す',
];
export const heapPageCards=[
 '一番目のページに５番を入れ、次は番号順で調べる',
 '空きのある二番目に５番を入れ、８番を消して空いた所に９番を入れる。最後に全ページで３番を探す',
 '３番は三番目のページにあるはずなので、空きや他のページを調べない',
];
export const bufferMoveCards=[
 '３頁目を空いた枠へ読み込む',
 'まだ使っている１頁目を外す',
 '変更がある２頁目を保存先に書き戻す',
 '２頁目を外して枠を空ける',
];
const bufferMoves=['load3','evict1','write2','evict2'];
export const bufferPolicyCards=[
 '一番古い A を、まだ使われていても外す',
 '使われていない候補の中で最も古い B を書き戻し、外す',
 '変更済みの頁は候補から外し、読み取ったばかりの C を外す',
];
export const storageChoiceCards=[
 '追記にヒープ、番号一致の検索にハッシュ索引、番号の範囲の検索に順序のある木の索引',
 '追記に木の索引、番号一致に全走査、範囲だけにハッシュ索引',
 'どの作業にも番号で整列した表を用い、頁を毎回読み直す',
];

function pageSpace(slots){
 const directory=headerBytes+slots.length*slotBytes;
 const occupied=slots.filter(Boolean);
 const continuous=Math.min(capacity,...occupied.map(row=>row.offset))-directory;
 return {continuous,total:capacity-directory-occupied.reduce((sum,row)=>sum+row.size,0)};
}
export function slottedPageTrial(pack){
 const slots=firstPage.map(record=>({...record}));
 slots[1]=null;
 const deleted=pageSpace(slots);
 if(pack){
  let offset=capacity;
  for(const row of slots)if(row){
   offset-=row.size;
   row.offset=offset;
  }
 }
 const before=pageSpace(slots),size=18;
 const inserted=before.continuous>=size;
 if(inserted)slots[1]={id:'P4',size,offset:headerBytes+slots.length*slotBytes+before.continuous-size};
 return {slots,deleted,before,inserted,after:pageSpace(slots)};
}

const layoutPages=[[9,2],[12,5],[3,7],[15,16],[21,11],[17,20],[22,25],[13,18]];
const sortedKeys=layoutPages.flat().sort((a,b)=>a-b);
const sortedPages=layoutPages.map((_,i)=>sortedKeys.slice(2*i,2*i+2));
export function compareLedgerAccess(kind,from,to=from){
 const range=value=>value>=from&&value<=to;
 const all=layoutPages.flat();
 if(kind==='heap')return {index:0,data:layoutPages.length,rows:all.filter(range).sort((a,b)=>a-b)};
 if(kind==='hash'){
  if(from===to){
   const bucket=all.filter(value=>value%4===from%4);
   const rows=bucket.filter(range);
   return {index:1,data:new Set(rows.map(value=>layoutPages.findIndex(page=>page.includes(value)))).size,rows};
  }
  const fallback=compareLedgerAccess('heap',from,to);
  return {...fallback,fallback:true};
 }
 const leaves=sortedPages.filter(page=>page.at(-1)>=from&&page[0]<=to);
 const rows=leaves.flat().filter(range);
 return {index:1+Math.max(1,leaves.length),data:new Set(rows.map(value=>layoutPages.findIndex(page=>page.includes(value)))).size,rows};
}

export function bufferMovement(choice){
 let state=createBufferPool();
 const logs=[];
 for(const index of choice){
  state=bufferPoolStep(state,bufferMoves[index]);
  logs.push(state.message);
 }
 return {state,logs};
}

export function bufferEviction(index){
 const frames=[{id:'A',pins:2,dirty:false},{id:'B',pins:0,dirty:true},{id:'C',pins:0,dirty:false}];
 frames[0].pins--;
 const eligible=frames.filter(frame=>frame.pins===0);
 const chosen=[frames[0],eligible[0],eligible.at(-1)][index];
 const evicted=chosen.pins===0;
 return {remainingPins:frames[0].pins,evicted:evicted?chosen.id:null,writeback:evicted&&chosen.dirty,
  frames:evicted?[...frames.filter(frame=>frame!==chosen).map(frame=>frame.id),'D']:frames.map(frame=>frame.id)};
}

const needOne={ok:false,lines:['試す札を１枚選びましょう。']};
export function runPageParts(choice){
 return {ok:choice.length===3&&[0,1,3].every(index=>choice.includes(index)),lines:[
  '１頁は '+capacity+' バイト。ヘッダー '+headerBytes+' バイト、スロット１個 '+slotBytes+' バイトを使う模型です。',
  ...firstPage.map(({id,size,offset},i)=>'スロット '+(i+1)+' → '+id+' の位置 '+offset+'、長さ '+size+' バイト。'),
  'この配置では、索引からページ番号とスロット番号を使って行にたどり着きます。行を移動した場合はスロットの位置を更新します。',
 ]};
}

export function runPageRoom(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,trial=slottedPageTrial(index===1);
 return {ok:trial.inserted,lines:[
  'P2 を外すと空きは合計 '+trial.deleted.total+' バイトですが、連続した空きは '+trial.deleted.continuous+' バイトです。',
  '選んだ手順で、追加前の連続した空きは '+trial.before.continuous+' バイト。'+
   (trial.inserted?'P4（18バイト）をスロット２に入れました。空きは '+trial.after.continuous+' バイト。':'P4（18バイト）を追加できません。'),
  'P3 の位置は '+trial.slots[2].offset+'、スロット３はそのままです。ページ番号とスロット３で参照を続けられます。',
  ...(index===2?['スロットの一覧を外すと、ページ番号とスロット番号で参照できなくなります。']:[]),
 ]};
}

export function runHeapPage(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice;
 const moves=[{type:'insert',page:1},{type:'delete',page:0},{type:'insert',page:0}];
 if(index===0)return {ok:false,lines:['一番目の頁には８番と２番があり、空きがないので、５番を追加できません。']};
 if(index===2)return {ok:false,lines:['３番は今回たまたま三番目で見つかります。番号順の決まりがないので、一般には一頁だけを読んでも全件を見つけたか分かりません。']};
 const trial=heapFileState([...moves,...[0,1,2].map(page=>({type:'scan',page}))]);
 return {ok:trial.stage===4,lines:[
  '追加と削除のあとの配置　'+trial.pages.map((page,i)=>(i+1)+'頁 ［'+page.join('・')+'］').join(' ／ ')+'。',
  '読んだ頁　'+trial.scanned.map(page=>page+1).join('・')+'。３番は '+(trial.found[0].page+1)+' 頁目で見つかりました。',
  'ヒープファイルは、番号順に並べる条件がありません。頁ごとの空き情報を使って追加し、索引がなければ条件に合う行を全頁から探せます。',
 ]};
}

export function runBufferMove(choice){
 const {state,logs}=bufferMovement(choice);
 const ordered=choice.length===3&&[2,3,0].every((index,step)=>choice[step]===index);
 return {ok:ordered&&state.loaded,lines:[...logs,
  'メモリ上の枠には保存先から読んだ頁を置きます。使用中の頁を外さず、変更済みの頁は書き戻してから取り替えます。',
 ]};
}

export function runBufferPolicy(choice){
 if(choice.length!==1)return needOne;
 const [index]=choice,trial=bufferEviction(index);
 return {ok:index===1,lines:[
  'A を使っていた２組のうち、１組だけが使用を終えました。A を使う残りの組は '+trial.remainingPins+' です。',
  trial.evicted?trial.evicted+' を外し、D を読み込みました。'+(trial.writeback?'外す前に変更を保存先に書き戻しました。':'書き戻しは不要でした。'):
   'A はまだ使用中なので外せず、D を読み込めません。',
  '枠にある頁　'+trial.frames.join('・')+'。LRU は、外せる頁の中で最も長く使っていない頁を選びます。',
  '頁を読み直すときは、頁番号からメモリの枠を探します。残っていれば保存先からの再読を省けます。',
 ]};
}

export function runStorageChoice(choice){
 if(choice.length!==1)return needOne;
 const exact=compareLedgerAccess('hash',7),range=compareLedgerAccess('tree',5,9),heap=compareLedgerAccess('heap',5,9),hashRange=compareLedgerAccess('hash',5,9),wide=compareLedgerAccess('tree',2,25);
 return {ok:choice[0]===0,lines:[
  '順不同の記録を加えるとき、ヒープなら空きがある頁に保存できます。名簿の番号順に整える必要がありません。',
  'この模型で７番に一致する行をハッシュ索引で取ると、索引 '+exact.index+' 頁と本体 '+exact.data+' 頁を読みます。',
  '５〜９の範囲を木の索引で探すと、索引 '+range.index+' 頁・本体 '+range.data+' 頁を読んで '+range.rows.join('・')+' を返します。',
  'ハッシュ索引で範囲は直接引けないため、模型では全走査に戻り、本体 '+hashRange.data+' 頁を読みました。',
  '全ての番号を返す広い範囲では、木を経由すると '+(wide.index+wide.data)+' 頁、全走査では '+heap.data+' 頁です。読む範囲によっては索引を経由する方が手間が増えます。',
 ]};
}
