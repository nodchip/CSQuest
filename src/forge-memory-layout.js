import {chooseFreeRun,createFreeTrial,freeRuns,freeSpaceStep} from './free-space.js';
import {createStackHeapTrial,stackHeapStep} from './stack-heap.js';

export const imageSectionCards=['命令はコード領域、変更する初期値付きの記録はデータ領域','命令も記録も、関数が呼ばれるたびにスタックに置く','命令も記録も、実行が始まった後にヒープへ書く'];
export const zeroSectionCards=['実行ファイルに最初から値７を保存する','実行開始時に０で用意する領域を使う','呼出しごとに別の値が入るスタックを使う'];
export const lifetimeCards=['呼出し中だけ使うスタック上の場所を返す','ヒープに置くが、返す前に解放する','使う間は別に場所を取った箱を残し、最後に片付ける'];
export const fitCards=['４枠の要求には、入る空きのうち最小のものを使う','４枠の要求には、先頭から入る最初の空きを使う','４枠の要求で、離れた小さな空きを一続きの箱として使う'];
export const frameAllocationCards=['空きが隣り合うまで６単位の仕事を受けない','離れた二つの物理枠に、連続する二つの仮想頁を割り当てる','４単位の物理枠一つに６単位ぶんを詰める'];
export const buddySplitCards=['５枠を頼まれたので16枠の箱をそのまま渡す','同じ大きさの二つに分け、５枠が入る最小の８枠を渡す','５枠ちょうどを切り出し、残り11枠を一箱とする'];
export const buddyMergeCards=['B と C を外すと空いた８枠と使用中の８枠も合わせられる','B と C を外しても、空いた箱は一度も合わせない','B と C を外すと、後ろ半分の８枠が一箱になる'];

const oneCard={ok:false,lines:['試す札を１枚選びましょう。']};
export function forgeImageSections(){
 return [
  {name:'コード（.text）',file:4,space:4,contents:'命令４個',permission:'読取りと実行'},
  {name:'初期値付きデータ（.data）',file:2,space:2,contents:'7・4',permission:'読取りと書込み'},
  {name:'ゼロで始まるデータ（.bss）',file:0,space:2,contents:'0・0',permission:'読取りと書込み'},
 ];
}

export function forgeLifetimes(){
 return ['local','heap'].map(location=>{
  let state=createStackHeapTrial(location);
  for(const action of ['call','create','return'])state=stackHeapStep(state,action);
  const alive=stackHeapStep(state,'judge','live');
  const afterFree=alive?stackHeapStep(alive,'free'):null;
  return {liveAfterReturn:alive!==null,liveAfterFree:afterFree?stackHeapStep(afterFree,'judge','live')!==null:null};
 });
}

export function forgeFits(){
 return ['first','best'].map(policy=>{
  const initial=createFreeTrial(policy);
  const small=chooseFreeRun(initial.cells,4,policy);
  const assigned=freeSpaceStep(initial,'allocate4',small.start);
  const six=chooseFreeRun(assigned.cells,6,policy);
  const recovered=six?null:freeSpaceStep(freeSpaceStep(assigned,'allocate6'),'free4');
  return {small:small.start,six:six?.start??null,free:freeRuns(assigned.cells).map(run=>run.length),
   recovered:recovered?freeRuns(recovered.cells).map(run=>run.length):null};
 });
}

export function forgeFrameLayout(){
 const occupied=[false,true,false,true],width=4,requested=6;
 const pages=Math.ceil(requested/width);
 const frameIds=occupied.flatMap((used,index)=>used?[]:[index]).slice(0,pages);
 return {frameIds,pages,width,unused:pages*width-requested};
}

const buddyActions=[
 ['allocate','A',5],['allocate','B',2],['allocate','C',3],
 ['free','B'],['free','C'],['free','A'],
];
export function forgeBuddyTrace(actions=buddyActions){
 const free=[{start:0,size:16}],used=new Map();
 const priority=(a,b)=>a.size-b.size||a.start-b.start;
 return actions.map(([action,id,requested])=>{
  const splits=[],merges=[];
  if(action==='allocate'){
   const index=free.findIndex(block=>block.size>=requested);
   if(index<0 || used.has(id) || !Number.isInteger(requested) || requested<1)return null;
   const [block]=free.splice(index,1);
   while(block.size/2>=requested){
    block.size/=2;
    const other={start:block.start+block.size,size:block.size};
    free.push(other);
    splits.push({...other});
   }
   used.set(id,{...block,requested});
  }else if(action==='free'){
   const block=used.get(id);
   if(!block)return null;
   used.delete(id);
   let {start,size}=block;
   for(;;){
    const buddy=start^size;
    const index=free.findIndex(block=>block.start===buddy && block.size===size);
    if(index<0)break;
    free.splice(index,1);
    start=Math.min(start,buddy);
    size*=2;
    merges.push({start,size});
   }
   free.push({start,size});
  }else return null;
  free.sort(priority);
  return {id,splits,merges,free:free.map(block=>({...block})),used:Object.fromEntries(used)};
 });
}

