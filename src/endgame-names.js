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
  title: '端末から問い合わせる',
  situation: '書庫の端末が、archive.csquest.example. の IPv4 アドレスを知りたがっています。端末はふだん使う再帰リゾルバーに、名前とレコードの種類を送ります。',
  question: '端末はどの種類を指定しますか？',
  options: { a: 'A（IPv4 アドレス）', aaaa: 'AAAA（IPv6 アドレス）', ns: 'NS（ネームサーバーの名前）' },
  answer: 'a',
  feedback: '同じ名前でも記録の種類で答えが変わります。端末が必要としているのは IPv4 アドレスです。'
 },
 {
  title: 'ルートから紹介をたどる',
  situation: '控えが空なので、再帰リゾルバーは既知のルートサーバーに問い合わせました。ルートからは、末尾の .example を担当するサーバーの紹介が返りました。',
  question: '再帰リゾルバーが次に問い合わせる先はどこですか？',
  options: { root: '同じルートサーバー', tld: '.example のサーバー', client: '書庫の端末' },
  answer: 'tld',
  feedback: '紹介は IPv4 アドレスの答えに近づくための手がかりです。.example の担当をたどりましょう。'
 },
 {
  title: '書庫の名前を管理するサーバーへ',
  situation: '.example のサーバーは csquest.example. の担当先を紹介しました。このように、上の階層から下の階層に名前の管理を任せます。',
  question: '書庫の名前の記録を持つ相手はどれですか？',
  options: { client: '問い合わせを始めた端末', tld: '.example のサーバー', authority: 'csquest.example. を担当する権威サーバー' },
  answer: 'authority',
  feedback: '紹介をたどると、書庫の名前が属する範囲の記録を持つ権威サーバーに着きます。'
 },
 {
  title: '答えを端末に届ける',
  situation: '権威サーバーは archive.csquest.example. に A 192.0.2.42 と TTL 120 秒を返しました。同じ名前の AAAA の値は 2001:db8::42 です。',
  question: '再帰リゾルバーは最初の問い合わせにどう答えますか？',
  options: { referral: '権威サーバーの紹介を端末に渡す', aaaa: 'AAAA の値 2001:db8::42 を端末に返す', a: 'A の値 192.0.2.42 を端末に返す' },
  answer: 'a',
  feedback: '紹介をたどる仕事はリゾルバーが引き受けます。端末に返すのは指定された種類の答えです。'
 },
 {
  title: '控えを使えるか判断する',
  situation: '10時00分00秒に受け取った A の控えは TTL 120 秒でした。他の情報は変わらず、この控えは期限まで残るとします。',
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
