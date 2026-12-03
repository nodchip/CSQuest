import {changingConditions,measurement,orderedInterleavings,playEvents} from './workshop-measurements.js';

const windows={A:'東の窓口',B:'西の窓口'};
const controls={readA:'東の窓口が棚の数を控える',readB:'西の窓口が棚の数を控える',takeA:'東の窓口が取り置く',takeB:'西の窓口が取り置く'};
const kinds={split:'控えてから取り置く方法で試し直す',guarded:'鍵を預けて試し直す',compare:'控えと今の数を照合する方法で試し直す'};
const count=measurement('工房に四個あった留め具に、東と西で一個ずつ入荷します。二人が数を控えてから書く方法と、その場で一個足す方法を試しましょう。入荷を一件ずつ記した場合も見ることができます。',
  [['method','記し方',{split:'数を控えてから書き直す',added:'帳面にその場で一個足す'}],
    ['order','二人の順番',{overlap:'二人が先に控える',serial:'一人ずつ終える'}]],
  ({method,order})=>{
    const actions=order==='overlap'?['readA','readB','takeA','takeB']:['readA','takeA','readB','takeB'];
    const notes={};
    let total=4;
    for(const action of actions){
      const who=action.at(-1);
      if(action.startsWith('read'))notes[who]=total;
      else total=(method==='added'?total:notes[who])+1;
    }
    return [['帳面に残った数',total]];
  },[{method:'split',order:'overlap'},{method:'added',order:'overlap'}]);

const startReservation=(mode,stock=1)=>({mode,stock,notes:{},status:{},owner:null,overlap:false});
function change(s,a){
  if(Object.hasOwn(kinds,a))return {...startReservation(a),note:'棚に留め具を一つ置いて、初めから試せます。'};
  const who=a.at(-1);
  if(['accepted','none'].includes(s.status[who]))return {...s,note:'この窓口はすでに返事を出しました。'};
  if(s.owner&&s.owner!==who)return {...s,note:'別の窓口が台帳を使っています。'};
  if(a.startsWith('read')){
    if(s.stock<=0)return {...s,owner:null,status:{...s.status,[who]:'none'},note:'留め具はもうありません。'};
    return {...s,notes:{...s.notes,[who]:s.stock},owner:s.mode==='guarded'?who:null,
      status:{...s.status,[who]:'seen'},note:windows[who]+'は'+s.stock+'個と控えました。'};
  }
  if(s.status[who]!=='seen')return {...s,note:'取り置く前に今の数を確かめましょう。'};
  if(s.mode==='compare'&&s.notes[who]!==s.stock){
    return {...s,status:{...s.status,[who]:'retry'},overlap:true,note:'控えと棚の数が違います。棚の数を読み直しましょう。'};
  }
  return {...s,stock:s.stock-1,owner:null,status:{...s.status,[who]:'accepted'},
    note:windows[who]+'が一品を取り置きました。'};
}
const countAccepted=s=>Object.values(s.status).filter(status=>status==='accepted').length;
function read(s){
  const names={seen:'控え済み',retry:'読み直しが必要',accepted:'取り置き済み',none:'在庫なし'};
  return [['残り',s.stock<0?'−'+Math.abs(s.stock)+'個':s.stock+'個'],['受け付けた件数',countAccepted(s)+'件'],
    ...Object.entries(windows).map(([who,name])=>[name,names[s.status[who]]??'まだ棚を見ていない'])];
}

const double={
  prompt:'棚には一個。二人が先に数を控え、そのあと一人ずつ取り置くとどうなるか記しましょう。棚を元に戻し、今度は東が取り置いてから西が数を控える順で試してね。',
  controls:{...controls,split:kinds.split},
  start:()=>startReservation('split'),send:change,read,
  checks:{'二人とも同じ数を控え、二件受け付けてしまう':s=>s.stock<0&&countAccepted(s)===2,
    '一人ずつ棚を見て取り置くと一件だけ通る':s=>s.stock===0&&countAccepted(s)===1&&s.status.B==='none'},
};

const repair={
  prompt:'東が棚を見る前に台帳の鍵を預かり、西も棚を見ようとします。東が取り置いて鍵を返してから西が残りを調べましょう。次は、鍵の代わりに控えと今の数を照合します。二人が先に数を控え、東、西の順で取り置きを試し、西は照合できなければ読み直してね。',
  controls:{...controls,guarded:kinds.guarded,compare:kinds.compare},
  start:()=>startReservation('guarded'),send:change,read,
  checks:{'鍵で守ると東だけが取り置く':s=>s.mode==='guarded'&&s.stock===0&&s.status.B==='none'&&countAccepted(s)===1,
    '照合すると西の古い控えが見つかる':s=>s.mode==='compare'&&s.status.B==='retry',
    '読んだ数を更新し、最後は一件だけ通る':s=>s.mode==='compare'&&s.overlap&&s.stock===0&&s.status.B==='none'&&countAccepted(s)===1},
};

const samples=orderedInterleavings(['readA','takeA'],['readB','takeB']);
const verify=measurement('東と西がそれぞれ「数を見る」「取り置く」の順を守って動きます。二人の動きが重なる順番を六通り試します。残り一個で方法を比べたあと、照合してから取り置く方法で、棚が空の場合と二個ある場合も試しましょう。',
  [['method','取り置き方',{split:'控えてから取り置く',compare:'照合してから取り置く'}],
    ['amount','最初の在庫',{one:'一個',zero:'空',two:'二個'}]],
  ({method,amount})=>{
    const stock=({one:1,zero:0,two:2})[amount];
    let failures=0,maximum=0;
    for(const sample of samples){
      let s=startReservation(method,stock);
      for(const action of sample){
        s=change(s,action);
        const who=action.at(-1);
        if(s.status[who]==='retry'){
          s=change(s,'read'+who);
          if(s.status[who]==='seen')s=change(s,'take'+who);
        }
      }
      const n=countAccepted(s);
      maximum=Math.max(maximum,n);
      if(n>stock||s.stock!==stock-n)failures++;
    }
    return [['試した順番',samples.length+'通り'],['約束を破った順番',failures+'通り'],['最も多く取り置いた件数',maximum+'件']];
  },[{method:'split',amount:'one'},...['one','zero','two'].map(amount=>({method:'compare',amount}))]);

const measurements=changingConditions([count,verify]);
const events=playEvents([double,repair]);
const at=i=>i===0||i===3?measurements:events;
const pos=i=>[0,0,1,1][i];

export const workshopLastItem={
  'workshop-reserve-the-last-item-once':{
    prompts:[count.prompt,...events.prompts,verify.prompt],
    start:i=>at(i).start(pos(i)),
    controls:i=>at(i).controls(pos(i)),
    apply:(s,a,i)=>at(i).apply(s,a,pos(i)),
    view:(s,i)=>at(i).view(s,pos(i)),
    complete:(i,s)=>at(i).complete(pos(i),s),
    pending:(i,s)=>at(i).pending(pos(i),s),
  },
};
