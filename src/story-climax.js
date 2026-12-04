// Each accepted action advances a visible, self-contained stage.  A saved
// history is replayed instead of trusting a saved completion flag.
export const climaxSteps=[
 {quest:1,goal:'記録を古い順に選んで、手紙の道筋をたどる',prompt:'記録の時刻を見て、最初の記録を選びましょう。',choices:[['noon','昼：丘の中継所から森へ'],['morning','朝：港から丘の中継所へ'],['evening','夕：森に手紙が到着']],answer:'morning',hint:'朝・昼・夕の順に記録をたどります。',reason:"朝の記録が一番古く、港から丘へ最初に手紙が動きました。ここから時刻順に追うと、通った道を逆にたどらずに済みます。",choiceFeedback:{"noon":"昼より前に朝の記録があります。昼から始めると、手紙が港から丘へ来た道が抜けます。","evening":"夕方は森に着いたときです。ここから始めると、手紙を森へ送った場所が記録から抜けます。"}},
 {quest:1,goal:'記録を古い順に選んで、手紙の道筋をたどる',prompt:'次に起きたことを選びましょう。',choices:[['evening','夕：森に手紙が到着'],['noon','昼：丘の中継所から森へ']],answer:'noon',hint:'朝の次は昼です。',reason:"朝の送り先は丘です。昼の記録は、その丘を出て森へ向かったことを示すので、朝の続きになります。",choiceFeedback:{"evening":"夕方に森へ着く前に、昼に丘から森へ送られています。その移動も道筋に残します。"}},
 {quest:1,goal:'記録を古い順に選んで、手紙の道筋をたどる',prompt:'最後の記録を選びましょう。',choices:[['evening','夕：森に手紙が到着']],answer:'evening',hint:'最後は夕方の記録です。',reason:"朝に港から丘、昼に丘から森へ向かいました。夕方の記録は、その森に手紙が着いたことを確認しています。",choiceFeedback:{}},
 {quest:1,goal:'古い道しるべが使われた場所を見つける',prompt:'手紙が新しい札と違う道へ送られたのは、どの場所ですか？ 地図から選びましょう。',choices:[['port','港'],['hill','丘の中継所'],['forest','森']],answer:'hill',hint:'丘で古い札に従い、森へ送っています。',reason:"新しい札では丘から水辺の村へ進むはずです。昼の送り先が森になっている記録から、道が分かれたのは丘だと分かります。",choiceFeedback:{"port":"港から丘への朝の記録は、手紙を中継所へ送った記録です。村への行き先と違う方向を選んだのは、丘を出るときです。","forest":"森には夕方に届きましたが、森行きを選んだ場所は、手紙を出した丘です。"}},
 {quest:1,goal:'手紙の現在地から次の中継先へ送り直す',prompt:'森から、手紙を次に送る場所はどこですか？ 地図から選びましょう。',choices:[['port','港'],['village','水辺の村'],['hill','丘の中継所']],answer:'hill',hint:'新しい札は、丘から水辺の村を指しています。森からまず丘へ戻します。',reason:"森から出る道は丘への道です。丘へ戻れば、新しい札に従って水辺の村へ送り直せます。",choiceFeedback:{"port":"森から港へ直接行く道はありません。丘へ戻ったら、新しい札の行き先は港ではなく水辺の村です。","village":"森から村へ直接行く道はありません。村へ向かう道の入り口は丘にあります。"}},
 {quest:2,goal:'準備と急ぎ具合を見て、先に運ぶ人を選ぶ',prompt:'荷車を先に使うのは誰でしょう？',choices:[['mei','メイ：まだ荷物を準備中'],['haru','ハル：準備済みの急ぎの手紙を運ぶ']],answer:'haru',hint:'すぐ出発でき、急いでいる仕事があります。',reason:"ハルの手紙は急ぎで、荷物も準備済みです。一台しかない荷車を先に使えば、空いている間にすぐ出発できます。",choiceFeedback:{"mei":"メイはまだ荷物を載せられません。先に荷車を渡すと、準備済みの急ぎの手紙もその間は運べません。"}},
 {quest:2,goal:'荷車を使い終え、次の人へ渡す',prompt:'ハルが運んでいる間に、メイの準備ができました。荷車をどうしますか？',choices:[['wait','ハルが使い終えるのを待つ'],['share','二人で同時に使う']],answer:'wait',hint:'荷車は一台なので、同時には使えません。',reason:"ハルが荷車を使っている間は、メイにもう一台を渡せません。ハルが戻って道具が空けば、メイは準備を済ませた状態で使えます。",choiceFeedback:{"share":"荷車は一台で、いまはハルが配達に使っています。同時に使うと、メイに渡せる荷車がありません。"}},
 {quest:2,goal:'荷車を使い終え、次の人へ渡す',prompt:'ハルが戻り、荷車は空きました。次はどうしますか？',choices:[['hold','誰にも渡さず置いておく'],['transfer','メイに荷車を渡す']],answer:'transfer',hint:'荷車が空いたら、準備のできたメイが使えます。',reason:"使っていた人が戻り、待っていた人も準備済みです。ここで渡せば、先の配達を妨げずに次の配達を始められます。",choiceFeedback:{"hold":"準備ができたメイが待っています。荷車を置いたままにすると、道具が空いているのに次の荷物が出発できません。"}},
 {quest:3,goal:'本人の希望する方法と、安全な場所を相談する',prompt:'合言葉を確かめる前に、手紙を受け取る人に何を尋ねますか？',choices:[['guess','様子だけで伝え方を決める'],['ask','声や文字など、本人が希望する伝え方を尋ねる'],['name','名前だけを見て手紙を渡す']],answer:'ask',hint:'声で話すか文字で伝えるかなど、本人の希望を尋ねます。',reason:"本人に聞くことで、話しやすい方法を外見から決めつけずに選べます。その方法を使って、次に合言葉を確かめます。",choiceFeedback:{"guess":"様子だけでは、声と文字のどちらが伝えやすいか分かりません。本人が使いづらい方法を選ぶおそれがあります。","name":"名前は封筒を見た人にも分かります。本人が伝えやすい方法を選ぶ前に手紙を渡すと、受け取る相手もまだ確かめられていません。"}},
 {quest:3,goal:'本人の希望する方法と、安全な場所を相談する',prompt:'本人は「文字で伝えたい」と希望しました。どこで確かめますか？',choices:[['square','人が行き交う広場'],['private','周囲から見えない静かな部屋']],answer:'private',hint:'文字も周りから読まれない場所を選びます。',reason:"文字で確かめるときも、周りから見えなければ合言葉を他の人に知られずに済みます。",choiceFeedback:{"square":"話さなくても、広場ではそばを通る人に紙が見えることがあります。合言葉を守るには、読む人を限れる場所が要ります。"}},
 {quest:3,goal:'合言葉を確かめて、手紙を本人に渡す',prompt:'配達側は本人と事前に合言葉を共有しています。何を確かめますか？',choices:[['secret','本人が紙に書いた合言葉'],['name','封筒に書かれた名前'],['clothing','服の色']],answer:'secret',hint:'名前や服の色は周囲にも分かります。事前に共有した秘密を使います。',reason:"事前に本人と配達側で決めた秘密なら、封筒や外見を見ただけの人には答えられません。その言葉を配達側の控えと比べます。",choiceFeedback:{"name":"封筒の名前は、封筒を見た人なら読めます。それだけでは受け取る本人だと判断できません。","clothing":"服の色は見えるうえに着替えることもできます。本人にだけ結び付けられる手がかりではありません。"}},
 {quest:3,goal:'合言葉を確かめて、手紙を本人に渡す',prompt:'部屋で確認すると、配達側の控えは「青い星」、本人が紙に書いた言葉も「青い星」でした。どう判断しますか？',choices:[['different','一致しないので、まだ渡さない'],['match','一致したので、本人と確かめられた']],answer:'match',hint:'本人の言葉と、事前に共有した配達側の控えを比べます。',reason:"事前の控えと本人が書いた言葉は、どちらも『青い星』です。この配達では、共有した秘密が一致したことで受け取る人を確かめられます。",choiceFeedback:{"different":"『青い星』と『青い星』を1語ずつ比べると同じです。別の言葉が書かれたときに渡すのを止めます。"}},
 {quest:3,goal:'合言葉を確かめて、手紙を本人に渡す',prompt:'合言葉が一致しました。次にどうしますか？',choices:[['announce','合言葉を広場で発表する'],['deliver','紙を人目に触れないよう片づけ、本人に手紙を渡す']],answer:'deliver',hint:'合言葉を他の人に知らせず、手紙を渡します。',reason:"受け取る本人を確かめたので手紙を渡せます。合言葉が書かれた紙を片づければ、秘密を知る人も増えません。",choiceFeedback:{"announce":"広場で知らせると、事前に知らなかった人も合言葉を使えるようになります。本人確認に使った秘密は公開しません。"}},
];

export function validClimaxHistory(history){
 return Array.isArray(history)&&history.length<=climaxSteps.length&&history.every((value,index)=>value===climaxSteps[index].answer);
}

export function tryClimaxAction(history,action){
 if(!validClimaxHistory(history))return {history:[],accepted:false};
 const step=climaxSteps[history.length];
 if(!step||action!==step.answer)return {history:[...history],accepted:false};
 return {history:[...history,action],accepted:true};
}

export function climaxComplete(history){return validClimaxHistory(history)&&history.length===climaxSteps.length;}
