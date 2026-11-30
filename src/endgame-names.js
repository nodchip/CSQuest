// The tower's name book introduces lookup and cache expiry before the DNS trace.
export const nameScenes=[
 {name:'灯花の街の掲示係',time:0,records:[['灯花の街の掲示係',21],['水辺の村の掲示係',35]],goal:'lookup'},
 {name:'水辺の村の掲示係',time:0,records:[['灯花の街の掲示係',21],['水辺の村の掲示係',35]],goal:'lookup'},
 {name:'山の掲示係',time:0,records:[['灯花の街の掲示係',21],['水辺の村の掲示係',35]],goal:'lookup'},
 {name:'灯花の街の掲示係',time:1,records:[['灯花の街の掲示係',21],['水辺の村の掲示係',35]],goal:'cache'},
 {name:'灯花の街の掲示係',time:2,records:[['灯花の街の掲示係',48],['水辺の村の掲示係',35]],goal:'lookup'}
];

export const dnsTrace = [
 {
  title: '書庫から問い合わせる',
  situation: '書庫の道具が archive.csquest.example. の、短い方の書き方の番地を探しています。いつもの名前の窓口に、名前と欲しい番地の種類を送ります。',
  question: '書庫はどの種類を指定しますか？',
  options: { a: 'A（IPv4 アドレス）', aaaa: 'AAAA（IPv6 アドレス）', ns: 'NS（ネームサーバーの名前）' },
  answer: 'a',
  feedback: '同じ名前でも記録の種類で答えが変わります。端末が必要としているのは IPv4 アドレスです。'
 },
 {
  title: '最初の帳面から紹介をたどる',
  situation: '窓口に控えがなかったので、最初にたどる帳面を開きました。そこには、末尾が .example の名前を受け持つ係が書いてありました。',
  question: '窓口は次にどこへ問い合わせますか？',
  options: { root: '同じルートサーバー', tld: '.example のサーバー', client: '書庫の端末' },
  answer: 'tld',
  feedback: '紹介は IPv4 アドレスの答えに近づくための手がかりです。.example の担当をたどりましょう。'
 },
 {
  title: '書庫の名前を管理する係へ',
  situation: '.example の係は、csquest.example. を受け持つ、さらに詳しい帳面の係を紹介しました。',
  question: '書庫の名前の記録を持つ相手はどれですか？',
  options: { client: '問い合わせを始めた端末', tld: '.example のサーバー', authority: 'csquest.example. を担当する権威サーバー' },
  answer: 'authority',
  feedback: '紹介をたどると、書庫の名前が属する範囲の記録を持つ権威サーバーに着きます。'
 },
 {
  title: '書庫に答えを届ける',
  situation: '名前の帳面の係から、archive.csquest.example. の A は192.0.2.42で、控えは120秒使えると返ってきました。同じ名前の AAAA は2001:db8::42です。',
  question: '窓口は書庫の最初の問い合わせにどう答えますか？',
  options: { referral: '権威サーバーの紹介を端末に渡す', aaaa: 'AAAA の値 2001:db8::42 を端末に返す', a: 'A の値 192.0.2.42 を端末に返す' },
  answer: 'a',
  feedback: '紹介をたどる仕事はリゾルバーが引き受けます。端末に返すのは指定された種類の答えです。'
 },
 {
  title: '控えを使えるか判断する',
  situation: '10時00分00秒に受け取った A の控えは、受け取ってから120秒使えます。ほかの情報は変わらず、控えは期限まで手元に残ります。',
  question: '10時01分59秒と10時02分00秒に同じ問い合わせを受けると、答えをどこから得ますか？',
  options: { both: 'どちらも控えから', expiry: '先は控えから、後は権威サーバーへ問い合わせる', refresh: 'どちらも権威サーバーへ問い合わせる' },
  answer: 'expiry',
  feedback: '結果を受け取った時刻に120秒を足しましょう。期限の時刻に達したら、この実験の控えは使えません。'
 }
];

// Correct actions are replayed to restore both the current lookup and cache.
export function replayNames(history){
 if(!Array.isArray(history))return null;
 let scene=0,phase='start',trace=0;const cache={},answers=[];
 for(const action of history){
  const s=nameScenes[scene];
  if(!s){
   const step=dnsTrace[trace];
   if(!step||action!=='dns:'+step.answer)return null;
   trace++;
   continue;
  }
  if(typeof action!=='string')return null;
  const saved=cache[s.name],valid=saved&&s.time<saved.until;
  if(phase==='start'){
   if(action==='cache'&&valid){answers.push(saved.address);scene++;}
   else if(action==='lookup'&&s.goal==='lookup')phase='lookup';
   else return null;
  }else{
   const entry=s.records.find(row=>row[0]===s.name);
   if(!entry&&action==='missing'){answers.push(null);scene++;phase='start';}
   else if(entry&&action===`address:${entry[1]}`){cache[s.name]={address:entry[1],until:s.time+2};answers.push(entry[1]);scene++;phase='start';}
   else return null;
  }
 }
 return {scene,phase,cache,answers,trace,done:trace===dnsTrace.length};
}
