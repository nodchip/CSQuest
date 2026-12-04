export const forgeStationQuests={
 'forge-bits':{region:'forge',title:'灯りの数を合わせよう',short:'灯りの数を合わせる',goal:'三つの灯りで5と3を順に表す',
  reason:'点いた灯りの数を足すと、4と1は5、2と1は3になります。三つの灯りの点け方を変えるだけで、別々の数を示せます。'},
 'forge-cpu':{region:'forge',title:'道具の命令を動かそう',short:'命令の動きを確かめる',goal:'二つの命令を取り出し、読み解き、実行する',
  reason:'命令を取り出して意味を読み、その操作を実行すると、値は0から1に変わります。同じ順で次の命令も動かしたので、値は2になりました。'},
 'forge-memory':{region:'forge',title:'部品の置き場所を直そう',short:'記憶の箱を調べる',goal:'箱Bを読み、値を7に書き直して確かめる',
  reason:'箱の名前Bは同じまま、中に置く値だけを4から7へ替えました。同じ箱をもう一度読むと7が返るので、狙った場所を変えたことが分かります。'},
 'forge-cache':{region:'forge',title:'手元の棚を使おう',short:'手元の棚を使う',goal:'三回の部品の注文に、手元の棚か倉庫から応える',
  reason:'Aは手元にありました。Bを倉庫から取ると手元の棚がBに入れ替わったので、次のBの注文には、もう倉庫へ行かずに応えられました。'},
 'station-fcfs':{region:'station',title:'到着順に荷物を運ぼう',short:'到着順に運ぶ',goal:'先に届いた荷物から三つを送り出す',
  reason:'9時のB、9時10分のC、9時20分のAの順なら、まだ送っていない中でいちばん早く届いた荷物から出発できます。'},
 'station-round':{region:'station',title:'順番に仕事を進めよう',short:'仕事を交代する',goal:'一回ずつ交代して二つの仕事を終える',
  reason:'Aの仕事を残してBにも時間を渡すので、BはAが終わるまで待たずに始められます。もう一巡すると、二つとも必要な二回分を使い終えます。'},
 'station-lock':{region:'station',title:'道具を譲り合おう',short:'道具を譲り合う',goal:'一つの台車を譲り合い、二人の仕事を終える',
  reason:'台車を持つ人が仕事を終えてから返したので、二人が同時に使おうとしませんでした。返した台車は、次の人が使えます。'},
 'station-memory':{region:'station',title:'荷物の場所を決めよう',short:'荷物の場所を決める',goal:'二つの荷物を重ならないよう棚に収める',
  reason:'大きい荷物に隣り合う二枠を使うと、小さい荷物に必要な一枠が残ります。それぞれ違う枠に収まり、荷物は重なりません。'},
};
export const forgeStationIds=Object.keys(forgeStationQuests);
export const forgeStationConverged=completed=>forgeStationIds.every(id=>completed.includes(id));
const bitWeights=[4,2,1],bitTargets=[5,3];
const commandOrder=['fetch','decode','execute','fetch','decode','execute'];
const commandFeedback=[
 '作業台に命令がまだありません。何をする指示か読めるよう、命令を取り出します。',
 '命令は取り出しましたが、何をするかはまだ読み解いていません。先に命令の意味を確かめます。',
 '取り出した命令の意味は分かっています。次の命令を取る前に、今の命令を実行します。',
];
const stationArrival={A:'9時20分',B:'9時',C:'9時10分'};
export function forgeStationReplay(id,history){
 if(!forgeStationIds.includes(id)||!Array.isArray(history)||history.length>100||history.some(a=>typeof a!=='string'))throw new RangeError('依頼の記録を読み込めません。');
 let s={done:false};
 if(id==='forge-bits')s={done:false,bits:[false,false,false],round:0};
 if(id==='forge-cpu')s={done:false,step:0};
 if(id==='forge-memory')s={done:false,step:0};
 if(id==='forge-cache')s={done:false,step:0,cache:'A'};
 if(id==='station-fcfs')s={done:false,order:[]};
 if(id==='station-round')s={done:false,order:[],remaining:{A:2,B:2}};
 if(id==='station-lock')s={done:false,holder:null,worked:{A:false,B:false},finished:{A:false,B:false}};
 if(id==='station-memory')s={done:false,selected:[],occupied:[],round:0};
 for(const a of history){
  if(s.done)throw new RangeError('すでに目標を達成しています。');
  if(id==='forge-bits'){
   if(/^toggle:[0-2]$/.test(a))s.bits[+a.slice(-1)]=!s.bits[+a.slice(-1)];
   else if(a==='check'){
    const sum=s.bits.reduce((n,on,i)=>n+(on?bitWeights[i]:0),0),target=bitTargets[s.round];
    if(sum!==target)throw new RangeError(`点いた灯りを足すと${sum}です。目標の${target}より${Math.abs(target-sum)}${sum<target?'足りません':'多くなっています'}。`);
    s.round++;s.done=s.round===2;s.bits=[false,false,false];
   }
   else throw new RangeError('灯りを選びましょう。');
  }else if(id==='forge-cpu'){
   if(a!==commandOrder[s.step])throw new RangeError(commandFeedback[s.step%3]);
   s.step++;s.done=s.step===commandOrder.length;
  }else if(id==='forge-memory'){
   const order=['read:B','value:7','write:B','read:B'];
   if(a!==order[s.step]){
    const feedback=[
     'まだ箱Bの中身を確認していません。最初に箱Bを読むと、書き換える前の値が分かります。',
     '箱Bの中身は4でした。何を書き込むか決めるため、まず値7を用意します。',
     '値7は用意しましたが、箱Bはまだ4です。箱Bに7を書いてから読み直します。',
     '箱Bに7を書きました。別の箱を開いても、箱Bが変わったかは確認できません。',
    ];
    throw new RangeError(feedback[s.step]);
   }
   s.step++;s.done=s.step===order.length;
  }else if(id==='forge-cache'){
   const requested=['A','B','B'][s.step],expected=requested===s.cache?'cache':'store';
   if(a!==expected)throw new RangeError(requested===s.cache?
    `注文は${requested}で、手元の棚にも${requested}があります。倉庫へ行かず、すぐに取れます。`:
    `注文は${requested}ですが、手元の棚にあるのは${s.cache}です。倉庫から${requested}を取って棚を入れ替えます。`);
   if(a==='store')s.cache=requested;s.step++;s.done=s.step===3;
  }else if(id==='station-fcfs'){
   const next=['B','C','A'][s.order.length];
   if(a!==next)throw new RangeError(Object.hasOwn(stationArrival,a)?
    `荷物${a}の到着は${stationArrival[a]}です。先に届いた荷物${next}（${stationArrival[next]}）がまだ残っています。`:
    'まだ送っていない荷物の到着時刻を比べてください。');
   s.order.push(a);s.done=s.order.length===3;
  }else if(id==='station-round'){
   const next=['A','B','A','B'][s.order.length];
   if(a!==next)throw new RangeError(s.order.length?
    `前の一回は${s.order.at(-1)}が使いました。今度はまだ作業が残っている${next}へ交代します。`:
    '最初の一回はAから始めます。そのあとBへ時間を渡します。');
   s.order.push(a);s.remaining[a]--;s.done=s.order.length===4;
  }else if(id==='station-lock'){
   const match=/^(take|work|release):([AB])$/.exec(a);if(!match)throw new RangeError('仕事と台車の状態を確かめましょう。');const [,action,p]=match;
   if(action==='take'&&s.holder===null&&!s.finished[p])s.holder=p;
   else if(action==='work'&&s.holder===p&&!s.worked[p])s.worked[p]=true;
   else if(action==='release'&&s.holder===p&&s.worked[p]){s.holder=null;s.finished[p]=true;}
   else{
    const reason=s.holder!==null&&s.holder!==p?`台車はいま${s.holder}が使っています。${p}は返されてから借りられます。`:
     s.holder===null?`${p}は台車を持っていません。借りると使う作業を進められます。`:
     s.worked[p]?`${p}の運搬は済んでいます。台車を返すと次の人が使えます。`:
     action==='take'?`台車はいま${p}が使っています。借り直さず、このまま運搬できます。`:
     `${p}は台車を借りました。運搬を終えてから返してください。`;
    throw new RangeError(s.finished[p]?`${p}は仕事を終えて台車を返しました。まだ運搬していない人を選びます。`:reason);
   }
   s.done=s.finished.A&&s.finished.B;
  }else{
   if(/^slot:[0-2]$/.test(a)){const n=+a.slice(-1);if(s.occupied.includes(n))throw new RangeError('そこには荷物が入っています。');s.selected=s.selected.includes(n)?s.selected.filter(x=>x!==n):[...s.selected,n];}
   else if(a==='place'){
    const sorted=[...s.selected].sort();const needed=s.round===0?2:1;
    if(sorted.length!==needed)throw new RangeError(`選んだ空き枠は${sorted.length}枠です。この荷物には${needed}枠が必要です。`);
    if(needed===2&&sorted[1]!==sorted[0]+1)throw new RangeError('選んだ二つの枠の間にすき間があります。大きい荷物を置くには隣り合う二枠が必要です。');
    s.occupied.push(...sorted);s.selected=[];s.round++;s.done=s.round===2;
   }else throw new RangeError('空き場所を選びましょう。');
  }
 }
 return s;
}
export function validForgeStationDrafts(drafts){if(!drafts||typeof drafts!=='object'||Array.isArray(drafts))return false;try{return Object.entries(drafts).every(([id,h])=>{forgeStationReplay(id,h);return true;});}catch{return false;}}
