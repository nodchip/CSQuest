import {playEvents} from './workshop-measurements.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const widths={narrow:320,wide:720,half:360};
const arrangement={
  prompt:'一覧と詳しい時刻には、字を読んで札を押せる幅が要ります。大きい字のまま、狭い窓、広い窓、広い窓の半分を使う場合を比べよう。',
  controls:{narrow:'狭い窓を使う',wide:'広い窓を使う',half:'広い窓を別の道具と半分ずつ使う',
    large:'字を大きくする',normal:'元の字の大きさに戻す',layout:'空いた幅に案内を並べる'},
  start:()=>({window:'narrow',large:true,result:null}),
  send(s,a){
    if(a==='layout'){
      const width=widths[s.window];
      const columnMin=s.large?244:176;
      const together=width>=2*columnMin+20;
      return {...s,result:{width,together},note:'読める幅を見て、一覧と詳しい時刻を並べた。'};
    }
    return {...s,...(a in widths?{window:a}:{large:a==='large'}),result:null,note:'案内に使える窓か、字の大きさを変えた。'};
  },
  read:s=>[['窓で使える幅',String(widths[s.window])],['字の大きさ',s.large?'大きい':'ふつう'],
    ['並び方',!s.result?'未確認':s.result.together?'一覧と詳細を横に並べた':'上から順に一列'],['読む順',s.result?'一覧、詳しい時刻':'未確認']],
  draw:s=>s.result?workshopCanvasPicture('案内窓の模型。便の一覧から詳しい時刻へ、左から右か、上から下へ読めます。',ctx=>{
    const width=Math.round(s.result.width*0.39),x=(320-width)/2;
    const y=25;
    const inline=s.result.together;
    const cardWidth=inline?(width-12)/2:width;
    const rects=[[x,y,'便の一覧'],[inline?x+cardWidth+12:x,inline?y:y+66,'詳しい時刻']];
    ctx.font=(s.large?15:12)+'px sans-serif';
    for(const [left,top,label] of rects){
      ctx.fillStyle='#e2ecdc';ctx.fillRect(left,top,cardWidth,54);
      ctx.strokeStyle='#426152';ctx.strokeRect(left,top,cardWidth,54);
      ctx.fillStyle='#253b33';ctx.fillText(label,left+9,top+30);
    }
  }):undefined,
  checks:{'大きい字で、狭い窓には上から順に並べる':s=>s.large&&s.window==='narrow'&&s.result?.together===false,
    '大きい字のまま、広い窓では一覧と詳細を並べる':s=>s.large&&s.window==='wide'&&s.result?.together===true,
    '広い窓を半分ずつ使うときも、使える幅で決める':s=>s.large&&s.window==='half'&&s.result?.together===false},
};

const shipping={
  prompt:'一覧の真ん中にある昼の便を選び、指で詳しい時刻を開こう。次に窓の向きを変え、選んだ便を探し直さずにキーで開いてね。港との連絡が切れた状態も試そう。',
  controls:{pick:'一覧の真ん中で昼の便を選ぶ',tap:'指で詳しい時刻を開く',key:'キーで詳しい時刻へ進んで開く',
    rotate:'窓の向きを変える',disconnect:'港との連絡を止める',connect:'港との連絡をつなぎ直す',reset:'最初の案内に戻す'},
  start:()=>({selected:false,rotated:false,connected:true,opened:null}),
  send(s,a){
    if(a==='reset')return shipping.start();
    if(a==='tap'||a==='key')return s.selected?{...s,opened:a,note:'選んだ便の詳しい時刻を開いた。'}:
      {...s,note:'一覧から便を選んでから開こう。'};
    const changes={pick:{selected:true},rotate:{rotated:!s.rotated},disconnect:{connected:false},connect:{connected:true}};
    return {...s,...changes[a],opened:null,note:a==='rotate'?'窓の形だけを変え、一覧で選んだ場所は残した。':'案内の条件を変えた。'};
  },
  read:s=>[['窓の向き',s.rotated?'横長':'縦長'],['選んだ便',s.selected?'昼の便':'未確認'],['一覧の位置',s.selected?'真ん中':'最初'],
    ['開き方',s.opened==='key'?'キー':s.opened==='tap'?'指':'まだ開いていない'],
    ['詳しい時刻',!s.opened?'未確認':s.connected?'昼の便 12:20、今日の知らせ':'昼の便 12:00、昨日の写し']],
  checks:{'昼の便を選び、指で今日の時刻を開く':s=>!s.rotated&&s.connected&&s.opened==='tap',
    '向きを変えても、選んだ便の時刻をキーで開く':s=>s.rotated&&s.connected&&s.opened==='key',
    '連絡が切れたら、古い写しだと分かる表示を確かめる':s=>s.rotated&&!s.connected&&s.opened==='key'},
};

