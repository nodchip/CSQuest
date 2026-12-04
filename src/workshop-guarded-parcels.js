import {changingConditions,measurement} from './workshop-measurements.js';

const scrollRows=Array.from({length:32},(_,i)=>3*i+11);
const receivedPass={start:4,end:11,read:true,write:false,marked:true};
const narrowPass={...receivedPass,start:6,end:9};
const noMark={...receivedPass,marked:false};
const shelfPass={start:0,end:31,read:true,write:true,marked:true};
const canUse=(pass,start,count,action)=>pass.marked&&pass[action]&&start>=pass.start&&start<=pass.end&&count>0&&count<=pass.end-start+1;
const scrollRequests={first:[4,4,'read'],right:[10,2,'read'],past:[11,2,'read'],write:[5,1,'write'],long:[11,9000,'read']};
const requestLabels={first:'4から四つ読む',right:'10から二つ読む',past:'11から二つ読む',write:'5に一つ書く',long:'11から九千読む'};
function requestScroll(pass,id){
  const [start,count,action]=scrollRequests[id];
  const accepted=canUse(pass,start,count,action);
  return [['開こうとした番号',start],['頼んだ数',count],['札の点検',accepted?'許可された':'止めた'],
    ...(accepted&&action==='read'?[['読んだ数',scrollRows.slice(start,start+count).join('、')]]:[])];
}
const fitScroll=measurement('番人の札で、番号4から11までの欄を読むことができます。端から先に出てしまう注文や、数を書き直す注文でも使えるかな。',
  [['request','棚への頼み',{first:requestLabels.first,right:requestLabels.right,past:requestLabels.past,write:requestLabels.write}]],({request})=>
    requestScroll(receivedPass,request),['first','right','past','write'].map(request=>({request})));
const pageScroll=measurement('棚全体を開ける番人と、一部だけ読める札を持った旅人では、同じ棚の前でもできることが違います。頼まれた数が残りより多い場合も調べよう。',
  [['rule','使う札',{shelf:'棚全体を開ける札',pass:'4から11まで読める札'}],['request','棚への頼み',{past:requestLabels.past,long:requestLabels.long}]],({rule,request})=>
    requestScroll(rule==='shelf'?shelfPass:receivedPass,request),[{rule:'shelf',request:'past'},{rule:'pass',request:'past'},{rule:'pass',request:'long'}]);
const passTypes={received:'もらった札のまま',narrow:'6から9だけ見られる札',blank:'番人の印がない札'};
const handPass=measurement('ほかの係には6から9までを見せれば足ります。番人の印がない札と、許す範囲を狭めた札で、8と10の欄を開けられるか調べよう。',
  [['pass','係に渡す札',passTypes],['slot','開く番号',{'8':'8','10':'10'}]],({pass,slot})=>{
    const chosen={received:receivedPass,narrow:narrowPass,blank:noMark}[pass];
    const ok=canUse(chosen,Number(slot),1,'read');
    return [['札で開こうとした番号',slot],['札の点検',ok?'許可された':'止めた'],['見えた数',ok?scrollRows[Number(slot)]:'なし']];
  },[{pass:'received',slot:10},{pass:'narrow',slot:8},{pass:'narrow',slot:10},{pass:'blank',slot:8}]);
const proveScroll=measurement('番人の札で読める場所でも、古い控えを開いたり、探していた欄とは別の欄を開いたりすることがあります。棚が読めたかと、注文の数が得られたかを両方見よう。',
  [['pick','読もうとした欄',{right:'今日の番号8',wrong:'今日の番号9',old:'前の日の番号8'}]],({pick})=>{
    const index=pick==='wrong'?9:8;
    const value=scrollRows[index]+(pick==='old'?4:0);
    return [['札の点検','許可された'],['読んだ数',value],['今日の番号8と照合',value===scrollRows[8]?'一致':'不一致']];
  },[{pick:'right'},{pick:'wrong'},{pick:'old'}]);

const routes={common:'他の組と同じ台',private:'専用の台'};
const profiles={old:[8,false,false],renewed:[9,true,false],ready:[11,true,true],busy:[13,true,true]};
const benchNames={old:'前のままの共用台',renewed:'手入れした共用台',ready:'手入れした専用台',busy:'注文が混んだ専用台'};
const seeSharing=measurement('同じ札の合計は、台を替えても同じかな。式の答えを読んだあと、道具の目録からほかの組と共用する棚も確かめよう。',
  [['route','札を数える台',routes]],({route})=>{
    const out=[1,3,7].reduce((a,b)=>a+b,0);
    return [['数えた答え',out],['台の置き場',route==='common'?'隣の組と同じ作業台':'組ごとに台を割り当てた'],
      ['留め具を用意する棚','両方の台が共用']];
  },[{route:'common'},{route:'private'}]);
