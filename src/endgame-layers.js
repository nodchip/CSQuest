export const layerPlaces={workshop:'工房',sky:'中継塔',archive:'文庫',river:'水辺の村',harbor:'港町',windmill:'風車の里',city:'灯花の街'};
export const layerCases={
 wrap:[{destination:'river',next:'sky'},{destination:'city',next:'harbor'}],
 relay:[{here:'sky',destination:'river',next:'archive'},{here:'harbor',destination:'city',next:'windmill'}],
 route:[{route:['workshop','sky','archive','river']},{route:['harbor','windmill','sky','city']}]
};
export const layerReview=[
 {
  title:'書庫への頼みごとを書く',
  prompt:'文庫は水辺の村へ道の記録を頼みます。注文の札に GET と記録の場所を書くのは、知らせを届ける仕組みのどの役目ですか？',
  choices:{network:'最終届け先から道を選ぶ役',application:'書庫への頼み方を決める役',transport:'届け先にある窓口を選ぶ役'},
  answer:'application',
  explanation:'書庫への頼み方を決める役が、何を頼むかと注文の書き方を決めます。注文札は、次の役が運べる印の列として渡します。'
 },
 {
  title:'記録を渡す窓口へ届ける',
  prompt:'水辺の村には、同じ番地にいくつもの窓口があります。道の記録を頼む窓口に知らせを渡すため、何を添えますか？',
  choices:{link:'次の中継所の印',ip:'最終届け先の番地',port:'届け先の窓口番号'},
  answer:'port',
  explanation:'届け先の窓口を選ぶ役が、番地の中にある窓口を番号で見分けます。届いた印を元の順にそろえて渡すのもこの役の仕事です。'
 },
 {
  title:'違う回線の先へ渡す',
  prompt:'中継所は知らせを受け取り、前の区間で付けた外の札を外しました。次にどの道へ送るかは、何を見て決めますか？',
  choices:{ip:'最終届け先の番地',port:'届け先の窓口番号',path:'書庫の中で記録を見つける道'},
  answer:'ip',
  explanation:'中継所は、最終届け先の番地を見て次に送る区間を選びます。'
 },
 {
  title:'次の区間の札を付ける',
  prompt:'中継所が次の区間には線の道を使うことを決めました。この区間で次の相手へ届けるため、どの札を付け直しますか？',
  choices:{get:'書庫への注文札',frame:'次の中継所へ渡すための外側の包み',tcp:'届け先の窓口番号を書いた添え札'},
  answer:'frame',
  explanation:'中継所は、次の区間で渡す相手の印を付けた、新しい外側の包みを使います。'
 },
 {
  title:'回線を通して送る',
  prompt:'次の区間用の札ができました。0と1の印を電気や光にして道へ流すのは、知らせを届ける仕組みのどの役目ですか？',
  choices:{link:'次の区間の包みを付ける役',network:'最終届け先から道を選ぶ役',physical:'道に光や電気の合図を流す役'},
  answer:'physical',
  explanation:'道へ流す役が0と1の印を光や電気の合図にします。受け取る側は、合図を印の列に戻して、外から順に包みを読みます。'
 },
 {
  title:'上下の組み合わせを変える',
  prompt:'同じ書庫に、一方の道具は線で、もう一方は電波でつながっています。地図を頼む知らせも、名前の番地を尋ねる知らせも、両方の道で運びたいそうです。違う頼み事と違う道を、何が共通につなぎますか？',
  choices:{http:'書庫への注文。名前を尋ねるときも記録を頼む注文にそろえる',ip:'最終届け先の番地。伝言の種類や区間の道が違っても使える',ethernet:'線の道。電波を使う道具も線につなぎ替える'},
  answer:'ip',
  explanation:'最終届け先の番地をそろえると、伝言の種類が違っても区間ごとの道が違っても、同じ届け先を示せます。'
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
