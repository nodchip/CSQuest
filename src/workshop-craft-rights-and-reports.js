import {changingConditions,measurement} from './workshop-measurements.js';

const shelves={
  wording:{name:'祭りの道を描いた具体的な絵や説明',ask:'その絵や説明を書いた人',boundary:'書き方と絵の表現を確かめる'},
  mechanism:{name:'水門を組む新しい仕掛け',ask:'水門を作った人と登録の帳面',boundary:'仕掛けに関する権利があるか確認する'},
  crest:{name:'作り手を示す店の印',ask:'印を届け出た店',boundary:'買う人が別の店と思わないか確認する'},
  private:{name:'工房で限られた人だけが知る作り方',ask:'その作り方を預かる工房',boundary:'誰に伝えてよいか、工房の約束を確認する'},
};
const useShelf=Object.fromEntries(Object.entries(shelves).map(([key,entry])=>[key,entry.name]));
const whose=measurement('祭りで見せる道具の箱に、絵、水門の図、店の印、工房で預かった作り方があります。入れる物を替えて、誰に確かめるのか調べよう。',
  [['item','箱に入れる物',useShelf]],({item})=>{
    const entry=shelves[item];
    return [['確認する相手',entry.ask],['確かめること',entry.boundary]];
  },Object.keys(shelves).map(item=>({item})));
const exhibit=measurement('道を探す考え方を説明したいと頼まれました。前に人が描いた絵を写す場合と、自分で別の絵を描く場合とで、用意する了承を比べよう。',
  [['plan','用意する絵',{quote:'前に描かれた絵と説明の写し',own:'手順を見て、自分の絵と説明を作る',mechanism:'出願された水門そのものを作って実演'}]],({plan})=>{
    return [['今回確かめること',plan==='quote'?'元の絵や説明をその用途で写せるか':
      plan==='own'?'元の表現を写していないか、ほかの約束があるか':'仕掛けの登録内容や、使う場所での扱い']];
  },[{plan:'quote'},{plan:'own'},{plan:'mechanism'}]);
const storyBoxes=measurement('近くの広間で見せた箱を、よその町に売りに出したいと頼まれました。同じ絵でも場所や用途が違うときに、了承が合うか確かめよう。',
  [['place','届ける町',{home:'灯花の街',other:'別の町'}],['purpose','絵の使い道',{show:'広間に展示',sell:'有料の手引きに載せる'}]],({place,purpose})=>{
    const within=place==='home'&&purpose==='show';
    return [['手元にある了承','灯花の街の広間で見せる'],['使い道は了承の範囲か',within?'範囲に入る':'今回について確かめる必要がある']];
  },[{place:'home',purpose:'show'},{place:'home',purpose:'sell'},{place:'other',purpose:'show'}]);
const handoffReceipt=measurement('次の係に、絵と店の印と水門の図を渡します。箱の品ごとに、どの版を、どこで、何に使ってよいと分かったか書いておこう。',
  [['record','次の係に渡す控え',{name:'品の名前だけ',owner:'品と持ち主の名前',full:'品、版、出所と了承された用途'}]],({record})=>{
    return [['控えから分かること',record==='name'?'どの品を入れたか':record==='owner'?'入れた品と問い合わせ先':'どの版をどの用途で使えるか見直せる']];
  },[{record:'name'},{record:'owner'},{record:'full'}]);

const plans={
  name:{label:'署名と最初の約束を添えた部品',notice:['作り手の名と約束']},
  granted:{label:'発明の利用も記した部品',notice:['作り手の名と約束','変更したこと','別添の出所の知らせ']},
  sheet:{label:'手を入れた紙と同じ約束で渡す部品',notice:['作り手の名と約束','その紙の書き直した原本']},
  whole:{label:'この仕掛け全体の原本も届ける部品',notice:['作り手の名と約束','渡す版の原本への案内']},
};
const planLabels=Object.fromEntries(Object.entries(plans).map(([k,v])=>[k,v.label]));
const terms=measurement('持ち寄ってできた道具を、よその工房にも渡します。部品の元の取り決めを選び、箱に入れる札をそろえよう。',
  [['plan','部品に付いてきた約束',planLabels]],({plan})=>{
    return [['箱に添えるもの',plans[plan].notice.join('、')]];
  },Object.keys(plans).map(plan=>({plan})));
const disclose=measurement('部品に手を入れた道具を工房に置く場合と、他の工房へ渡す場合を比べます。箱の中に書き直した原本が必要か確かめよう。',
  [['plan','使う条件',{sheet:plans.sheet.label,whole:plans.whole.label}],
   ['scope','渡す先',{own:'同じ工房の中だけ',give:'別の工房に箱を渡す'}]],({plan,scope})=>{
    const open=scope==='give';
    return [['今の扱い',open?'外の工房へ渡す':'同じ係で使う'],
      ['原本の扱い',!open?'外へ渡す段取りはまだない':plan==='sheet'?'手を入れたその紙を渡せるようにする':'仕掛けの渡す版の原本を用意する']];
  },[{plan:'sheet',scope:'own'},{plan:'sheet',scope:'give'},{plan:'whole',scope:'give'}]);
