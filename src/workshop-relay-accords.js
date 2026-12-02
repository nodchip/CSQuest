import {reports} from './workshop-quiet-relays.js';
import {accept,choose,completed,network,prepare} from './workshop-two-tower-accord.js';
import {playEvents} from './workshop-measurements.js';

const faultNames={stopped:'担当が作業を止めた場合',lost:'返事だけが届かなくなった場合',delayed:'返事が遅れた場合'};
const faults=Object.fromEntries(Object.keys(faultNames).map((key,i)=>[key,reports[i]]));
const watch={
  prompt:'二刻目まで様子を見ても返事が来ません。担当が止まった場合、返事だけが届かない場合、返事が遅れた場合を、同じ時刻まで待って比べよう。遅れた場合は四刻目まで待ってね。',
  controls:{...faultNames,wait:'二刻待つ'},
  start:()=>({fault:'stopped',time:0}),
  send(s,a){return a==='wait'?{...s,time:Math.min(4,s.time+2),note:'二刻待って、受付に返事が届いたか見た。'}:
    {fault:a,time:0,note:'待つときの状況を替えた。'};},
  read:s=>[['待った時間',s.time+'刻'],['受付の返事',faults[s.fault].replies.some(time=>time<=s.time)?'届いた':'まだない']],
  checks:{'担当が止まる場合を二刻待つ':s=>s.fault==='stopped'&&s.time===2,
    '返事だけ届かない場合を二刻待つ':s=>s.fault==='lost'&&s.time===2,
    '遅れた場合を二刻待つ':s=>s.fault==='delayed'&&s.time===2,
    '遅れた返事を四刻目に受け取る':s=>s.fault==='delayed'&&s.time===4},
};
const work={
  prompt:'最初の係は仕事を終え、次の係へ仕上げの知らせを送ります。知らせがまだ届いていない間、届いて次の係が働いている間、仕上げが終わった後で、仕事が残っているか比べよう。',
  controls:{send:'次の係に仕上げを頼む',deliver:'移動中の知らせを届ける',finish:'次の係の仕上げを終える',
    inspect:'作業中の係と移動中の知らせを数える'},
  start:()=>({sent:false,inTransit:false,working:false,finished:false,inspected:false}),
  send(s,a){
    if(a==='inspect')return {...s,inspected:true,note:'二人の作業と移動中の知らせを点検した。'};
    if(a==='send'&&!s.sent)return {...s,sent:true,inTransit:true,inspected:false,note:'次の係へ仕上げの知らせを出した。'};
    if(a==='deliver'&&s.inTransit)return {...s,inTransit:false,working:true,inspected:false,note:'次の係が知らせを読み、仕上げを始めた。'};
    if(a==='finish'&&s.working)return {...s,working:false,finished:true,inspected:false,note:'仕上げを終えた。'};
    return {...s,note:'先の手順を終えてから進もう。'};
  },
  read:s=>[['作業中の係',s.working?'1人':'0人'],['移動中の知らせ',s.inTransit?'1件':'0件'],
    ...(s.inspected?[['仕上げの確認',s.finished?'仕事がすべて終わった':s.inTransit?'知らせがまだ移動中':s.working?'係が作業中':'仕上げの知らせをまだ出していない']]:[])],
  checks:{'知らせが移動中に仕事が残るか調べる':s=>s.inspected&&s.inTransit,
    '次の係が仕事をしているときも調べる':s=>s.inspected&&s.working,
    '知らせも作業も残っていないことを確認する':s=>s.inspected&&s.finished},
};
const keys={
  prompt:'二人はそれぞれ相手が持つ鍵を待っています。今は手を動かしていませんが、仕事は終わったでしょうか。残りを調べてから片方の鍵を譲り、仕事を終えてもう一度見てね。',
  controls:{inspect:'二人の残りの仕事を調べる',give:'片方の係が鍵を譲る',finish:'空いた鍵を渡し、二人の仕事を終える'},
  start:()=>({moved:false,done:false,checked:false}),
  send(s,a){
    if(a==='inspect')return {...s,checked:true,note:'鍵を待つ理由と、残っている仕事を調べた。'};
    if(a==='give')return {...s,moved:true,checked:false,note:'片方の係が鍵を譲り、相手が作業を始められるようになった。'};
    return s.moved?{...s,done:true,checked:false,note:'鍵を順に使い、二人の作業を終えた。'}:
      {...s,note:'互いに鍵を待っているため、どちらの作業も始められない。'};
  },
  read:s=>[['二人の様子',s.done?'二人とも片付けを終えた':s.moved?'順に鍵を使える':'互いの鍵を待つ'],
    ...(s.checked?[['残りの仕事',s.done?'なし':'二人分']]:[])],
  checks:{'鍵を互いに待っていても仕事が残る':s=>s.checked&&!s.moved,
    '鍵を順に使ってから残りの仕事を調べる':s=>s.checked&&s.done},
};
const cancel={
  prompt:'仕上げを取りやめます。中止の知らせを送ったとき、相手が受け取ったとき、相手が片付けて返事を出したときで、受付で何を確認できるか比べよう。',
  controls:{send:'中止の知らせを送る',read:'作業する係に知らせを届ける',tidy:'係が道具を片付け、返事を出す'},
  start:()=>({phase:0}),
  send(s,a){
    const next={send:1,read:2,tidy:3}[a];
    return next===s.phase+1?{phase:next,note:'中止の手順を一つ進めた。'}:{...s,note:'中止の知らせがまだ届いていないか、この手順は済んでいる。'};
  },
  read:s=>[['中止の知らせ',['送る前','移動中','担当が受け取った','片付けが済み、返事が届いた'][s.phase]],
    ['受付で作業の終了を確認',s.phase===3?'できた':'まだできない']],
  checks:{'中止を送った直後は終了の返事がない':s=>s.phase===1,'担当が受け取っただけではまだ返事がない':s=>s.phase===2,
    '片付けを終えた返事を確認する':s=>s.phase===3},
};

