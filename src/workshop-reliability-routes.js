import {changingConditions,measurement} from './workshop-measurements.js';

const decimal=n=>String(Number(n.toFixed(6)));
const sameDuty=measurement('札を運べた回を数えた帳面と、道具が何時間止まらないかを見込む別の帳面があります。どの条件で得た数か読み比べよう。',
 [['book','開く帳面',{count:'同じ届け方での200回',clock:'灯りを保つ時間の見込み'}],
  ['duration','何時間使うか',{short:'10時間',long:'50時間'}]],({book,duration})=>{
  if(book==='count')return [['200回中に届いた数',198],['届いた割合',decimal(198/200)],['分かった範囲','記録した200回']];
  const hours=duration==='short'?10:50;
  return [['止まらずに使う時間',hours],['止まらない見込み',decimal(Math.exp(-0.002*hours))],
   ['見込みを立てた条件','一時間あたりの止まりやすさを同じと仮定']];
 },[{book:'count',duration:'short'},{book:'clock',duration:'short'},{book:'clock',duration:'long'}]);

const linkProbability=measurement('二つの灯りを両方つける仕掛けと、どちらか一つがつけば足りる仕掛けを比べます。共通の火元が止まる場合も入れて見込みを計算しよう。',
 [['require','必要な灯り',{both:'二つとも',either:'どちらか一つ'}],
  ['source','火元の条件',{separate:'別々の火元',shared:'共通の火元も止まることがある'}]],({require,source})=>{
  const lamp= require==='both'?0.99*0.98:1-0.01*0.02;
  const shared=source==='shared'?0.995:1;
  return [['仕掛けが働く見込み',decimal(lamp*shared)],['仮定','二つの灯りは火元が使える時に別々の原因で止まる']];
 },[{require:'both',source:'separate'},{require:'either',source:'separate'},{require:'either',source:'shared'}]);

const compareCopies=measurement('案内の控えがあれば足りる時と、食い違う札から採用する案内を選ぶ時があります。異なる控えを並べ、使える案内が出るか試そう。',
 [['method','案内を選ぶ決まり',{backup:'確認済みで新しい控えが一つあれば使う',agree:'三つのうち同じ知らせが二つあれば使う'}],
  ['records','届いた知らせ',{one:'確認済みの閉門が一通、届かない便が二通',diff:'開通と閉門が一通ずつ、届かない便が一通',quorum:'開通が一通、同じ閉門が二通'}]],({method,records})=>{
  const closed={one:1,diff:0,quorum:2}[records],need=method==='backup'?1:2;
  return [['確認に使える閉門の知らせ',closed],['旅人へ出す札',closed>=need?'閉門を案内する':'確認が取れず、別の窓口へ案内する']];
 },[{method:'backup',records:'one'},{method:'agree',records:'one'},{method:'agree',records:'diff'},{method:'agree',records:'quorum'}]);

const enoughCopy=measurement('離れた三つの台はそれぞれ100回のうち99回働くと見込んでいます。使う台の数と必要な台の数を選び、三つの台を合わせた場合を求めよう。',
 [['bank','使う決まり',{any:'二つのうち一つ必要',most:'三つのうち二つ必要'}],
  ['judge','札を選ぶ係りの状態',{okay:'選ぶ係に知らせが届く',gone:'共通の係に知らせが届かない'}]],({bank,judge})=>{
  const p=0.99;
  const available=bank==='any'?1-(1-p)**2:p**3+3*p**2*(1-p);
  return [['別々の原因で止まるという仮定の見込み',decimal(available)],
   ['今回の札を出せるか',judge==='okay'?'届いた知らせで選べる':'共通の選び手に届かないので止まる']];
 },[{bank:'any',judge:'okay'},{bank:'most',judge:'okay'},{bank:'most',judge:'gone'}]);