const verifyBench=measurement('人に見せない注文を頼む台です。「手入れ済み」「決めた組だけが使う」「百件中九十五件までが十二刻以内」の三つを満たす台を調べよう。',
  [['bench','試す台',benchNames]],({bench})=>{
    const [p95,current,dedicated]=profiles[bench];
    const times=Array.from({length:100},(_,i)=>p95+(i>=95?3:i>=94?0:-1));
    const cutoff=times[Math.ceil(.95*times.length)-1];
    return [['百件のうち九十五件が終わった刻',cutoff],['手入れ',current?'済み':'まだ'],
      ['台の割当て',dedicated?'専用':'共用'],['注文を預けられるか',current&&dedicated&&cutoff<=12?'預けられる':'条件がそろわない']];
  },Object.keys(benchNames).map(bench=>({bench})));
const changedBench=measurement('手入れした台を貸し出したあと、道具の配置が変わることがあります。配置の帳面と同じ注文の終わる刻を見直し、預けた仕事の条件を守れるか確かめよう。',
  [['event','点検のときの状況',{same:'専用のまま',move:'別の組も使う場所へ移した',busy:'専用台に大きな注文が来た'}]],({event})=>{
    const [time,current,dedicated]=profiles[{same:'ready',move:'renewed',busy:'busy'}[event]];
    return [['手入れ',current?'済み':'まだ'],['割当て',dedicated?'専用':'共用'],['予定の時間',time],['もう一度点検',dedicated&&time<=12?'約束を守れる':'預け先を見直す']];
  },[{event:'same'},{event:'move'},{event:'busy'}]);

const proof={origin:'工房の番人',query:'今日の朝の印',config:'承認した部屋の札',revision:3,recipient:'月の部屋'};
const proofLabels={origin:'報告の発行元',query:'今回の照会の印',config:'部屋と道具の記録',revision:'部品の版',recipient:'鍵を受け取る部屋'};
function assessProof(report){
  const failures=Object.keys(proof).filter(field=>field==='revision'?report[field]<proof[field]:report[field]!==proof[field]);
  return [['合わないところ',failures.map(field=>proofLabels[field]).join('、')||'なし'],['鍵の受け渡し',failures.length?'保留':'月の部屋へ渡す']];
}
const proofChanges={good:{},origin:{origin:'別の工房の番人'},query:{query:'昨日の印'},config:{config:'別の部屋の札'},revision:{revision:2},recipient:{recipient:'星の部屋'}};
const modelPart=measurement('部屋に鍵を渡すには、部屋を守る道具と番人の報告がそろう必要があります。部屋が使える状態か、鍵を渡してよい条件がそろったかを別々に見よう。',
  [['case','部屋の状態',{ready:'道具と報告がそろった',paused:'報告は合ったが部屋が閉まっている',unclear:'部屋は開いたが道具を確認していない'}]],({case:state})=>
    [['部屋に入れる',state==='paused'?'いいえ':'はい'],['道具を確認した',state==='unclear'?'いいえ':'はい'],
      ['仕事の状況',state==='ready'?'鍵を用意して仕事を頼める':state==='paused'?'仕事が始まるまで待つ':'証拠がそろうまで鍵を保留']],
  [{case:'ready'},{case:'paused'},{case:'unclear'}]);
const reviewProof=measurement('部屋からの報告を番人の帳面と比べてね。発行元の印、今日の照会、部屋の札、部品の版、鍵を預ける相手まで全部を照合します。',
  [['report','部屋の報告',{good:'全部そろった報告',origin:'発行元が違う報告',query:'昨日の印が付いた報告',config:'部屋の札が違う報告',revision:'古い部品の報告',recipient:'別の部屋を受取先にした報告'}]],({report})=>
    assessProof({...proof,...proofChanges[report]}),Object.keys(proofChanges).map(report=>({report})));
const deliverKey=measurement('番人の確認は合格でした。けれど鍵を手渡す場で名乗ったのが別の部屋なら、渡してよいかな。渡す側も受け取る相手の札を確かめよう。',
  [['room','受け取りに来た人',{right:'月の部屋の係',different:'星の部屋の係'}]],({room})=>
    assessProof({...proof,recipient:room==='right'?'月の部屋':'星の部屋'}),[{room:'right'},{room:'different'}]);