const towers={A:'西の塔',B:'中央の塔',C:'東の塔'};
const place=list=>list.map(name=>towers[name]).join('、')||'なし';
const vote={
  prompt:'西と中央の塔に琥珀色を提案します。一つの塔だけが受け取った場合と、両方が受け取った場合で、色を決められるか試そう。',
  controls:{one:'西の塔だけに提案を届ける',two:'西と中央に提案を届ける'},
  start:()=>({signed:null}),
  send(s,a){
    const nodes=network(),replies=prepare(nodes,['A','B'],1),color=choose(replies,'琥珀');
    return {signed:accept(nodes,a==='one'?['A']:['A','B'],1,color),note:'同じ番号の色の札を受け取った塔を数えた。'};
  },
  read:s=>s.signed?[['受け取った塔',place(s.signed)],['色の決定',completed(s.signed.length)]]:[],
  checks:{'一つの塔では決められない':s=>s.signed?.length===1,'二つの塔なら決められる':s=>s.signed?.length===2},
};
function prepared(){
  const nodes=network(),color=choose(prepare(nodes,['A','B'],1),'琥珀');
  accept(nodes,['A','B'],1,color);
  return nodes;
}
const continueVote={
  prompt:'西と中央が琥珀色を受け取りました。西に返事を頼めなくなったので、中央と東に次の番号で尋ねます。前に受け取った色を聞き、新しく青を提案できるか確かめてね。',
  controls:{ask:'中央と東に番号2で尋ねる',offer:'新しい候補を青として、どの色を提案できるか調べる',send:'選んだ色を番号2で届ける'},
  start:()=>({nodes:prepared(),replies:null,color:null,signed:null}),
  send(s,a){
    const nodes=structuredClone(s.nodes);
    if(a==='ask'){
      if(s.replies)return {...s,note:'二つの塔からの返事はもう届いている。'};
      return {...s,nodes,replies:prepare(nodes,['B','C'],2),note:'番号2で返事を頼んだ。'};
    }
    if(!s.replies)return {...s,note:'先に二つの塔から返事をもらおう。'};
    if(a==='offer')return {...s,color:choose(s.replies,'青'),note:'前に受け取った色があるか、返事を見比べた。'};
    if(s.color===null)return {...s,note:'先に返事から、届ける色を選ぼう。'};
    return {...s,nodes,signed:accept(nodes,['B','C'],2,s.color),note:'前の提案と同じ色を番号2で届けた。'};
  },
  read:s=>[...(s.replies?.map(reply=>[towers[reply.name]+'の控え',reply.accepted?.value??'まだ受け取っていない'])??[]),
    ['送れる色',s.color??'まだ調べていない'],...(s.signed?[['受け取った塔',place(s.signed)]]:[])],
  checks:{'中央と東の控えを調べる':s=>s.replies?.length===2,
    '青ではなく前に受け取った琥珀が選ばれる':s=>s.color==='琥珀',
    '琥珀の札を新しい番号で二つの塔へ届ける':s=>s.signed?.length===2&&s.color==='琥珀'},
};

