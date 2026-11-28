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
  const completeNewStage=async({operationTrial})=>{
   const step=p.locator('#new-step'),before=await step.innerText();
   if(operationTrial){
    const button=p.locator('#new-check').locator('..').locator('button[aria-controls]');
    const reportId=await button.getAttribute('aria-controls');
    const heading=p.locator('#'+reportId+' h4');
    if(!await heading.count())await button.click();
    const result=await heading.innerText();
    if(!result || result==='操作の選び方と結果を確認しましょう'){
     throw Error('操作の試験に失敗しました '+operationTrial);
    }
   }
   await click('#new-check');
   if(await step.innerText()===before)throw Error('場面が進みません '+before);
  };
  const newQuest=async id=>{const q=await p.evaluate(async id=>(await import('./src/new-entrances.js')).newEntrances[id],id);await choose(q.region,id,`[data-new-quest="${id}"]`);for(const s of q.scenarios){for(const n of s.answer)await click(`[data-new-choice="${n}"]`);if(await p.locator('#datagram-trial').count()){await click('#datagram-trial');if(!(await p.locator('#new-status').innerText()).includes('4件中4件成功'))throw Error('stop-and-wait trial failed');}if(await p.locator('#workshop-function-trial').count()){await click('#workshop-function-trial');if(!await p.getByRole('heading',{name:'3件中3件成功'}).count())throw Error('workshop function trial failed');}if(await p.locator('#workshop-dispenser-trial').count()){await click('#workshop-dispenser-trial');if(!await p.getByRole('heading',{name:'２台を別々に使えました'}).count())throw Error('dispenser trial failed');}if(await p.locator('#workshop-contract-trial').count()){await click('#workshop-contract-trial');if(!await p.getByRole('heading',{name:'説明と道具の動きが一致しました'}).count())throw Error('order contract trial failed');}if(await p.locator('#workshop-gate-trial').count()){await click('#workshop-gate-trial');if(!await p.getByRole('heading',{name:'選んだ試験で不具合を見つけました'}).count())throw Error('gate test design failed');}if(await p.locator('#workshop-build-trial').count()){await click('#workshop-build-trial');const title={'counter-build':'ビルドと実行の結果を比べました','counter-debug':'最初に数がずれる場所を見つけました','counter-repair':'修正版の二つの結果を確認できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('build workbench trial failed');}if(await p.locator('#valley-ledger-trial').count()){await click('#valley-ledger-trial');if(!await p.getByRole('heading',{name:'目的の値を確認できました'}).count())throw Error('ledger I/O trial failed');}if(await p.locator('#valley-recovery-trial').count()){await click('#valley-recovery-trial');if(!await p.getByRole('heading',{name:'成功と失敗の両方で鍵を返せました'}).count())throw Error('ledger recovery trial failed');}if(await p.locator('#gate-policy-trial').count()){await click('#gate-policy-trial');if(!await p.getByRole('heading',{name:'許可・拒否と記録を確かめました'}).count())throw Error('gate policy trial failed');}if(await p.locator('#valley-order-trial').count()){await click('#valley-order-trial');const title=s.operationTrial==='order-io'?'注文と処理結果を受け渡せました':'３つの注文列を正しく処理できました';if(!await p.getByRole('heading',{name:title}).count())throw Error('order program trial failed');}if(await p.locator('#harbor-structure-trial').count()){await click('#harbor-structure-trial');if(!await p.getByRole('heading',{name:'到着順で重複を除けました'}).count())throw Error('cargo structure trial failed');}if(await p.locator('#harbor-manifest-trial').count()){await click('#harbor-manifest-trial');const title={'manifest-shelf':'棚の位置と荷札が合いました','manifest-route':'巡回先を正しくつなげました','manifest-undo':'直前の変更だけを戻せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('harbor manifest trial failed');}if(await p.locator('#harbor-board-trial').count()){await click('#harbor-board-trial');const title=s.operationTrial==='harbor-format'?'船向けの数の表記になりました':'到着と出発を正しい欄に掲示できました';if(!await p.getByRole('heading',{name:title}).count())throw Error('harbor board trial failed');}if(await p.locator('#guide-release-trial').count()){await click('#guide-release-trial');const title=s.operationTrial==='guide-notices'?'利用条件と出典を確認できました':'二つの窓口で案内を訂正できました';if(!await p.getByRole('heading',{name:title}).count())throw Error('guide release trial failed');}if(await p.locator('#archive-text-trial').count()){await click('#archive-text-trial');if(!await p.getByRole('heading',{name:'目的の結果になりました'}).count())throw Error('archive text trial failed');}if(await p.locator('#archive-style-trial').count()){await click('#archive-style-trial');if(!await p.getByRole('heading',{name:'読みやすい説明と動作がそろいました'}).count())throw Error('archive style trial failed');}if(await p.locator('#archive-algorithm-trial').count()){await click('#archive-algorithm-trial');if(!await p.getByRole('heading',{name:'二つの方法を比べました'}).count())throw Error('archive algorithm trial failed');}if(await p.locator('#archive-search-policy-trial').count()){await click('#archive-search-policy-trial');const title={'search-linear-policy':'順不同の棚で最初の本を探せました','search-binary-policy':'番号順の棚で境目を見つけました','search-cost-policy':'本の冊数と比較回数を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive search policy trial failed');}if(await p.locator('#archive-sort-work-trial').count()){await click('#archive-sort-work-trial');const title={'sort-insertion-work':'同じ値の札の順序を守れました','sort-selection-work':'同じ値の順序が変わる列を見つけました','sort-cost-work':'二つの手順の比較回数を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive sorting work trial failed');}if(await p.locator('#archive-run-sorting-trial').count()){await click('#archive-run-sorting-trial');const title={'detect-natural-runs':'到着順を保つ並びを作れました','merge-run-ties':'同じ番号の到着順を保てました','measure-merge-order':'書き戻す枚数を減らせました','measure-merge-growth':'整列方法ごとの手間を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive run sorting trial failed');}if(await p.locator('#archive-heap-work-trial').count()){await click('#archive-heap-work-trial');const title={'build-heap-work':'最大ヒープを作れました','extract-heap-work':'同じ箱で位置を確定できました','ties-heap-work':'同じ値の順序を確かめました','measure-heap-work':'構築と整え直しの手間を比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive heap work trial failed');}if(await p.locator('#archive-distribution-trial').count()){await click('#archive-distribution-trial');const title={'count-distribution':'到着順を保って置けました','radix-distribution':'２桁の札を番号順に並べました','bucket-distribution':'箱の中も番号順に整えました','cost-distribution':'仕分けの手間を決める条件が分かりました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive distribution trial failed');}if(await p.locator('#harbor-dependencies-trial').count()){await click('#harbor-dependencies-trial');const title={'harbor-closure':'二つの道をつないで届きました','harbor-round-trip':'出発地へ戻れる道を確かめました','harbor-task-order':'出航準備を順番に進められました','harbor-stopped-work':'循環する作業と待つ作業を見分けました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('harbor dependencies trial failed');}if(await p.locator('#mountain-route-evidence-trial').count()){await click('#mountain-route-evidence-trial');const title={'mountain-fix-distance':'山の村への最短時間を確定しました','mountain-replay-route':'通る順番を復元できました','mountain-all-distances':'返礼のある地図で費用を確かめました','mountain-negative-route':'道がない場合と費用が下がり続ける場合を見分けました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('mountain route evidence trial failed');}if(await p.locator('#mountain-spanning-trial').count()){await click('#mountain-spanning-trial');const title={'grow-mountain-tree':'プリム法で集落をつなげました','join-mountain-trees':'クラスカル法で集落をつなげました','compare-mountain-trees':'二つの目的に合う道を選べました','mountain-tree-forest':'分断された地図で最小全域森を作れました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('mountain spanning work trial failed');}if(await p.locator('#archive-pattern-trial').count()){await click('#archive-pattern-trial');const title={'archive-pattern-prefix':'重なる合図を見つけました','archive-pattern-suffix':'一致した末尾から送り幅を決めました','archive-pattern-letter':'合図にない文字を飛び越せました','archive-pattern-costs':'照合ごとの比較回数を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive pattern work trial failed');}if(await p.locator('#archive-common-trial').count()){await click('#archive-common-trial');const title={'archive-common-candidates':'共通する最も長い並びを見つけました','archive-common-cells':'小さい問いから長さの表を作れました','archive-common-trace':'同じ長さの別の答えを見つけました','archive-common-memory':'同じ問いの答えを使い回せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive common work trial failed');}if(await p.locator('#archive-regex-trial').count()){await click('#archive-regex-trial');const title={'regex-build-union':'選択と繰り返しを組み立てました','regex-build-optional':'省略と一文字以上の条件を作れました','regex-keep-branches':'次に読める印をすべて見つけました','regex-match-scope':'全体と途中の一致を区別できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive regex trial failed');}if(await p.locator('#archive-gate-states-trial').count()){await click('#archive-gate-states-trial');const title={'gate-states-start':'最初の候補をすべて見つけました','gate-states-steps':'候補の集合で行き先を決めました','gate-states-accept':'入力を読み終えた状態で判定できました','gate-states-compare':'二つの表の違いを見分けました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive gate state trial failed');}if(await p.locator('#forge-realtime-energy-trial').count()){await click('#forge-realtime-energy-trial');const title={'os-rt-kind':'三つの仕事に必要な約束を分けられました','os-rt-records':'平均と期限を別々に確かめられました','os-rt-policy':'12刻までの期限をすべて守れました','os-rt-admit':'引き受ける量を見直せました','os-rt-drift':'基準の時刻に合わせて合図できました','os-rt-bound':'割込みを含む応答時間を見積もれました','os-rt-lock':'鍵を待つ仕事の遅れを減らせました','os-rt-energy-tight':'期限を守りながら消費を抑えられました','os-rt-energy-high':'早く待機に移る方法を選べました','os-rt-energy-low':'時間の余裕を使って消費を抑えられました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('realtime energy trial failed');}if(await p.locator('#forge-process-communication-trial').count()){await click('#forge-process-communication-trial');const title={'os-ipc-pipe':'届いた印を順番どおり受け取りました','os-ipc-eof':'書き口が閉じたことを確かめて読み終えました','os-ipc-shared':'一つの場所から同じ記録を読めました','os-ipc-order':'二つの値を揃えて渡せました','os-ipc-signal':'通知から二件の記録を確認できました','os-ipc-environment':'起動したときの設定がそれぞれに渡りました','os-ipc-media':'伝言・変数・分館で読み方の違いを確かめました','os-ipc-program':'子を指定どおり起動し、結果を最後まで読めました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('process communication trial failed');}if(await p.locator('#forge-link-and-load-trial').count()){await click('#forge-link-and-load-trial');const title={'os-link-pipeline':'巻物を実行まで順に用意できました','os-link-opt':'短い命令で同じ結果を得られました','os-link-symbol':'呼出し先を一つに決められました','os-link-relative':'置く位置を変えても呼出し先に届きました','os-link-load':'実行に必要な領域と開始位置を用意できました','os-link-shared':'必要な名前がある共有巻物で動かせました','os-link-lazy':'関数を初めて呼ぶときに名前を結べました','os-link-private':'命令を共有して回数は別々に記録できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('linker trial failed');}if(await p.locator('#forge-memory-layout-trial').count()){await click('#forge-memory-layout-trial');const title={'os-layout-image':'命令と変更する記録を別々に置けました','os-layout-zero':'初めに０になる領域を用意できました','os-layout-lifetime':'呼出しの後も使える箱を残せました','os-layout-fit':'続いた６枠を後の仕事に残せました','os-layout-frames':'連続する二つの仮想頁を割り当てられました','os-layout-buddy':'５枠が入る最小の箱を渡せました','os-layout-merge':'空いた片割れを合わせて８枠に戻せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('memory layout trial failed');}if(await p.locator('#forge-task-contexts-trial').count()){await click('#forge-task-contexts-trial');const title={'os-task-wait':'材料を待つ間に別の仕事を進められました','os-task-slice':'終わっていない仕事を待ち列に戻せました','os-task-wake':'材料の届いた仕事が実行待ちに戻りました','os-task-context':'止めた仕事の続きから動かせました','os-task-memory':'番地が同じでも別の枠を読めました','os-task-threads':'二つの作業が一つの記録を使えました','os-task-processes':'検査が終わっても窓口は値を使えました','os-task-roles':'受付から装置まで判断を分けられました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('task contexts trial failed');}if(await p.locator('#forge-smp-scheduling-trial').count()){await click('#forge-smp-scheduling-trial');const title={'os-smp-affinity':'控えの取り直しを含めて早く終えられました','os-smp-balance':'空いた炉にも待っていた仕事を回せました','os-smp-small':'１件の仕事を早く始められました','os-smp-failure':'残った炉で次の仕事を受け付けられました','os-smp-read':'更新した炉から最新の値を受け取れました','os-smp-write':'古い写しを無効にして更新できました','os-smp-evict':'写しを外しても最新の値を読めました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('two forges trial failed');}if(await p.locator('#forge-scheduler-policies-trial').count()){await click('#forge-scheduler-policies-trial');const title={'os-policy-response':'新しい仕事を早く始められました','os-policy-short':'完了までの合計時間を短くできました','os-policy-feedback':'待つ前に使った時間も数えられました','os-policy-aging':'修理にも炉を使う順番が来ました','os-policy-shares':'重み１対３で時間を分けられました','os-policy-timer':'１つの時計ですべての予定を知らせました','os-policy-deadline':'どちらの期限にも間に合いました','os-policy-interactive':'旅人に１刻で返事を届けられました','os-policy-late-deadline':'途中で交代して両方の期限を守れました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('forge scheduling trial failed');}if(await p.locator('#valley-parallel-queries-trial').count()){await click('#valley-parallel-queries-trial');const title={'dm-parallel-scan':'６頁を１回ずつ読めました','dm-parallel-average':'すべての荷物の平均を求められました','dm-parallel-join':'すべての一致を１回ずつ集めました','dm-parallel-skew':'組を漏らさず二人に分担できました','dm-parallel-arch':'棚だけを共有する構成を選べました','dm-parallel-time':'二人で早く終えられる場合を選べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('parallel query trial failed');}if(await p.locator('#valley-index-tuning-trial').count()){await click('#valley-index-tuning-trial');const title={'dm-tune-covering':'必要な品名まで索引に載せられました','dm-tune-visibility':'必要な頁の可視性を確かめられました','dm-tune-reads':'検索の多い日に合う索引を選べました','dm-tune-mixed':'よく使う検索用の索引を残せました','dm-tune-writes':'入荷日に必要な書込みを減らせました','dm-tune-copy':'村名の写しを使う費用を比べられました','dm-tune-rename':'村台帳と両方の写しを更新できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('index tuning trial failed');}if(await p.locator('#valley-query-plans-trial').count()){await click('#valley-query-plans-trial');const title={'dm-plan-access-narrow':'少ない頁で条件に合う荷物を見つけました','dm-plan-access-wide':'索引の１頁を余分に読まずに済みました','dm-plan-range':'区間の中で条件に合う割合を求められました','dm-plan-conjunction':'独立と仮定した見積もりを求められました','dm-plan-join-count':'見積もった組数と実際の組数を比べられました','dm-plan-pipeline':'札を絞って最初の結果から次へ渡せました','dm-plan-outer':'準備済みの依頼がない人も名前を残せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('query plan trial failed');}if(await p.locator('#valley-query-operators-trial').count()){await click('#valley-query-operators-trial');const title={'dm-op-sort':'出力の枠を残して整列できました','dm-op-sort-cost':'整列に必要な読み書きを求められました','dm-op-project':'村番号を重複なく並べられました','dm-op-projection-cost':'射影の読み書きを見積もれました','dm-op-nested':'全ての候補から一致する組を見つけました','dm-op-merge':'並んだ行を順にたどれました','dm-op-match':'同じ番号から４組を取り出せました','dm-op-hash':'同じ桶から一致する組を見つけました','dm-op-io':'結合にかかる読み書きを比べられました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('query operator trial failed');}if(await p.locator('#valley-ledger-indexes-trial').count()){await click('#valley-ledger-indexes-trial');const title={'dm-index-tree-split':'葉を分けて根から案内できました','dm-index-tree-range':'必要な範囲の鍵がそろいました','dm-index-tree-delete':'残った鍵への案内を保てました','dm-index-static':'桶の追加頁から行を取れました','dm-index-dynamic':'必要な桶だけを分けられました','dm-index-sql-local':'村と束数の両方で候補を絞れました','dm-index-sql-wide':'束数で候補を絞れました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ledger index trial failed');}if(await p.locator('#valley-ledger-pages-trial').count()){await click('#valley-ledger-pages-trial');const title={'dm-page-parts':'頁の三つの部分が分かりました','dm-page-compact':'札の参照先を保ったまま空きを使えました','dm-page-heap':'空きを再利用して札を見つけました','dm-page-buffer':'変更を失わず次の頁を読み込めました','dm-page-policy':'外せる中で最も古い頁を交換できました','dm-page-design':'追加・一致・範囲の仕事に合う方法を選べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ledger page trial failed');}if(await p.locator('#valley-map-reduce-trial').count()){await click('#valley-map-reduce-trial');const title={'dm-map-stages':'分担した集計を薬草ごとにまとめられました','dm-map-combine':'件数の違いを含めて平均を出せました','dm-map-second':'薬草別と村全体の束数をそれぞれ出せました','dm-map-increment':'同じ札を二度数えずに追加できました','dm-map-scale':'時間と処理できる量の違いが分かりました','dm-map-fit':'検索と集計に合う方法をそれぞれ選べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('MapReduce trial failed');}if(await p.locator('#valley-document-model-trial').count()){await click('#valley-document-model-trial');const title={'dm-doc-kinds':'表・入れ子・報告文の違いが分かりました','dm-doc-store':'東の村の配達を一つの文書で読めました','dm-doc-key':'番号に対応する控えを取得できました','dm-doc-schema':'配達の控えに合う規則がそろいました','dm-doc-fit':'読む範囲に合わせて保存方法を選べました','dm-doc-crud':'控えの作成・変更・削除を確認できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('document model trial failed');}if(await p.locator('#valley-er-model-trial').count()){await click('#valley-er-model-trial');const title={'dm-er-concepts':'実体・関係・受付時刻を区別できました','dm-er-diagram':'三つの関係の参加件数を表せました','dm-er-relational':'表の行・列・値域・制約を説明できました','dm-er-village':'複数の冒険者を同じ村に登録できました','dm-er-badge':'一人に一つの紋章を貸し出せました','dm-er-quest':'冒険者と依頼の組を登録できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ER model trial failed');}if(await p.locator('#valley-ledger-normalization-trial').count()){await click('#valley-ledger-normalization-trial');const title={'dm-normal-anomalies':'一枚の台帳で起きる３つの困りごとが分かりました','dm-normal-atomic':'各欄に値を一つずつ記録できました','dm-normal-first':'候補キーの一部で決まる村名を見つけました','dm-normal-second':'村番号を通って決まる村名を見つけました','dm-normal-decompose':'元の行と規則を保てました','dm-normal-third':'第３正規形を満たす理由が分かりました','dm-normal-bcnf':'元の行を保ったまま BCNF に分けられました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ledger normalization trial failed');}if(await p.locator('#valley-ledger-keys-trial').count()){await click('#valley-ledger-keys-trial');const title={'dm-fd-counterexample':'村名の規則に違反する札を見つけました','dm-fd-closure':'村番号から決まる列を見つけました','dm-fd-keys':'省ける列がない二つのキーを見つけました','dm-fd-reference':'村番号が参照する先を確かめました','dm-fd-cover':'同じ意味の短い規則がそろいました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ledger key trial failed');}if(await p.locator('#valley-lock-orders-trial').count()){await click('#valley-lock-orders-trial');const title={'tx-serial-order':'競合を保った直列順ができました','tx-cycle-order':'競合の矢印の循環を見つけました','tx-view-order':'最後に書いた係が一致しました','tx-growth-order':'二相ロックの順を守れました','tx-strict-order':'取り消す前の値を他の係に見せずに済みました','tx-deadlock-victim':'少ないやり直しで待ちの輪を解けました','tx-deadlock-order':'二人が順に鍵を使えるようになりました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('lock order trial failed');}if(await p.locator('#valley-transaction-rules-trial').count()){await click('#valley-transaction-rules-trial');const title={'tx-acid':'台帳を守る４つの対策がそろいました','tx-dirty':'未確定の束数が見える水準を見つけました','tx-read-committed':'後から確定した束数を読み取れました','tx-snapshot':'同じ時点の台帳から札を読めました','tx-staff':'窓口に担当者が残りました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('transaction rule trial failed');}if(await p.locator('#valley-program-query-trial').count()){await click('#valley-program-query-trial');const title={'sql-host-bind':'村番号と束数をそれぞれ渡せました','sql-host-loop':'返った行の束数を合計できました','sql-host-flow':'処理を終えたカーソルを閉じられました','sql-host-embedded':'埋め込み SQL に二つの値を渡せました','sql-host-correlated':'外側の村を参照する文を見つけました','sql-host-uncorrelated':'内側だけで村番号の集まりを作れました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('host SQL trial failed');}if(await p.locator('#valley-schema-cards-trial').count()){await click('#valley-schema-cards-trial');const title={'sql-stock-schema':'表の５つの決まりが働きました','sql-stock-insert':'新しい在庫の札を保存できました','sql-stock-update':'１枚だけ束数を変更できました','sql-stock-condition':'束数の条件を守って変更できました','sql-stock-update-trigger':'束数が変わったときだけ記録できました','sql-stock-delete-trigger':'取り下げた札を保管できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('SQL schema trial failed');}if(await p.locator('#valley-query-cards-trial').count()){await click('#valley-query-cards-trial');const title={'sql-join-cards':'村名と束数を取り出せました','sql-projection-cards':'村名を一度ずつ取り出せました','sql-union-cards':'どちらかに届いた村がそろいました','sql-intersect-cards':'両方で届いた村を見つけました','sql-except-cards':'朝だけ届いた村を見つけました','sql-division-cards':'必要な薬草がそろった村を見つけました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('SQL card trial failed');}if(await p.locator('#valley-database-pipeline-trial').count()){await click('#valley-database-pipeline-trial');const title={'db-components':'台帳の担当と役割を確かめました','db-order':'問い合わせを受けて結果を返しました','db-plan':'読むページと返す札を比べました','db-buffer':'残っていたページを使って調べました','db-journal':'在庫と注文の結果がそろいました','db-independence':'台帳を変えても同じ答えが返りました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('valley database pipeline trial failed');}if(await p.locator('#observatory-som-grid-trial').count()){await click('#observatory-som-grid-trial');const title={'som-grid-winner':'入力に最も近いマスを見つけました','som-grid-move':'地図の位置に応じた動きを確かめました','som-grid-schedule':'学習で変わったマスの並び方を確かめました','som-grid-quality':'二つの測り方で地図を比べました','som-grid-read':'新しい花と種名を地図で照らし合わせました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory som grid trial failed');}if(await p.locator('#observatory-soft-clusters-trial').count()){await click('#observatory-soft-clusters-trial');const title={'mixture-model':'二つの分布を重ねる仕組みを確かめました','mixture-expectation':'どちらの源かを割合で見積もりました','mixture-maximization':'見込みの割合を使って源の特徴を更新しました','mixture-repeat':'初め方で変わる結果を比べました','mixture-compare':'一つの組と二つの見込みを比べました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory soft clusters trial failed');}if(await p.locator('#observatory-cluster-map-trial').count()){await click('#observatory-cluster-map-trial');const title={'cluster-map-rounds':'近さと平均で組を作りました','cluster-map-starts':'出発点によって変わる組を比べました','cluster-map-scale':'目盛によって近さが変わりました','cluster-map-number':'三つのまとまり方を比べました','cluster-map-species':'名前と測定値のまとまりを比べました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory cluster map trial failed');}if(await p.locator('#observatory-learned-features-trial').count()){await click('#observatory-learned-features-trial');const title={'learned-forward':'二段の映り方と予測を確かめました','learned-update':'損失から各段の係数を更新しました','learned-curve':'調整とともに損失が変わりました','learned-space':'途中の段で覚えた特徴を調べました','learned-transfer':'特徴を使い回せる範囲を確かめました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory learned features trial failed');}if(await p.locator('#observatory-feature-basis-trial').count()){await click('#observatory-feature-basis-trial');const title={'basis-shapes':'模様を見分ける手がかりを選びました','basis-square':'二乗で両側の水晶を拾いました','basis-curve':'曲がった変化を予測できました','basis-product':'風に応じて温度の効き方が変わりました','basis-assumptions':'同じ手本から違う予測が出る理由を確かめました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory feature basis trial failed');}if(await p.locator('#observatory-tree-votes-trial').count()){await click('#observatory-tree-votes-trial');const title={'tree-votes':'票の重みで判定が変わりました','tree-bagging':'異なる手本から木の判定を合わせました','tree-forest':'くじで選ぶ特徴の違いを確認しました','tree-oob':'訓練に使わなかった札で判定しました','tree-boosting':'誤りを次の木の学習に生かしました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory tree votes trial failed');}if(await p.locator('#observatory-decision-tree-trial').count()){await click('#observatory-decision-tree-trial');const title={'decision-splits':'花の記録を分ける質問を選びました','decision-route':'答えに合わせて葉まで進みました','decision-grow':'木の深さと正解数を比べました','decision-prune':'検証の結果で枝を減らしました','decision-regression':'葉の平均から明るさを予測しました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory decision tree trial failed');}if(await p.locator('#observatory-probability-ranking-trial').count()){await click('#observatory-probability-ranking-trial');const title={'ranking-odds':'予測の点から確率を求めました','ranking-train':'正解に近づくように係数を更新しました','ranking-fit':'検証の損失で候補を選びました','ranking-thresholds':'誤判定と見逃しを比べました','ranking-roc':'しきい値の移り変わりを曲線にしました','ranking-calibration':'順位と確率の違いを確かめました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory ranking trial failed');}if(await p.locator('#observatory-model-search-trial').count()){await click('#observatory-model-search-trial');const title={'search-folds':'訓練と検証の組を入れ替えました','search-grid':'全候補の検証結果から鑑定法を選びました','search-random':'引いた候補を使って鑑定法を選びました','search-refit':'鑑定法を固定して最終テストを行いました','search-groups':'同じ水晶の記録を一緒の組にしました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory search trial failed');}if(await p.locator('#observatory-penalty-tuning-trial').count()){await click('#observatory-penalty-tuning-trial');const title={'penalty-objective':'誤差と罰則を分けて計算しました','penalty-coefficients':'罰則に応じて係数を調整しました','penalty-scale':'目盛や特徴の関係で係数が変わりました','penalty-validation':'別の観測を使って予測を選びました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory penalty trial failed');}if(await p.locator('#observatory-learning-curves-trial').count()){await click('#observatory-learning-curves-trial');const title={'curve-fit':'手本に合いすぎた予測を見つけました','curve-bias':'平均のずれとばらつきを区別しました','curve-samples':'手本の数と二つの成績を比べました','curve-manage':'検証に合わせて手を考えました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('observatory learning curves trial failed');}if(await p.locator('#observatory-prepare-records-trial').count()){await click('#observatory-prepare-records-trial');const title={'prep-observe-scale':'訓練から決めた尺度で比べられました','prep-observe-missing':'欠けた位置を残せました','prep-observe-color':'未登録の色と空欄を区別できました','prep-observe-flow':'訓練とテストの使い方を確かめました','prep-observe-results':'同じ記録で二つの方式を比較しました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('observatory record preparation trial failed');}if(await p.locator('#observatory-lamp-regression-trial').count()){await click('#observatory-lamp-regression-trial');const title={'lamp-regression-task':'回帰で予測する値を決めました','lamp-regression-fit':'誤差に合わせて直線が変わりました','lamp-regression-gradient':'誤差を減らす向きと歩幅を確かめました','lamp-regression-neighbor':'近い手本の平均で予測しました','lamp-regression-error':'数え方で評価が変わりました','lamp-regression-holdout':'訓練になかった明るさを調べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('lamp regression trial failed');}if(await p.locator('#observatory-iris-fieldwork-trial').count()){await click('#observatory-iris-fieldwork-trial');const title={'iris-fieldwork-features':'測定値と予測する種類を決めました','iris-fieldwork-split':'訓練・検証・テストの記録を分けられました','iris-fieldwork-model':'検証で当たった方法を選べました','iris-fieldwork-neighbors':'検証から見る件数を選びました','iris-fieldwork-metrics':'取り置いた記録で誤りを集計しました','iris-fieldwork-leak':'テストの情報が混ざる影響を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('observatory iris fieldwork trial failed');}if(await p.locator('#archive-reductions-trial').count()){await click('#archive-reductions-trial');const title={'reduction-build':'停止に合わせて受理する門を作れました','reduction-direction':'帰着の向きと答えの関係を確かめました','reduction-equivalence':'受理集合の比較で空かを調べました','reduction-problems':'機械によって判定できる範囲が違うと分かりました','reduction-rice':'Rice の定理が当てはまる性質を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive reductions trial failed');}if(await p.locator('#archive-halting-review-trial').count()){await click('#archive-halting-review-trial');const title={'halt-code':'番号から手順を読み戻せました','halt-build':'鏡と反対に動く手順ができました','halt-diagonal':'両方の答えで矛盾することが分かりました','halt-evidence':'試行の打ち切りと個別の根拠を区別しました','halt-brief':'文庫長に鏡の限界を伝えました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive halting review trial failed');}if(await p.locator('#archive-pumping-trial').count()){await click('#archive-pumping-trial');const title={'pump-order':'門と自分が選ぶ順番を確かめました','pump-regular':'有限状態では二色の個数を保てませんでした','pump-context':'山札の補題でも三色の個数を保てませんでした','pump-contrast':'伸縮できる分け方を見つけました','pump-converse':'補題に合っても正規とは限らないことを確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive pumping trial failed');}if(await p.locator('#archive-models-trial').count()){await click('#archive-models-trial');const title={'models-memory':'門が覚えられることを比べました','models-regular':'状態と文法の両方で確かめました','models-tapes':'山札と帯の動きで違いを確かめました','models-halting':'停止と試行の打ち切りを区別しました','models-inclusion':'四つの言語の範囲を比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive formal models trial failed');}if(await p.locator('#archive-list-scrolls-trial').count()){await click('#archive-list-scrolls-trial');const title={'listing-recognize':'受理と停止の違いを確かめました','listing-schedule':'止まらない巻物があっても調べられました','listing-search':'見つかったときに受理できました','listing-grammar':'受理した巻物の印だけが残りました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive listing scrolls trial failed');}if(await p.locator('#archive-copy-tape-trial').count()){await click('#archive-copy-tape-trial');const title={'tape-copy-mark':'複写した印に目印を付けました','tape-copy-carry':'区切りの先に印を写せました','tape-copy-restore':'複写を残して元の印を戻しました','tape-copy-extend':'入力の外に書くときの動きを確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive copy tape trial failed');}if(await p.locator('#archive-bounded-scroll-trial').count()){await click('#archive-bounded-scroll-trial');const title={'bounded-mark-three':'帯の中で三色を照合しました','bounded-derive-three':'書き換えの札で aabbcc を作れました','bounded-compare-three':'空の列の扱いを見分けました','bounded-search-three':'どこまで調べればよいか確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive bounded scroll trial failed');}if(await p.locator('#archive-mirror-rules-trial').count()){await click('#archive-mirror-rules-trial');const title={'mirror-select-start':'文法の開始変数を決めました','mirror-pair-moves':'札を積む動きと取る動きを組にしました','mirror-join-paths':'同じ状態を境目に道をつなぎました','mirror-compare-grammar':'門と文法が通す並びを比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive mirror rules trial failed');}if(await p.locator('#archive-state-elimination-trial').count()){await click('#archive-state-elimination-trial');const title={'bridge-add-ends':'入口と出口を分けられました','bridge-eliminate-b':'B を経由する道をまとめました','bridge-eliminate-a':'門の表を一枚の式にできました','bridge-compare-order':'二つの式が通す並びを比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive state elimination trial failed');}if(await p.locator('#archive-nested-trial').count()){await click('#archive-nested-trial');const title={'nested-do-stack':'正しい入れ子だけを通せました','nested-do-grammar':'入れ子の文法を組み立てました','nested-grammar-stack':'文法の規則を山札で確かめました','nested-stack-bound':'積める深さによる違いを確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive nested trial failed');}await completeNewStage(s);}await click('#finish');await click('#new-back');};
  const midQuest=async (id,moves)=>{await choose(id.split('-')[0],id,`[data-mid-quest="${id}"]`);await actions('data-mid-action',moves);await click('#finish');await click('#back');};
  const fsQuest=async(id,moves)=>{await choose(id.split('-')[0],id,`[data-fs-quest="${id}"]`);await actions('data-fs-action',moves);await click('#finish');await click('#back');};
  stage='opening';await click('#new');await click('#next');await click('#accept');await actions('data-command',['forward','forward']);await click('#execute');await click('#return');await click('#back');
  const skipKaede=new URL(page.url()).searchParams.has('skip-kaede');stage='workshop';if(!skipKaede){await choose('workshop','forest','#outside');await click('#forest-accept');await actions('data-command',['forward','right','forward']);await click('#execute');await click('#return');await click('#back');}await choose('workshop','branch','[data-encounter="branch"]');await journey(['forward','ifWall','forward']);if(skipKaede){await choose('workshop','loop','[data-encounter="loop"]');await journey(['twice','right','twice']);}await newQuest('workshop-steps');await newQuest('workshop-expressions');await newQuest('workshop-flower-trace');await newQuest('workshop-functions');await newQuest('workshop-two-dispensers');await newQuest('workshop-order-contract');await newQuest('workshop-gate-tests');await newQuest('workshop-build-counter');await newQuest('workshop-recursion-choice');await newQuest('workshop-pure-lists');await newQuest('workshop-function-seals');
  const visits={
   river:async()=>{stage='river';await travel('river');await choose('river','river','#help');await journey(['forward','ifWall','forward']);await newQuest('river-signals');},
   harbor:async()=>{stage='harbor';await travel('harbor');await choose('harbor','harbor-message','#help');await actions('data-point',['light','hill','home']);await click('#finish');await click('#back');await newQuest('harbor-parallel');await newQuest('harbor-structure-choice');await newQuest('harbor-manifest-tools');await newQuest('harbor-dependencies');await newQuest('harbor-board-tools');await newQuest('harbor-work-span');await newQuest('harbor-scaling-tides');},
   city:async()=>{stage='city';await travel('city');await choose('city','city-sort','#market');await actions('data-swap',[0,1,2,1,0]);await click('#finish');await click('#back');await choose('city','city-queue','#guild');for(const s of ['#queue-put','#queue-put','#queue-put','[data-take="A"]','#queue-put','[data-take="B"]','[data-take="C"]','[data-take="D"]'])await click(s);await click('#finish');await click('#back');},
  };
  const reverse=new URL(page.url()).searchParams.has('reverse');for(const id of reverse?['city','harbor','river']:['river','harbor','city'])await visits[id]();
  stage='archive';await travel('archive');await midQuest('archive-search',['pick:0','pick:4']);await midQuest('archive-filter',['book','mountain','test']);await newQuest('archive-searches');await newQuest('archive-title-work');await newQuest('archive-algorithm-choice');await newQuest('archive-search-policy');await newQuest('archive-sort-work');await newQuest('archive-run-sorting');await newQuest('archive-heap-work');await newQuest('archive-distribution-work');await newQuest('archive-pattern-work');await newQuest('archive-common-work');await newQuest('archive-regex-work');await newQuest('archive-gate-states');await newQuest('archive-nested-work');await newQuest('archive-state-elimination');await newQuest('archive-mirror-rules');await newQuest('archive-bounded-scroll');await newQuest('archive-copy-tape');await newQuest('archive-list-scrolls');await newQuest('archive-models');await newQuest('archive-pumping');await newQuest('archive-halting-review');await newQuest('archive-reductions');await newQuest('archive-style-handoff');
  stage='windmill';await travel('windmill');await midQuest('windmill-lamp',['AND','test']);await midQuest('windmill-order',['A','B','C','D']);await newQuest('windmill-signals');
  stage='mountain';await travel('mountain');for(const [id,path] of Object.entries({'mountain-connect':['ridge','village'],'mountain-hops':['ridge','village']})){await choose('mountain',id,`[data-mountain-quest="${id}"]`);await actions('data-mountain-next',path);await click('#finish');await click('#back');}
  await choose('mountain','mountain-time','[data-mountain-quest="mountain-time"]');await actions('data-mountain-next',['forest','stream','village']);await click('#finish');await click('#back');await newQuest('mountain-route-evidence');await newQuest('mountain-spanning-work');
  stage='valley';await travel('valley');for(const [id,path] of Object.entries({'data-filter':['pick:A','pick:D','check'],'data-join':['A:10','B:20','C:10','D:10']})){await choose('valley',id,`[data-expansion="${id}"]`);await actions('data-expansion-action',path);await click('#finish');await click('#back');}await newQuest('valley-records');await newQuest('valley-ledger-io');await newQuest('valley-recover-reading');await newQuest('valley-prepare-orders');await newQuest('valley-database-pipeline');await newQuest('valley-query-cards');await newQuest('valley-schema-cards');await newQuest('valley-program-query');await newQuest('valley-transaction-rules');await newQuest('valley-lock-orders');await newQuest('valley-ledger-keys');await newQuest('valley-ledger-normalization');await newQuest('valley-er-model');await newQuest('valley-document-model');await newQuest('valley-map-reduce');await newQuest('valley-ledger-pages');await newQuest('valley-ledger-indexes');await newQuest('valley-query-operators');await newQuest('valley-query-plans');await newQuest('valley-index-tuning');await newQuest('valley-parallel-queries');
  stage='sky';await travel('sky');for(const [id,path] of Object.entries({'tower-forward':['A:west','B:east','C:west'],'tower-packets':['1','2','3']})){await choose(id.startsWith('tower-')?'sky':'mist',id,`[data-tg-quest="${id}"]`);await actions('data-tg-action',path);await click('#finish');await click('#back');}
  stage='mist';await travel('mist');for(const [id,path] of Object.entries({'gate-verify':['directory','call:trusted','confirmed'],'gate-access':['cycle:ren','cycle:yuno','cycle:yuno','check']})){await choose(id.startsWith('tower-')?'sky':'mist',id,`[data-tg-quest="${id}"]`);await actions('data-tg-action',path);await click('#finish');await click('#back');}await newQuest('gate-ledger-policy');
  stage='forge';await travel('forge');await fsQuest('forge-bits',['toggle:0','toggle:2','check','toggle:1','toggle:2','check']);await fsQuest('forge-cpu',['fetch','decode','execute','fetch','decode','execute']);
  stage='station';await travel('station');await fsQuest('station-fcfs',['B','C','A']);await newQuest('station-sharing');
  stage='climax';await dismiss();await p.getByRole('button',{name:'これまでの出来事を見る'}).click();await p.getByRole('button',{name:/各地をつなぐ集い/}).click();const steps=await p.evaluate(async()=>(await import('./src/story-climax.js')).climaxSteps);for(let i=0;i<steps.length;i++){await click(`[data-climax-action="${steps[i].answer}"]`);if(i===steps.length-1||steps[i+1].quest!==steps[i].quest)await click('#climax-continue');}if(!(await p.locator('.scene').innerText()).includes('各地のお手伝いを二つずつ終えると、祭りの知らせが届きます。'))throw Error('新しい旅先を選ぶ前に祭りの準備の説明が表示されません');await click('#climax-finish');
  stage='four-regions';if(await p.locator('#unlock-map').count())await p.locator('#unlock-map').click();if(!(await p.locator('.travel-scene').innerText()).includes('今いる場所：風待ちの駅'))throw Error('集いの後に旅の出発地点が変わりました');const regions=await p.evaluate(async()=>{const m=await import('./src/four-regions.js'),needed={garden:'garden-sets',observatory:'observatory-evaluate',tailor:'tailor-testing',guide:'guide-access'};return m.fourRegionIds.map(region=>{const entries=Object.entries(m.fourRegions[region].quests),chosen=entries.slice(0,2),required=entries.find(([id])=>id===needed[region]);if(required&&!chosen.some(([id])=>id===required[0]))chosen.push(required);return {region,quests:chosen.map(([id,q])=>({id,answers:q.scenarios.map(s=>s.answer)}))};});});
  for(const [index,r] of regions.entries()){if(index)await click('#travel');await click(`[data-travel-place="${r.region}"]`);await click('#travel-depart');for(const q of r.quests){await choose(r.region,q.id,`[data-four-quest="${q.id}"]`);for(const answer of q.answers){for(const i of answer)await click(`[data-four-choice="${i}"]`);await click('#four-check');}await click('#finish');await click('#four-back');}const extra={garden:'garden-mosaic',observatory:'observatory-devices',guide:'guide-privacy'}[r.region];if(extra)await newQuest(extra);if(r.region==='garden'){await newQuest('garden-output-works');await newQuest('garden-frame-works');await newQuest('garden-media-choices');await newQuest('garden-sampling-studio');await newQuest('garden-color-perception');await newQuest('garden-viewing-geometry');await newQuest('garden-vision-access');await newQuest('garden-exhibit-sources');await newQuest('garden-display-controls');await newQuest('garden-subspace-paths');await newQuest('garden-nullspace-lights');await newQuest('garden-projected-light');await newQuest('garden-compress-patterns');await newQuest('garden-bend-path');await newQuest('garden-mirror-directions');await newQuest('garden-delivery-ledger');await newQuest('garden-flower-routes');await newQuest('garden-infinite-patterns');await newQuest('garden-trellis-recurrences');await newQuest('garden-tile-proofs');await newQuest('garden-feast-counts');await newQuest('garden-notice-logic');await newQuest('garden-loan-logic');await newQuest('garden-path-graphs');await newQuest('garden-growth-orders');}if(r.region==='guide'){await newQuest('guide-release-duty');await newQuest('guide-platform-budgets');await newQuest('guide-platform-io');await newQuest('guide-platform-workbench');await newQuest('guide-web-counter');await newQuest('guide-sign-study');await newQuest('guide-study-findings');await newQuest('guide-study-plan');await newQuest('guide-notice-arguments');await newQuest('guide-community-notices');await newQuest('guide-ethical-lenses');await newQuest('guide-notice-review');await newQuest('guide-bridge-briefing');await newQuest('guide-relay-team');await newQuest('guide-technical-manual');await newQuest('guide-travel-data');await newQuest('guide-private-reports');await newQuest('guide-privacy-context');await newQuest('guide-research-privacy');await newQuest('guide-public-notices');await newQuest('guide-release-quality');await newQuest('guide-safety-dissent');await newQuest('guide-work-conditions');await newQuest('guide-mentored-work');await newQuest('guide-credentials-codes');await newQuest('guide-technology-values');await newQuest('guide-ewaste-policy');await newQuest('guide-lantern-lifecycle');await newQuest('guide-system-footprint');await newQuest('guide-river-observations');await newQuest('guide-context-directions');await newQuest('guide-notice-exposure');await newQuest('guide-accessible-services');await newQuest('guide-civic-review');await newQuest('guide-network-access');await newQuest('guide-rights-exhibit');await newQuest('guide-invention-policy');await newQuest('guide-license-choices');await newQuest('guide-open-repair');await newQuest('guide-reading-permissions');await newQuest('guide-source-review');await newQuest('guide-training-sources');await newQuest('guide-cross-border-rights');await newQuest('guide-reading-controls');await newQuest('guide-market-services');await newQuest('guide-message-market');await newQuest('guide-workforce-access');await newQuest('guide-attention-consent');await newQuest('guide-identity-registration');await newQuest('guide-access-workshop');await newQuest('guide-team-review');await newQuest('guide-shared-terminology');await newQuest('guide-learning-routes');await newQuest('guide-structural-routes');await newQuest('guide-computing-contributors');await newQuest('guide-festival-cultures');await newQuest('guide-trusted-reports');await newQuest('guide-service-continuity');await newQuest('guide-incident-evidence');await newQuest('guide-access-law');await newQuest('guide-workplace-safeguards');await newQuest('guide-release-safeguards');await newQuest('guide-cross-border-safeguards');}if(r.region==='observatory'){await newQuest('observatory-iris-fieldwork');await newQuest('observatory-lamp-regression');await newQuest('observatory-prepare-records');await newQuest('observatory-learning-curves');await newQuest('observatory-penalty-tuning');await newQuest('observatory-model-search');await newQuest('observatory-probability-ranking');await newQuest('observatory-decision-tree');await newQuest('observatory-tree-votes');await newQuest('observatory-feature-basis');await newQuest('observatory-learned-features');await newQuest('observatory-cluster-map');await newQuest('observatory-soft-clusters');await newQuest('observatory-som-grid');await newQuest('observatory-cloud-model');await newQuest('observatory-lamp-counts');await newQuest('observatory-clock-waits');await newQuest('observatory-bell-conditions');await newQuest('observatory-lamp-averages');await newQuest('observatory-forecast-tools');await newQuest('observatory-wind-records');await newQuest('observatory-brightness-inference');await newQuest('observatory-curve-fit');await newQuest('observatory-pattern-summary');await newQuest('observatory-sample-plans');await newQuest('observatory-lamp-test');await newQuest('observatory-light-limits');await newQuest('observatory-pulse-rates');await newQuest('observatory-stream-integrals');await newQuest('observatory-orbit-lights');await newQuest('observatory-taylor-lamps');await newQuest('observatory-beam-gradient');await newQuest('observatory-lens-balance');await newQuest('observatory-wind-simulation');await newQuest('observatory-mirror-arm');}}
  stage='archive-history';await travel('archive');await newQuest('archive-calculation-instruments');await newQuest('archive-early-computers');await newQuest('archive-personal-computers');await newQuest('archive-network-history');await newQuest('archive-mobile-cloud');await newQuest('archive-ai-history');await newQuest('archive-history-perspectives');
  stage='valley-record-lifecycle';await travel('valley');await newQuest('valley-record-lifecycle');await newQuest('valley-ledger-benefits');await newQuest('valley-cloud-ledgers');await newQuest('valley-stream-ledger');await newQuest('valley-remote-queries');await newQuest('valley-agreed-ledgers');await newQuest('valley-private-counter');await newQuest('valley-record-protection');await newQuest('valley-restore-audit');await newQuest('valley-safe-summary');await newQuest('valley-custody-agreement');await newQuest('valley-collection-effects');await newQuest('valley-harvest-reports');await newQuest('valley-harvest-exploration');await newQuest('valley-analysis-methods');await newQuest('valley-data-acquisition');await newQuest('valley-analysis-pilot');await newQuest('valley-archive-storage');await newQuest('valley-partitioned-storage');await newQuest('valley-graph-supplies');await newQuest('valley-spreadsheet-supplies');await newQuest('valley-object-requests');await newQuest('valley-timed-prices');await newQuest('valley-materialized-counts');await newQuest('valley-spatial-shelves');await newQuest('valley-further-normal-forms');await newQuest('valley-equivalent-ledgers');await newQuest('valley-before-page');await newQuest('valley-recovery-twice');await newQuest('valley-transaction-stamps');await newQuest('valley-example-ledger');await newQuest('valley-paths-and-links');await newQuest('valley-procedure-calls');await newQuest('valley-scroll-meaning');await newQuest('valley-array-and-lists');await newQuest('valley-parcel-indexes');await newQuest('valley-mapped-parcels');await newQuest('valley-ledger-workloads');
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
  stage='workshop-state-types';await newQuest('workshop-typed-lanterns');await newQuest('workshop-typing-time');await newQuest('workshop-shared-pouch');await newQuest('workshop-lamp-dispatch');await newQuest('workshop-matching-tools');await newQuest('workshop-types-in-use');await newQuest('workshop-type-rules');await newQuest('workshop-analysis-limits');await newQuest('workshop-safe-transform');await newQuest('workshop-type-equations');await newQuest('workshop-proofs-as-tools');await newQuest('workshop-counted-vectors');await newQuest('workshop-token-rules');await newQuest('workshop-grammar-trees');await newQuest('workshop-grammar-routes');await newQuest('workshop-parser-directions');await newQuest('workshop-parser-plates');await newQuest('workshop-grammar-repair');await newQuest('workshop-broken-scrolls');await newQuest('workshop-program-tools');await newQuest('workshop-name-boxes');await newQuest('workshop-binding-paths');await newQuest('workshop-shared-lanterns');await newQuest('workshop-stored-steps');await newQuest('workshop-lantern-procedures');await newQuest('workshop-module-boundaries');await newQuest('workshop-passing-lanterns');await newQuest('workshop-lantern-meanings');await newQuest('workshop-attribute-trees');await newQuest('workshop-nullable-lanterns');await newQuest('workshop-machine-runes');await newQuest('workshop-execution-plans');await newQuest('workshop-cross-targets');await newQuest('workshop-runtime-holders');await newQuest('workshop-compiler-checks');await newQuest('workshop-collection-tradeoffs');await newQuest('workshop-memory-rooms');await newQuest('workshop-call-frames');await newQuest('workshop-machine-shelves');await newQuest('workshop-named-methods');await newQuest('workshop-starting-tools');await newQuest('workshop-recompiling-tools');await newQuest('workshop-exchanged-tiles');await newQuest('workshop-guest-machines');await newQuest('workshop-shared-reductions');await newQuest('workshop-four-trays');await newQuest('workshop-three-styles');await newQuest('workshop-gathered-lanterns');await newQuest('workshop-shared-mailbox');await newQuest('workshop-mold-and-mirror');await newQuest('workshop-waiting-equations');await newQuest('workshop-inherited-tools');await newQuest('workshop-shared-promises');await newQuest('workshop-labeled-lamps');await newQuest('workshop-swappable-tools');await newQuest('workshop-spirits-and-properties');await newQuest('workshop-two-step-clauses');await newQuest('workshop-copper-route');await newQuest('workshop-stamped-routes');await newQuest('workshop-reused-records');await newQuest('workshop-rules-as-input');await newQuest('workshop-lantern-facts');await newQuest('workshop-parcel-lists');await newQuest('workshop-pipe-status');await newQuest('workshop-courier-environment');await newQuest('workshop-archive-streams');await newQuest('workshop-patterned-notices');await newQuest('workshop-checked-scripts');await newQuest('workshop-brief-signals');await newQuest('workshop-two-news-sources');await newQuest('workshop-cistern-views');await newQuest('workshop-signal-subscriptions');await newQuest('workshop-shared-counter');await newQuest('workshop-ordered-crafts');await newQuest('workshop-quiet-relays');await newQuest('workshop-two-tower-accord');await newQuest('workshop-waiting-results');await newQuest('workshop-confirmed-parcels');await newQuest('workshop-guarded-tray');await newQuest('workshop-ordered-memory');await newQuest('workshop-joined-batches');await newQuest('workshop-archive-api');await newQuest('workshop-packet-load');await newQuest('workshop-compute-places');await newQuest('workshop-reservation-models');await newQuest('workshop-advice-paths');await newQuest('workshop-woven-records');await newQuest('workshop-marked-tools');await newQuest('workshop-tile-addresses');await newQuest('workshop-travelling-code');await newQuest('workshop-machine-trays');await newQuest('workshop-branching-machine');await newQuest('workshop-reused-call-frames');await newQuest('workshop-energy-balance');await newQuest('workshop-joined-definitions');await newQuest('workshop-bounded-claims');await newQuest('workshop-possible-aliases');await newQuest('workshop-flow-rounds');await newQuest('workshop-possible-branches');await newQuest('workshop-two-inspections');await newQuest('workshop-intervening-calls');await newQuest('workshop-independent-iterations');await newQuest('workshop-lock-evidence');await newQuest('workshop-two-machine-codes');await newQuest('workshop-agreed-call-slots');await newQuest('workshop-less-machine-work');await newQuest('workshop-reviewed-suggestions');await newQuest('workshop-three-rule-actions');await newQuest('workshop-restarted-routes');await newQuest('workshop-two-character-tools');await newQuest('workshop-modelled-machines');await newQuest('workshop-writing-as-pattern-or-rule');await newQuest('workshop-checked-stock-rules');await newQuest('workshop-task-languages');await newQuest('workshop-parallel-workrooms');await newQuest('workshop-changing-language-needs');await newQuest('workshop-consistent-defaults');await newQuest('workshop-defined-rounds');await newQuest('workshop-expression-rules');await newQuest('workshop-delayed-decisions');await newQuest('workshop-modular-workbenches');await newQuest('workshop-system-library-links');await newQuest('workshop-rules-and-storage');await newQuest('workshop-four-views-of-rules');await newQuest('workshop-preserved-receipts');await newQuest('workshop-possible-path-conditions');await newQuest('workshop-functions-with-free-names');await newQuest('workshop-induction-through-trees');await newQuest('workshop-types-along-a-step');await newQuest('workshop-proofs-and-sized-rows');await newQuest('workshop-same-choice-after-mapping');await newQuest('workshop-one-worker-at-a-time');await newQuest('workshop-allocation-with-proof');await newQuest('workshop-witness-in-tests');await newQuest('workshop-choose-a-verification-method');await newQuest('workshop-four-design-questions');await newQuest('workshop-checks-at-the-boundary');await newQuest('workshop-language-translation-costs');await newQuest('workshop-design-a-delivery-language');await newQuest('workshop-one-binary-two-hosts');await newQuest('workshop-energy-across-a-language-tool');await newQuest('workshop-languages-and-reading-tools');await newQuest('workshop-readable-structure-and-formats');await newQuest('workshop-names-and-roles');await newQuest('workshop-letters-in-shared-records');await newQuest('workshop-parts-of-a-computer');await newQuest('workshop-sum-and-carry-gates');await newQuest('workshop-layers-of-a-tool');await newQuest('workshop-requests-across-a-bridge');await newQuest('workshop-trace-the-ledger-failure');await newQuest('workshop-overlapping-workbench-steps');await newQuest('workshop-more-hands-more-panels');await newQuest('workshop-signals-and-marks');await newQuest('workshop-a-clock-to-keep-bits');await newQuest('workshop-gate-through-one-shift');await newQuest('workshop-one-state-from-many-trails');await newQuest('workshop-machines-keeping-their-place');await newQuest('workshop-count-the-same-panels');await newQuest('workshop-four-orders-at-the-counters');await newQuest('workshop-give-each-job-enough');await newQuest('workshop-make-a-clock-for-jobs');await newQuest('workshop-choose-what-the-queue-should-protect');await newQuest('workshop-which-copy-should-we-read');await newQuest('workshop-measures-that-answer-the-question');await newQuest('workshop-benchmarks-from-guild-orders');await newQuest('workshop-follow-the-cycles');await newQuest('workshop-the-work-that-cannot-be-shared');await newQuest('workshop-how-much-more-work');await newQuest('workshop-track-the-slow-path');await newQuest('workshop-listen-for-the-busy-step');await newQuest('workshop-test-one-ledger-setting');await newQuest('workshop-did-we-actually-time-the-work');await newQuest('workshop-where-the-failure-begins');await newQuest('workshop-which-light-stays-on');await newQuest('workshop-send-the-same-request-once-more');await newQuest('workshop-repair-the-altered-mark');await newQuest('workshop-keep-a-spare-ledger');await newQuest('workshop-record-before-moving-the-shelf');await newQuest('workshop-choose-which-check-to-pay-for');await newQuest('workshop-three-ways-a-service-can-fail');await newQuest('workshop-seal-the-message-and-check-its-source');await newQuest('workshop-different-locks-for-different-doors');await newQuest('workshop-which-guard-notices-what');await newQuest('workshop-design-the-shared-depot');await newQuest('workshop-three-systems-three-jobs');await newQuest('workshop-whose-work-may-we-share');await newQuest('workshop-share-with-the-right-terms');await newQuest('workshop-read-the-incident-before-naming-it');await newQuest('workshop-an-operating-system-between-tools');await newQuest('workshop-the-same-system-in-different-places');await newQuest('workshop-choose-a-plan-for-each-machine');await newQuest('workshop-keep-an-old-tool-working-in-a-new-shop');await newQuest('workshop-before-the-gate-starts-working');await newQuest('workshop-protect-the-layer-under-the-system');await newQuest('workshop-work-from-the-command-line');await newQuest('workshop-fit-the-pieces-of-an-operating-system');await newQuest('workshop-refer-to-a-shared-resource');await newQuest('workshop-ask-the-system-through-its-interface');await newQuest('workshop-a-clock-that-returns-the-bench');await newQuest('workshop-guard-the-tools-and-their-maps');await newQuest('workshop-let-the-bell-return-the-work');await newQuest('workshop-return-the-ledger-through-the-gate');await newQuest('workshop-measure-the-cost-of-crossing-the-gate');await newQuest('workshop-check-who-may-change-the-ledger');await newQuest('workshop-share-the-bench-or-send-a-note');await newQuest('workshop-keep-both-ledger-increments');await newQuest('workshop-give-the-next-worker-a-turn');await newQuest('workshop-keep-two-forges-working-safely');await newQuest('workshop-wait-for-the-apprentice-to-finish');await newQuest('workshop-lend-the-tools-in-a-safe-order');await newQuest('workshop-share-the-workbench-slots');await newQuest('workshop-reserve-the-last-item-once');await newQuest('workshop-choose-how-to-guard-shared-drawers');await newQuest('workshop-keep-the-access-paths-safe');await newQuest('workshop-restore-after-a-maintenance-notice');await newQuest('workshop-read-the-credential-and-check-the-permission');await newQuest('workshop-who-guards-each-room-of-the-machine');await newQuest('workshop-find-where-each-page-is-kept');await newQuest('workshop-keep-only-authorized-pages');await newQuest('workshop-fit-the-busy-ledgers-in-fast-memory');await newQuest('workshop-finish-the-table-with-fewer-page-loads');await newQuest('workshop-copy-a-page-only-when-it-changes');await newQuest('workshop-keep-the-deliveries-moving');await newQuest('workshop-choose-the-shelf-behind-the-storage');await newQuest('workshop-send-one-request-to-different-machines');await newQuest('workshop-recover-a-delivery-without-duplicating-it');await newQuest('workshop-read-the-ledger-with-the-right-mode');await newQuest('workshop-find-the-file-behind-the-shared-path');await newQuest('workshop-choose-how-to-place-the-ledger-pages');await newQuest('workshop-make-room-for-the-next-ledger');await newQuest('workshop-follow-a-name-to-the-right-ledger');await newQuest('workshop-open-different-shelves-through-one-place');await newQuest('workshop-save-an-older-version-in-a-separate-place');await newQuest('workshop-use-the-right-view-of-a-file');await newQuest('workshop-recover-the-last-committed-ledger');await newQuest('workshop-read-the-new-ledger-from-across-the-valley');await newQuest('workshop-keep-the-spare-ledger-encrypted');await newQuest('workshop-restore-the-archive-from-a-checked-copy');await newQuest('workshop-give-each-workroom-the-power-it-needs');await newQuest('workshop-align-two-maps-before-opening-a-box');await newQuest('workshop-make-a-workroom-inside-a-workroom');await newQuest('workshop-run-the-same-plan-with-different-tools');await newQuest('workshop-measure-what-the-virtual-workroom-adds');await newQuest('workshop-keep-the-host-and-each-guest-protected');await newQuest('workshop-choose-who-runs-the-virtual-machine');await newQuest('workshop-keep-the-harbor-lights-available');await newQuest('workshop-rebuild-one-missing-shelf');await newQuest('workshop-send-the-same-order-without-doubling-it');await newQuest('workshop-check-the-memory-before-the-next-error');await newQuest('workshop-check-the-catalog-before-reopening');await newQuest('workshop-restore-the-record-and-resume-safely');await newQuest('workshop-restart-only-the-stalled-work');await newQuest('workshop-check-the-public-repair-notice');await newQuest('workshop-maintain-the-host-and-each-guest');await newQuest('workshop-decide-what-maintenance-to-pay-for');await newQuest('workshop-move-before-the-old-support-ends');await newQuest('workshop-build-a-circuit-that-follows-the-inputs');await newQuest('workshop-build-a-clocked-calculation-bench');await newQuest('workshop-check-the-circuit-after-wiring');await newQuest('workshop-prepare-two-transfers-for-one-clock');await newQuest('workshop-wait-until-the-signal-can-arrive');await newQuest('workshop-share-the-load-without-wasting-power');await newQuest('workshop-follow-the-machines-through-the-ages');await newQuest('workshop-let-different-machines-share-the-work');await newQuest('workshop-read-the-same-tiles-as-number-or-command');await newQuest('workshop-match-the-bits-to-the-word-width');await newQuest('workshop-find-the-right-scale-for-the-gauge');await newQuest('workshop-keep-small-and-large-readings');await newQuest('workshop-move-a-value-without-changing-it');await newQuest('workshop-keep-a-message-picture-and-chime');await newQuest('workshop-pack-records-so-another-shop-can-read-them');await newQuest('workshop-connect-the-hearth-controller');await newQuest('workshop-follow-an-instruction-through-the-bench');await newQuest('workshop-sort-the-orders-by-how-they-run');await newQuest('workshop-keep-the-shared-count-correct');await newQuest('workshop-find-three-reasons-the-line-must-wait');await newQuest('workshop-find-where-each-instruction-begins');await newQuest('workshop-read-the-fields-on-an-instruction-plate');await newQuest('workshop-turn-a-rule-into-orders-for-the-shutter');await newQuest('workshop-use-the-right-starting-point-for-an-address');await newQuest('workshop-build-a-loop-for-tiles-and-letters');await newQuest('workshop-keep-the-way-back-from-two-calls');await newQuest('workshop-answer-the-bell-and-resume-the-work');await newQuest('workshop-choose-where-each-workpiece-lives');await newQuest('workshop-pass-each-parcel-once-through-the-hatch');await newQuest('workshop-read-the-status-before-taking-the-parcel');await newQuest('workshop-choose-which-bell-to-answer-first');await newQuest('workshop-match-the-devices-to-what-they-sense-and-do');await newQuest('workshop-choose-how-to-keep-the-outside-archives');await newQuest('workshop-choose-the-right-road-for-each-device');await newQuest('workshop-give-every-cart-a-turn-at-the-crossing');await newQuest('workshop-let-the-carrier-move-the-crates');await newQuest('workshop-compare-one-long-step-with-two-short-ones');await newQuest('workshop-wire-the-signals-for-each-command');await newQuest('workshop-read-a-control-card-at-each-step');await newQuest('workshop-choose-how-deep-the-calculation-line-goes');await newQuest('workshop-run-the-independent-orders-first');await newQuest('workshop-connect-the-control-and-data-path');await newQuest('workshop-count-the-clocks-that-each-order-needs');await newQuest('workshop-compare-speed-with-energy-and-space');await newQuest('workshop-keep-the-right-result-after-a-guess');await newQuest('workshop-measure-how-the-many-tiles-move');await newQuest('workshop-add-each-pair-without-touching-extra-slots');await newQuest('workshop-keep-the-ledger-while-just-one-worker-holds-it');await newQuest('workshop-show-the-flag-after-the-parcel-is-ready');await newQuest('workshop-wait-for-everyone-before-opening-the-gate');await newQuest('workshop-find-how-many-benches-to-open');await newQuest('workshop-choose-a-bench-for-each-kind-of-order');await newQuest('workshop-turn-the-clock-to-match-the-work');await newQuest('workshop-light-only-the-cores-the-forge-can-feed');await newQuest('workshop-compare-wide-and-narrow-number-slips');await newQuest('workshop-follow-the-orders-to-each-bench');await newQuest('workshop-leave-intermediate-work-near-the-bench');await newQuest('workshop-keep-the-record-after-the-lamps-go-out');await newQuest('workshop-trade-an-old-copy-for-the-current-one');await newQuest('workshop-send-each-number-through-the-multiply-grid');await newQuest('workshop-collect-the-reports-at-the-relay');await newQuest('workshop-let-the-little-lamp-decide-by-the-water');await newQuest('workshop-pass-a-signal-when-the-two-pulses-meet');await newQuest('workshop-fit-small-calculating-plates-together');await newQuest('workshop-learn-which-orders-suit-each-design');await newQuest('workshop-send-only-the-total-from-the-store-room');await newQuest('workshop-guard-the-assets-that-keep-it-running');await newQuest('workshop-seal-the-records-at-the-right-workbench');await newQuest('workshop-give-each-workroom-a-separate-map');await newQuest('workshop-recognize-each-seal-without-confusing-their-marks');await newQuest('workshop-check-the-source-of-each-unpredictable-mark');await newQuest('workshop-measure-the-whole-record-before-moving-it');await newQuest('workshop-keep-the-quiet-work-on-a-separate-bench');await newQuest('workshop-check-the-room-before-sending-the-key');await newQuest('workshop-open-only-the-right-parcel-at-the-guarded-bench');await newQuest('workshop-add-the-records-without-opening-their-seals');await newQuest('workshop-send-one-light-mark-through-two-paths');await newQuest('workshop-read-the-pattern-behind-two-narrow-slits');await newQuest('workshop-turn-the-glass-to-measure-a-qubit');await newQuest('workshop-compare-the-paired-marks-from-two-towers');await newQuest('workshop-decide-when-to-read-the-light');await newQuest('workshop-turn-three-gates-to-guide-the-light');await newQuest('workshop-follow-the-control-between-two-light-rails');await newQuest('workshop-send-two-marks-to-restore-the-light');await newQuest('workshop-read-the-rule-hidden-in-the-paired-tiles');await newQuest('workshop-send-two-phases-to-the-right-exit');await newQuest('workshop-find-the-rhythm-in-the-fourier-mirrors');await newQuest('workshop-build-a-period-trial-for-the-boxes');await newQuest('workshop-make-the-marked-shelves-easier-to-find');await newQuest('workshop-match-the-qubit-to-the-signal-it-leaves');await newQuest('workshop-read-the-two-checks-before-correcting-the-light');await newQuest('workshop-choose-the-new-seal-for-each-message');await newQuest('workshop-join-the-light-pairs-between-three-towers');await newQuest('workshop-change-the-valley-slowly-to-find-the-lowest-place');await newQuest('workshop-mend-or-replace-the-guilds-machine');await newQuest('workshop-weigh-the-parts-the-guild-takes-back');await newQuest('workshop-count-all-the-power-used-by-the-computing-hall');await newQuest('workshop-verify-the-machine-in-each-power-mode');await newQuest('workshop-load-the-cart-before-everyone-has-finished');await newQuest('workshop-find-which-worker-and-address-to-use');await newQuest('workshop-share-four-jobs-between-two-benches');await newQuest('workshop-send-the-count-to-another-workshop');await newQuest('workshop-prepare-the-benches-before-calling-more-workers');await newQuest('workshop-start-the-right-work-when-a-request-arrives');await newQuest('workshop-keep-both-ledgers-correct-when-a-room-closes');await newQuest('workshop-count-many-signals-with-fewer-shared-updates');await newQuest('workshop-let-many-calculators-filter-and-sum-the-tags');await newQuest('workshop-give-each-tally-keeper-a-mailbox');await newQuest('workshop-compare-the-workshops-two-new-computing-models');await newQuest('workshop-choose-how-the-workshops-pass-a-value');await newQuest('workshop-choose-an-interface-for-a-distant-calculation');await newQuest('workshop-read-the-chute-until-all-its-writers-have-left');await newQuest('workshop-put-each-kind-of-tag-near-the-work-that-uses-it');await newQuest('workshop-check-when-the-other-bench-can-see-the-writing');await newQuest('workshop-keep-each-workshops-place-in-a-shared-record');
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
  stage='forge-scheduler-policies';await travel('forge');await newQuest('forge-scheduler-policies');
  stage='forge-smp-scheduling';await newQuest('forge-smp-scheduling');
  stage='forge-task-contexts';await newQuest('forge-task-contexts');
  stage='forge-memory-layout';await newQuest('forge-memory-layout');
  stage='forge-link-and-load';await newQuest('forge-link-and-load');
  stage='forge-process-communication';await newQuest('forge-process-communication');
  stage='forge-realtime-energy';await newQuest('forge-realtime-energy');
  stage='forge-realtime-recovery';await newQuest('forge-realtime-recovery');
  stage='forge-cooperative-queues';await newQuest('forge-cooperative-queues');
  stage='forge-memory-latencies';await newQuest('forge-memory-latencies');
  stage='forge-memory-workloads';await newQuest('forge-memory-workloads');
  stage='forge-memory-maintenance';await newQuest('forge-memory-maintenance');
  stage='forge-memory-recovery';await newQuest('forge-memory-recovery');
  stage='forge-memory-processing';await newQuest('forge-memory-processing');
  stage='forge-virtual-workbenches';await newQuest('forge-virtual-workbenches');
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')));
  const entries=['valley-database-pipeline','valley-query-cards','valley-schema-cards','valley-program-query','valley-transaction-rules','valley-lock-orders','valley-ledger-keys','valley-ledger-normalization','valley-er-model','valley-document-model','valley-map-reduce','valley-ledger-pages','valley-ledger-indexes','valley-query-operators','observatory-evaluate','archive-searches','archive-title-work','archive-algorithm-choice','archive-search-policy','archive-sort-work','archive-run-sorting','archive-heap-work','archive-distribution-work','archive-pattern-work','archive-common-work','archive-regex-work','archive-gate-states','archive-nested-work','archive-state-elimination','archive-mirror-rules','archive-bounded-scroll','archive-copy-tape','archive-list-scrolls','archive-models','archive-pumping','archive-halting-review','archive-reductions','archive-style-handoff','archive-calculation-instruments','archive-early-computers','archive-personal-computers','archive-network-history','archive-mobile-cloud','archive-ai-history','archive-history-perspectives','forge-bits','valley-records','valley-ledger-io','valley-recover-reading','valley-prepare-orders','river-signals','mountain-route-evidence','mountain-spanning-work','garden-mosaic','garden-output-works','garden-frame-works','garden-media-choices','garden-sampling-studio','garden-color-perception','garden-viewing-geometry','garden-vision-access','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions','garden-delivery-ledger','garden-flower-routes','garden-infinite-patterns','garden-trellis-recurrences','garden-tile-proofs','garden-feast-counts','garden-notice-logic','garden-loan-logic','garden-path-graphs','garden-growth-orders','guide-access','garden-sets','tower-forward','station-sharing','harbor-parallel','harbor-structure-choice','harbor-manifest-tools','harbor-dependencies','harbor-board-tools','harbor-work-span','harbor-scaling-tides','workshop-steps','tailor-testing','gate-access','gate-ledger-policy','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions','guide-source-review','guide-training-sources','guide-cross-border-rights','guide-reading-controls','guide-market-services','guide-message-market','guide-workforce-access','guide-attention-consent','guide-identity-registration','guide-access-workshop','guide-team-review','guide-shared-terminology','guide-learning-routes','guide-structural-routes','guide-computing-contributors','guide-festival-cultures','guide-trusted-reports','guide-service-continuity','guide-incident-evidence','guide-access-law','guide-workplace-safeguards','guide-release-safeguards','guide-cross-border-safeguards','windmill-signals','observatory-devices','observatory-iris-fieldwork','observatory-lamp-regression','observatory-prepare-records','observatory-learning-curves','observatory-penalty-tuning','observatory-model-search','observatory-probability-ranking','observatory-decision-tree','observatory-tree-votes','observatory-feature-basis','observatory-learned-features','observatory-cluster-map','observatory-soft-clusters','observatory-som-grid','observatory-cloud-model','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals','observatory-orbit-lights','observatory-taylor-lamps','observatory-beam-gradient','observatory-lens-balance','observatory-wind-simulation','observatory-mirror-arm','tower-name-lab','tower-http-request','tower-network-needs'];
  entries.push('tower-layers-wrap','tower-layers-relay','tower-layers-route','tower-queue-lab','tower-internet-networks','tower-network-devices','tower-direct-link','tower-shared-channel','tower-wired-wireless','tower-campus-lan','tower-mobile-handoff','tower-intermittent-delivery','tower-network-basics','tower-routing-choices');
  entries.push('tower-http-compare','tower-distributed-patterns','tower-socket-exchange','tower-datagram-rules','tower-dnsexpiry-short','tower-dnsexpiry-long','tower-routeprefix-specific','tower-routeprefix-fallback','tower-routeprefix-compare','tower-network-scale','tower-programmable-relay','tower-quantum-link','tower-propagation-paths','tower-defensive-review','tower-secure-paths','tower-network-watch');
  entries.push('workshop-debug-trace','workshop-debug-breakpoint','workshop-debug-repair','workshop-expressions','workshop-flower-trace','workshop-functions','workshop-two-dispensers','workshop-order-contract','workshop-gate-tests','workshop-build-counter','workshop-recursion-choice');
  entries.push('workshop-pure-lists','workshop-function-seals');
  entries.push('forge-scheduler-policies','forge-smp-scheduling','forge-task-contexts','forge-memory-layout','forge-link-and-load','forge-process-communication','forge-realtime-energy','forge-realtime-recovery','forge-cooperative-queues','forge-memory-latencies','forge-memory-workloads','forge-memory-maintenance','forge-memory-recovery','forge-memory-processing','forge-virtual-workbenches');
  entries.push('valley-record-lifecycle');
  entries.push('valley-ledger-benefits');
  entries.push('valley-cloud-ledgers');
  entries.push('valley-stream-ledger');
  entries.push('valley-remote-queries');
  entries.push('valley-agreed-ledgers');
  entries.push('valley-private-counter');
  entries.push('valley-record-protection');
  entries.push('valley-restore-audit');
  entries.push('valley-safe-summary');
  entries.push('valley-custody-agreement');
  entries.push('valley-collection-effects');
  entries.push('valley-harvest-reports');
  entries.push('valley-harvest-exploration');
  entries.push('valley-analysis-methods');
  entries.push('valley-data-acquisition');
  entries.push('valley-analysis-pilot');
  entries.push('valley-archive-storage');
  entries.push('valley-partitioned-storage');
  entries.push('valley-graph-supplies');
  entries.push('valley-spreadsheet-supplies');
  entries.push('valley-object-requests');
  entries.push('valley-timed-prices');
  entries.push('valley-materialized-counts');
  entries.push('valley-spatial-shelves');
  entries.push('valley-further-normal-forms');
  entries.push('valley-equivalent-ledgers');
  entries.push('valley-before-page');
  entries.push('valley-recovery-twice');
  entries.push('valley-transaction-stamps');
  entries.push('valley-example-ledger');
  entries.push('valley-paths-and-links');
  entries.push('valley-procedure-calls');
  entries.push('valley-scroll-meaning');
  entries.push('valley-array-and-lists');
  entries.push('valley-parcel-indexes');
  entries.push('valley-mapped-parcels');
  entries.push('valley-ledger-workloads');
  entries.push('workshop-typed-lanterns');
  entries.push('workshop-typing-time');
  entries.push('workshop-shared-pouch');
  entries.push('workshop-lamp-dispatch');
  entries.push('workshop-matching-tools');
  entries.push('workshop-types-in-use');
  entries.push('workshop-type-rules');
  entries.push('workshop-analysis-limits');
  entries.push('workshop-safe-transform');
  entries.push('workshop-type-equations');
  entries.push('workshop-proofs-as-tools');
  entries.push('workshop-counted-vectors');
  entries.push('workshop-token-rules');
  entries.push('workshop-grammar-trees');
  entries.push('workshop-grammar-routes');
  entries.push('workshop-parser-directions');
  entries.push('workshop-parser-plates');
  entries.push('workshop-grammar-repair');
  entries.push('workshop-broken-scrolls');
  entries.push('workshop-program-tools');
  entries.push('workshop-name-boxes');
  entries.push('workshop-binding-paths');
  entries.push('workshop-shared-lanterns');
  entries.push('workshop-stored-steps');
  entries.push('workshop-lantern-procedures');
  entries.push('workshop-module-boundaries');
  entries.push('workshop-passing-lanterns');
  entries.push('workshop-lantern-meanings');
  entries.push('workshop-attribute-trees');
  entries.push('workshop-nullable-lanterns');
  entries.push('workshop-machine-runes');
  entries.push('workshop-execution-plans');
  entries.push('workshop-cross-targets');
  entries.push('workshop-runtime-holders');
  entries.push('workshop-compiler-checks');
  entries.push('workshop-collection-tradeoffs');
  entries.push('workshop-memory-rooms');
  entries.push('workshop-call-frames');
  entries.push('workshop-machine-shelves');
  entries.push('workshop-named-methods');
  entries.push('workshop-starting-tools');
  entries.push('workshop-recompiling-tools');
  entries.push('workshop-exchanged-tiles');
  entries.push('workshop-guest-machines');
  entries.push('workshop-shared-reductions');
  entries.push('workshop-four-trays');
  entries.push('workshop-three-styles');
  entries.push('workshop-gathered-lanterns');
  entries.push('workshop-shared-mailbox');
  entries.push('workshop-mold-and-mirror');
  entries.push('workshop-waiting-equations');
  entries.push('workshop-inherited-tools');
  entries.push('workshop-shared-promises');
  entries.push('workshop-labeled-lamps');
  entries.push('workshop-swappable-tools');
  entries.push('workshop-spirits-and-properties');
  entries.push('workshop-two-step-clauses');
  entries.push('workshop-copper-route');
  entries.push('workshop-stamped-routes');
  entries.push('workshop-reused-records');
  entries.push('workshop-rules-as-input');
  entries.push('workshop-lantern-facts');
  entries.push('workshop-parcel-lists');
  entries.push('workshop-pipe-status');
  entries.push('workshop-courier-environment');
  entries.push('workshop-archive-streams');
  entries.push('workshop-patterned-notices');
  entries.push('workshop-checked-scripts');
  entries.push('workshop-brief-signals');
  entries.push('workshop-two-news-sources');
  entries.push('workshop-cistern-views');
  entries.push('workshop-signal-subscriptions');
  entries.push('workshop-shared-counter');
  entries.push('workshop-ordered-crafts');
  entries.push('workshop-quiet-relays');
  entries.push('workshop-two-tower-accord');
  entries.push('workshop-waiting-results');
  entries.push('workshop-confirmed-parcels');
  entries.push('workshop-guarded-tray');
  entries.push('workshop-ordered-memory');
  entries.push('workshop-joined-batches');
  entries.push('workshop-archive-api');
  entries.push('workshop-packet-load');
  entries.push('workshop-compute-places');
  entries.push('workshop-reservation-models');
  entries.push('workshop-advice-paths');
  entries.push('workshop-woven-records');
  entries.push('workshop-marked-tools');
  entries.push('workshop-tile-addresses');
  entries.push('workshop-travelling-code');
  entries.push('workshop-machine-trays');
  entries.push('workshop-branching-machine');
  entries.push('workshop-reused-call-frames');
  entries.push('workshop-energy-balance');
  entries.push('workshop-joined-definitions');
  entries.push('workshop-bounded-claims');
  entries.push('workshop-possible-aliases');
  entries.push('workshop-flow-rounds');
  entries.push('workshop-possible-branches');
  entries.push('workshop-two-inspections');
  entries.push('workshop-intervening-calls');
  entries.push('workshop-independent-iterations');
  entries.push('workshop-lock-evidence');
  entries.push('workshop-two-machine-codes');
  entries.push('workshop-agreed-call-slots');
  entries.push('workshop-less-machine-work');
  entries.push('workshop-reviewed-suggestions');
  entries.push('workshop-three-rule-actions');
  entries.push('workshop-restarted-routes');
  entries.push('workshop-two-character-tools');
  entries.push('workshop-modelled-machines');
  entries.push('workshop-writing-as-pattern-or-rule');
  entries.push('workshop-checked-stock-rules');
  entries.push('workshop-task-languages');
  entries.push('workshop-parallel-workrooms');
  entries.push('workshop-changing-language-needs');
  entries.push('workshop-consistent-defaults');
  entries.push('workshop-defined-rounds');
  entries.push('workshop-expression-rules');
  entries.push('workshop-delayed-decisions');
  entries.push('workshop-modular-workbenches');
  entries.push('workshop-system-library-links');
  entries.push('workshop-rules-and-storage');
  entries.push('workshop-four-views-of-rules');
  entries.push('workshop-preserved-receipts');
  entries.push('workshop-possible-path-conditions');
  entries.push('workshop-functions-with-free-names');
  entries.push('workshop-induction-through-trees');
  entries.push('workshop-types-along-a-step');
  entries.push('workshop-proofs-and-sized-rows');
  entries.push('workshop-same-choice-after-mapping');
  entries.push('workshop-one-worker-at-a-time');
  entries.push('workshop-allocation-with-proof');
  entries.push('workshop-witness-in-tests');
  entries.push('workshop-choose-a-verification-method');
  entries.push('workshop-four-design-questions');
  entries.push('workshop-checks-at-the-boundary');
  entries.push('workshop-language-translation-costs');
  entries.push('workshop-design-a-delivery-language');
  entries.push('workshop-one-binary-two-hosts');
  entries.push('workshop-energy-across-a-language-tool');
  entries.push('workshop-languages-and-reading-tools');
  entries.push('workshop-readable-structure-and-formats');
  entries.push('workshop-names-and-roles');
  entries.push('workshop-letters-in-shared-records');
  entries.push('workshop-parts-of-a-computer');
  entries.push('workshop-sum-and-carry-gates');
  entries.push('workshop-layers-of-a-tool');
  entries.push('workshop-requests-across-a-bridge');
  entries.push('workshop-trace-the-ledger-failure');
  entries.push('workshop-overlapping-workbench-steps');
  entries.push('workshop-more-hands-more-panels');
  entries.push('workshop-signals-and-marks');
  entries.push('workshop-a-clock-to-keep-bits');
  entries.push('workshop-gate-through-one-shift');
  entries.push('workshop-one-state-from-many-trails');
  entries.push('workshop-machines-keeping-their-place');
  entries.push('workshop-count-the-same-panels');
  entries.push('workshop-four-orders-at-the-counters');
  entries.push('workshop-give-each-job-enough');
  entries.push('workshop-make-a-clock-for-jobs');
  entries.push('workshop-choose-what-the-queue-should-protect');
  entries.push('workshop-which-copy-should-we-read');
  entries.push('workshop-measures-that-answer-the-question');
  entries.push('workshop-benchmarks-from-guild-orders');
  entries.push('workshop-follow-the-cycles');
  entries.push('workshop-the-work-that-cannot-be-shared');
  entries.push('workshop-how-much-more-work');
  entries.push('workshop-track-the-slow-path');
  entries.push('workshop-listen-for-the-busy-step');
  entries.push('workshop-test-one-ledger-setting');
  entries.push('workshop-did-we-actually-time-the-work');
  entries.push('workshop-where-the-failure-begins');
  entries.push('workshop-which-light-stays-on');
  entries.push('workshop-send-the-same-request-once-more');
  entries.push('workshop-repair-the-altered-mark');
  entries.push('workshop-keep-a-spare-ledger');
  entries.push('workshop-record-before-moving-the-shelf');
  entries.push('workshop-choose-which-check-to-pay-for');
  entries.push('workshop-three-ways-a-service-can-fail');
  entries.push('workshop-seal-the-message-and-check-its-source');
  entries.push('workshop-different-locks-for-different-doors');
  entries.push('workshop-which-guard-notices-what');
  entries.push('workshop-design-the-shared-depot');
  entries.push('workshop-three-systems-three-jobs');
  entries.push('workshop-whose-work-may-we-share');
  entries.push('workshop-share-with-the-right-terms');
  entries.push('workshop-read-the-incident-before-naming-it');
  entries.push('workshop-an-operating-system-between-tools');
  entries.push('workshop-the-same-system-in-different-places');
  entries.push('workshop-choose-a-plan-for-each-machine');
  entries.push('workshop-keep-an-old-tool-working-in-a-new-shop');
  entries.push('workshop-before-the-gate-starts-working');
  entries.push('workshop-protect-the-layer-under-the-system');
  entries.push('workshop-work-from-the-command-line');
  entries.push('workshop-fit-the-pieces-of-an-operating-system');
  entries.push('workshop-refer-to-a-shared-resource');
  entries.push('workshop-ask-the-system-through-its-interface');
  entries.push('workshop-a-clock-that-returns-the-bench');
  entries.push('workshop-guard-the-tools-and-their-maps');
  entries.push('workshop-let-the-bell-return-the-work');
  entries.push('workshop-return-the-ledger-through-the-gate');
  entries.push('workshop-measure-the-cost-of-crossing-the-gate');
  entries.push('workshop-check-who-may-change-the-ledger');
  entries.push('workshop-share-the-bench-or-send-a-note');
  entries.push('workshop-keep-both-ledger-increments');
  entries.push('workshop-give-the-next-worker-a-turn');
  entries.push('workshop-keep-two-forges-working-safely');
  entries.push('workshop-wait-for-the-apprentice-to-finish');
  entries.push('workshop-lend-the-tools-in-a-safe-order');
  entries.push('workshop-share-the-workbench-slots');
  entries.push('workshop-reserve-the-last-item-once');
  entries.push('workshop-choose-how-to-guard-shared-drawers');
  entries.push('workshop-keep-the-access-paths-safe');
  entries.push('workshop-restore-after-a-maintenance-notice');
  entries.push('workshop-read-the-credential-and-check-the-permission');
  entries.push('workshop-who-guards-each-room-of-the-machine');
  entries.push('workshop-find-where-each-page-is-kept');
  entries.push('workshop-keep-only-authorized-pages');
  entries.push('workshop-fit-the-busy-ledgers-in-fast-memory');
  entries.push('workshop-finish-the-table-with-fewer-page-loads');
  entries.push('workshop-copy-a-page-only-when-it-changes');
  entries.push('workshop-keep-the-deliveries-moving');
  entries.push('workshop-choose-the-shelf-behind-the-storage');
  entries.push('workshop-send-one-request-to-different-machines');
  entries.push('workshop-recover-a-delivery-without-duplicating-it');
  entries.push('workshop-read-the-ledger-with-the-right-mode');
  entries.push('workshop-find-the-file-behind-the-shared-path');
  entries.push('workshop-choose-how-to-place-the-ledger-pages');
  entries.push('workshop-make-room-for-the-next-ledger');
  entries.push('workshop-follow-a-name-to-the-right-ledger');
  entries.push('workshop-open-different-shelves-through-one-place');
  entries.push('workshop-save-an-older-version-in-a-separate-place');
  entries.push('workshop-use-the-right-view-of-a-file');
  entries.push('workshop-recover-the-last-committed-ledger');
  entries.push('workshop-read-the-new-ledger-from-across-the-valley');
  entries.push('workshop-keep-the-spare-ledger-encrypted');
  entries.push('workshop-restore-the-archive-from-a-checked-copy');
  entries.push('workshop-give-each-workroom-the-power-it-needs');
  entries.push('workshop-align-two-maps-before-opening-a-box');
  entries.push('workshop-make-a-workroom-inside-a-workroom');
  entries.push('workshop-run-the-same-plan-with-different-tools');
  entries.push('workshop-measure-what-the-virtual-workroom-adds');
  entries.push('workshop-keep-the-host-and-each-guest-protected');
  entries.push('workshop-choose-who-runs-the-virtual-machine');
  entries.push('workshop-keep-the-harbor-lights-available');
  entries.push('workshop-rebuild-one-missing-shelf');
  entries.push('workshop-send-the-same-order-without-doubling-it');
  entries.push('workshop-check-the-memory-before-the-next-error');
  entries.push('workshop-check-the-catalog-before-reopening');
  entries.push('workshop-restore-the-record-and-resume-safely');
  entries.push('workshop-restart-only-the-stalled-work');
  entries.push('workshop-check-the-public-repair-notice');
  entries.push('workshop-maintain-the-host-and-each-guest');
  entries.push('workshop-decide-what-maintenance-to-pay-for');
  entries.push('workshop-move-before-the-old-support-ends');
  entries.push('workshop-build-a-circuit-that-follows-the-inputs');
  entries.push('workshop-build-a-clocked-calculation-bench');
  entries.push('workshop-check-the-circuit-after-wiring');
  entries.push('workshop-prepare-two-transfers-for-one-clock');
  entries.push('workshop-wait-until-the-signal-can-arrive');
  entries.push('workshop-share-the-load-without-wasting-power');
  entries.push('workshop-follow-the-machines-through-the-ages');
  entries.push('workshop-let-different-machines-share-the-work');
  entries.push('workshop-read-the-same-tiles-as-number-or-command');
  entries.push('workshop-match-the-bits-to-the-word-width');
  entries.push('workshop-find-the-right-scale-for-the-gauge');
  entries.push('workshop-keep-small-and-large-readings');
  entries.push('workshop-move-a-value-without-changing-it');
  entries.push('workshop-keep-a-message-picture-and-chime');
  entries.push('workshop-pack-records-so-another-shop-can-read-them');
  entries.push('workshop-connect-the-hearth-controller');
  entries.push('workshop-follow-an-instruction-through-the-bench');
  entries.push('workshop-sort-the-orders-by-how-they-run');
  entries.push('workshop-keep-the-shared-count-correct');
  entries.push('workshop-find-three-reasons-the-line-must-wait');
  entries.push('workshop-find-where-each-instruction-begins');
  entries.push('workshop-read-the-fields-on-an-instruction-plate');
  entries.push('workshop-turn-a-rule-into-orders-for-the-shutter');
  entries.push('workshop-use-the-right-starting-point-for-an-address');
  entries.push('workshop-build-a-loop-for-tiles-and-letters');
  entries.push('workshop-keep-the-way-back-from-two-calls');
  entries.push('workshop-answer-the-bell-and-resume-the-work');
  entries.push('workshop-choose-where-each-workpiece-lives');
  entries.push('workshop-pass-each-parcel-once-through-the-hatch');
  entries.push('workshop-read-the-status-before-taking-the-parcel');
  entries.push('workshop-choose-which-bell-to-answer-first');
  entries.push('workshop-match-the-devices-to-what-they-sense-and-do');
  entries.push('workshop-choose-how-to-keep-the-outside-archives');
  entries.push('workshop-choose-the-right-road-for-each-device');
  entries.push('workshop-give-every-cart-a-turn-at-the-crossing');
  entries.push('workshop-let-the-carrier-move-the-crates');
  entries.push('workshop-compare-one-long-step-with-two-short-ones');
  entries.push('workshop-wire-the-signals-for-each-command');
  entries.push('workshop-read-a-control-card-at-each-step');
  entries.push('workshop-choose-how-deep-the-calculation-line-goes');
  entries.push('workshop-run-the-independent-orders-first');
  entries.push('workshop-connect-the-control-and-data-path');
  entries.push('workshop-count-the-clocks-that-each-order-needs');
  entries.push('workshop-compare-speed-with-energy-and-space');
  entries.push('workshop-keep-the-right-result-after-a-guess');
  entries.push('workshop-measure-how-the-many-tiles-move');
  entries.push('workshop-add-each-pair-without-touching-extra-slots');
  entries.push('workshop-keep-the-ledger-while-just-one-worker-holds-it');
  entries.push('workshop-show-the-flag-after-the-parcel-is-ready');
  entries.push('workshop-wait-for-everyone-before-opening-the-gate');
  entries.push('workshop-find-how-many-benches-to-open');
  entries.push('workshop-choose-a-bench-for-each-kind-of-order');
  entries.push('workshop-turn-the-clock-to-match-the-work');
  entries.push('workshop-light-only-the-cores-the-forge-can-feed');
  entries.push('workshop-compare-wide-and-narrow-number-slips');
  entries.push('workshop-follow-the-orders-to-each-bench');
  entries.push('workshop-leave-intermediate-work-near-the-bench');
  entries.push('workshop-keep-the-record-after-the-lamps-go-out');
  entries.push('workshop-trade-an-old-copy-for-the-current-one');
  entries.push('workshop-send-each-number-through-the-multiply-grid');
  entries.push('workshop-collect-the-reports-at-the-relay');
  entries.push('workshop-let-the-little-lamp-decide-by-the-water');
  entries.push('workshop-pass-a-signal-when-the-two-pulses-meet');
  entries.push('workshop-fit-small-calculating-plates-together');
  entries.push('workshop-learn-which-orders-suit-each-design');
  entries.push('workshop-send-only-the-total-from-the-store-room');
  entries.push('workshop-guard-the-assets-that-keep-it-running');
  entries.push('workshop-seal-the-records-at-the-right-workbench');
  entries.push('workshop-give-each-workroom-a-separate-map');
  entries.push('workshop-recognize-each-seal-without-confusing-their-marks');
  entries.push('workshop-check-the-source-of-each-unpredictable-mark');
  entries.push('workshop-measure-the-whole-record-before-moving-it');
  entries.push('workshop-keep-the-quiet-work-on-a-separate-bench');
  entries.push('workshop-check-the-room-before-sending-the-key');
  entries.push('workshop-open-only-the-right-parcel-at-the-guarded-bench');
  entries.push('workshop-add-the-records-without-opening-their-seals');
  entries.push('workshop-send-one-light-mark-through-two-paths');
  entries.push('workshop-read-the-pattern-behind-two-narrow-slits');
  entries.push('workshop-turn-the-glass-to-measure-a-qubit');
  entries.push('workshop-compare-the-paired-marks-from-two-towers');
  entries.push('workshop-decide-when-to-read-the-light');
  entries.push('workshop-turn-three-gates-to-guide-the-light');
  entries.push('workshop-follow-the-control-between-two-light-rails');
  entries.push('workshop-send-two-marks-to-restore-the-light');
  entries.push('workshop-read-the-rule-hidden-in-the-paired-tiles');
  entries.push('workshop-send-two-phases-to-the-right-exit');
  entries.push('workshop-find-the-rhythm-in-the-fourier-mirrors');
  entries.push('workshop-build-a-period-trial-for-the-boxes');
  entries.push('workshop-make-the-marked-shelves-easier-to-find');
  entries.push('workshop-match-the-qubit-to-the-signal-it-leaves');
  entries.push('workshop-read-the-two-checks-before-correcting-the-light');
  entries.push('workshop-choose-the-new-seal-for-each-message');
  entries.push('workshop-join-the-light-pairs-between-three-towers');
  entries.push('workshop-change-the-valley-slowly-to-find-the-lowest-place');
  entries.push('workshop-mend-or-replace-the-guilds-machine');
  entries.push('workshop-weigh-the-parts-the-guild-takes-back');
  entries.push('workshop-count-all-the-power-used-by-the-computing-hall');
  entries.push('workshop-verify-the-machine-in-each-power-mode');
  entries.push('workshop-load-the-cart-before-everyone-has-finished');
  entries.push('workshop-find-which-worker-and-address-to-use');
  entries.push('workshop-share-four-jobs-between-two-benches');
  entries.push('workshop-send-the-count-to-another-workshop');
  entries.push('workshop-prepare-the-benches-before-calling-more-workers');
  entries.push('workshop-start-the-right-work-when-a-request-arrives');
  entries.push('workshop-keep-both-ledgers-correct-when-a-room-closes');
  entries.push('workshop-count-many-signals-with-fewer-shared-updates');
  entries.push('workshop-let-many-calculators-filter-and-sum-the-tags');
  entries.push('workshop-give-each-tally-keeper-a-mailbox');
  entries.push('workshop-compare-the-workshops-two-new-computing-models');
  entries.push('workshop-choose-how-the-workshops-pass-a-value');
  entries.push('workshop-choose-an-interface-for-a-distant-calculation');
  entries.push('workshop-read-the-chute-until-all-its-writers-have-left');
  entries.push('workshop-put-each-kind-of-tag-near-the-work-that-uses-it');
  entries.push('workshop-check-when-the-other-bench-can-see-the-writing');
  entries.push('workshop-keep-each-workshops-place-in-a-shared-record');
  const missing=entries.filter(id=>!saved.completed.includes(id));const expectedStories=['workshop','river','city','harbor','archive','windmill','mountain','valley','sky','mist','forge','station'];const missingStories=expectedStories.filter(id=>!(skipKaede&&id==='workshop')&&!saved.storyHeard?.includes(id));
  return {ok:saved.storyClimaxComplete&&saved.storyReflectionSeen&&saved.storyGatheringSeen&&!missingStories.length&&saved.completed.includes('garden-shelter')&&regions.every(r=>r.quests.every(q=>saved.completed.includes(q.id)))&&!errors.length&&!missing.length,stage,reverse,completed:saved.completed.length,missing,missingStories,errors};
 }catch(e){return {ok:false,stage,error:String(e),heading:await p.locator('h1').allTextContents(),body:(await p.locator('body').innerText()).slice(0,1500),errors};}
 finally{await c.close();}
}
