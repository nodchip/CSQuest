import {playEvents} from './workshop-measurements.js';

const cadence={
  prompt:'人形が2拍目で頭を回します。景色が追いつくまで拍を数えよう。絵を出す間隔をそろえて比べ、最後は人形が止まっているときに景色を動かさない方法を試してね。',
  controls:{turn:'人形に頭を回してもらう',steady:'絵を毎拍出すようにする',detail:'細かな絵を使い、絵の準備に時間をかける',
    still:'景色を移動させない設定にする',travel:'景色を自動で進める',pause:'止まった人形で景色を確かめる'},
  start:()=>({steady:false,moving:true,result:null}),
  send(s,a){
    if(a==='turn'){
      const beats=s.steady?[0,1,2,3,4,5,6]:[0,1,5,6];
      const delay=beats.find(beat=>beat>2)-2;
      const gaps=beats.slice(1).map((beat,i)=>beat-beats[i]);
      return {...s,result:{delay,gaps,motion:null},note:'頭を回してから、新しい向きの絵が出るまで数えた。'};
    }
    if(a==='pause'){
      const positions=s.moving?[0,1,4,9]:[0,0,0,0];
      const speeds=positions.slice(1).map((pos,i)=>pos-positions[i]);
      return {...s,result:{delay:null,gaps:null,motion:speeds},note:'人形を止め、景色だけが進むか確かめた。'};
    }
    const settings={steady:{steady:true},detail:{steady:false},still:{moving:false},travel:{moving:true}};
    return {...s,...settings[a],result:null,note:'絵を映す仕掛けの設定を変えた。'};
  },
  read(s){
    const motion=s.result?.motion;
    return [['絵の出し方',s.steady?'毎拍':'準備できたときに出す'],
      ['表示が追いつくまで',s.result?.delay==null?'未確認':s.result.delay+'拍'],
      ['絵から次の絵まで',s.result?.gaps?s.result.gaps.join('、')+'拍':'未確認'],
      ['景色の進み方',motion?(motion.every(speed=>speed===0)?'止まったまま':'急に速くなった'):'未確認']];
  },
  checks:{'細かな絵が追いつくまでの拍を数える':s=>s.result?.delay===3,
    '一拍ごとに絵を出し、遅れを比べる':s=>s.result?.delay===1,
    '静かな景色を選び、人形が止まったときに景色も止まると確かめる':s=>s.result?.motion?.every(speed=>speed===0)},
};

const viewingRoom={
  prompt:'足元が見えなくなる箱で、本番前に人形を使って試します。まず通路を点検し、途中で物が入ったときに止まるか調べよう。椅子で静かに見る方法と、自分でやめる合図も試してね。',
  controls:{start:'見物を始める',clear:'通路の台をどけ、見物の範囲を点検する',intrude:'見物の範囲に道具を入れる',
    seat:'椅子で静かな景色を見る方法に替える',stand:'歩いて見る方法に戻す',stop:'停止の札を引いて見物をやめる'},
  start:()=>({clear:false,seated:false,live:false,status:'準備中',stoppedBy:null}),
  send(s,a){
    if(a==='clear')return {...s,clear:true,status:'通路を確認した',note:'箱をのぞく場所の段差と荷物を確かめた。'};
    if(a==='stand')return {...s,seated:false,live:false,status:'通路を歩く見方を選んだ',stoppedBy:null,note:'範囲を歩いて見る場所に戻った。'};
    if(a==='seat')return {...s,seated:true,live:false,status:'椅子と静かな景色を選んだ',note:'通路を歩かずに見られる席に移った。'};
    if(a==='start'){
      const live=s.clear||s.seated;
      return {...s,live,stoppedBy:null,status:!live?'足元を確かめてから始める':s.seated?'座って静かな景色を見ている':'景色が動いている',
        note:live?'人形が見物を始めた。':'まだ足元を確認できていない。'};
    }
    if(a==='intrude'){
      if(s.seated)return {...s,clear:false,note:'台は歩く人の範囲に置いた。椅子の周りには届いていない。'};
      return {...s,clear:false,live:false,stoppedBy:s.live?'boundary':null,status:s.live?'範囲に物が入り、止まった':'範囲に物がある',
        note:'見物の範囲に道具が入った。'};
    }
    if(!s.live)return {...s,note:'見物はすでに止まっている。'};
    return {...s,live:false,stoppedBy:'visitor',status:'見物人が止めた',note:'停止の札を引いて、その場で見物を終えた。'};
  },
  read:s=>[['見方',s.seated?'椅子で静かな景色':'範囲の中を歩く'],['見物',s.status]],
  checks:{'足元の点検前に見物を始められないと確かめる':s=>s.status==='足元を確かめてから始める',
    '見物の範囲を片づけてから始める':s=>s.live&&!s.seated,
    '範囲に道具が入ったら止まると確かめる':s=>s.stoppedBy==='boundary',
    '椅子で見始め、途中で自分でやめる':s=>s.seated&&s.stoppedBy==='visitor'},
};

