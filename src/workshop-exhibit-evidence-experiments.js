import {changingConditions,measurement} from './workshop-measurements.js';
import {colorGrid} from './workshop-graphics-experiments.js';

const dark=[37,49,63],gold=[228,186,104],blue=[110,165,221],red=[219,113,98],green=[112,177,135];
const resultPicture=(colors,caption)=>colorGrid(colors,colors.length,caption,26);
const preferences=['mode','見たい案内',{normal:'いつもの案内',quiet:'音を弱め、絵を止めた案内'}];
function prepare({mode,remember,gate}){
  const asks=gate==='proof',entered=!asks,quiet=mode==='quiet';
  return {asks,entered,quiet,stored:entered&&remember==='yes'};
}
const visits=[
  {hour:'朝の一番',mode:'quiet'},{hour:'朝の二番',mode:'normal'},
  {hour:'昼の一番',mode:'normal'},{hour:'昼の二番',mode:'quiet'},{hour:'夕方',mode:'normal'},
];
function visitorReport(format){
  const counts=visits.reduce((summary,{mode})=>({...summary,[mode]:(summary[mode]??0)+1}),{});
  if(format==='rows')return {rows:visits.map(({hour,mode})=>hour+'は'+(mode==='quiet'?'静かな案内':'いつもの案内')),detail:true};
  if(format==='totals')return {rows:['静かな案内 '+counts.quiet+'件','いつもの案内 '+counts.normal+'件'],small:counts.quiet<3};
  return {rows:['すべての案内 '+visits.length+'件']};
}
const quiet=changingConditions([
  measurement('静かな案内を選びたい来場者が来ました。使いたい案内だけ尋ねる場合と、理由を示す証を求める場合を試します。この人は証を持っていません。希望を次の訪問まで残すかも切り替えましょう。',
    [preferences,['gate','案内を選ぶとき',{choice:'見たい案内だけ尋ねる',proof:'理由を示す証も求める'}],
      ['remember','希望の控え',{no:'今日だけ使う',yes:'本人の希望で次回まで残す'}]],settings=>{
      const {asks,entered,quiet,stored}=prepare(settings);
      return [['受付で出すもの',asks?'理由を示す証':'案内の希望だけ'],
        ['来場者が見られた案内',!entered?'証がなく見られない':quiet?'静かな案内':'いつもの案内'],
        ['次回のために残った控え',stored?'選んだ案内の種類だけ':'なし']];
    },[{mode:'quiet',gate:'proof',remember:'no'},{mode:'quiet',gate:'choice',remember:'no'},
      {mode:'quiet',gate:'choice',remember:'yes'},{mode:'normal',gate:'choice',remember:'no'}],settings=>{
      const {entered,quiet,stored}=prepare(settings);
      return resultPicture([entered?green:red,entered&&quiet?blue:dark,stored?gold:dark],'左は案内を見られたか、中央は静かな案内、右は希望の控え。');
    }),
  measurement('案内を見た人数を工房の外へ知らせます。名前を載せなくても、時刻を並べればその時にいた人が分かることがあります。時刻付きの控え、案内ごとの件数、来場者の合計を見比べましょう。',
    [['format','外へ見せるまとめ',{rows:'名前を外した時刻付きの控え',totals:'案内ごとに人数をまとめる',only:'全員の合計だけ出す'}]],({format})=>{
      const report=visitorReport(format);
      return [['外から見える内容',report.rows.join('、')],['今回の小さな集まりで気になること',
        report.detail?'時刻を知る人は、誰がどちらの案内を見たか推測できる':report.small?'静かな案内は二人だけだと分かる':'時刻と案内の種類を外から照合できない']];
    },[{format:'rows'},{format:'totals'},{format:'only'}]),
]);

