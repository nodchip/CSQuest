async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'data-filter','data-join','valley-database-pipeline','valley-record-lifecycle','valley-ledger-benefits','valley-cloud-ledgers','valley-stream-ledger','valley-remote-queries','valley-agreed-ledgers','valley-private-counter','valley-record-protection','valley-restore-audit','valley-safe-summary','valley-custody-agreement','valley-collection-effects','valley-harvest-reports','valley-harvest-exploration','valley-analysis-methods','valley-data-acquisition','valley-analysis-pilot','valley-archive-storage','valley-partitioned-storage','valley-graph-supplies','valley-spreadsheet-supplies','valley-object-requests','valley-timed-prices','valley-materialized-counts','valley-spatial-shelves','valley-further-normal-forms','valley-equivalent-ledgers','valley-before-page','valley-recovery-twice','valley-transaction-stamps','valley-example-ledger','valley-paths-and-links','valley-procedure-calls','valley-scroll-meaning','valley-array-and-lists','valley-parcel-indexes','valley-mapped-parcels'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#valley-open-quests').click();
    const group=p.getByRole('button',{name:/受付と収穫報告の台帳を運用する/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="valley-ledger-workloads",lesson="OLTPでは個別の読み書き、OLAPでは複数のレコードの集計や分析が中心です",trials=[[[["run"],"Bの一枚を書き替えた"],[["purpose:summary","run"],"北の村は 3束"]],[[["update","run"],"全村の今の束数 11"],[["insert","run"],"全村の今の束数 13"],[["remove","run"],"全村の今の束数 12"]],[[["run"],"係が読む束数 10"],[["read:now","run"],"係が読む束数 12"],[["read:refreshed","run"],"今日の札も含む"]],[[["run"],"2（文字）"],[["task:edit","run"],"台帳に残ったBの束数 4"],[["task:flat","run"],"Aの札、Bの札"]],[[["run"],"手に取った札の合計 42"],[["plan:cached","run"],"手に取った札の合計 14"],[["day:desk","run"],"手に取った札の合計 26"],[["plan:none","run"],"手に取った札の合計 18"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const explanations=["Bの束数を変える仕事では、Bの一枚だけを直します","Bを3束から4束にして全体が11束、Eの2束を足して13束、Cの1束を引いて12束です","前の控えを読むとその時点の10束をすぐ返せますが、差し引き2束の変化は入っていません","数を写す方法はAの束数を文字の「2」として返し、箱を広げる方法は札ごとに行を返します","集計8回の日は控えを使えば8＋6＝14枚で、台帳を毎回読む42枚より少なく済みます"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(j===0&&await advance.count())throw Error('scene advanced after one trial');
     if(i===0&&j===0){
      if(await next.getAttribute('open')===null)throw Error('the hint closed during a trial');
      const remaining=await next.locator('li').allTextContents();
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(JSON.stringify(await next.locator('li').allTextContents())!==JSON.stringify(remaining))throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-valley-ledger-workloads.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("一枚の配達札も、月の控えに集めた数も、それぞれ必要なんですね。前に控えた束数を示す時は、いつ書いた数か一緒に残します。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
