import {changingConditions,measurement} from './workshop-measurements.js';

const tick=n=>n+'拍';
function totals(work,wait){
  const combine=1;
  return [['板の仕上げ',tick(work)],['数を合わせる',tick(combine)],['返事を待つ',tick(wait)],
    ['注文から手渡しまで',tick(work+combine+wait)]];
}

const scenes=changingConditions([
  measurement('同じ板を近い店と遠い店へ届けます。板を仕上げて数を合わせる仕事は同じです。届け先を替えて、何にかかった拍が増えるか調べよう。',
    [['route','送り先',{near:'近い店',far:'遠い店'}]],
    ({route})=>totals(6,route==='near'?2:6),[{route:'near'},{route:'far'}]),
  measurement('仕事をしている様子を途中でのぞきます。三拍おきにのぞくと、板を仕上げる仕事のあとに何が見えるかな。一拍おきに替えて、短い仕事を探そう。',
    [['interval','のぞく間隔',{long:'三拍おき',short:'一拍おき'}]],
    ({interval})=>{
      const work=['work','work','work','work','work','work','wait','sum','wait','wait','wait','wait','wait'];
      const step=interval==='long'?3:1;
      const visits=work.flatMap((phase,i)=>i%step===0?[{phase,time:i+1}]:[]);
      const seen=phase=>visits.filter(observation=>observation.phase===phase).map(observation=>observation.time);
      const found=seen('sum');
      return [['のぞいた拍',visits.map(({time})=>time).join('、')],
        ['板を仕上げる印',seen('work').length+'個'],['数を合わせる印',found.length+'個'],
        ['数を合わせた拍',found.join('、')||'見えなかった']];
    },[{interval:'long'},{interval:'short'}]),
  measurement('遠い店からの返事を待つ注文で試します。板の仕上げを半分の拍で済ませる場合と、返事が早く届くようにする場合では、どちらが早く荷を渡せるかな。',
    [['improve','工夫',{none:'いまのやり方',work:'仕上げの拍を半分にする',wait:'返事を二拍で受け取れるようにする'}]],
    ({improve})=>totals(improve==='work'?3:6,improve==='wait'?2:6),
    ['none','work','wait'].map(improve=>({improve}))),
]);

const sceneAt=stage=>stage===0?0:stage-1;
export const workshopReadTheClock={
  'workshop-listen-for-the-busy-step':{
    // Stage 1 calls the device clock only when the player begins a live trial.
    prompts:[scenes.prompts[0],null,...scenes.prompts.slice(1)],
    start:stage=>scenes.start(sceneAt(stage)),
    controls:stage=>scenes.controls(sceneAt(stage)),
    apply:(state,action,stage)=>scenes.apply(state,action,sceneAt(stage)),
    view:(state,stage)=>scenes.view(state,sceneAt(stage)),
    complete:(stage,state)=>scenes.complete(sceneAt(stage),state),
    pending:(stage,state)=>scenes.pending(sceneAt(stage),state),
  },
};
