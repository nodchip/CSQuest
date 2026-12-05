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
     'data-filter','data-join','valley-database-pipeline','valley-record-lifecycle','valley-ledger-benefits','valley-cloud-ledgers','valley-stream-ledger','valley-remote-queries','valley-agreed-ledgers','valley-private-counter','valley-record-protection','valley-restore-audit','valley-safe-summary','valley-custody-agreement'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#valley-open-quests').click();
    const group=p.getByRole('button',{name:/村の記録を預かる約束を決める/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="valley-collection-effects",lesson="データの集約では、再利用の範囲や参加しにくい人、元の目的との違いを確認します",trials=[[[["run"],"集まった荷の数 7"],[["scope:both","run"],"集まった荷の数 13"],[["record:total","run"],"名前の札は持ち寄らない"]],[[["run"],"名前の札がないため呼ばれない"],[["method:open","run"],"話を持って来られる"],[["record:topic","run"],"相談した人を示す名前は残らない"]],[[["share:check","run"],"配達に必要な住所を係が読む"],[["task:ads","share:give","run"],"別の案内にそのまま使われた"],[["share:check","run"],"知らせに使える理由と本人への案内を確かめる"]],[[["run"],"本人に結びつく札が残っていた"],[["record:friends","run"],"知り合いの控えから名前が渡っていた"],[["record:use","run"],"誰に呼びかけるかを決めた"],[["record:result","run"],"票を変えたか、控えからは分からない"]]];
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
   const explanations=["両村が名前を持ち寄らず各村の数だけを伝えても、西の7束と東の6束を足して13束と分かります","帳面の名前で呼ぶと荷を受け取っていない人は相談に呼ばれません","残りの荷を届けるなら、預かった目的の範囲で係が住所を使えます","控えをたどると、試していない知り合いの名前も渡り、呼びかける相手を決めるのに使われたと分かります"];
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
   const citations=p.locator('#success-dialog details').filter({hasText:'出典'});
   await citations.locator('summary').click();
   for(const [label,href] of [["FTCの意見書と最終命令","https://www.ftc.gov/news-events/news/press-releases/2019/12/ftc-issues-opinion-order-against-cambridge-analytica-deceiving-consumers-about-collection-facebook"],["GDPR第5条（EUR-Lex）","https://eur-lex.europa.eu/eli/reg/2016/679"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-valley-collection-effects.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("二つの村の荷を数えるだけなら、みんなの名前を預からなくてよかったんですね。帳面から先に伝わることも、何が分かったか後で話せます。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
