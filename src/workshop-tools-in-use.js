import {bootChainStep,bootExpectation,createBootTrial} from './boot-chain.js';
import {createInterruptTrial,interruptStep} from './interrupt.js';
import {deviceBridgeRun} from './device-bridge.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const compare=changingConditions([
  measurement('庭では二刻目に水を出します。広場では音の材料が二刻目だけ届きません。刻に水を出す仕掛け、音の材料を前もって置く棚、支度なしを試そう。',
    [['place','使う場所',{garden:'庭の水やり',music:'広場の歌'}],
      ['support','用意するもの',{none:'支度なし',timer:'刻に動く仕掛け',stock:'音の材料の控え'}]],
    ({place,support})=>{
      if(place==='garden'){
        const work=[1,2,3];
        const watered=work.find(time=>time>=(support==='timer'?2:3));
        return [['約束した刻','2刻'],['水が出た刻',watered+'刻']];
      }
      let buffer=Number(support==='stock');
      const silence=[];
      for(const [i,delivery] of [1,0,1].entries()){
        buffer+=delivery;
        if(buffer===0)silence.push(i+1);
        else buffer--;
      }
      return [['音が途切れた刻',silence.join('、')||'なし'],['歌',silence.length?'途中で途切れた':'途切れなかった']];
    },[{place:'garden',support:'none'},{place:'garden',support:'timer'},{place:'music',support:'stock'},{place:'music',support:'none'}]),
  measurement('水晶を甲から乙に取り替え、同じ頼み方で灯りがつくか見よう。乙が点かなかったら、乙の印に替える係を用意して試してね。',
    [['stone','水晶',{A:'甲の水晶',B:'乙の水晶'}],['worker','乙に合う印を用意する係',{missing:'いない',ready:'いる'}]],
    ({stone,worker})=>{
      const result=deviceBridgeRun('portable',stone,true,worker==='ready');
      return [['頼んだこと','灯りをつける'],['係の仕事',result.lit?(stone==='A'?'甲':'乙')+'の印に変えた':'この水晶に合う印を作れない'],
        ['水晶',result.lit?'点灯':'点かない']];
    },[{stone:'A'},{stone:'B',worker:'missing'},{stone:'B',worker:'ready'}]),
]);
const bootLabels={loader:'目覚めを担当する係の封印',kernel:'仕掛けの中心の封印',version:'部品の版'};
const operations=playEvents([
  {
    prompt:'始めの係の封印、中心部の封印、部品の版の順に調べよう。新しい部品で動かしたあと、封印が合っていても古すぎる部品に替えてね。',
    controls:{advance:'次の封印か版を確かめる',fresh:'新しい部品で初めに戻す',old:'古い部品に替える',damaged:'中心の封印が壊れた部品に替える'},
    start:()=>({kind:'good',trial:createBootTrial(),seen:[]}),
    send(s,action){
      if(action!=='advance')return {kind:{fresh:'good',old:'oldBlocked',damaged:'badKernel'}[action],trial:createBootTrial(),seen:[],note:'部品を替えた。'};
      if(s.trial.result)return {...s,note:'点検は終わった。'};
      const stage=s.trial.stage,ok=bootExpectation(s.kind,stage);
      const inspected=bootChainStep(s.kind,s.trial,'inspect');
      const trial=bootChainStep(s.kind,inspected,ok?'allow':'block');
      const status=bootLabels[stage]+'は'+(ok?'使える':'使えない');
      return {...s,trial,seen:[...s.seen,status],note:status};
    },
    read:s=>[['確かめたこと',s.seen.join('、')||'まだ確かめていない'],
      ['仕掛け',s.trial.result==='booted'?'動き始めた':s.trial.result==='blocked'?'止めた':'まだ動かしていない']],
    checks:{'新しい部品を順に確かめる':s=>s.kind==='good'&&s.trial.result==='booted',
      '封印が合っていても古い版を止める':s=>s.kind==='oldBlocked'&&s.trial.result==='blocked'},
  },
  {
    prompt:'磨き台は三刻で宝石を磨き終えます。毎刻のぞいてから宝石を受け取る場合と、鐘が鳴るまで別の仕事を進めてから受け取る場合を比べよう。',
    controls:{poll:'磨き台が終わったか見る',work:'別の仕事を一刻進める',service:'磨いた宝石を受け取る',watch:'のぞく方式で初めに戻す',bell:'鐘を待つ方式に替える'},
    start:()=>({trial:createInterruptTrial('poll')}),
    send(s,action){
      if(action==='watch'||action==='bell')return {trial:createInterruptTrial(action==='watch'?'poll':'interrupt'),note:'磨き台を始めから動かした。'};
      if(s.trial.done)return {...s,note:'宝石は受け取った。'};
      const trial=interruptStep(s.trial,action);
      const note=trial.done?'宝石を受け取った。':trial.time===s.trial.time?
        '今の待ち方でできる仕事か、磨き終わったかを確かめよう。':trial.time===3?
        (trial.mode==='interrupt'?'磨き終えた鐘が鳴った。':'磨き終えたことを確かめた。'):'磨き台を一刻進めた。';
      return {trial,note};
    },
    read:({trial})=>[['磨き台の様子',trial.time>=3?'磨き終えた':'磨いている'],['別の仕事を進めた刻',trial.work],['宝石',trial.done?'受け取った':'まだ台にある']],
    checks:{'毎刻のぞいて宝石を受け取る':s=>s.trial.mode==='poll'&&s.trial.done,
      '鐘まで別の仕事をして宝石を受け取る':s=>s.trial.mode==='interrupt'&&s.trial.done},
  },
]);
const mode=stage=>stage===0||stage===3?compare:operations;
const index=stage=>stage===0?0:stage===3?1:stage-1;
export const workshopToolsInUse={
  'workshop-the-same-system-in-different-places':{
    prompts:[compare.prompts[0],...operations.prompts,compare.prompts[1]],
    start:stage=>mode(stage).start(index(stage)),controls:stage=>mode(stage).controls(index(stage)),
    apply:(s,a,stage)=>mode(stage).apply(s,a,index(stage)),view:(s,stage)=>mode(stage).view(s,index(stage)),
    complete:(stage,s)=>mode(stage).complete(index(stage),s),pending:(stage,s)=>mode(stage).pending(index(stage),s),
  },
};
