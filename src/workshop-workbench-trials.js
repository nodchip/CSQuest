import {readQuantity} from './workshop-layers-of-a-tool.js';
import {layeredRead} from './read-recovery.js';
import {createInstructionTrial,tickInstruction} from './instruction-pipeline.js';
import {pdcScalingResult} from './pdc-scaling.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const condition=scene=>changingConditions([scene]);
const event=scene=>playEvents([scene]);

function stages(scenes){
  return {
    prompts:scenes.map(scene=>scene.prompts[0]),
    start:i=>scenes[i].start(0),
    controls:i=>scenes[i].controls(0),
    apply:(state,action,i)=>scenes[i].apply(state,action,0),
    view:(state,i)=>scenes[i].view(state,0),
    complete:(i,state)=>scenes[i].complete(0,state),
    pending:(i,state)=>scenes[i].pending(0,state),
  };
}

const sheets={zero:'{"oil":0}',four:'{"oil":4}',missing:'{"wicks":3}',broken:'{"oil":'};
const sheetNames={zero:'油の残り0',four:'油の残り4',missing:'油の欄がない',broken:'油の欄が破れている'};

function displayStock(result, rule) {
  if(result==='形式が不正')return '油の欄を直す';
  const oil=result==='記録なし'?undefined:Number(result.slice('在庫'.length));
  return rule==='missing'?(oil??9):(oil||9);
}

const ledger=stages([
  condition(measurement('棚に帳面がない日、帳面はあっても油の欄が破れている日、油が切れた日を試そう。どこで何が分かるか、当番への知らせと一緒に見てね。',
    [['sheet','使う帳面',{absent:'棚に置いていない',broken:sheetNames.broken,zero:sheetNames.zero}]],
    ({sheet})=>{
      if(sheet==='absent')return [['最初につまずいた場所','帳面の保管係'],['当番への知らせ','置き場所を確かめる']];
      const read=readQuantity(sheets[sheet]);
      return [['帳面を読む台の返事',read],['当番への知らせ',read==='形式が不正'?'油の欄を直す':'油を補う']];
    },['absent','broken','zero'].map(sheet=>({sheet})))),
  condition(measurement('保管係から、帳面を読めなかったという返事が来たよ。そのことを窓に知らせる場合と、数が読めたことにする場合では、当番に何が見えるかな。',
    [['policy','読めないときの決まり',{ignore:'読めたことにする',report:'読めなかったと伝える'}]],
    ({policy})=>{
      const result=layeredRead('io-error',policy);
      return [['保管係',result.os],['帳面を読む台',result.library],['窓の知らせ',result.app]];
    },[{policy:'ignore'},{policy:'report'}])),
  event({
    prompt:'残り0の帳面で仕掛けを一手ずつ進めます。帳面を読んだ直後と、窓に出す数を決めた直後に止めて、それぞれの数を書き留めよう。',
    controls:{advance:'次の仕事で止める',reset:'仕掛けを初めに戻す'},
    start:()=>({step:0,oil:null,shown:null}),
    send(state,action){
      if(action==='reset')return {step:0,oil:null,shown:null,note:'帳面を読む前に戻った。'};
      if(state.step===0) {
        const oil=readQuantity(sheets.zero);
        return {step:1,oil,shown:null,note:'帳面を読んだところで止めた。'};
      }
      return {...state,step:2,shown:displayStock(state.oil,'empty'),note:'窓に出す数を決めたところで止めた。'};
    },
    read:state=>[['帳面で読んだ数',state.oil?.slice('在庫'.length)??'まだ読んでいない'],['窓に渡す数',state.shown??'まだ決めていない']],
    checks:{'帳面を読んだ直後':state=>state.step===1,'窓に出す値を決めた直後':state=>state.step===2},
  }),
  condition(measurement('今の窓の決まりで残り0を試そう。次に、油の欄がないときだけ予備の9を出すよう替え、0、欄なし、残り4、破れた帳面の四つを試してね。',
    [['sheet','帳面',sheetNames],['rule','予備の9を使うとき',{empty:'0か欄がないとき',missing:'欄がないときだけ'}]],
    ({sheet,rule})=>[['窓に渡す内容',displayStock(readQuantity(sheets[sheet]),rule)]],
    [{sheet:'zero',rule:'empty'},...Object.keys(sheets).map(sheet=>({sheet,rule:'missing'}))])),
]);

function boardSchedule(count, overlapped, inspection=1) {
  const previous=[0,0,0];
  return Array.from({length:count},()=>{
    let ready=overlapped?0:previous.at(-1);
    return [1,inspection,1].map((duration,stage)=>{
      const start=Math.max(ready,previous[stage]);
      const end=start+duration;
      previous[stage]=end;
      ready=end;
      return {start,end};
    });
  });
}

const colors=['青','緑','赤','白'];
const boardStages=['取り出し台','検査台','仕上げ台'];
const stagedBoards=boardSchedule(colors.length,true);
const endOf=board=>board.at(-1).end;
const ticks=value=>value+'拍';

