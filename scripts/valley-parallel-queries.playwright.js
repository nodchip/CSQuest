async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join','valley-database-pipeline','valley-ledger-pages','valley-ledger-indexes','valley-query-operators','valley-query-plans','valley-index-tuning'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const reasons=["1〜6頁が一度ずつ","40を4で割り","同じ番号が一緒","番号1の16組","手元の記憶が別","準備を含めて5刻"];
   let reviewed=0;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(!await reason.isVisible())return;
    const text=await reason.innerText();
    if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
    reviewed++;
    await p.keyboard.press('Enter');
   };
   const trial=()=>click('#valley-parallel-queries-trial');
   const report=p.locator('#valley-parallel-queries-trial-results');
   const quest=p.getByRole('button',{name:/台帳の調べものを二人で分ける/});
   const open=async()=>{
    await click('#valley-open-quests');
    const group=p.getByRole('button',{name:/荷物と届け先を確かめる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('delivery group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([2]);await p.locator('#valley-parallel-queries-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('1・2・3 頁を読み','3・4・5 頁を読み');await check();
   if(!(await report.innerText()).includes("6頁はどちらにも入りません"))throw Error('choice-specific explanation missing');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('overlap accepted');
   await choose([2,0]);await trial();await claim('1・3・5 頁を読み','8以上が 8・10・13');await check();
   await choose([1]);await trial();await claim('合計 31・件数 3','合計 9・件数 1','40 を 4 で割って 10');await check();
   await choose([0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('join plan not restored');
   await trial();await claim('送った札は 5 枚','結果は合計 9 組');await check();
   await choose([2]);await trial();await claim('合計 9 組','一致が失われます');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 6'))throw Error('missing hot pairs accepted');
   await choose([2,1]);await trial();await claim('から 9 組','から 8 組','合計 17 組');await check();
   await choose([1]);await trial();await claim('選んだ構成 共有ディスク','別々のメモリ');await check();
   await choose([1]);await trial();await claim('1頁なら1人で 1 刻、2人で 3 刻','6頁なら1人で 6 刻、2人で 5 刻');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('並列問い合わせ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-parallel-queries.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
