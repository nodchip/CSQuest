// Fixed examples about naming and explanatory comments, not a code editor.
export const instructionCases={
 name:[
  {title:'出発までの残り時間',context:'出発までの残り時間を分で持つ数字です。値が5なら残り5分です。',prompt:'この値に付ける、意味と単位が伝わる名前は？',choices:[['seconds','出発までの残り時間（秒）'],['minutes','出発までの残り時間（分）'],['number','数値']],correct:'minutes',
   feedback:{seconds:'値の5を秒と読むと、5分あるのに5秒で出発すると思ってしまいます。',number:'「数値」だけでは、5が残り時間なのか、人数なのか別の記録と区別できません。'},
   explanation:'「出発までの残り時間（分）」と書けば、使い手は何の数かと、5を何分と読めばよいかの両方を判断できます。'},
  {title:'扉の状態',context:'扉が開いているときに真、閉じているときに偽になる値です。',prompt:'状態の意味と、真のときの状態が伝わる名前は？',choices:[['closed','閉じている'],['state','扉の値'],['open','開いている']],correct:'open',
   feedback:{closed:'「閉じている」が真だと読むと、実際には開いている扉を閉じていると思い、案内を逆に出すおそれがあります。',state:'「扉の値」が真と書いてあっても、開いたときと閉じたときのどちらが真か分かりません。'},
   explanation:'「開いている」という名前なら、真のときに通れる扉だと読めます。値が同じでも、表示や次の判断で開閉を取り違えにくくなります。'},
 ],
 comment:[
  {title:'届ける数の確認',context:'届ける数が棚の数を超えるときは配達しません。たとえば棚に4個しかなく、5個頼まれたら出発を止めます。',prompt:'確認の理由を次の担当者に伝える説明は？',choices:[['repeat','数を確認する'],['reason','途中で品切れにならないよう、配達前に棚の数を確かめる'],['wrong','配達後に棚の数を確かめる']],correct:'reason',
   feedback:{repeat:'いつ、何を防ぐために数を確かめるかが分かりません。次の担当者が出発したあとで確認してしまうかもしれません。',wrong:'出発後に4個しかないと分かったら、5個そろえて届けられません。出発を止めるには、出発前に比べます。'},
   explanation:'5個を届ける前に棚の数と比べると、4個しかない場合に出発を止められます。理由まで書くと、担当者が確認する時点を選べます。'},
  {title:'時間の端数',context:'受付にかかる時間を分で案内します。待ち時間が足りない見積もりにならないよう、分未満の端数は切り上げます。',prompt:'切り上げる理由と実際の動きに合う説明は？',choices:[['floor','短く見積もるため、端数を切り捨てる'],['why','待ち時間を不足なく見積もるため、端数を切り上げる'],['none','端数の扱いは決まっていない']],correct:'why',
   feedback:{floor:'4分20秒を切り捨てると4分になり、実際に必要な時間より20秒短く案内します。',none:'端数がある場合に切り上げると決まっています。説明に書かないと、ある担当者は4分、別の担当者は5分と案内するかもしれません。'},
   explanation:'4分20秒なら5分と案内すれば、必要な時間を下回りません。例と理由を一緒に伝えると、端数の違う時刻にも同じ決まりを使えます。'},
 ],
 revise:[
  {title:'灯りを消す時刻',context:'灯りを消すまでの待ち時間が3分から5分に変更されました。手順はすでに5分に変更済みですが、説明には「3分後に消す」と残っています。',prompt:'説明をどう整えますか？',choices:[['old','3分後に消す'],['new','5分後に消す'],['code','説明だけを変え、手順を3分に戻す']],correct:'new',
   feedback:{old:'実際には5分なので、説明が3分のままだと、担当者は灯が消えたと思ってからも2分間灯りが残ります。',code:'手順を3分へ戻すと、5分に変えるという決まりを壊します。説明まで5分にすると、実際の動きとも食い違います。'},
   explanation:'実際の手順はもう5分です。説明に同じ5分を書けば、引き継いだ人が手順を読んだだけで、いつ灯が消えるかを判断できます。'},
  {title:'まだ古い手順',context:'今度は仕様が5分に変わった一方、手順も説明もまだ3分のままです。',prompt:'仕様と手順と説明を一致させるには？',choices:[['comment','説明だけ5分にする'],['both','手順を5分に直して確かめ、説明も5分に更新する'],['ignore','手順と説明を3分のまま残す']],correct:'both',
   feedback:{comment:'説明は5分と読めても、装置は3分で灯を消します。あと2分あると思った人が、急に暗くなるかもしれません。',ignore:'手順と説明はそろっていますが、どちらも以前の3分です。必要になった5分の点灯時間を満たせません。'},
   explanation:'手順を変えて実際に5分で消えることを確かめ、同じ時間を説明に書くと、決まり・動き・引き継ぎの内容がそろいます。'},
 ],
};
export function replayInstructions(kind,history){
 if(!Object.hasOwn(instructionCases,kind)||!Array.isArray(history))return null;
 let scene=0,results=[],done=false;
 for(const action of history){
  if(done||typeof action!=='string')return null;
  const task=instructionCases[kind][scene];
  if(action!==`answer:${task.correct}`)return null;
  results.push(task.correct);scene++;done=scene===instructionCases[kind].length;
 }
 return {scene,results,done};
}
