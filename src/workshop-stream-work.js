import {copies} from './workshop-pipe-status.js';
import {operate,starting} from './workshop-archive-streams.js';
import {playEvents} from './workshop-measurements.js';

const words={red:'赤札',blue:'青札',warning:'点検の注意',lamp:'灯り',oil:'油',reed:'葦',new:'受け取りの控え'};
const visible=lines=>lines===undefined?'巻物がない':lines.map(line=>words[line]??line).join('、')||'空';
const devices={read:'巻物を読む',sort:'札を並べ替える',count:'札の枚数を数える'};
function runBench(order){
  let output=[];
  return order.map(action=>{
    const input=output;
    output=action==='read'?['red','blue']:action==='sort'?[...input].sort():[input.length+'枚'];
    return [devices[action],visible(input)+' → '+visible(output)];
  });
}
const connect={
  prompt:'二枚の荷札を色で並べ直してから数えます。「読む」「並べる」「数える」の道具をつなぎ、前の道具から次へ何が渡るか見よう。',
  controls:{read:'読む道具をつなぐ',sort:'並べる道具をつなぐ',count:'数える道具をつなぐ',
    reset:'道具をすべて外す',test:'つないだ順に道具を動かす'},
  start:()=>({order:[],trail:null}),
  send(s,a){
    if(a==='reset')return {...connect.start(),note:'道具をすべて外した。'};
    if(a==='test')return {...s,trail:s.order.length===3?runBench(s.order):null,
      note:s.order.length===3?'道具を通った札と結果を確かめた。':'三つの道具をつないでから試そう。'};
    return {order:s.order.includes(a)?s.order:[...s.order,a],trail:null,note:'道具をつないだ。'};
  },
  read:s=>[['つないだ順',s.order.map(a=>devices[a]).join(' → ')||'まだつないでいない'],...(s.trail??[])],
  checks:{'札を読むより前に枚数を数えると何が起きるか見る':s=>s.trail&&s.order.indexOf('count')<s.order.indexOf('read'),
    '札を読んで並べ替えてから、枚数を数える':s=>s.trail&&s.order.join(',')==='read,sort,count'},
};
const streams={
  prompt:'読む係は二枚の札と別に、巻物を点検してほしいという注意を出します。注意を点検係に届ける場合と、札と一緒に数える場合を比べよう。',
  controls:{separate:'注意を点検係へ送って数える',mixed:'注意も札と一緒に送って数える'},
  start:()=>({mode:null,outcome:null}),
  send:(s,mode)=>({mode,outcome:copies({merge:mode==='mixed'}),note:'二つの送り先から、札と注意がどこに着くか確かめた。'}),
  read:s=>s.outcome?[['並べ替えに届いたもの',visible(s.outcome.sorted)],['数えた枚数',s.outcome.count+'枚'],
    ['注意の送り先',s.mode==='mixed'?'札と同じ数え役':'点検係']]:[],
  checks:{'札だけを並べ替えに送る':s=>s.mode==='separate','注意も並べ替えに送る':s=>s.mode==='mixed'},
};
const reports={
  prompt:'読む係は二枚の札を出したあと、巻物の残りを読めず止まりました。最後の係の報告だけを受け取るときと、途中の失敗も受け取るときを比べよう。そのあと、最後まで読めた場合も調べます。',
  controls:{stop:'読む途中で巻物が破れた場合を選ぶ',finish:'巻物を最後まで読めた場合を選ぶ',
    last:'最後の係の報告だけ受け取る',whole:'途中の失敗も受け取る',test:'今回の作業を動かす'},
  start:()=>({fail:true,report:'last',outcome:null}),
  send(s,a){
    if(a==='last'||a==='whole')return {...s,report:a,outcome:null,note:'受け取る報告の決まりを替えた。'};
    if(a!=='test')return {...s,fail:a==='stop',outcome:null,note:'巻物の状態を替えた。'};
    return {...s,outcome:copies({fail:s.fail,pipefail:s.report==='whole'}),note:'数えた枚数と、係ごとの完了の報告を受け取った。'};
  },
  read:s=>[['読む係',s.fail?'途中で止まる':'最後まで読む'],['報告',s.report==='whole'?'途中も受け取る':'最後だけ受け取る'],
    ...(s.outcome?[['数えた枚数',s.outcome.count+'枚'],['読む・並べる・数える係',s.outcome.codes.map(code=>code?'失敗':'完了').join(' → ')],
      ['作業全体',s.outcome.status?'未完了':'完了と報告']]:[])],
  checks:{'最後だけを見ると途中の失敗が届かない':s=>s.fail&&s.outcome?.status===0,
    '途中の失敗も報告に含める':s=>s.fail&&s.outcome?.status===7,
    '全員が仕事を終える場合も試す':s=>!s.fail&&s.report==='whole'&&s.outcome?.status===0},
};
const jobs={
  prompt:'同じ指示書で、二つの作業台を別々に動かします。両方を始めてから、一方だけを先に終え、受付の札がどう変わるか確かめよう。',
  controls:{start:'同じ指示書で作業をもう一つ始める',finish:'先に始めた作業を終える',next:'残りの作業を終える'},
  start:()=>({jobs:[]}),
  send(s,a){
    if(a==='start')return s.jobs.length===2?{...s,note:'二つの台はもう受付済み。'}:
      {jobs:[...s.jobs,false],note:'受付で別の番号の札を渡した。'};
    const index=a==='finish'?0:1;
    if(s.jobs.length<2)return {...s,note:'まず二つの作業を始めよう。'};
    return {jobs:s.jobs.map((done,i)=>i===index||done),note:'選んだ番号の作業だけを終えた。'};
  },
  read:s=>[['使っている指示書','荷札を数える指示書'],...s.jobs.map((done,i)=>['受付'+(i+1)+'番',done?'完了':'作業中'])],
  checks:{'同じ指示書で二つの作業を始める':s=>s.jobs.length===2&&s.jobs.every(done=>!done),
    '先に始めた作業だけを終える':s=>s.jobs[0]&&!s.jobs[1],
    '残りの作業も終える':s=>s.jobs.length===2&&s.jobs.every(Boolean)},
};