const inspectPaths=measurement('案内は東と西の伝令を通って届きます。伝令の出発点と掲示の火元を替え、どこを止めるとどの道に知らせが届くか見よう。',
 [['layout','道の備え',{shared:'東西で原簿と火元を共用',lamp:'原簿は共用、火元を二つにする',both:'原簿と火元を道ごとに用意'}],
  ['outage','止まった所',{west:'西の伝令',records:'西の原簿',light:'西の火元'}]],({layout,outage})=>{
  const impactsEast=(outage==='records'&&layout!=='both')||(outage==='light'&&layout==='shared');
  return [['西の掲示','止まった'],['東の掲示',impactsEast?'止まった':'知らせを受け取れる'],
   ['掲示を出せる道',impactsEast?0:1]];
 },[{layout:'shared',outage:'west'},{layout:'shared',outage:'light'},{layout:'lamp',outage:'light'},
    {layout:'lamp',outage:'records'},{layout:'both',outage:'records'}]);

const stalePaths=measurement('西の札に書いてある案内が間違っています。東に用意した原簿を、西からそのまま写すか、東の番人が別に確かめるか選ぼう。',
 [['source','東の原簿',{copy:'西の原簿の写し',independent:'東の番人が別に確認した原簿'}],
  ['response','東の伝令',{normal:'無事',stopped:'止まっている'}]],({source,response})=>{
  const east=response==='normal';
  return [['東の道に知らせが届くか',east?'届く':'届かない'],['東の知らせで帰りの道を選べるか',
   east?(source==='copy'?'西と同じ誤りが届いた':'別に確かめた案内が届いた'):'案内がない']];
 },[{source:'copy',response:'normal'},{source:'independent',response:'normal'},{source:'independent',response:'stopped'}]);

const samples=[[3,40],[2,100],[3,100],null,[1,100],[0,100]];
function readWatch({min,period}, count) {
 let streak=0, alert=0;
 const rows=[];
 for(const [index,sample] of samples.slice(0,count).entries()){
  if(!sample){streak=0;rows.push(['鐘'+(index+1),'記録が届かず判定できない']);continue;}
  const [errors,total]=sample;
  const enough=total>=Number(min),high=errors*100>total;
  streak=enough&&high?streak+1:0;
  if(streak>=Number(period)&&!alert)alert=index+1;
  rows.push(['鐘'+(index+1),errors+'/'+total+'、'+(!enough?'記録不足':high?'失敗が1%を超えた':'失敗は1%以下')]);
 }
 return [...rows,['最初に知らせたのは',alert?'鐘'+alert:'まだ知らせていない']];
}
const watch=measurement('鐘ごとに、来た札と返せなかった札を数えています。何通から判断して、何回続けて失敗が1%を超えたら係を呼ぶか決めよう。',
 [['min','帳面で必要な札',{40:'40通以上',100:'100通以上'}],['period','何回続けば呼ぶか',{1:'一回',2:'二回続けて'}]],
  choice=>readWatch(choice,3),[{min:'100',period:'1'},{min:'100',period:'2'},{min:'40',period:'2'}]);

const follow=measurement('鐘三で係を呼んだ後、次の記録は届きませんでした。そこまでの帳面と、その後の二回の値もそろった帳面とで、何が分かったか比べよう。',
 [['read','読む記録',{gap:'記録がない鐘四まで',later:'次の二回も残った鐘六まで'}]],({read})=>{
  const seen=read==='gap'?4:6;
  return [...readWatch({min:'100',period:'2'},seen),['今の状況',read==='gap'?'原因も、回復したかも分からない':'二回とも1%以下だった。原因は別に調べる']];
 },[{read:'gap'},{read:'later'}]);

export const workshopReliabilityRoutes={
 'workshop-estimate-reliability-with-observed-rates-and-two-probability-models':changingConditions([sameDuty,linkProbability]),
 'workshop-design-fault-tolerance-for-two-different-route-services':changingConditions([compareCopies,enoughCopy]),
 'workshop-find-a-shared-point-of-failure-before-counting-two-paths-as-independent':changingConditions([inspectPaths,stalePaths]),
 'workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match':changingConditions([watch,follow]),
};