const pipeline=stages([
  event({
    prompt:'四枚の板を一拍ずつ送ります。一つの台から板が出たら、次の拍には別の板が入れます。三つの台が全部動いている拍と、最後の板が仕上がった拍を記そう。',
    controls:{tick:'一拍進める',reset:'板を入口に戻す'},
    start:()=>({time:0}),
    send(state,action){
      const time=action==='reset'?0:Math.min(state.time+1,endOf(stagedBoards.at(-1)));
      return {time,note:action==='reset'?'四枚とも入口に戻った。':time+'拍目まで進んだ。'};
    },
    read:({time})=>[
      ...boardStages.map((name,stage)=>{
        const index=stagedBoards.findIndex(board=>board[stage].start<time&&time<=board[stage].end);
        return [name,colors[index]??'空き'];
      }),
      ['仕上がり',stagedBoards.filter(board=>endOf(board)<=time).length+'枚'],
    ],
    checks:{'三つの台が動いた拍':state=>state.time>=3&&state.time<=4,
      '最後の板が仕上がった拍':state=>state.time===endOf(stagedBoards.at(-1))},
  }),
  condition(measurement('板を四枚使います。一枚が仕上がってから次を入れるときと、空いた台にすぐ送るときを比べよう。次は板を一枚にして、何拍で仕上がるか見てね。',
    [['count','板の枚数',{four:'四枚',single:'一枚',eight:'八枚'}],['pace','送り方',{one:'一枚ずつ終わらせる',overlap:'空いた台をすぐ使う'}]],
    ({count,pace})=>{
      const boards=boardSchedule({four:4,single:1,eight:8}[count],pace==='overlap');
      return [['最初の板',ticks(endOf(boards[0]))],['全部の板',ticks(endOf(boards.at(-1)))]];
    },[{count:'four',pace:'one'},{count:'four',pace:'overlap'},{count:'single',pace:'overlap'}])),
  condition(measurement('赤い板に2を書き、その数に1を足して青い板に書きます。すぐ前の数を使う、書き終わるまで待つ、先に新しい数を知らせる、の三通りで青い板を仕上げよう。',
    [['rule','赤い板の数の受け取り方',{unsafe:'すぐ読む',stall:'書き終わるまで待つ',forward:'新しい数を先に受け取る'}]],
    ({rule})=>{
      let state=createInstructionTrial(rule);
      while(!state.done)state=tickInstruction(state);
      return [['赤の数',state.red],['青の数',state.blue],['二枚が仕上がるまで',ticks(state.cycle)]];
    },['unsafe','stall','forward'].map(rule=>({rule})))),
  condition(measurement('取り出す台と仕上げの台は一拍で板を渡せます。検査を一拍と二拍に替え、板が次々と仕上がる間隔を見比べよう。',
    [['check','検査にかける時間',{'1':'一拍','2':'二拍'}]],
    ({check})=>{
      const ends=boardSchedule(4,true,Number(check)).map(endOf);
      return [['仕上がった拍',ends.join('、')],['仕上がり間隔',ticks(ends[3]-ends[2])]];
    },[{check:'1'},{check:'2'}])),
]);

const crew={1:'一人',2:'二人',4:'四人',8:'八人'};
const crewField=choices=>[['workers','精霊の人数',choices]];
function workshopTime(mode,workers) {
  const result=pdcScalingResult(mode,Number(workers));
  return [['全体',result.work+'枚'],['一人分',result.parallel+'枚'],['準備',ticks(result.preparation)],
    ['板の作業',ticks(result.parallel)],['連絡',ticks(result.overhead)],['合計',ticks(result.time)]];
}

const scaling=changingConditions([
  measurement('板の山は16枚です。一人、二人、四人で分け、全員が仕事を終えるまでの時間を見比べよう。',
    crewField(crew),({workers})=>workshopTime('strong',workers),['1','2','4'].map(workers=>({workers}))),
  measurement('今度は一人が16枚ずつ受け持ちます。一人、二人、四人で試し、全体で仕上がる板の数と時間を見比べよう。',
    crewField(crew),({workers})=>workshopTime('weak',workers),['1','2','4'].map(workers=>({workers}))),
  measurement('16枚の板を四人と八人に分け、板を仕上げる時間と、相談して順番を決める時間を見よう。',
    crewField({4:crew[4],8:crew[8]}),({workers})=>workshopTime('strong',workers),[{workers:'4'},{workers:'8'}]),
  measurement('鐘が十二回鳴るまでに16枚を届けます。先ほどの分け方を両方試し、作業が間に合う方で工房を動かそう。',
    crewField({4:crew[4],8:crew[8]}),({workers})=>{
      const {time}=pdcScalingResult('strong',Number(workers));
      return [['作業にかかった拍',time],['受け渡し',time>12?(time-12)+'拍遅れた':'約束の時刻に間に合った']];
    },[{workers:'8'},{workers:'4'}]),
]);

export const workshopWorkbenchTrials={
  'workshop-trace-the-ledger-failure':ledger,
  'workshop-overlapping-workbench-steps':pipeline,
  'workshop-more-hands-more-panels':scaling,
};