const pictures={
  signed:{signed:true,year:18,eventYear:7},
  unsigned:{signed:false,year:7,eventYear:7},
};
const witnesses={none:[],ledger:[{year:7,claim:'橋の表側が落ちた'}],mixed:[{year:7,claim:'橋の表側が落ちた'},{year:7,claim:'どちら側か見えなかった'}]};
function compareEvidence({picture,record}){
  const drawing=pictures[picture];
  const entries=witnesses[record].filter(item=>item.year===drawing.eventYear);
  const agrees=entries.some(item=>item.claim==='橋の表側が落ちた');
  return {drawing,entries,agrees};
}
const provenance=changingConditions([
  measurement('「昔、橋の表側が落ちた」と添え書きのある絵を調べます。絵師の署名と、当時の工房の帳面から、それぞれ何が分かるか確かめましょう。署名が見当たらない見取り絵も比べます。',
    [['picture','調べる絵',{signed:'絵師が署名した再現',unsigned:'署名が見当たらない見取り絵'}],
      ['record','照らし合わせる控え',{none:'絵だけ見る',ledger:'当時の帳面も読む',mixed:'帳面と目撃者の控えを読む'}]],settings=>{
      const {drawing,entries,agrees}=compareEvidence(settings);
      return [['絵に添えられた年','第'+drawing.year+'年'],
        ['確かめた絵の来歴',drawing.signed?'絵師が後で再現したと分かる':'署名がなく、別に確かめる'],
        ['当時の控え',entries.length?entries.map(item=>item.claim).join('、'):'まだ読んでいない'],
        ['橋の表側が落ちたという添え書き',agrees?'当時の帳面にもある':'確かめる材料が足りない']];
    },[{picture:'signed',record:'none'},{picture:'signed',record:'ledger'},
      {picture:'unsigned',record:'none'},{picture:'unsigned',record:'mixed'}],settings=>{
      const {drawing,entries,agrees}=compareEvidence(settings);
      return resultPicture([drawing.signed?gold:dark,entries.length?blue:dark,agrees?green:dark],'左から絵師の署名、同じ年の控え、添え書きを支える記録。光っていない所は今回の材料にありません。');
    }),
  measurement('絵師の再現を展示します。絵に描かれた人が橋を落としたという控えはありません。絵の載せ方と説明を変え、見た人が当時の記録や本人の行動だと取り違えないか確かめましょう。',
    [['label','絵に添える言葉',{actual:'当時見たままの絵と書く',recreated:'後から描いた再現と書く'}],
      ['person','描かれた人について',{claim:'描かれた人が橋を落としたと添える',hold:'行動は確かめられていないと添える'}]],({label,person})=>
      [['絵ができた経緯',label==='recreated'?'来場者に伝わる':'後から描いたと伝わらない'],
        ['描かれた人の行動',person==='claim'?'裏付けのない行動を断定する':'確かめられた範囲だけ伝える']],
    [{label:'actual',person:'hold'},{label:'recreated',person:'claim'},{label:'recreated',person:'hold'}]),
]);

function trials(set,light){
  const misses=set==='a'?[0,12]:light==='same'?[0,5,14,31]:[0,5,10,14,20,25,31,34];
  return Array.from({length:40},(_,i)=>!misses.includes(i));
}
function tally(values){
  const misses=values.filter(result=>!result).length;
  return [misses+'組 / '+values.length+'組',100*misses/values.length+'%'];
}
const pools=['set','試す似顔絵の組',{a:'甲の組',b:'乙の組',both:'甲と乙をまとめる'}];
function pool(set,light){
  return set==='both'?[...trials('a',light),...trials('b',light)]:trials(set,light);
}
const differences=changingConditions([
  measurement('同じ人を写した二枚ずつを見比べる道具を試しました。甲・乙それぞれ40組で、どちらも元は同じ人です。分けて数えた場合と、一緒に数えた場合で、見落としの割合を比べましょう。',
    [pools],({set})=>{
      const [count,rate]=tally(pool(set,'original'));
      return [['同じ人だと分からなかった組',count],['見落とした割合',rate]];
    },[{set:'a'},{set:'b'},{set:'both'}],({set})=>
      colorGrid(pool(set,'original').map(match=>match?green:red),10,'赤は同じ人だと分からなかった組。緑は同じ人だと分かった組。',13)),
  measurement('乙の絵は光の違う部屋で多く写され、写り方にもほかの違いがあります。光をそろえて試し直し、差が残るか見ましょう。同じ人と分からなかった人を、係が別の方法で確かめる場合も試します。',
    [['light','絵を写す部屋の光',{original:'最初の記録を読む',same:'甲も乙も同じ光にする'}],
      ['fallback','同じ人と分からなかったとき',{no:'道具の結果だけで決める',yes:'係が会員札も確かめる'}]],({light,fallback})=>{
      const a=trials('a',light),b=trials('b',light),misses=[...a,...b].filter(ok=>!ok).length;
      return [['甲で見落とした割合',tally(a)[1]],['乙で見落とした割合',tally(b)[1]],
        ['試した会員のうち最後まで入れなかった人',fallback==='yes'?'0人':misses+'人'],
        ['ほかに違う条件','写り方や照らす絵の集め方はこの試験ではそろえていない']];
    },[{light:'original',fallback:'no'},{light:'same',fallback:'no'},{light:'same',fallback:'yes'}]),
]);

export const workshopExhibitEvidenceExperiments={
  'workshop-offer-a-quiet-mode-without-demanding-private-health-records':quiet,
  'workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim':provenance,
  'workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause':differences,
};
