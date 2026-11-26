// Exercise the new story from a fresh, isolated save. Run through Playwright MCP.
async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1200,height:900}}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));let stage='start';
 try{
  await p.goto(new URL('./',page.url()).href);
  const dismiss=async()=>{for(let i=0;i<8;i++){if(await p.locator('#story-conversation-next').count())await p.locator('#story-conversation-next').click();else if(await p.locator('#unlock-continue').count())await p.locator('#unlock-continue').click();else break;}};
  const click=async s=>{await dismiss();await p.locator(s).click({timeout:10000});};
  const actions=async (attr,values)=>{for(const x of values)await click(`[${attr}="${x}"]`);};
  const choose=async(region,id,selector)=>{
   await dismiss();
   const title=({river:'水辺の道を照らす','city-sort':'市場の品札を並べる','city-queue':'ギルドの荷物を届ける'})[id]??(await p.locator(selector).textContent()).replace('（達成済み）','').trim();
   const group=await p.evaluate(async({region,id})=>{
    const done=JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')).completed;
    let groups;
    if(['garden','observatory','tailor','guide'].includes(region))groups=(await import('./src/late-region-quest-groups.js')).lateRegionQuestGroups(region,done,true);
    else if(['forge','station'].includes(region))groups=(await import('./src/forge-station-quest-groups.js')).forgeStationQuestGroups(region,done,true);
    else if(['sky','mist'].includes(region))groups=(await import('./src/tower-gate-quest-groups.js')).towerGateQuestGroups(region,done,true);
    else {const module=await import(`./src/${region==='valley'?'valley':region}-quest-groups.js`),fn=module[`${region}QuestGroups`];groups=region==='workshop'?fn(done,true,true):fn(done,true);}
    return groups.find(g=>g.quests.includes(id))?.title;
   },{region,id});
   if(!group)throw Error(`分類がありません: ${region} ${id}`);
   await click(`#${region}-open-quests`);
   for(let i=0;i<20;i++){
    const choice=p.getByRole('button',{name:new RegExp(group)});
    if(await choice.count()){await choice.click();await p.locator('.windmill-quest-menu strong').getByText(title,{exact:true}).click();return;}
    const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error(`分類が表示されません: ${group}`);await next.click();
   }
   throw Error('分類のページが多すぎます');
  };
  const travel=async id=>{await dismiss();await click(await p.locator('#travel').count()?'#travel':'#back');await click(`[data-travel-place="${id}"]`);await click('#travel-depart');};
  const journey=async moves=>{await click('#accept');await actions('data-command',moves);await click('#execute');await click('#return');await click('#back');};
  const newQuest=async id=>{const q=await p.evaluate(async id=>(await import('./src/new-entrances.js')).newEntrances[id],id);await choose(q.region,id,`[data-new-quest="${id}"]`);for(const s of q.scenarios){for(const n of s.answer)await click(`[data-new-choice="${n}"]`);if(await p.locator('#datagram-trial').count()){await click('#datagram-trial');if(!(await p.locator('#new-status').innerText()).includes('4件中4件成功'))throw Error('stop-and-wait trial failed');}if(await p.locator('#workshop-function-trial').count()){await click('#workshop-function-trial');if(!await p.getByRole('heading',{name:'3件中3件成功'}).count())throw Error('workshop function trial failed');}if(await p.locator('#workshop-dispenser-trial').count()){await click('#workshop-dispenser-trial');if(!await p.getByRole('heading',{name:'２台を別々に使えました'}).count())throw Error('dispenser trial failed');}if(await p.locator('#workshop-contract-trial').count()){await click('#workshop-contract-trial');if(!await p.getByRole('heading',{name:'説明と道具の動きが一致しました'}).count())throw Error('order contract trial failed');}if(await p.locator('#workshop-gate-trial').count()){await click('#workshop-gate-trial');if(!await p.getByRole('heading',{name:'選んだ試験で不具合を見つけました'}).count())throw Error('gate test design failed');}if(await p.locator('#workshop-build-trial').count()){await click('#workshop-build-trial');const title={'counter-build':'ビルドと実行の結果を比べました','counter-debug':'最初に数がずれる場所を見つけました','counter-repair':'修正版の二つの結果を確認できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('build workbench trial failed');}if(await p.locator('#valley-ledger-trial').count()){await click('#valley-ledger-trial');if(!await p.getByRole('heading',{name:'目的の値を確認できました'}).count())throw Error('ledger I/O trial failed');}if(await p.locator('#valley-recovery-trial').count()){await click('#valley-recovery-trial');if(!await p.getByRole('heading',{name:'成功と失敗の両方で鍵を返せました'}).count())throw Error('ledger recovery trial failed');}if(await p.locator('#gate-policy-trial').count()){await click('#gate-policy-trial');if(!await p.getByRole('heading',{name:'許可・拒否と記録を確かめました'}).count())throw Error('gate policy trial failed');}if(await p.locator('#valley-order-trial').count()){await click('#valley-order-trial');const title=s.operationTrial==='order-io'?'注文と処理結果を受け渡せました':'３つの注文列を正しく処理できました';if(!await p.getByRole('heading',{name:title}).count())throw Error('order program trial failed');}if(await p.locator('#harbor-structure-trial').count()){await click('#harbor-structure-trial');if(!await p.getByRole('heading',{name:'到着順で重複を除けました'}).count())throw Error('cargo structure trial failed');}if(await p.locator('#harbor-manifest-trial').count()){await click('#harbor-manifest-trial');const title={'manifest-shelf':'棚の位置と荷札が合いました','manifest-route':'巡回先を正しくつなげました','manifest-undo':'直前の変更だけを戻せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('harbor manifest trial failed');}if(await p.locator('#harbor-board-trial').count()){await click('#harbor-board-trial');const title=s.operationTrial==='harbor-format'?'船向けの数の表記になりました':'到着と出発を正しい欄に掲示できました';if(!await p.getByRole('heading',{name:title}).count())throw Error('harbor board trial failed');}if(await p.locator('#guide-release-trial').count()){await click('#guide-release-trial');const title=s.operationTrial==='guide-notices'?'利用条件と出典を確認できました':'二つの窓口で案内を訂正できました';if(!await p.getByRole('heading',{name:title}).count())throw Error('guide release trial failed');}if(await p.locator('#archive-text-trial').count()){await click('#archive-text-trial');if(!await p.getByRole('heading',{name:'目的の結果になりました'}).count())throw Error('archive text trial failed');}if(await p.locator('#archive-style-trial').count()){await click('#archive-style-trial');if(!await p.getByRole('heading',{name:'読みやすい説明と動作がそろいました'}).count())throw Error('archive style trial failed');}if(await p.locator('#archive-algorithm-trial').count()){await click('#archive-algorithm-trial');if(!await p.getByRole('heading',{name:'二つの方法を比べました'}).count())throw Error('archive algorithm trial failed');}if(await p.locator('#archive-search-policy-trial').count()){await click('#archive-search-policy-trial');const title={'search-linear-policy':'順不同の棚で最初の本を探せました','search-binary-policy':'番号順の棚で境目を見つけました','search-cost-policy':'本の冊数と比較回数を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive search policy trial failed');}if(await p.locator('#archive-sort-work-trial').count()){await click('#archive-sort-work-trial');const title={'sort-insertion-work':'同じ値の札の順序を守れました','sort-selection-work':'同じ値の順序が変わる列を見つけました','sort-cost-work':'二つの手順の比較回数を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive sorting work trial failed');}if(await p.locator('#archive-run-sorting-trial').count()){await click('#archive-run-sorting-trial');const title={'detect-natural-runs':'到着順を保つ並びを作れました','merge-run-ties':'同じ番号の到着順を保てました','measure-merge-order':'書き戻す枚数を減らせました','measure-merge-growth':'整列方法ごとの手間を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive run sorting trial failed');}if(await p.locator('#archive-heap-work-trial').count()){await click('#archive-heap-work-trial');const title={'build-heap-work':'最大ヒープを作れました','extract-heap-work':'同じ箱で位置を確定できました','ties-heap-work':'同じ値の順序を確かめました','measure-heap-work':'構築と整え直しの手間を比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive heap work trial failed');}if(await p.locator('#archive-distribution-trial').count()){await click('#archive-distribution-trial');const title={'count-distribution':'到着順を保って置けました','radix-distribution':'２桁の札を番号順に並べました','bucket-distribution':'箱の中も番号順に整えました','cost-distribution':'仕分けの手間を決める条件が分かりました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive distribution trial failed');}if(await p.locator('#harbor-dependencies-trial').count()){await click('#harbor-dependencies-trial');const title={'harbor-closure':'二つの道をつないで届きました','harbor-round-trip':'出発地へ戻れる道を確かめました','harbor-task-order':'出航準備を順番に進められました','harbor-stopped-work':'循環する作業と待つ作業を見分けました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('harbor dependencies trial failed');}if(await p.locator('#mountain-route-evidence-trial').count()){await click('#mountain-route-evidence-trial');const title={'mountain-fix-distance':'山の村への最短時間を確定しました','mountain-replay-route':'通る順番を復元できました','mountain-all-distances':'返礼のある地図で費用を確かめました','mountain-negative-route':'道がない場合と費用が下がり続ける場合を見分けました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('mountain route evidence trial failed');}if(await p.locator('#mountain-spanning-trial').count()){await click('#mountain-spanning-trial');const title={'grow-mountain-tree':'プリム法で集落をつなげました','join-mountain-trees':'クラスカル法で集落をつなげました','compare-mountain-trees':'二つの目的に合う道を選べました','mountain-tree-forest':'分断された地図で最小全域森を作れました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('mountain spanning work trial failed');}if(await p.locator('#archive-pattern-trial').count()){await click('#archive-pattern-trial');const title={'archive-pattern-prefix':'重なる合図を見つけました','archive-pattern-suffix':'一致した末尾から送り幅を決めました','archive-pattern-letter':'合図にない文字を飛び越せました','archive-pattern-costs':'照合ごとの比較回数を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive pattern work trial failed');}if(await p.locator('#archive-common-trial').count()){await click('#archive-common-trial');const title={'archive-common-candidates':'共通する最も長い並びを見つけました','archive-common-cells':'小さい問いから長さの表を作れました','archive-common-trace':'同じ長さの別の答えを見つけました','archive-common-memory':'同じ問いの答えを使い回せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive common work trial failed');}if(await p.locator('#archive-regex-trial').count()){await click('#archive-regex-trial');const title={'regex-build-union':'選択と繰り返しを組み立てました','regex-build-optional':'省略と一文字以上の条件を作れました','regex-keep-branches':'次に読める印をすべて見つけました','regex-match-scope':'全体と途中の一致を区別できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive regex trial failed');}if(await p.locator('#archive-gate-states-trial').count()){await click('#archive-gate-states-trial');const title={'gate-states-start':'最初の候補をすべて見つけました','gate-states-steps':'候補の集合で行き先を決めました','gate-states-accept':'入力を読み終えた状態で判定できました','gate-states-compare':'二つの表の違いを見分けました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive gate state trial failed');}if(await p.locator('#valley-database-pipeline-trial').count()){await click('#valley-database-pipeline-trial');const title={'db-components':'台帳の担当と役割を確かめました','db-order':'問い合わせを受けて結果を返しました','db-plan':'読むページと返す札を比べました','db-buffer':'残っていたページを使って調べました','db-journal':'在庫と注文の結果がそろいました','db-independence':'台帳を変えても同じ答えが返りました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('valley database pipeline trial failed');}if(await p.locator('#observatory-som-grid-trial').count()){await click('#observatory-som-grid-trial');const title={'som-grid-winner':'入力に最も近いマスを見つけました','som-grid-move':'地図の位置に応じた動きを確かめました','som-grid-schedule':'学習で変わったマスの並び方を確かめました','som-grid-quality':'二つの測り方で地図を比べました','som-grid-read':'新しい花と種名を地図で照らし合わせました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory som grid trial failed');}if(await p.locator('#observatory-soft-clusters-trial').count()){await click('#observatory-soft-clusters-trial');const title={'mixture-model':'二つの分布を重ねる仕組みを確かめました','mixture-expectation':'どちらの源かを割合で見積もりました','mixture-maximization':'見込みの割合を使って源の特徴を更新しました','mixture-repeat':'初め方で変わる結果を比べました','mixture-compare':'一つの組と二つの見込みを比べました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory soft clusters trial failed');}if(await p.locator('#observatory-cluster-map-trial').count()){await click('#observatory-cluster-map-trial');const title={'cluster-map-rounds':'近さと平均で組を作りました','cluster-map-starts':'出発点によって変わる組を比べました','cluster-map-scale':'目盛によって近さが変わりました','cluster-map-number':'三つのまとまり方を比べました','cluster-map-species':'名前と測定値のまとまりを比べました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory cluster map trial failed');}if(await p.locator('#observatory-learned-features-trial').count()){await click('#observatory-learned-features-trial');const title={'learned-forward':'二段の映り方と予測を確かめました','learned-update':'損失から各段の係数を更新しました','learned-curve':'調整とともに損失が変わりました','learned-space':'途中の段で覚えた特徴を調べました','learned-transfer':'特徴を使い回せる範囲を確かめました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory learned features trial failed');}if(await p.locator('#observatory-feature-basis-trial').count()){await click('#observatory-feature-basis-trial');const title={'basis-shapes':'模様を見分ける手がかりを選びました','basis-square':'二乗で両側の水晶を拾いました','basis-curve':'曲がった変化を予測できました','basis-product':'風に応じて温度の効き方が変わりました','basis-assumptions':'同じ手本から違う予測が出る理由を確かめました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory feature basis trial failed');}if(await p.locator('#observatory-tree-votes-trial').count()){await click('#observatory-tree-votes-trial');const title={'tree-votes':'票の重みで判定が変わりました','tree-bagging':'異なる手本から木の判定を合わせました','tree-forest':'くじで選ぶ特徴の違いを確認しました','tree-oob':'訓練に使わなかった札で判定しました','tree-boosting':'誤りを次の木の学習に生かしました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory tree votes trial failed');}if(await p.locator('#observatory-decision-tree-trial').count()){await click('#observatory-decision-tree-trial');const title={'decision-splits':'花の記録を分ける質問を選びました','decision-route':'答えに合わせて葉まで進みました','decision-grow':'木の深さと正解数を比べました','decision-prune':'検証の結果で枝を減らしました','decision-regression':'葉の平均から明るさを予測しました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory decision tree trial failed');}if(await p.locator('#observatory-probability-ranking-trial').count()){await click('#observatory-probability-ranking-trial');const title={'ranking-odds':'予測の点から確率を求めました','ranking-train':'正解に近づくように係数を更新しました','ranking-fit':'検証の損失で候補を選びました','ranking-thresholds':'誤判定と見逃しを比べました','ranking-roc':'しきい値の移り変わりを曲線にしました','ranking-calibration':'順位と確率の違いを確かめました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory ranking trial failed');}if(await p.locator('#observatory-model-search-trial').count()){await click('#observatory-model-search-trial');const title={'search-folds':'訓練と検証の組を入れ替えました','search-grid':'全候補の検証結果から鑑定法を選びました','search-random':'引いた候補を使って鑑定法を選びました','search-refit':'鑑定法を固定して最終テストを行いました','search-groups':'同じ水晶の記録を一緒の組にしました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory search trial failed');}if(await p.locator('#observatory-penalty-tuning-trial').count()){await click('#observatory-penalty-tuning-trial');const title={'penalty-objective':'誤差と罰則を分けて計算しました','penalty-coefficients':'罰則に応じて係数を調整しました','penalty-scale':'目盛や特徴の関係で係数が変わりました','penalty-validation':'別の観測を使って予測を選びました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory penalty trial failed');}if(await p.locator('#observatory-learning-curves-trial').count()){await click('#observatory-learning-curves-trial');const title={'curve-fit':'手本に合いすぎた予測を見つけました','curve-bias':'平均のずれとばらつきを区別しました','curve-samples':'手本の数と二つの成績を比べました','curve-manage':'検証に合わせて手を考えました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('observatory learning curves trial failed');}if(await p.locator('#observatory-prepare-records-trial').count()){await click('#observatory-prepare-records-trial');const title={'prep-observe-scale':'訓練から決めた尺度で比べられました','prep-observe-missing':'欠けた位置を残せました','prep-observe-color':'未登録の色と空欄を区別できました','prep-observe-flow':'訓練とテストの使い方を確かめました','prep-observe-results':'同じ記録で二つの方式を比較しました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('observatory record preparation trial failed');}if(await p.locator('#observatory-lamp-regression-trial').count()){await click('#observatory-lamp-regression-trial');const title={'lamp-regression-task':'回帰で予測する値を決めました','lamp-regression-fit':'誤差に合わせて直線が変わりました','lamp-regression-gradient':'誤差を減らす向きと歩幅を確かめました','lamp-regression-neighbor':'近い手本の平均で予測しました','lamp-regression-error':'数え方で評価が変わりました','lamp-regression-holdout':'訓練になかった明るさを調べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('lamp regression trial failed');}if(await p.locator('#observatory-iris-fieldwork-trial').count()){await click('#observatory-iris-fieldwork-trial');const title={'iris-fieldwork-features':'測定値と予測する種類を決めました','iris-fieldwork-split':'訓練・検証・テストの記録を分けられました','iris-fieldwork-model':'検証で当たった方法を選べました','iris-fieldwork-neighbors':'検証から見る件数を選びました','iris-fieldwork-metrics':'取り置いた記録で誤りを集計しました','iris-fieldwork-leak':'テストの情報が混ざる影響を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('observatory iris fieldwork trial failed');}if(await p.locator('#archive-reductions-trial').count()){await click('#archive-reductions-trial');const title={'reduction-build':'停止に合わせて受理する門を作れました','reduction-direction':'帰着の向きと答えの関係を確かめました','reduction-equivalence':'受理集合の比較で空かを調べました','reduction-problems':'機械によって判定できる範囲が違うと分かりました','reduction-rice':'Rice の定理が当てはまる性質を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive reductions trial failed');}if(await p.locator('#archive-halting-review-trial').count()){await click('#archive-halting-review-trial');const title={'halt-code':'番号から手順を読み戻せました','halt-build':'鏡と反対に動く手順ができました','halt-diagonal':'両方の答えで矛盾することが分かりました','halt-evidence':'試行の打ち切りと個別の根拠を区別しました','halt-brief':'文庫長に鏡の限界を伝えました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive halting review trial failed');}if(await p.locator('#archive-pumping-trial').count()){await click('#archive-pumping-trial');const title={'pump-order':'門と自分が選ぶ順番を確かめました','pump-regular':'有限状態では二色の個数を保てませんでした','pump-context':'山札の補題でも三色の個数を保てませんでした','pump-contrast':'伸縮できる分け方を見つけました','pump-converse':'補題に合っても正規とは限らないことを確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive pumping trial failed');}if(await p.locator('#archive-models-trial').count()){await click('#archive-models-trial');const title={'models-memory':'門が覚えられることを比べました','models-regular':'状態と文法の両方で確かめました','models-tapes':'山札と帯の動きで違いを確かめました','models-halting':'停止と試行の打ち切りを区別しました','models-inclusion':'四つの言語の範囲を比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive formal models trial failed');}if(await p.locator('#archive-list-scrolls-trial').count()){await click('#archive-list-scrolls-trial');const title={'listing-recognize':'受理と停止の違いを確かめました','listing-schedule':'止まらない巻物があっても調べられました','listing-search':'見つかったときに受理できました','listing-grammar':'受理した巻物の印だけが残りました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive listing scrolls trial failed');}if(await p.locator('#archive-copy-tape-trial').count()){await click('#archive-copy-tape-trial');const title={'tape-copy-mark':'複写した印に目印を付けました','tape-copy-carry':'区切りの先に印を写せました','tape-copy-restore':'複写を残して元の印を戻しました','tape-copy-extend':'入力の外に書くときの動きを確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive copy tape trial failed');}if(await p.locator('#archive-bounded-scroll-trial').count()){await click('#archive-bounded-scroll-trial');const title={'bounded-mark-three':'帯の中で三色を照合しました','bounded-derive-three':'書き換えの札で aabbcc を作れました','bounded-compare-three':'空の列の扱いを見分けました','bounded-search-three':'どこまで調べればよいか確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive bounded scroll trial failed');}if(await p.locator('#archive-mirror-rules-trial').count()){await click('#archive-mirror-rules-trial');const title={'mirror-select-start':'文法の開始変数を決めました','mirror-pair-moves':'札を積む動きと取る動きを組にしました','mirror-join-paths':'同じ状態を境目に道をつなぎました','mirror-compare-grammar':'門と文法が通す並びを比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive mirror rules trial failed');}if(await p.locator('#archive-state-elimination-trial').count()){await click('#archive-state-elimination-trial');const title={'bridge-add-ends':'入口と出口を分けられました','bridge-eliminate-b':'B を経由する道をまとめました','bridge-eliminate-a':'門の表を一枚の式にできました','bridge-compare-order':'二つの式が通す並びを比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive state elimination trial failed');}if(await p.locator('#archive-nested-trial').count()){await click('#archive-nested-trial');const title={'nested-do-stack':'正しい入れ子だけを通せました','nested-do-grammar':'入れ子の文法を組み立てました','nested-grammar-stack':'文法の規則を山札で確かめました','nested-stack-bound':'積める深さによる違いを確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive nested trial failed');}await click('#new-check');}await click('#finish');await click('#new-back');};
  const midQuest=async (id,moves)=>{await choose(id.split('-')[0],id,`[data-mid-quest="${id}"]`);await actions('data-mid-action',moves);await click('#finish');await click('#back');};
  const fsQuest=async(id,moves)=>{await choose(id.split('-')[0],id,`[data-fs-quest="${id}"]`);await actions('data-fs-action',moves);await click('#finish');await click('#back');};
  stage='opening';await click('#new');await click('#next');await click('#accept');await actions('data-command',['forward','forward']);await click('#execute');await click('#return');await click('#back');
  const skipKaede=new URL(page.url()).searchParams.has('skip-kaede');stage='workshop';if(!skipKaede){await choose('workshop','forest','#outside');await click('#forest-accept');await actions('data-command',['forward','right','forward']);await click('#execute');await click('#return');await click('#back');}await choose('workshop','branch','[data-encounter="branch"]');await journey(['forward','ifWall','forward']);if(skipKaede){await choose('workshop','loop','[data-encounter="loop"]');await journey(['twice','right','twice']);}await newQuest('workshop-steps');await newQuest('workshop-expressions');await newQuest('workshop-flower-trace');await newQuest('workshop-functions');await newQuest('workshop-two-dispensers');await newQuest('workshop-order-contract');await newQuest('workshop-gate-tests');await newQuest('workshop-build-counter');await newQuest('workshop-recursion-choice');
  const visits={
   river:async()=>{stage='river';await travel('river');await choose('river','river','#help');await journey(['forward','ifWall','forward']);await newQuest('river-signals');},
   harbor:async()=>{stage='harbor';await travel('harbor');await choose('harbor','harbor-message','#help');await actions('data-point',['light','hill','home']);await click('#finish');await click('#back');await newQuest('harbor-parallel');await newQuest('harbor-structure-choice');await newQuest('harbor-manifest-tools');await newQuest('harbor-dependencies');await newQuest('harbor-board-tools');},
   city:async()=>{stage='city';await travel('city');await choose('city','city-sort','#market');await actions('data-swap',[0,1,2,1,0]);await click('#finish');await click('#back');await choose('city','city-queue','#guild');for(const s of ['#queue-put','#queue-put','#queue-put','[data-take="A"]','#queue-put','[data-take="B"]','[data-take="C"]','[data-take="D"]'])await click(s);await click('#finish');await click('#back');},
  };
  const reverse=new URL(page.url()).searchParams.has('reverse');for(const id of reverse?['city','harbor','river']:['river','harbor','city'])await visits[id]();
  stage='archive';await travel('archive');await midQuest('archive-search',['pick:0','pick:4']);await midQuest('archive-filter',['book','mountain','test']);await newQuest('archive-searches');await newQuest('archive-title-work');await newQuest('archive-algorithm-choice');await newQuest('archive-search-policy');await newQuest('archive-sort-work');await newQuest('archive-run-sorting');await newQuest('archive-heap-work');await newQuest('archive-distribution-work');await newQuest('archive-pattern-work');await newQuest('archive-common-work');await newQuest('archive-regex-work');await newQuest('archive-gate-states');await newQuest('archive-nested-work');await newQuest('archive-state-elimination');await newQuest('archive-mirror-rules');await newQuest('archive-bounded-scroll');await newQuest('archive-copy-tape');await newQuest('archive-list-scrolls');await newQuest('archive-models');await newQuest('archive-pumping');await newQuest('archive-halting-review');await newQuest('archive-reductions');await newQuest('archive-style-handoff');
  stage='windmill';await travel('windmill');await midQuest('windmill-lamp',['AND','test']);await midQuest('windmill-order',['A','B','C','D']);await newQuest('windmill-signals');
  stage='mountain';await travel('mountain');for(const [id,path] of Object.entries({'mountain-connect':['ridge','village'],'mountain-hops':['ridge','village']})){await choose('mountain',id,`[data-mountain-quest="${id}"]`);await actions('data-mountain-next',path);await click('#finish');await click('#back');}
  await choose('mountain','mountain-time','[data-mountain-quest="mountain-time"]');await actions('data-mountain-next',['forest','stream','village']);await click('#finish');await click('#back');await newQuest('mountain-route-evidence');await newQuest('mountain-spanning-work');
  stage='valley';await travel('valley');for(const [id,path] of Object.entries({'data-filter':['pick:A','pick:D','check'],'data-join':['A:10','B:20','C:10','D:10']})){await choose('valley',id,`[data-expansion="${id}"]`);await actions('data-expansion-action',path);await click('#finish');await click('#back');}await newQuest('valley-records');await newQuest('valley-ledger-io');await newQuest('valley-recover-reading');await newQuest('valley-prepare-orders');await newQuest('valley-database-pipeline');
  stage='sky';await travel('sky');for(const [id,path] of Object.entries({'tower-forward':['A:west','B:east','C:west'],'tower-packets':['1','2','3']})){await choose(id.startsWith('tower-')?'sky':'mist',id,`[data-tg-quest="${id}"]`);await actions('data-tg-action',path);await click('#finish');await click('#back');}
  stage='mist';await travel('mist');for(const [id,path] of Object.entries({'gate-verify':['directory','call:trusted','confirmed'],'gate-access':['cycle:ren','cycle:yuno','cycle:yuno','check']})){await choose(id.startsWith('tower-')?'sky':'mist',id,`[data-tg-quest="${id}"]`);await actions('data-tg-action',path);await click('#finish');await click('#back');}await newQuest('gate-ledger-policy');
  stage='forge';await travel('forge');await fsQuest('forge-bits',['toggle:0','toggle:2','check','toggle:1','toggle:2','check']);await fsQuest('forge-cpu',['fetch','decode','execute','fetch','decode','execute']);
  stage='station';await travel('station');await fsQuest('station-fcfs',['B','C','A']);await newQuest('station-sharing');
  stage='climax';await dismiss();await p.getByRole('button',{name:'これまでの出来事を見る'}).click();await p.getByRole('button',{name:/各地をつなぐ集い/}).click();const steps=await p.evaluate(async()=>(await import('./src/story-climax.js')).climaxSteps);for(let i=0;i<steps.length;i++){await click(`[data-climax-action="${steps[i].answer}"]`);if(i===steps.length-1||steps[i+1].quest!==steps[i].quest)await click('#climax-continue');}await click('#climax-finish');
  stage='four-regions';if(await p.locator('#unlock-map').count())await p.locator('#unlock-map').click();if(!(await p.locator('.travel-scene').innerText()).includes('今いる場所：風待ちの駅'))throw Error('集いの後に旅の出発地点が変わりました');const regions=await p.evaluate(async()=>{const m=await import('./src/four-regions.js'),needed={garden:'garden-sets',observatory:'observatory-evaluate',tailor:'tailor-testing',guide:'guide-access'};return m.fourRegionIds.map(region=>{const entries=Object.entries(m.fourRegions[region].quests),chosen=entries.slice(0,2),required=entries.find(([id])=>id===needed[region]);if(required&&!chosen.some(([id])=>id===required[0]))chosen.push(required);return {region,quests:chosen.map(([id,q])=>({id,answers:q.scenarios.map(s=>s.answer)}))};});});
  for(const [index,r] of regions.entries()){if(index)await click('#travel');await click(`[data-travel-place="${r.region}"]`);await click('#travel-depart');for(const q of r.quests){await choose(r.region,q.id,`[data-four-quest="${q.id}"]`);for(const answer of q.answers){for(const i of answer)await click(`[data-four-choice="${i}"]`);await click('#four-check');}await click('#finish');await click('#four-back');}const extra={garden:'garden-mosaic',observatory:'observatory-devices',guide:'guide-privacy'}[r.region];if(extra)await newQuest(extra);if(r.region==='guide')await newQuest('guide-release-duty');if(r.region==='observatory'){await newQuest('observatory-iris-fieldwork');await newQuest('observatory-lamp-regression');await newQuest('observatory-prepare-records');await newQuest('observatory-learning-curves');await newQuest('observatory-penalty-tuning');await newQuest('observatory-model-search');await newQuest('observatory-probability-ranking');await newQuest('observatory-decision-tree');await newQuest('observatory-tree-votes');await newQuest('observatory-feature-basis');await newQuest('observatory-learned-features');await newQuest('observatory-cluster-map');await newQuest('observatory-soft-clusters');await newQuest('observatory-som-grid');}}
  stage='garden-prerequisites';await travel('garden');
  for(const [name,sequence] of [
   ['simple',['answer:1:1','counter:none','witness:0','next','answer:0:1','counter:1','witness:2','next','answer:0:0','counter:0','witness:none','next']],
   ['negation',['answer:1:0','counter:1','witness:0','next','answer:1:1','counter:2','witness:none','next','answer:0:0','counter:none','witness:1','next']],
  ]){
   await choose('garden',`garden-quantifiers-${name}`,`#quantifiers-${name}`);
   await actions('data-quantifiers-action',sequence);await click('#quantifiers-finish');await click('#quantifiers-back');
  }
  for(const [name,scenes] of [
   ['relation',[['0:0','0:1','1:1'],['0:1','2:0']]],
   ['function',[['0:0','1:0','2:1'],['0:1','1:0','2:0']]],
  ]){
   await choose('garden',`garden-relations-${name}`,`#relations-${name}`);
   for(const pairs of scenes){await actions('data-relation-pair',pairs);await click('#relation-check');}
   await click('#relation-finish');await click('#relation-back');
  }
  for(const [name,sequence] of [
   ['derive',['answer:アオ','check','answer:ビー','check']],
   ['unify',['answer:アオ','check','answer:なし','check','answer:ビー','check','answer:なし','check']],
  ]){
   await choose('garden',`garden-logic-${name}`,`#logic-${name}`);
   await actions('data-logic-action',sequence);await click('#logic-finish');await click('#logic-back');
  }
  stage='endgame';await choose('garden','garden-shelter','[data-four-quest="garden-shelter"]');for(const answer of [[1,2,3],[2],[1]]){for(const i of answer)await click(`[data-four-choice="${i}"]`);await click('#four-check');}await click('#finish');await click('#four-back');
  await choose('garden','garden-counterexample','[data-four-quest="garden-counterexample"]');if(!await p.locator('[data-four-choice]').count())throw Error('以前のお手伝いに戻れません');
  await p.reload();await click('#continue');if(!await p.locator('[data-four-choice]').count())throw Error('保存したお手伝いを再開できません');
  stage='workshop-debug';
  await click('#four-back');await travel('workshop');
  for(const [name,sequence] of [
   ['name',['answer:minutes','answer:open']],
   ['comment',['answer:reason','answer:why']],
  ]){
   await choose('workshop','workshop-instructions-'+name,'#instructions-'+name);
   await actions('data-instructions-action',sequence);
   await click('#instructions-finish');await click('#instructions-back');
  }
  for(const [name,sequence] of [
   ['trace',['step','step','mark','next','step','mark','next']],
   ['breakpoint',['point:2','run','step','mark','next','point:1','run','step','mark','next']],
   ['repair',['rule:赤','test:0','test:1','test:2','review','probe:2','conclude:untested']],
  ]){
   await choose('workshop','workshop-debug-'+name,'#debug-'+name);
   await actions('data-debug-action',sequence);
   await click('#debug-finish');await click('#debug-back');
  }
  stage='relay-application-protocols';
  await travel('sky');
  await choose('sky','tower-name-lab','#name-lab');
  await actions('data-name-action',['lookup','address:21','lookup','address:35','lookup','missing','cache','lookup','address:48','dns:a','dns:tld','dns:authority','dns:a','dns:expiry']);
  await click('#name-finish');await click('#name-back');
  await choose('sky','tower-http-request','#http-request');
  await actions('data-http-action',['path:river','method:GET','send','check','path:hill','method:GET','send']);
  await p.reload();await click('#continue');
  if(!(await p.locator('.panel').innerText()).includes('丘の道は通れます'))throw Error('HTTP の返事が再開時に消えました');
  await actions('data-http-action',['check','path:missing','method:GET','send','check']);
  await click('#http-finish');await click('#http-back');
  stage='relay-uri';
  await choose('sky','tower-http-compare','#http-compare');
  for(const path of ['river','hill']){
   await actions('data-http-action',['path:'+path,'method:GET','send','method:HEAD','send','check']);
  }
  await actions('data-http-action',['uri:host','uri:reuse','uri:resolved','uri:target','uri:browser']);
  await click('#http-finish');await click('#http-back');
  stage='relay-distributed-patterns';
  await newQuest('tower-distributed-patterns');
  stage='relay-socket-exchange';
  await newQuest('tower-socket-exchange');
  stage='relay-datagram-rules';
  await newQuest('tower-datagram-rules');
  await newQuest('tower-network-needs');
  stage='relay-network-layers';
  const setLabel=async(kind,value)=>{
   await p.locator('#layers-'+kind).selectOption(value);
   await click('#layers-set-'+kind);
  };
  const layers=steps=>actions('data-layers-action',steps);
  const finishLayers=async()=>{await click('#layers-finish');await click('#layers-back');};
  await choose('sky','tower-layers-wrap','#layers-wrap');
  for(const [inner,outer] of [['river','sky'],['city','harbor']]){
   await setLabel('inner',inner);await setLabel('outer',outer);await layers(['check','next']);
  }
  await finishLayers();
  await choose('sky','tower-layers-relay','#layers-relay');
  for(const outer of ['archive','windmill']){
   await layers(['remove']);await setLabel('outer',outer);await layers(['send','next']);
  }
  await finishLayers();
  await choose('sky','tower-layers-route','#layers-route');
  for(const hops of [['sky','archive','river'],['windmill','sky','city']]){
   for(const outer of hops){await setLabel('outer',outer);await layers(['send']);}
   await layers(['next']);
  }
  await layers(['layer:application','layer:port','layer:ip','layer:frame','layer:physical','layer:ip']);
  await finishLayers();
  stage='relay-switching';
  await choose('sky','tower-queue-lab','#queue-lab');
  await actions('data-queue-action',['send:A','send:B','send:A','send:B','send:A','send:B','send:C','send:A','wait','wait','send:B']);
  for(const answer of ['shared','tradeoff']){
   await actions('data-queue-action',[...Array(4).fill('switch:tick'),'switch:'+answer]);
  }
  await click('#queue-finish');await click('#queue-back');
  stage='relay-internet-networks';
  await newQuest('tower-internet-networks');
  stage='relay-network-devices';
  await newQuest('tower-network-devices');
  stage='relay-direct-link';
  await newQuest('tower-direct-link');
  stage='relay-shared-channel';
  await newQuest('tower-shared-channel');
  stage='relay-wired-wireless';
  await newQuest('tower-wired-wireless');
  stage='relay-campus-lan';
  await newQuest('tower-campus-lan');
  stage='relay-mobile-handoff';
  await newQuest('tower-mobile-handoff');
  stage='relay-intermittent-delivery';
  await newQuest('tower-intermittent-delivery');
  stage='relay-network-basics';
  await newQuest('tower-network-basics');
  stage='relay-ipv4-forwarding';
  for(const [kind,answers] of [['short',['old','new']],['long',['old','old','new']]]){
   await choose('sky','tower-dnsexpiry-'+kind,'#dnsexpiry-'+kind);
   await actions('data-dnsexpiry-action',answers.map(answer=>'answer:'+answer));
   await click('#dnsexpiry-finish');await click('#dnsexpiry-back');
  }
  const prefix=steps=>actions('data-route-prefix-action',steps);
  const finishPrefix=async()=>{await click('#route-prefix-finish');await click('#route-prefix-back');};
  await choose('sky','tower-routeprefix-specific','#routeprefix-specific');
  await prefix(['toggle:default','toggle:one','toggle:two','check','route:B']);await finishPrefix();
  await choose('sky','tower-routeprefix-fallback','#routeprefix-fallback');
  await prefix(['toggle:default','check','route:R']);await finishPrefix();
  await choose('sky','tower-routeprefix-compare','#routeprefix-compare');
  await prefix(['route:B','route:A','route:C','route:R','ipv4:quarter','ipv4:half','ipv4:default','ipv4:no-route','ipv4:expired']);
  await finishPrefix();
  stage='relay-network-scale';
  await newQuest('tower-network-scale');
  stage='relay-routing-choices';
  await newQuest('tower-routing-choices');
  stage='relay-programmable';
  await newQuest('tower-programmable-relay');
  stage='relay-quantum-link';
  await newQuest('tower-quantum-link');
  stage='relay-propagation-paths';
  await newQuest('tower-propagation-paths');
  stage='relay-defensive-review';
  await newQuest('tower-defensive-review');
  stage='relay-secure-paths';
  await newQuest('tower-secure-paths');
  stage='relay-network-watch';
  await newQuest('tower-network-watch');
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')));
  const entries=['valley-database-pipeline','observatory-evaluate','archive-searches','archive-title-work','archive-algorithm-choice','archive-search-policy','archive-sort-work','archive-run-sorting','archive-heap-work','archive-distribution-work','archive-pattern-work','archive-common-work','archive-regex-work','archive-gate-states','archive-nested-work','archive-state-elimination','archive-mirror-rules','archive-bounded-scroll','archive-copy-tape','archive-list-scrolls','archive-models','archive-pumping','archive-halting-review','archive-reductions','archive-style-handoff','forge-bits','valley-records','valley-ledger-io','valley-recover-reading','valley-prepare-orders','river-signals','mountain-route-evidence','mountain-spanning-work','garden-mosaic','guide-access','garden-sets','tower-forward','station-sharing','harbor-parallel','harbor-structure-choice','harbor-manifest-tools','harbor-dependencies','harbor-board-tools','workshop-steps','tailor-testing','gate-access','gate-ledger-policy','guide-privacy','guide-release-duty','windmill-signals','observatory-devices','observatory-iris-fieldwork','observatory-lamp-regression','observatory-prepare-records','observatory-learning-curves','observatory-penalty-tuning','observatory-model-search','observatory-probability-ranking','observatory-decision-tree','observatory-tree-votes','observatory-feature-basis','observatory-learned-features','observatory-cluster-map','observatory-soft-clusters','observatory-som-grid','tower-name-lab','tower-http-request','tower-network-needs'];
  entries.push('tower-layers-wrap','tower-layers-relay','tower-layers-route','tower-queue-lab','tower-internet-networks','tower-network-devices','tower-direct-link','tower-shared-channel','tower-wired-wireless','tower-campus-lan','tower-mobile-handoff','tower-intermittent-delivery','tower-network-basics','tower-routing-choices');
  entries.push('tower-http-compare','tower-distributed-patterns','tower-socket-exchange','tower-datagram-rules','tower-dnsexpiry-short','tower-dnsexpiry-long','tower-routeprefix-specific','tower-routeprefix-fallback','tower-routeprefix-compare','tower-network-scale','tower-programmable-relay','tower-quantum-link','tower-propagation-paths','tower-defensive-review','tower-secure-paths','tower-network-watch');
  entries.push('workshop-debug-trace','workshop-debug-breakpoint','workshop-debug-repair','workshop-expressions','workshop-flower-trace','workshop-functions','workshop-two-dispensers','workshop-order-contract','workshop-gate-tests','workshop-build-counter','workshop-recursion-choice');
  const missing=entries.filter(id=>!saved.completed.includes(id));const expectedStories=['workshop','river','city','harbor','archive','windmill','mountain','valley','sky','mist','forge','station'];const missingStories=expectedStories.filter(id=>!(skipKaede&&id==='workshop')&&!saved.storyHeard?.includes(id));
  return {ok:saved.storyClimaxComplete&&saved.storyReflectionSeen&&saved.storyGatheringSeen&&!missingStories.length&&saved.completed.includes('garden-shelter')&&regions.every(r=>r.quests.every(q=>saved.completed.includes(q.id)))&&!errors.length&&!missing.length,stage,reverse,completed:saved.completed.length,missing,missingStories,errors};
 }catch(e){return {ok:false,stage,error:String(e),heading:await p.locator('h1').allTextContents(),body:(await p.locator('body').innerText()).slice(0,1500),errors};}
 finally{await c.close();}
}
