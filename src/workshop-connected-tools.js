import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const entries=['油4','灯り3','油2'];
const select=(records,label)=>records.filter(record=>record.startsWith(label));
const flow=playEvents([{
  prompt:'まず、行が届く前に数えようとして何が足りないか見てね。そのあと帳面を開き、油の行を拾って、何行か数えよう。',
  controls:{open:'帳面を開いて行を取り出す',filter:'油の行だけを拾う',count:'拾った行を数える',reset:'道具をつなぐ前に戻す'},
  start:()=>({rows:null,filtered:null,total:null,early:false}),
  send(s,action){
    if(action==='reset')return {rows:null,filtered:null,total:null,early:false,note:'帳面を開く前に戻った。'};
    if(action==='open')return {...s,rows:entries,filtered:null,total:null,note:'帳面から三行取り出した。'};
    if(action==='filter')return s.rows?{...s,filtered:select(s.rows,'油'),note:'油の行を拾った。'}:{...s,note:'先に帳面を開こう。'};
    if(!s.filtered)return {...s,early:true,note:'まだ数える行が届いていない'};
    return {...s,total:s.filtered.length,note:'拾った行を数えた。'};
  },
  read:s=>[['取り出した行',s.rows?.join('、')??'まだ開いていない'],['拾った行',s.filtered?.join('、')??'まだ拾っていない'],
    ['油の行数',s.total??'まだ数えていない'],['係からの知らせ',s.note??'道具をつなぐ前']],
  checks:{'行が届く前に数えようとする':s=>s.early,'油の行を拾って数える':s=>s.total===2},
}]);

const settings=playEvents([{
  prompt:'道具は出したときに、窓口の設定を一度だけ写します。最初は油の行を頼む設定です。道具を出してから灯りの設定に替えると、道具が写したものも変わるか試そう。そのあと道具を出し直してね。',
  controls:{launch:'道具を出す・出し直す',lamp:'窓口を灯りの設定にする',oil:'窓口を油の設定にする'},
  start:()=>({setting:'油',tool:null,last:null}),
  send(s,action){
    if(action==='launch')return {...s,tool:s.setting,last:action,note:'道具を出して、窓口の設定を写した。'};
    return {...s,setting:action==='oil'?'油':'灯り',last:action,note:'窓口の設定だけを替えた。'};
  },
  read:s=>[['窓口の設定',s.setting],['道具が受け取った設定',s.tool??'まだ出していない'],['道具が拾う行',s.tool?select(entries,s.tool).join('、'):'なし']],
  checks:{'油の設定で道具を出す':s=>s.last==='launch'&&s.tool==='油',
    '出ている道具の設定は変わらない':s=>s.setting==='灯り'&&s.tool==='油',
    '新しく出した道具で灯りの行を拾う':s=>s.last==='launch'&&s.tool==='灯り'},
}]);
const compare=changingConditions([
  measurement('三つの道具を順につなぐ方法と、一つの道具で帳面を開いて拾う方法を試します。同じ帳面を使い、油の行と灯りの行を調べてね。',
    [['route','道具',{chain:'開く、拾う、数える道具をつなぐ',reader:'一つの道具で開いて拾う'}],
      ['sort','拾う行',{oil:'油',lamp:'灯り'}]],
    ({route,sort})=>{
      const label=sort==='oil'?'油':'灯り';
      const rows=route==='chain'?select(entries,label):entries.reduce((accepted,row)=>{
        if(row.startsWith(label))accepted.push(row);
        return accepted;
      },[]);
      return [['拾った行',rows.join('、')],['行の数',rows.length]];
    },[{route:'chain',sort:'oil'},{route:'reader',sort:'oil'},{route:'reader',sort:'lamp'}]),
  measurement('破れた帳面では、途中で拾った行だけが届きます。最後まで読めた帳面と取り替え、最後の知らせも見てから数を渡す場合と、届いた数をすぐ渡す場合を試そう。',
    [['book','帳面',{whole:'最後まで読める帳面',damaged:'途中が破れた帳面'}],
      ['check','数を渡す前',{end:'最後まで読めたか確かめる',count:'数が届いたらすぐ渡す'}]],
    ({book,check})=>{
      const finished=book==='whole';
      const output=select(finished?entries:entries.slice(0,2),'油').length;
      const reply=finished?'行数を渡した':check==='end'?'その数を確定できない':'途中までの数を渡してしまった';
      return [['届いた数',output],['最後の知らせ',finished?'予定どおり終わった':'破れたところで止まった'],['倉庫への返事',reply]];
    },[{book:'whole',check:'end'},{book:'damaged',check:'end'},{book:'damaged',check:'count'}]),
]);
const modes=[flow,compare,settings,compare];
const pos=stage=>stage===3?1:0;
export const workshopConnectedTools={
  'workshop-work-from-the-command-line':{
    prompts:[flow.prompts[0],compare.prompts[0],settings.prompts[0],compare.prompts[1]],
    start:stage=>modes[stage].start(pos(stage)),controls:stage=>modes[stage].controls(pos(stage)),
    apply:(s,a,stage)=>modes[stage].apply(s,a,pos(stage)),view:(s,stage)=>modes[stage].view(s,pos(stage)),
    complete:(stage,s)=>modes[stage].complete(pos(stage),s),pending:(stage,s)=>modes[stage].pending(pos(stage),s),
  },
};
