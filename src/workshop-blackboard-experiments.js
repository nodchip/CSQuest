import {changingConditions, measurement} from './workshop-measurements.js';
import {parameterCopies, refValue, evaluateArgument} from './workshop-passing-lanterns.js';

const board = '机の黒板に書いてある数字';
const passMode = {
  copy: '別の黒板で計算する',
  direct: '机の黒板に直接書く',
  forward: '別の黒板で計算し、足した順に書き戻す',
  reverse: '別の黒板で計算し、逆の順で書き戻す',
};
const boardModes = {copy:'value', direct:'reference', forward:'copyback', reverse:'copyback'};
const needModes = {before:'value', each:'name', first:'need'};

const passing = changingConditions([
  measurement('リラが机の黒板に「10」と書きました。ノノは「1を足す」「2を足す」の順に作業します。別の黒板を使うときは、どちらの作業も「10」から始めます。四通りを試して、机の黒板の数字を比べましょう。',
    [['mode','黒板の使い方',passMode]], ({mode}) => {
      const {firstResult, localValues, outside} = parameterCopies(boardModes[mode], mode === 'reverse' ? ['b','a'] : ['a','b']);
      return [['1を足したときの答え',firstResult],['2を足したときの答え',localValues[1]],[board,outside]];
    }, Object.keys(passMode).map(mode => ({mode}))),
  measurement('机の黒板には「10」、棚の黒板には「99」が書いてあります。リラは「机の黒板」と書いた札を写してノノに渡します。ノノは机の黒板の数字に1を足します。そのあと、ノノが手元の札を書き換える場合と、書き換えない場合を比べましょう。',
    [['where','ノノの札',{desk:'「机の黒板」のままにする',shelf:'「棚の黒板」に書き換える'}]], ({where}) => {
      const [nono,lira] = refValue(where === 'shelf');
      return [['ノノの札が示す黒板の数字',nono],['リラの札が示す黒板','机'],[board,lira]];
    }, [{where:'desk'},{where:'shelf'}]),
  measurement('ノノに、動かすたび次の数字が出る道具を貸します。数字を二度使うとき、道具を何回動かすか比べましょう。数字を使わないときも、先に動かす方法と必要まで待つ方法を試してください。',
    [['when','道具を動かすとき',{before:'仕事の前',each:'数字を使うたび',first:'初めて使うとき。次は控えを読む'}],
     ['uses','数字を使う回数',{'2':'二度','0':'一度も使わない'}]], ({when,uses}) => {
      const [turns,sum] = evaluateArgument(needModes[when], Number(uses));
      return [['道具を動かした回数',turns],['使った数字の合計',sum]];
    }, [{when:'before',uses:2},{when:'each',uses:2},{when:'first',uses:2},{when:'before',uses:0},{when:'first',uses:0}]),
  measurement('机の黒板に「10」と書いて始めます。ノノが最初の足し算をしたところで作業を中断すると、机の黒板に書いてある数字はどう変わるでしょう？ どちらの方法でも作業を中断し、書き戻す方法だけは最後まで続けた場合も試しましょう。',
    [['mode','黒板の使い方',{direct:passMode.direct,forward:'別の黒板で計算し、作業が終わってから書き戻す'}],
     ['stop','作業',{early:'1を足したところで中断する',finish:'2を足す作業まで終える'}]], ({mode,stop}) => {
      const {outside} = parameterCopies(boardModes[mode], undefined, stop === 'early');
      return [[board,outside],['書き戻し',mode === 'forward' && stop === 'finish' ? '行った' : '行わなかった']];
    }, [{mode:'direct',stop:'early'},{mode:'forward',stop:'early'},{mode:'forward',stop:'finish'}]),
  measurement('リラの工房には、灯りの玉を二倍に数える巻物と、玉の数を帳面に書く巻物があります。リラは数え方の巻物だけを隣の工房に貸しています。玉を3個用意し、両方の工房の職人がどちらの巻物を使えるか確かめましょう。',
    [['place','作業する人',{guest:'隣の工房の職人',local:'リラの工房の職人'}],
     ['task','選ぶ手順',{double:'玉の数を二倍にする',note:'工房の帳面に玉の数を書く'}]], ({place,task}) => {
      const ledger = [];
      function countLanterns(count) { return count * 2; }
      function noteLanterns(count) { ledger.push(count); }
      const tasks = place === 'local' ? {double:countLanterns,note:noteLanterns} : {double:countLanterns};
      const result = tasks[task]?.(3);
      return [['手順から受け取った数字',result ?? 'なし'],
        ['工房の帳面',ledger.length ? ledger.join('、') : '記入なし'],
        ['手順を使えたか',Object.hasOwn(tasks,task) ? '使えた' : 'この手順は借りられない']];
    }, [{place:'guest',task:'double'},{place:'guest',task:'note'},{place:'local',task:'note'}]),
]);