const travel={
  prompt:'西の港を選んでから、案内の向きを変えよう。次に近くの港を探す許可を取り消し、それでも手で港を選べるか確かめます。西の便を申し込んだあと連絡を止め、仕掛けを開き直してね。',
  controls:{choose:'西の港を手で選ぶ',rotate:'案内の向きを変える',revoke:'場所を使う許可を取り消す',ask:'西の便の申し込みを一件送る',
    cut:'港への連絡を止める',connect:'港への連絡をつなぎ直す',restart:'案内の仕掛けを止め、開き直す',reset:'点検を最初から試す'},
  start:()=>({port:null,wide:false,allowed:true,connected:true,requests:0,last:null,journal:{port:null,requests:0}}),
  send(s,a){
    if(a==='reset')return travel.start();
    if(a==='choose')return {...s,port:'西の港',journal:{...s.journal,port:'西の港'},last:a,note:'西の港を手帳に控えた。'};
    if(a==='restart')return {...travel.start(),allowed:s.allowed,connected:s.connected,wide:s.wide,
      journal:s.journal,port:s.journal.port,requests:s.journal.requests,last:a,
      note:'開き直して手帳の控えを読んだ。申し込みは送り直さなかった。'};
    if(a==='ask'){
      if(!s.port||!s.connected||s.requests)return {...s,last:null,note:'港と連絡を確かめ、前の申し込みがあるなら返事を待とう。'};
      return {...s,requests:1,journal:{...s.journal,requests:1},last:'ask',note:'申し込みを一度送った。まだ返事は来ていない。'};
    }
    const changes={rotate:{wide:!s.wide},revoke:{allowed:false},cut:{connected:false},connect:{connected:true}};
    return {...s,...changes[a],last:a,note:'条件を一つ変え、前の選択を確かめた。'};
  },
  read:s=>[['案内の向き',s.wide?'横':'縦'],['選んだ港',s.port??'まだない'],
    ['場所を使う許可',s.allowed?'ある':'なくても港を選べる'],
    ['時刻',s.connected?'今日の案内':'昨日の写し、今の時刻は未確認'],
    ['開き直したとき',s.last==='restart'?(s.requests?'申し込みは一件、返事待ち':'申し込みなし'):'まだ試していない']],
  checks:{'向きを変えたあとも、選んだ港が残るか確認する':s=>s.last==='rotate'&&s.port==='西の港',
    '場所の許可を取り消しても、手で選んだ港を保つ':s=>s.last==='revoke'&&!s.allowed&&s.port==='西の港',
    '連絡がないまま開き直し、写しと返事待ちの申し込みを確認する':s=>s.last==='restart'&&!s.connected&&s.requests===1},
};

const tools={desk:'計算机',sim:'小さい札をまねる台',field:'波止場で使う札'};
const conditions={calculation:'同じ時刻を二度計算する',rotate:'狭い画面で許可を取り消す',weak:'波止場の弱い連絡を調べる'};
const practice={
  prompt:'同じ時刻の計算、狭い窓での表示と許可、波止場の弱い連絡を調べます。それぞれ、どの道具なら何を確認できるか、条件と結果を控えよう。',
  controls:{desk:'計算机を使う',sim:'小さい札をまねる台を使う',field:'波止場で使う札を選ぶ',
    calculation:'同じ時刻を二度計算する',rotate:'狭い窓と許可の取消しを調べる',weak:'波止場の弱い連絡を調べる',observe:'選んだ道具で試す'},
  start:()=>({tool:'desk',condition:'calculation',report:null}),
  send(s,a){
    if(a!=='observe')return {...s,...(a in tools?{tool:a}:{condition:a}),report:null,note:'調べる道具か条件を替えた。'};
    const key=s.tool+':'+s.condition;
    const reports={'desk:calculation':'同じ入力から同じ時刻を得た','sim:rotate':'狭い画面と許可なしを再現した',
      'field:weak':'波止場の回線条件は現地で別に測る'};
    return {...s,report:reports[key]??'この道具と条件だけでは、期待する結果を確かめられない',
      note:'試した条件と、ここで分かった範囲を控えた。'};
  },
  read:s=>[['道具',tools[s.tool]],['条件',conditions[s.condition]],['控え',s.report??'未確認']],
  checks:{'決まった入力を使い、計算が再現するか確かめる':s=>s.tool==='desk'&&s.condition==='calculation'&&s.report!==null,
    'まねる台で狭い画面と許可の条件を再現する':s=>s.tool==='sim'&&s.condition==='rotate'&&s.report!==null,
    '波止場でしか測れない連絡の条件を控える':s=>s.tool==='field'&&s.condition==='weak'&&s.report!==null},
};

export const workshopMobileAdaptiveExperiments={
  'workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use':playEvents([arrangement,shipping]),
  'workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart':playEvents([travel,practice]),
};