const confirmation={
  prompt:'作業帳にまだ書きかけがあります。保存の確認を開き、いったん閉じて書きかけが残るか試してね。もう一度窓を開いて、今度は保存しよう。',
  controls:{cancel:'窓を閉じる',confirm:'今の内容を保存する'},
  start:()=>({last:null}),
  send:(_,last)=>({last,note:last==='cancel'?'確認をやめて、書きかけに戻った。':'今の内容を控えに写した。'}),
  read:s=>[['作業帳',s.last==='cancel'?'書きかけを残した':s.last==='confirm'?'今の内容を保存した':'書きかけがある'],
    ['続ける場所',s.last==='cancel'?'保存の確認を開いた札':s.last==='confirm'?'今の結果を記す札':'保存の確認を開く札']],
  checks:{'確認を閉じて、書きかけに戻る':s=>s.last==='cancel','確認して今の内容を保存する':s=>s.last==='confirm'},
};

const labels={
  prompt:'道具の札は二枚とも箱の絵です。保存と取り消しを見分けられる文字を添えよう。札の名前を読み上げるときも、同じ言葉で伝わるようにし、見出しの飾りは読まないようにしてね。',
  controls:{visible:'絵札に「保存」「取り消し」と添える',match:'読み上げる名前も札の文字に合わせる',
    quiet:'飾りを読む順から外す',reset:'最初の札に戻す',inspect:'札を読んで、使う道具が分かるか確かめる'},
  start:()=>({visible:false,match:false,quiet:false,tested:false}),
  send(s,a){
    if(a==='reset')return labels.start();
    if(a==='inspect')return {...s,tested:true,note:'札に見える文字と読み上げに渡す名前を照らし合わせた。'};
    return {...s,[a]:true,tested:false,note:'札の文字か、読む順を手入れした。'};
  },
  read:s=>[['目で読む言葉',s.visible?'「保存」と「取り消し」':'箱の絵が二枚'],
    ['読み上げ',s.match?'「保存」と「取り消し」':'二枚とも「箱」'],['見出しの飾り',s.quiet?'読まない':'名前を読む'],
    ['照合',!s.tested?'未確認':s.visible&&s.match?'どちらの道具も名前がそろった':s.visible||s.match?'目で読む言葉と読み上げが違う':'二枚の役目が分からない']],
  checks:{'同じ名前の二枚では役目が伝わらないと確かめる':s=>s.tested&&!s.visible&&!s.match,
    '目で読む言葉だけを変えて、読み上げと比べる':s=>s.tested&&s.visible&&!s.match,
    '読む言葉をそろえ、飾りを読む順から外す':s=>s.tested&&s.visible&&s.match&&s.quiet},
};

export const workshopExhibitAndDialogExperiments={
  'workshop-keep-an-immersive-exhibit-easy-to-stop-and-clear-of-obstacles':playEvents([cadence,viewingRoom]),
  'workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it':playEvents([confirmation,labels]),
};
