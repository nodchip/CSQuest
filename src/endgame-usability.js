export const usabilityCases=[
 {title:'行き先が分かる表示を選ぶ',prompt:'案内所の試作品で、二人の旅人が「進む」の意味を迷いました。表示をどう変えますか？',
  options:[['specific','「水辺の村へ行く」'],['vague','「進む」のままにする']],answer:'specific',
  review:'旅人が迷った箇所に合わせて、行き先を表示に加えました。'},
 {title:'完成間近の案内を改善する',prompt:'案内の完成が近づいています。迷う原因を見つけて改善するための評価を選びましょう。',
  options:[['judge','決めた課題を達成できるか判定する'],['improve','迷う様子を観察し、改善点を探す']],answer:'improve',
  review:'完成間近でも、改善点を探すためなら形成的評価です。'},
 {title:'試作品が目標を満たすか調べる',prompt:'試作品の段階ですが、定めた課題を達成できるか判定したいそうです。目的に合う評価を選びましょう。',
  options:[['judge','決めた課題を達成できるか判定する'],['improve','迷う様子を観察し、改善点を探す']],answer:'judge',
  review:'試作品でも、あらかじめ定めた目標の達成を判定するなら総括的評価です。'},
 {title:'作る前に必要な情報を探る',prompt:'雨の日の案内を作る前に、旅人がどんなときに困り、何を知りたいかを知るにはどうしますか？',
  options:[['interview','旅人に、以前の雨の日に困った場面を聞く'],['vote','案内に使う色の人気投票だけをする'],['timed','完成品を使って目的地を探す時間を計る']],answer:'interview',
  review:'設計前に困った場面を聞くと、まだ決めていない案内にどんな情報が必要か探れます。'},
 {title:'試作品で迷う理由を探る',prompt:'旅人が試作品の地図でよく立ち止まります。どの目印が分かりにくいか直すには、どの方法が役立ちますか？',
  options:[['count-only','制限時間を超えた人数だけを数える'],['observe','道を探す様子を観察し、目印をどう読んだか尋ねる'],['staff','制作担当者に好きな目印を選んでもらう']],answer:'observe',
  review:'同じ道探しでも、見た目印と解釈を聞けば、変更すべき箇所と理由を探れます。'},
 {title:'公開前に達成基準を確かめる',prompt:'同じ案内を使い、初めて来た旅人10人のうち8人以上が、助けなしで2分以内に水辺の入口を見つけることが目標です。どう調べますか？',
  options:[['help','迷った旅人に途中で行き先を教え、全員の到着を確認する'],['feedback','地図の見た目についてだけ感想を聞く'],['measure','同じ条件で試し、助けなしで時間内に見つけた人数を数える']],answer:'measure',
  review:'対象と課題をそろえ、助けなしの達成人数を事前の基準と比べます。迷った理由を探った前の場面と、同じ道探しでも目的が違います。'},
 {title:'目標を達成したか判定する',prompt:'試した10人のうち、助けなしで2分以内に入口を見つけたのは7人でした。目標は8人以上です。この試行から何が言えますか？',
  options:[['below','この試行では目標に届かなかった'],['met','半数を超えたので目標を達成した'],['all-users','すべての旅人がこの案内で迷う']],answer:'below',
  review:'7人は事前の基準である8人に届きません。この試行だけから他の旅人の成績までは決められません。'}
];
export function replayUsability(history){
 if(!Array.isArray(history))return null;
 let scene=0,choice=null;const results=[];
 for(const action of history){
  const task=usabilityCases[scene];if(!task||typeof action!=='string')return null;
  if(action==='test'){
   if(choice!==task.answer)return null;results.push(choice);scene++;choice=null;
  }else if(action.startsWith('choose:')&&task.options.some(([value])=>value===action.slice(7)))choice=action.slice(7);
  else return null;
 }
 return {scene,choice,results,done:scene===usabilityCases.length};
}