const retries={
  prompt:'中央と東が番号2まで進めたあとで、番号1の古い札が届く場合を試します。次に、番号2でも一つの塔からしか返事が来ない場合を確かめよう。',
  controls:{old:'番号2を約束した中央と東に、番号1の札を届ける',few:'番号2で尋ね、東だけから返事を受け取る',
    enough:'番号2で中央と東から返事を受け取り、札を送る'},
  start:()=>({mode:null,replies:null,signed:null,color:null}),
  send(s,mode){
    const nodes=prepared(),targets=mode==='few'?['C']:['B','C'];
    const replies=prepare(nodes,targets,2),color=choose(replies,'青');
    const signed=mode==='old'?accept(nodes,targets,1,'琥珀'):color===null?[]:accept(nodes,targets,2,color);
    return {mode,replies,signed,color,note:'塔が控えた番号と、返事がそろったかを確かめた。'};
  },
  read:s=>s.replies?[['番号2への返事',place(s.replies.map(r=>r.name))],['札を受け取った塔',place(s.signed)],
    ['結果',s.mode==='old'?'古い番号は受け取らない':s.color===null?'二つ目の返事を待つ':s.color+'で色が決まった']]:[],
  checks:{'番号2を約束した塔が番号1を拒む':s=>s.mode==='old'&&s.signed.length===0,
    '一つの返事からは送る色を決められない':s=>s.mode==='few'&&s.color===null,
    '二つの返事で同じ色を決める':s=>s.mode==='enough'&&s.signed.length===2},
};
const oldNotes={none:[null,null],one:[{ballot:1,value:'琥珀'},null],
  two:[{ballot:1,value:'琥珀'},{ballot:3,value:'赤'}]};
const highest={
  prompt:'次の候補は青です。塔の控え二枚がどちらも空のとき、一枚だけに色があるとき、二枚に異なる番号の色があるときに、何色を送れるか比べよう。',
  controls:{none:'二枚とも色の控えがない返事を見る',one:'番号1の琥珀だけがある返事を見る',
    two:'番号1の琥珀と番号3の赤がある返事を見る'},
  start:()=>({case:null,color:null}),
  send:(s,a)=>({case:a,color:choose(oldNotes[a].map(accepted=>({accepted})),'青'),note:'返事に残る番号と色から、送れる色を確かめた。'}),
  read:s=>s.color?[['塔の控え',oldNotes[s.case].map(item=>item?item.ballot+'番の'+item.value:'色の控えなし').join('、')],
    ['次に送れる色',s.color]]:[],
  checks:{'二枚の控えが空のとき':s=>s.case==='none'&&s.color==='青','一枚に色があるとき':s=>s.case==='one'&&s.color==='琥珀',
    '二枚に異なる番号の色があるとき':s=>s.case==='two'&&s.color==='赤'},
};
export const workshopRelayAccords={
  'workshop-quiet-relays':playEvents([watch,work,keys,cancel]),
  'workshop-two-tower-accord':playEvents([vote,continueVote,retries,highest]),
};
