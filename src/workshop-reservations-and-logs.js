import {initial,input,reserve} from './workshop-reservation-models.js';
import {record} from './workshop-advice-paths.js';
import {changingConditions,measurement,playEvents} from './workshop-measurements.js';

const reply=selected=>selected?'受け付けた':'在庫がない';
const trail=results=>results.map(result=>reply(result.selected)).join(' → ')||'まだない';
function commit(state,entries){
  const answers=[];
  for(const id of entries){
    const result=reserve(state,id);
    state=result.state;
    answers.push(result);
  }
  return {state,answers};
}
const modeNames={list:'帳面の列を順に処理する',notice:'札が届くたびに処理する',box:'箱に入れ、受付が出すときに処理する'};
const register={
  prompt:'在庫は二つ。予約は1番、1番の再送、2番、3番の順です。帳面の列を読む、届くたびに処理する、箱から出して処理する三つの方法を試そう。',
  controls:{...modeNames,batch:'帳面の列を読む',deliver:'次の札を届ける',take:'受付が箱から一通取り出す'},
  start:()=>({mode:'list',index:0,inbox:[],state:initial(2),answers:[]}),
  send(s,a){
    if(Object.hasOwn(modeNames,a))return {...register.start(),mode:a,note:'予約を受け付ける方法を替えた。'};
    if(a==='batch'&&s.mode==='list'&&s.index===0)return {...s,...commit(s.state,input),index:input.length,note:'帳面を先頭から最後まで読んだ。'};
    if(a==='deliver'&&s.index<input.length&&s.mode==='box')return {...s,index:s.index+1,inbox:[...s.inbox,input[s.index]],note:'受付が出すまでは予約は箱で待つ。'};
    if(a==='deliver'&&s.index<input.length&&s.mode==='notice'){
      const result=reserve(s.state,input[s.index]);
      return {...s,index:s.index+1,state:result.state,answers:[...s.answers,result],note:'札が届いたので予約を処理した。'};
    }
    if(a==='take'&&s.mode==='box'&&s.inbox.length){
      const [id,...inbox]=s.inbox,result=reserve(s.state,id);
      return {...s,inbox,state:result.state,answers:[...s.answers,result],note:'箱から一通出して、受付が予約を処理した。'};
    }
    return {...s,note:'今の受け付け方では、その手順で予約を処理しない。'};
  },
  read:s=>[['予約を始めるきっかけ',modeNames[s.mode]],['箱で待つ札',s.inbox.join('、')||'なし'],
    ['受付の返事',trail(s.answers)],['在庫',s.state.count]],
  checks:{'帳面の列を最後まで処理する':s=>s.mode==='list'&&s.answers.length===input.length,
    '札が届くたびに処理する':s=>s.mode==='notice'&&s.answers.length===input.length,
    '箱に札が入っても、取り出すまでは在庫が変わらない':s=>s.mode==='box'&&s.inbox.length===1&&s.answers.length===0,
    '箱から順に取り出して処理する':s=>s.mode==='box'&&s.answers.length===input.length},
};

const snapshot={
  prompt:'受付の帳面を開き、1番の札を読みます。新しい控えに予約を書き、前の控えが変わらないか比べよう。続けて、同じ番号の札をもう一度読みます。',
  controls:{write:'1番を読み、新しい控えを作る',retry:'同じ1番をもう一度読む',reset:'前の控えに戻す'},
  start(){
    const old=initial(2);
    return {old,current:old,last:null};
  },
  send(s,a){
    if(a==='reset')return {...snapshot.start(),note:'予約を受ける前に戻した。'};
    if(a==='retry'&&!s.last)return {...s,note:'先に1番の予約を読もう。'};
    const last=reserve(s.current,1);
    return {...s,current:last.state,last,note:last.repeat?'以前の返事を読み直した。':'前の控えを保ち、新しい控えを書いた。'};
  },
  read:s=>[['前の控えの在庫',s.old.count],['新しい控えの在庫',s.current.count],
    ...(s.last?[['返事',reply(s.last.selected)],['札の扱い',s.last.repeat?'同じ番号の返事を読み直した':'新しい予約を書いた']]:[])],
  checks:{'前の控えを残して予約を確かめる':s=>s.old.count===2&&s.current.count===1&&s.last&&!s.last.repeat,
    '再送では同じ在庫を保つ':s=>s.last?.repeat&&s.current.count===1},
};
const compete={
  prompt:'残りは一つ。2番と3番の予約を扱います。二人が同じ時点の控えを別々に読んで返事をした場合と、一人ずつ確認して新しい控えに切り替えた場合を比べよう。',
  controls:{same:'二人が前の控えを別々に読む',order:'一人の確認と書込みが済んでから次へ進む'},
  start:()=>({mode:null,answers:[]}),
  send(s,mode){
    const state=initial(1),ids=[2,3];
    const answers=mode==='same'?ids.map(id=>reserve(state,id)):commit(state,ids).answers;
    return {mode,answers,note:'二つの予約に返るそれぞれの返事を確かめた。'};
  },
  read:s=>s.mode?[['2番と3番の返事',trail(s.answers)],['受理した予約',s.answers.filter(result=>result.selected).length+'件']]:[],
  checks:{'別々の控えから二つの予約を受け付ける例を見る':s=>s.mode==='same'&&s.answers.every(answer=>answer.selected),
    '一つずつ進め、二番目を受け付けられないことを確かめる':s=>s.mode==='order'&&!s.answers[1].selected},
};

