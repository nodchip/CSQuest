import {endToEndReplay,endToEndStep} from './end-to-end.js';
import {replayRetryEffect} from './endgame-retry-effect.js';
import {createMirrorTrial,stepMirror,mirrorTrialComplete} from './mirror-recovery.js';
import {createReplica,replicaStep} from './replica-lag.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);
function stages(scenes){
  return {
    prompts:scenes.map(scene=>scene.prompts[0]),
    start:i=>scenes[i].start(0),controls:i=>scenes[i].controls(0),
    apply:(state,action,i)=>scenes[i].apply(state,action,0),view:(state,i)=>scenes[i].view(state,0),
    complete:(i,state)=>scenes[i].complete(0,state),pending:(i,state)=>scenes[i].pending(0,state),
  };
}

const routes={
  data:['send','hop','hop','hop'],
  ack:['send','hop','hop','hop','hop','hop','hop'],
};
function letterRead(state){
  return [['送った手紙',state.attempt+'通'],['村に着いた手紙',state.arrivals+'通'],['渡した注文',state.delivered+'件'],
    ['送り手の確認',state.acknowledged?'返事が届いた':'返事なし']];
}
const letters=stages([
  condition(measurement('注文の手紙だけが消えた場合と、村が返した返事だけが消えた場合を試そう。こちらに返事が来ているかと、村で渡した注文の数を比べてね。',
    [['lost','途中で消えたもの',{data:'注文の手紙',ack:'村からの返事'}]],
    ({lost})=>letterRead(endToEndReplay(lost,routes[lost])),[{lost:'data'},{lost:'ack'}])),
  event({
    prompt:'同じ番号をつけた注文を村へ送ります。一つずつ道を進めると、注文は届き、返事が最後の道で消えます。ここで記録して、返事を待つ時間が過ぎたら同じ番号で送り直そう。',
    controls:{send:'番号を変えずに手紙を出す',hop:'手紙か返事を次の道へ進める',timeout:'返事を待つ時間を終える',reset:'初めから試す'},
    start:()=>({history:[]}),
    send(state,action){
      if(action==='reset')return {history:[],note:'手紙を出す前に戻った。'};
      const next=endToEndStep('ack',state.history,action);
      return {history:next.history,note:next.ok?'手紙と返事の様子を見た。':'手紙が届くか、返事を待ち終えるまで順に進めよう。'};
    },
    read:s=>{
      const trial=endToEndReplay('ack',s.history);
      const parcel=trial.packet;
      const location=['こちらの村','一つ目の塔','二つ目の塔','向こうの村'];
      return [...letterRead(trial),['旅の途中',parcel?(parcel.kind==='data'?'注文':'返事')+'は'+location[parcel.at]:'道を進む手紙はない']];
    },
    checks:{
      '注文は一件渡され、返事が途中で消える':s=>{
        const trial=endToEndReplay('ack',s.history);
        return trial.attempt===1&&trial.dropped&&trial.delivered===1;
      },
      '二通目が着いても、注文は一件だけで返事が届く':s=>{
        const trial=endToEndReplay('ack',s.history);
        return trial.arrivals===2&&trial.delivered===1&&trial.acknowledged;
      },
    },
  }),
  condition(measurement('一回目の仕事が済んだ後で、返事だけが消えます。同じ手紙を送ったとき、灯りをつける仕事、荷を一箱足す仕事、番号を控えてから荷を足す仕事で何が変わるかな。',
    [['job','手紙で頼む仕事',{set:'灯りをつける',increment:'荷を一箱足す',key:'同じ番号では一箱だけ足す'}]],
    ({job})=>{
      const result=replayRetryEffect(job,['send','lose','retry']);
      return [['村に着いた手紙',result.requests+'通'],job==='set'?['灯り',result.lamp?'点灯':'消灯']:['増えた荷',result.number+'箱']];
    },['set','increment','key'].map(job=>({job})))),
  event({
    prompt:'今度は送り直しても返事が来ません。最初の手紙と送り直しの一回を試し、待っても返事がないときに窓口が何を伝えるか見よう。',
    controls:{send:'同じ番号で手紙を出す',timeout:'返事を待つ時間を終える',reset:'初めから試す'},
    start:()=>({sent:0,waiting:false,checkedLimit:false,note:'まだ手紙を出していない'}),
    send(state,action){
      if(action==='reset')return {sent:0,waiting:false,checkedLimit:false,note:'手紙を出す前に戻った。'};
      if(action==='timeout'){
        if(!state.waiting)return {...state,note:'返事を待っている手紙はない'};
        return {...state,waiting:false,note:'まだ受け渡しは確認できない'};
      }
      if(state.waiting)return {...state,note:'返事を待つ時間が残っている'};
      if(state.sent===2)return {...state,checkedLimit:true,note:'送れる回数の上限に達した。受け渡しは未確認'};
      return {...state,sent:state.sent+1,waiting:true,note:'同じ番号で送り、返事を待っている'};
    },
    read:s=>[['送った回数',s.sent],['窓口の知らせ',s.note]],
    checks:{'返事がないまま一回目の待ち時間を終える':s=>s.sent===1&&!s.waiting,
      '二回送っても確認できず、上限で止める':s=>s.checkedLimit},
  }),
]);

