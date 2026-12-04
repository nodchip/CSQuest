import {changingConditions,measurement} from './workshop-measurements.js';

const room=['start','混む前に出した知らせの数',{'8':'8通','12':'12通'}];
const events=['event','橋で起きたこと',{repeat:'同じ受け取り札が三度戻る',timeout:'同じ札が三度戻る前に刻限が来る',received:'残り全部の受け取り札が戻る'}];
function recover(kind,start,event){
 const threshold=Math.max(2,Math.floor(Number(start)/2));
 if(event==='timeout'||kind==='slow')return [['次に出せる枠','1通'],['増やし方が変わる目印',threshold+'通']];
 if(event==='received')return [['次に出せる枠',threshold+'通'],['待っていた知らせ','全て届いた']];
 return [['次に出せる枠',(threshold+3)+'通'],['待っていた知らせ','先に一通送り直す']];
}
const shrink=measurement('橋を渡る知らせが一通なくなり、同じ受け取り札が三度戻りました。知らせを送り直し、次は一通から増やすやり方です。混む前の便の数を替えて、増やし方を替える目印を調べよう。',
 [room],({start})=>recover('slow',start,'repeat'),[{start:'8'},{start:'12'}]);
const halfway=measurement('別のやり方では、送り直したあとの枠を少し残します。同じ受け取り札が三度戻った直後と、待っていた知らせが全部届いたあとの枠を比べよう。',
 [room,['event',events[1],{repeat:events[2].repeat,received:events[2].received}]],
 ({start,event})=>recover('recover',start,event),[{start:'12',event:'repeat'},{start:'12',event:'received'},{start:'8',event:'received'}]);
const clock=measurement('同じやり方でも、受け取り札が三度返る前に刻限が来た日は、扱いが変わります。先に届く知らせを切り替えて比べよう。',
 [['event',events[1],{repeat:events[2].repeat,timeout:events[2].timeout}]],
 ({event})=>recover('recover',12,event),[{event:'repeat'},{event:'timeout'}]);
const wait=measurement('橋が空いていると12通の知らせと返事が100拍で届きます。今日の往復時間を変えて、橋で何通ほどが順番を待っているかを見よう。目安の3通を超えたら、次は枠を一通減らします。',
 [['beat','今日の往復に掛かった時間',{'120':'120拍','150':'150拍'}]],({beat})=>{
  const queued=12*(1-100/Number(beat));
  return [['順番を待つ通数の見当',Number(queued.toFixed(1))+'通'],['次に出せる枠',(queued>3?11:12)+'通']];
 },[{beat:'120'},{beat:'150'}]);
const shape=measurement('混む前は12通の枠でした。時がたつほど枠を増やしますが、前と同じ12通の近くはゆっくりにします。記録の前のほう、中ほど、後のほうで、枠の増え方を比べよう。',
 [['span','見る記録',{'0':'はじめの一刻','1':'12通に戻る前','2':'12通に戻ったあと','3':'最後の一刻'}]],({span})=>{
  const time=Number(span),target=t=>12+0.4*(t-2)**3;
  return [['始めの枠の目安',Number(target(time).toFixed(1))+'通'],['終わりの枠の目安',Number(target(time+1).toFixed(1))+'通'],
   ['一刻で増えた分',Number((target(time+1)-target(time)).toFixed(1))+'通']];
 },[{span:'0'},{span:'1'},{span:'2'},{span:'3'}]);
const quotas=['quota','一刻ごとに出す数',{'3':'3通','8':'8通'}];
const paths=['lane','渡る橋',{wide:'広い橋',narrow:'狭い橋'}];
function traverse({quota,lane}){
 const capacity=lane==='wide'?6:4;
 const line=[],times=[];
 for(let hour=0;hour<5;hour++){
  for(let letter=0;letter<Number(quota);letter++)line.push(hour);
  times.push(...line.splice(0,capacity).map(start=>100+(hour-start)*25));
 }
 times.sort((a,b)=>a-b);
 const median=(times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2;
 return {delivered:times.length,queued:line.length,median};
}
const readings=conditions=>{
 const {delivered,queued,median}=traverse(conditions);
 return [['五刻で届いた数',delivered+'通'],['まだ順番を待つ数',queued+'通'],['届いた便の往復時間の真ん中',median+'拍']];
};
const benchmark=measurement('二つの橋に、同じ数の知らせを五刻送り続けよう。届いた数だけでなく、返事を待つ長さと、道に残った知らせも調べます。送り出す数を変えるなら、同じ橋で比べよう。',
 [quotas,paths],readings,[{quota:'8',lane:'wide'},{quota:'8',lane:'narrow'},{quota:'3',lane:'narrow'}]);
const handoff=measurement('狭い橋で、返事に掛かる時間の真ん中を110拍までに抑えたいそうです。同じ橋で、一刻に3通出す日と8通出す日の数を比べ、どちらが条件を満たすか調べよう。',
 [quotas],({quota})=>{
  const conditions={quota,lane:'narrow'};
  return [...readings(conditions),['110拍までに収まるか',traverse(conditions).median<=110?'収まる':'超える']];
 },[{quota:'3'},{quota:'8'}]);

export const towerWindowPlay=changingConditions([shrink,halfway,clock,wait,shape,benchmark,handoff]);