const packageReady=measurement('手を入れた紙の約束が箱に添っています。約束の控えと原本をそろえた場合と、片方しかない場合を確かめよう。',
  [['papers','箱に入っているもの',{name:'作り手の名と約束だけ',copy:'書き直した原本への案内だけ',both:'作り手の名と約束、書き直した原本への案内'}]],({papers})=>{
    const missing=papers==='name'?'書き直した原本がまだない':papers==='copy'?'作り手と約束の控えがまだない':'箱の品がそろった';
    return [['受け渡し前の点検',missing]];
  },[{papers:'name'},{papers:'copy'},{papers:'both'}]);
const copyTrust=measurement('同じ名の部品に古い版と新しい版があり、添えられていた約束が違うそうです。箱に入れた版の約束を、他の版の控えと混ぜないようにしよう。',
  [['check','確かめる札',{old:'昔の版の約束',current:'箱の中の版に付いた約束'}]],({check})=>{
    return [['箱の版を確認できるか',check==='old'?'この版の約束は分からない':'箱の版と約束を結びつけて残せる']];
  },[{check:'old'},{check:'current'}]);

const reports={
   door:['許可を持たない人の名前で帳面が開いた','帳面へ入った記録とその人の許可'],
   task:['別の仕事に紛れて見覚えのない札が動いた','どう見えたか、どの札がいつ働いたか'],
   crowd:['便の受付が途中で止まった','列の記録、止まった時刻、係がしたこと'],
   bargain:['荷を払ったという記録と、受け取った量が違った','元の記録、変わった記録、誰が受け取ったか'],
};
const incident=measurement('工房で起きたことの知らせが四通来ました。先に名を付けず、どの控えと照らせば、起きたことが分かるか調べよう。',
  [['case','受け取った知らせ',{door:'鍵を預けていない人の名で帳面が開いた',task:'見覚えのない札が動いた',crowd:'受付が止まった',bargain:'渡した荷の記録が合わない'}]],({case:chosen})=>{
    const [fact,evidence]=reports[chosen];
    return [['届いた知らせ',fact],['先に確かめること',evidence]];
  },Object.keys(reports).map(chosen=>({case:chosen})));
const outage=measurement('受付が止まったことは分かりました。荷を運ぶ道が閉じた日と、誰かが受け取りを妨げたという知らせの違いを、分かることだけ書いて伝えよう。',
  [['fact','受付の控えにあること',{only:'受付が止まった時刻だけ',closed:'荷を受ける台が壊れたと当番も記録した',harm:'忙しくなるよう一人が頼みを繰り返したという報告がある'}]],({fact})=>{
    return [['係が今言えること',fact==='only'?'止まったが理由はまだ分からない':
      fact==='closed'?'台の不具合の記録がある':'報告内容を責任者に渡し、ほかの記録と照合する']];
  },[{fact:'only'},{fact:'closed'},{fact:'harm'}]);
const whoMayLog=measurement('調べる人が帳面を開くために来ました。誰が開けるかの控えを見て、知らせを回す順を確かめよう。',
  [['role','調べる人',{travel:'他の町から偶然来た人',helper:'担当に認められた調査の係'}],
   ['share','知らせを渡す先',{town:'広間の掲示',keeper:'記録を預かる責任者'}]],({role,share})=>{
    const known=role==='helper';
    return [['控えを開ける範囲',known?'割り当てられた控えを読む':'担当に確かめる'],
      ['知らせの扱い',share==='keeper'?'分かった事実を責任者へ渡す':'公開する前に内容と権限を確かめる']];
  },[{role:'travel',share:'town'},{role:'travel',share:'keeper'},{role:'helper',share:'keeper'}]);
const nextOrder=measurement('知らせを受けた責任者が、何をしたか後から辿れるようにしたいそうです。伝える順番の異なる三枚を見比べよう。',
  [['path','確かめる順',{proof:'権限の確認、事実の記録、責任者への連絡',open:'控えを開く、権限の確認、責任者への連絡',skip:'権限の確認、責任者に結論だけ連絡'}]],({path})=>{
    return [['次の係に残ったもの',path==='proof'?'許可の範囲と見た事実と連絡先':
      path==='open'?'先に開いた記録と、後から確かめた許可':'結論は残るが、判断した理由が辿れない']];
  },[{path:'proof'},{path:'open'},{path:'skip'}]);

export const workshopCraftRightsAndReports={
  'workshop-whose-work-may-we-share':changingConditions([whose,exhibit,storyBoxes,handoffReceipt]),
  'workshop-share-with-the-right-terms':changingConditions([terms,disclose,packageReady,copyTrust]),
  'workshop-read-the-incident-before-naming-it':changingConditions([incident,outage,whoMayLog,nextOrder]),
};