const print=value=>value===null?'読めない':value;
const restoreRecord=()=>({value:0,restored:false,replayed:false,note:'間違った数が二冊に写った'});
const ledgers=stages([
  event({
    prompt:'本倉庫の棚が壊れたときと、在庫0と書き違えて分館にも写ったときを別に試します。三つの帳面を比べてから、読み取れる帳面に切り替えるか、封じた控えから戻そう。',
    controls:{failure:'棚が壊れる場面へ戻す',mistake:'書き違える場面に替える',event:'倉庫で困りごとを起こす',
      inspect:'三冊の数を確かめる',promote:'分館の写しへ引き継ぐ',restore:'封じた控えから戻す'},
    start:()=>createMirrorTrial('failure'),
    send(state,action){
      const trial=action==='failure'||action==='mistake'?createMirrorTrial(action):stepMirror(state,action);
      return {...trial,note:trial.message};
    },
    read:s=>[['本倉庫',print(s.primary)],['分館の写し',s.stage==='done'&&s.id==='failure'?'本倉庫を引き継いだ':print(s.replica)],['封じた控え',s.backup]],
    checks:{'棚が壊れたときは分館へ引き継ぐ':s=>s.id==='failure'&&mirrorTrialComplete(s),
      '両方に書き違えたときは、封じた控えから戻す':s=>s.id==='mistake'&&mirrorTrialComplete(s)},
  }),
  event({
    prompt:'誤って本倉庫を0にしました。封じた控えの4に戻したら、あとで荷が四箱届いたことを示す受け渡し札を使います。同じ札を二度使っても、荷を二度足さないようにしよう。',
    controls:{backup:'封じた控えを開く',record:'受け渡し札を帳面に写す',reset:'間違った記録からやり直す'},
    start:restoreRecord,
    send(state,action){
      if(action==='reset')return restoreRecord();
      if(action==='backup')return {value:4,restored:true,replayed:false,note:'控えを作った日の数に戻った。'};
      if(!state.restored)return {...state,note:'先に封じた控えから戻そう。'};
      if(state.replayed)return {...state,checkedRepeat:true,note:'この札は写し済み。同じ荷を二度足さない。'};
      return {...state,value:state.value+4,replayed:true,note:'札にある四箱を加えた。'};
    },
    read:s=>[['本倉庫',s.value],['受け渡し札',s.replayed?'写した':'まだ写していない'],['庫番の知らせ',s.note]],
    checks:{'控えから4へ戻す':s=>s.restored&&s.value===4,'正しい札を使い、繰り返しても8':s=>s.checkedRepeat&&s.value===8},
  }),
  event({
    prompt:'分館への伝令が途切れています。本倉庫に3と書いて分館を読み、まだ4ならその場で記録しよう。伝令を戻して新しい数を届け、本倉庫の帳面を閉じてから分館に引き継いでね。',
    controls:{write:'本倉庫に3と書く',readReplica:'分館の数を読む',heal:'伝令が通れるようにする',deliver:'新しい数を届ける',
      seal:'前の本倉庫の帳面を閉じる',promote:'分館に引き継ぐ',reset:'初めから試す'},
    start:()=>({replica:createReplica(),sealed:false,promoted:false}),
    send(state,action){
      if(action==='reset')return {replica:createReplica(),sealed:false,promoted:false,note:'二冊の数を4に戻した。'};
      if(state.promoted)return {...state,note:'分館が新しい本館になった。'};
      if(action==='seal'){
        if(!state.replica.flags.fresh)return {...state,note:'分館で新しい数を読んでから帳面を閉じよう。'};
        return {...state,sealed:true,note:'前の本倉庫にはもう書けない。'};
      }
      if(action==='promote'){
        if(!state.replica.flags.delivered)return {...state,note:'新しい数が分館に届くまで引き継げない。'};
        if(!state.sealed)return {...state,note:'前の本倉庫の帳面が開いたままになっている。'};
        return {...state,promoted:true,note:'分館が新しい本館になった。'};
      }
      if(state.sealed&&action==='write')return {...state,note:'前の本倉庫の帳面は閉じている。'};
      const replica=replicaStep(state.replica,action);
      return {...state,replica,note:replica.message};
    },
    read:s=>[['前の本倉庫',s.replica.primary],['分館',s.replica.replica],['伝令',s.replica.partition?'途切れている':'通れる'],
      ['庫番の知らせ',s.note??'二冊には同じ数がある']],
    checks:{'届く前に分館で4を読む':s=>s.replica.flags.stale&&s.replica.replica===4,
      '更新を届け、前の帳面を閉じて引き継ぐ':s=>s.replica.flags.fresh&&s.promoted},
  }),
  condition(measurement('二つの倉庫はそれぞれ九割の見込みで使えます。動力を共用して必ず一緒に止まる場合と、一方が止まっても他方の見込みは変わらない場合を比べよう。',
    [['source','倉庫を動かす力',{shared:'一つの力を共用する',separate:'別々の力で動かす'}]],
    ({source})=>{
      const down=source==='shared' ? 0.1 : 0.1**2;
      return [['どちらも止まる見込み',Math.round(down*100)+'%'],
        ['どちらかを使える見込み',Math.round((1-down)*100)+'%']];
    },[{source:'shared'},{source:'separate'}])),
]);

export const workshopLettersAndLedgers={
  'workshop-send-the-same-request-once-more':letters,
  'workshop-keep-a-spare-ledger':ledgers,
};