const read={
  prompt:'倉庫の巻物には「灯り」と書かれています。読み取っても中身が残るか確かめ、空の巻物を読んだときとも比べよう。',
  controls:{full:'灯りの巻物を開く',empty:'空の巻物を開く',read:'今の巻物を読んで係に知らせる'},
  start:()=>({choice:'full',file:starting,reply:null}),
  send(s,a){
    if(a!=='read')return {choice:a,file:a==='full'?starting:[],reply:null,note:'読む巻物を選んだ。'};
    return {...s,reply:operate(s.file,'read'),note:'書かれた行を読み、係へ知らせた。'};
  },
  read:s=>[['巻物の内容',visible(s.reply?.file??s.file)],...(s.reply?[['読み取った内容',visible(s.reply.file)]]:[])],
  checks:{'書かれた一行を読んだあと、巻物の内容を保つ':s=>s.choice==='full'&&s.reply?.status==='成功',
    '空の巻物からは、何も読み取らない':s=>s.choice==='empty'&&s.reply?.status==='成功'},
};
const write={
  prompt:'巻物に油を一行書き足す場合と、葦だけで書き直す場合を比べます。仕事を終えたら、もとの灯りの行が残る書き方に戻してね。',
  controls:{append:'末尾に「油」と書き足す',replace:'「葦」だけに書き直す',reset:'最初の巻物に戻す'},
  start:()=>({file:starting,action:null}),
  send(s,a){
    if(a==='reset')return {...write.start(),note:'最初の巻物に戻した。'};
    return {file:operate(s.file,a).file,action:a,note:a==='append'?'今ある行のあとに書き足した。':'新しい一行で巻物を書き直した。'};
  },
  read:s=>[['巻物に残った行',visible(s.file)]],
  checks:{'書き直すと灯りの行が消えることを確かめる':s=>s.action==='replace'&&s.file.length===1,
    '灯りの行を残して、油を書き足す':s=>s.action==='append'&&s.file.join(',')==='lamp,oil'},
};
const protect={
  prompt:'注意は記録用の巻物に混ぜず、別の注意書きへ送ります。まだない巻物を読むとき、古い巻物に新しく書くとき、空いた棚に巻物を作るときを比べよう。',
  controls:{existing:'灯りが書かれた巻物を選ぶ',missing:'まだ巻物がない棚を選ぶ',read:'今の棚の巻物を読む',
    protected:'古い巻物を守りながら新規作成を試す'},
  start:()=>({place:'missing',file:undefined,action:null,outcome:null}),
  send(s,a){
    if(a==='existing'||a==='missing')return {place:a,file:a==='existing'?starting:undefined,action:null,outcome:null,note:'巻物の棚を選び直した。'};
    const outcome=operate(s.file,a);
    return {...s,file:outcome.file,action:a,outcome,note:outcome.status==='成功'?'巻物の作業を終えた。':'開けなかった理由を別の注意書きに記した。'};
  },
  read:s=>[['棚の巻物',visible(s.file)],...(s.outcome?[['結果',s.outcome.status],
    ['別の注意書き',s.outcome.status==='成功'?'なし':s.action==='read'?'巻物が見つからない':'元の巻物を残すため書かなかった']]:[])],
  checks:{'巻物がない棚を読めないと確かめる':s=>s.place==='missing'&&s.action==='read'&&s.outcome.status==='失敗',
    '古い巻物を残して、注意書きを受け取る':s=>s.place==='existing'&&s.action==='protected'&&s.outcome.status==='失敗',
    '空いた棚には新しい巻物を作れる':s=>s.place==='missing'&&s.action==='protected'&&s.outcome.status==='成功'},
};
export const workshopStreamWork={
  'workshop-pipe-status':playEvents([connect,streams,reports,jobs]),
  'workshop-archive-streams':playEvents([read,write,protect]),
};
