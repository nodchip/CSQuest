export const layerPlaces={workshop:'工房',sky:'中継塔',archive:'文庫',river:'水辺の村',harbor:'港町',windmill:'風車の里',city:'灯花の街'};
export const layerCases={
 wrap:[{destination:'river',next:'sky'},{destination:'city',next:'harbor'}],
 relay:[{here:'sky',destination:'river',next:'archive'},{here:'harbor',destination:'city',next:'windmill'}],
 route:[{route:['workshop','sky','archive','river']},{route:['harbor','windmill','sky','city']}]
};
export const layerReview=[
 {
  title:'要求を作る',
  prompt:'文庫の端末が水辺の村にあるサーバーへ、HTTP で道の記録を頼みます。GET と記録のパスを決めるのはどの層ですか？',
  choices:{network:'ネットワーク層',application:'アプリケーション層',transport:'トランスポート層'},
  answer:'application',
  explanation:'アプリケーション層の HTTP が要求の意味や形式を定めます。TCP には、その要求をバイト列として渡します。'
 },
 {
  title:'サーバーの窓口へ届ける',
  prompt:'サーバーは同じ IP アドレスで複数のサービスを提供します。HTTP を受け付けている窓口を指定するため、TCP が付ける情報はどれですか？',
  choices:{link:'次の中継器のリンクアドレス',ip:'最終届け先の IP アドレス',port:'宛先のポート番号'},
  answer:'port',
  explanation:'トランスポート層の TCP がポート番号で通信の窓口を区別します。順序がそろったバイト列を受け手に渡すのも TCP の役割です。'
 },
 {
  title:'違う回線の先へ渡す',
  prompt:'中継器にフレームが届き、外側のリンク層の情報を外しました。次にどの回線へ転送するかを決めるために見る情報はどれですか？',
  choices:{ip:'ネットワーク層の宛先 IP アドレス',port:'トランスポート層の宛先ポート番号',path:'アプリケーション層の記録のパス'},
  answer:'ip',
  explanation:'ネットワーク層の IP で最終宛先を表し、中継するルーターは宛先 IP アドレスを元に次の区間を選びます。'
 },
 {
  title:'次の区間の札を付ける',
  prompt:'ルーターが次の区間に有線 LAN を選びました。この区間の次の相手へ送るために、何を付け直しますか？',
  choices:{get:'HTTP の要求',frame:'有線 LAN のリンク層のフレーム',tcp:'TCP のヘッダー'},
  answer:'frame',
  explanation:'データリンク層では、同じ区間でフレームを渡します。ルーターは、その区間の届け先に合わせて IP パケットを新しいフレームで包みます。'
 },
 {
  title:'回線を通して送る',
  prompt:'フレームができました。ビットを電気信号や光などで回線に流し、相手が受け取れるようにするのはどの層ですか？',
  choices:{link:'データリンク層',network:'ネットワーク層',physical:'物理層'},
  answer:'physical',
  explanation:'物理層がビットを伝える信号を扱います。受信側は信号からビットを取り出し、フレーム、IP パケット、TCP のバイト列、HTTP の順に受け渡します。'
 },
 {
  title:'上下の組み合わせを変える',
  prompt:'同じサーバーに、ある端末は有線 LAN、別の端末は無線 LAN でつながっています。HTTP と DNS のように上の層にも違う通信があります。この砂時計型の構成で、両方の回線と上の層の通信をつなぐ共通部分はどれですか？',
  choices:{http:'HTTP。すべての通信を GET にする',ip:'IP。上の通信を、区間ごとに異なる回線で運べる',ethernet:'有線 LAN。無線の端末も同じ種類の回線に替える'},
  answer:'ip',
  explanation:'砂時計型では、共通の IP 層の上で複数の通信を扱い、下では異なるリンク技術を使えます。たとえば上の層の TCP と UDP はどちらも IP を使えます。'
 }
];

export function replayLayers(kind,history){
 if(!Object.hasOwn(layerCases,kind)||!Array.isArray(history))return null;
 const cases=layerCases[kind],review=kind==='route'?layerReview:[];
 let scene=0,inner=null,outer=null,hop=0,finished=false,reviewIndex=0,log=[];
 function reset(){const c=cases[scene];inner=kind==='wrap'?null:kind==='relay'?c.destination:c.route.at(-1);outer=kind==='relay'?c.here:null;hop=0;finished=false;log=[];}
 reset();
 for(const action of history){
  if(typeof action!=='string')return null;
  const c=cases[scene];
  if(!c){
   const step=review[reviewIndex];
   if(!step||action!==`layer:${step.answer}`)return null;
   reviewIndex++;
   continue;
  }
  if(action==='next'&&finished){scene++;if(scene<cases.length)reset();continue;}
  if(finished)return null;
  if(action==='reset'){reset();continue;}
  const m=/^(inner|outer):([a-z]+)$/.exec(action);
  if(m&&Object.hasOwn(layerPlaces,m[2])){
   if(m[1]==='inner'&&kind==='wrap'&&outer===null){inner=m[2];continue;}
   if(m[1]==='outer'&&inner!==null&&(kind!=='relay'||outer===null)){outer=m[2];continue;}
   return null;
  }
  if(action==='remove'&&kind==='relay'&&outer!==null){outer=null;continue;}
  if(action==='check'&&kind==='wrap'&&inner===c.destination&&outer===c.next){finished=true;continue;}
  if(action==='send'&&kind==='relay'&&outer===c.next){log.push(outer);finished=true;continue;}
  if(action==='send'&&kind==='route'&&outer===c.route[hop+1]){hop++;log.push(outer);outer=null;if(hop===c.route.length-1)finished=true;continue;}
  return null;
 }
 return {scene,inner,outer,hop,finished,reviewIndex,done:scene===cases.length&&reviewIndex===review.length,log};
}