const procedures = changingConditions([
  measurement('工房の壁と奥の作業室に、「合計」と書いた黒板があります。壁の黒板には「1」、作業室の黒板には「2」が書いてあります。工房には「上限 4」と書いた封印つきの札もあります。足し算をする場所を変え、黒板と札に書いてある数字を比べましょう。',
    [['room','書き込む場所',{inside:'奥の作業室の黒板',outside:'工房の壁の黒板',limit:'封印つきの札'}],
     ['amount','足す数',{'1':'1を足す','2':'2を足す'}]], ({room,amount}) => {
      const limit = 4;
      let total = 1;
      let inside;
      {
        let total = 2;
        if (room === 'inside') total += Number(amount);
        inside = total;
      }
      if (room === 'outside') total += Number(amount);
      return [['壁の黒板に書いてある数字',total],['作業室の黒板に書いてある数字',inside],
        ['封印つきの札の数字',limit], ...(room === 'limit' ? [['書き込み','封印があるため書き換えられない']] : [])];
    }, [{room:'inside',amount:1},{room:'outside',amount:2},{room:'limit'}]),
  measurement('東には灯りが二つ、西には三つあります。東の灯りは点けられますが、西はまだです。点けられる灯り一つにつき油を二さじ用意します。油を何さじ用意するか調べる作業と、見回った場所を帳面に書く作業を比べましょう。',
    [['place','灯り',{east:'東',west:'西'}],
     ['task','作業',{oil:'必要な油を数える',record:'見回った場所を帳面に書く'}]], ({place,task}) => {
      const lamps = {east:{name:'東',count:2,ready:true},west:{name:'西',count:3,ready:false}};
      const lamp = lamps[place];
      const ledger = [];
      const oil = task === 'oil' ? (lamp.ready ? lamp.count * 2 : 0) : null;
      if (task === 'record') ledger.push(lamp.name);
      return [['油の量',oil === null ? '計算していない' : oil + 'さじ'],['帳面の記入',ledger[0] ?? 'なし']];
    }, [{place:'east',task:'oil'},{place:'west',task:'oil'},{place:'west',task:'record'}]),
  measurement('手入れを待つ灯りが並んでいます。決めた数だけ手入れする方法と、手入れ済みの灯りを見つけたらそこで止める方法を比べましょう。手入れ済みの灯りが先頭にある列でも試してください。',
    [['method','止め方',{count:'二つ手入れしたら止める',ready:'手入れ済みの灯りの前で止める'}],
     ['line','手入れ済みの灯り',{first:'先頭にある',second:'二つ目にある'}]], ({method,line}) => {
      const lamps = line === 'first' ? [true,false,false,false] : [false,true,false,false];
      const worked = [];
      for (const [i,ready] of lamps.entries()) {
        if (method === 'ready' ? ready : i === 2) break;
        worked.push((i + 1) + '番');
      }
      return [['作業した回数',worked.length],['手入れの作業をした灯り',worked.join('、') || 'なし']];
    }, [{method:'count',line:'second'},{method:'ready',line:'second'},{method:'ready',line:'first'}]),
  measurement('箱に「2」「0」「3」の札が順に入っています。何枚引くか決め、一枚ずつ引いたときに何が出るか確かめましょう。「0」の札が出るときと、もう札がないときを比べてください。',
    [['draw','札を引く回数',{'1':'一回','2':'二回','3':'三回','4':'四回'}]], ({draw}) => {
      const cards = [2,0,3].values();
      return Array.from({length:Number(draw)}, (_,i) => {
        const next = cards.next();
        return [(i + 1) + '回目',next.done ? '札がない' : '「' + next.value + '」の札'];
      });
    }, [{draw:2},{draw:4}]),
]);

export const workshopBlackboardExperiments = {
  'workshop-passing-lanterns': passing,
  'workshop-lantern-procedures': procedures,
};