const methods={lock:'二人で一冊の帳面を使い、鍵を持つ係だけが確かめて書く',
  box:'一人の受付が箱から札を出して処理する',split:'別々の倉庫にそれぞれ在庫を用意する'};
const compare={
  prompt:'2番、3番、2番の再送を届けます。一冊の帳面を鍵で守る、一人の受付に頼む、初めから別々の倉庫で扱う場合で、どの予約を受け付けられるか比べよう。',
  controls:methods,start:()=>({mode:null,rows:[],remaining:[]}),
  send(s,mode){
    const requests=[2,3,2];
    if(mode==='split'){
      const west=commit(initial(1),[2,2]),east=commit(initial(1),[3]);
      return {mode,rows:[west.answers[0],east.answers[0],west.answers[1]],remaining:[west.state.count,east.state.count],
        note:'西と東の倉庫は、自分の在庫だけを確かめた。'};
    }
    const result=commit(initial(1),requests);
    return {mode,rows:result.answers,remaining:[result.state.count],
      note:mode==='lock'?'番号と在庫を確認し、鍵を持つ間に新しい控えを書いた。':'受け付けの係が箱から一通ずつ出して確かめた。'};
  },
  read:s=>s.mode?[['三通の返事',trail(s.rows)],['新しく受理した予約',s.rows.filter(row=>row.selected&&!row.repeat).length+'件'],
    ['在庫の残り',s.remaining.join('、')]]:[],
  checks:Object.fromEntries(Object.entries(methods).map(([mode,label])=>[label,s=>s.mode===mode&&s.rows[2].repeat])),
};

const words={'周囲':'始めてよいか確認','実行前':'始める記録','書く本体':'帳面に書く','読む本体':'帳面を読む',
  '例外の後':'失敗の理由を記録','正常に戻った後':'成功を記録','終了後':'片付けを記録','実行せず保留':'書かずに保留'};
const arrivals=report=>report.map(step=>words[step]).join(' → ');
const scope=measurement('帳面に書き込むときだけ控えを付ける仕掛けを作ります。読むだけでも控えを付ける決まりと、書くときに限る決まりで、試した仕事に何が残るか比べよう。',
  [['scope','控えを付ける仕事',{both:'読むときと書くとき',write:'書くときだけ'}],
    ['job','試す仕事',{read:'帳面を読む',write:'帳面に書き込む'}]],
  ({scope,job})=>{
    const operation=job==='read'?'読む':'書く';
    const result=record(operation,'正常',scope==='both');
    return [['行ったこと',arrivals(result)],['控え',result.includes('実行前')?'残した':'残さない']];
  },[{scope:'both',job:'read'},{scope:'write',job:'read'},{scope:'write',job:'write'}]);
const paths=measurement('帳面に書けた場合と、途中で書けなくなった場合を試します。始めるときと終えたときに残す控えを見比べよう。片付けは両方で行います。',
  [['event','書く仕事の結果',{success:'最後まで書ける',fail:'途中で帳面が破れる'}]],
  ({event})=>[['控えの順',arrivals(record('書く',event==='success'?'正常':'故障'))]],
  [{event:'success'},{event:'fail'}]);
const before=measurement('始めてよいかを確かめる係がいます。帳面をそのまま使う場合、書き始めてから破れる場合、最初から仕事を保留する場合を試そう。',
  [['event','試す状況',{success:'書く仕事を始め、そのまま終える',fail:'書く途中で続けられなくなる',hold:'仕事を始める前に保留する'}]],
  ({event})=>{
    const report=record('書く',{success:'正常',fail:'故障',hold:'保留'}[event]);
    return [['控えの順',arrivals(report)],['実際に書き始めたか',report.includes('書く本体')?'始めた':'始めなかった']];
  },[{event:'success'},{event:'fail'},{event:'hold'}]);

export const workshopReservationsAndLogs={
  'workshop-reservation-models':playEvents([register,snapshot,compete,compare]),
  'workshop-advice-paths':changingConditions([scope,paths,before]),
};