const renewedProof=measurement('道具が別の部屋へ移ったと聞きました。部屋の報告は、前と同じ札で使い続けられるか、移ってからの照会に答えてもらったかを見よう。',
  [['evidence','いま届いた報告',{fresh:'今日の今回の照会に答えた',old:'前の部屋の控えだけ',moved:'今回の印だが登録外の部屋'}]],({evidence})=>
    assessProof({...proof,...(evidence==='old'?proofChanges.query:evidence==='moved'?proofChanges.config:{})}),
  [{evidence:'fresh'},{evidence:'old'},{evidence:'moved'}]);

const approvedRoom={bench:'東の台',machine:'緑印の道具',task:'合計係'};
const protectedFixtures={good:{},room:{bench:'西の台'},tool:{machine:'青印の道具'},role:{task:'控え係'}};
const checkContainer=measurement('隣の台が同じ名前を名乗っています。工房の記録にある台の位置、道具の印、係の札を照らし、記録を渡せる台を探そう。',
  [['report','作業台の報告',{good:'すべて帳面と同じ',room:'台の場所が違う',tool:'道具の印が違う',role:'係の札が違う'}]],({report})=>{
    const changed={...approvedRoom,...protectedFixtures[report]};
    const missing=Object.keys(approvedRoom).filter(name=>approvedRoom[name]!==changed[name]);
    return [['確認した台',changed.bench],['確認した道具',changed.machine],['確認した係',changed.task],['帳面との照合',missing.length?'保留':'引き受けられる']];
  },Object.keys(protectedFixtures).map(report=>({report})));
const smallInputs={good:[4,5,4],type:[4,'空',4],size:[4,5],range:[4,50,4]};
function sumGoodParcel(input){
  const copy=input.slice();
  if(copy.length!==3)return {failure:'札は三枚必要'};
  if(!copy.every(Number.isInteger))return {failure:'数字でない札がある'};
  if(copy.some(value=>value<0||value>10))return {failure:'0から10を超える札がある'};
  return {sum:copy.reduce((a,b)=>a+b,0)};
}
const parcelInput=measurement('三枚の札が入り、一枚に書ける数は0から10までです。工房で確認した写しで計算し、枚数や札の数が合わないときは帳面に残そう。',
  [['input','届いた小包',{good:'4、5、4',type:'4、空欄、4',size:'4、5',range:'4、50、4'}]],({input})=>{
    const inspected=sumGoodParcel(smallInputs[input]);
    return [['工房の答え',inspected.failure??inspected.sum]];
  },Object.keys(smallInputs).map(input=>({input})));
const parcelOutput=measurement('工房の外へ出すのは、係が頼んだ合計です。内訳や帳面を求められた場合や、別の人が同じ頼みをした場合にも返すものを確かめよう。',
  [['request','係が欲しいもの',{sum:'合計',detail:'札の一枚ずつの数',notes:'工房の帳面'}],['who','来た人',{keeper:'合計係',visitor:'見学の人'}]],({request,who})=>{
    const allowed=request==='sum'&&who==='keeper';
    return [['外へ返せるもの',allowed?sumGoodParcel(smallInputs.good).sum:'渡さない']];
  },[{request:'sum',who:'keeper'},{request:'detail',who:'keeper'},{request:'notes',who:'keeper'},{request:'sum',who:'visitor'}]);
const parcelProof=measurement('工房の中の台、札を数える道具、外の返事を預かる人は別々です。一つの許可だけを調べ忘れたとき、どの段階で仕事が止まるか確認してね。',
  [['weakness','点検で足りないもの',{none:'全部確かめた',desk:'工房の台の札が合わない',recipe:'届いた札が数でない',reply:'受取人が合計係ではない'}]],({weakness})=>{
    const trace=[];
    const roomOK=weakness!=='desk';
    trace.push(['台の確認',roomOK?'合った':'保留']);
    if(roomOK){
      const inspected=sumGoodParcel(smallInputs[weakness==='recipe'?'type':'good']);
      trace.push(['中で数えた結果',inspected.failure??inspected.sum]);
      if(!inspected.failure)trace.push(['外へ返す答え',weakness==='reply'?'渡さない':inspected.sum]);
    }
    return trace;
  },['none','desk','recipe','reply'].map(weakness=>({weakness})));

export const workshopGuardedParcels={
  'workshop-measure-the-whole-record-before-moving-it':changingConditions([fitScroll,pageScroll,handPass,proveScroll]),
  'workshop-keep-the-quiet-work-on-a-separate-bench':changingConditions([seeSharing,verifyBench,changedBench]),
  'workshop-check-the-room-before-sending-the-key':changingConditions([modelPart,reviewProof,deliverKey,renewedProof]),
  'workshop-open-only-the-right-parcel-at-the-guarded-bench':changingConditions([checkContainer,parcelInput,parcelOutput,parcelProof]),
};