export function runForgeImage(choice,expected){
 if(choice.length!==1)return oneCard;
 return {ok:choice[0]===expected,lines:[
  ...forgeImageSections().map(section=>section.name+'。ファイルの中身 '+section.file+' 枠、起動時に使う場所 '+section.space+
   ' 枠。内容 '+section.contents+'。許可 '+section.permission+'。'),
  '最初から決まった命令と値を読み込みます。最初に０が必要な領域は、値の列をファイルに並べず、大きさに合わせて実行時に用意できます。',
 ]};
}

export function runForgeLifetime(choice){
 if(choice.length!==1)return oneCard;
 const [local,heap]=forgeLifetimes();
 return {ok:choice[0]===2,lines:[
  '呼出し中だけ有効なスタックの箱。関数から戻った後は '+(local.liveAfterReturn?'使える':'使えない')+'。',
  '別に置き場を取った箱。戻った後も '+(heap.liveAfterReturn?'使える':'使えない')+'。解放した後は '+(heap.liveAfterFree?'使える':'使えない')+'。',
  '呼び出しに必要な戻り先や一時的な値はスタックに置きます。呼出しが終わっても必要な箱は、確保する期間を別に決められます。',
 ]};
}

export function runForgeFit(choice){
 if(choice.length!==1)return oneCard;
 const [first,best]=forgeFits();
 return {ok:choice[0]===0,lines:[
  '最初の空きを使うと、４枠は先頭 '+first.small+' に入り、空きは '+first.free.join('・')+
   ' 枠に分かれます。合計９枠あっても、続いた６枠はありません。',
  '最小の空きを使うと、４枠は先頭 '+best.small+' に入り、空きは '+best.free.join('・')+
   ' 枠です。６枠は先頭 '+best.six+' に入ります。',
  '最初の４枠を解放すると、隣の空きと合わさり '+first.recovered.join('・')+' 枠になります。',
  '先頭適合は入る場所を見つけた時点で探すのをやめられます。最小適合は、単純な空き一覧なら残りの空きも比べます。要求の順が変わると、有利な方法も変わることがあります。',
 ]};
}

export function runForgeFrames(choice){
 if(choice.length!==1)return oneCard;
 const {frameIds,pages,width,unused}=forgeFrameLayout();
 return {ok:choice[0]===1,lines:[
  '１頁は '+width+' 単位の大きさです。６単位ぶんの領域は '+pages+' 頁を使います。',
  '仮想頁０は物理枠 '+frameIds[0]+'、仮想頁１は離れた物理枠 '+frameIds[1]+'。最後の頁には使わない場所が '+unused+' 単位あります。',
  '物理的に離れた箱を使えるので、大きな連続領域を探さずに済みます。頁単位で渡す分だけ、最後の頁に使わない場所が残る場合があります。',
 ]};
}

export function runForgeBuddySplit(choice){
 if(choice.length!==1)return oneCard;
 const [initial,,charged]=forgeBuddyTrace();
 return {ok:choice[0]===1,lines:[
  '最初の分割で空く片割れは '+initial.splits.map(block=>block.size+' 枠').join('・')+'。A に '+initial.used.A.size+
   ' 枠を渡し、その内側の '+(initial.used.A.size-initial.used.A.requested)+' 枠は使いません。',
  '２枠の B には '+charged.used.B.size+' 枠、３枠の C には '+charged.used.C.size+' 枠を渡しました。',
  'バディ方式は、要求を収められる２の累乗の大きさを使います。小さい箱がなければ、大きい箱を等しく分けます。',
 ]};
}

export function runForgeBuddyMerge(choice){
 if(choice.length!==1)return oneCard;
 const [, , ,freeB,freeC,freeA]=forgeBuddyTrace();
 const report=step=>step.merges.map(({start,size})=>'先頭 '+start+' から '+size+' 枠').join('、');
 return {ok:choice[0]===2,lines:[
  'B を解放。'+report(freeB)+' にまとまります。',
  'C も解放。'+report(freeC)+' にまとまります。A はまだ使用中です。',
  'A も解放すると、'+report(freeA)+' の一箱に戻ります。',
  '同じ分割でできた片割れがどちらも空いたときだけ、その二つを一つの箱に戻せます。',
 ]};
}
