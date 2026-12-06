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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join','valley-database-pipeline','valley-query-cards','valley-schema-cards','valley-transaction-rules'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#valley-lock-orders-trial');
   const report=p.locator('#valley-lock-orders-trial-results');
   const quest=p.getByRole('button',{name:/台帳を使う順と鍵の渡し方を決める/});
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
   await p.locator('.task-conditions li').first().waitFor({timeout:8000});
   const conditions=await p.locator('.task-conditions').innerText();
   if(!conditions.includes('AがXに1を書く → CがZに4を書く → BがXを読む → BがYに2を書く → CがYを読む'))throw Error('the recorded operations are missing');
   await choose([0]);await p.locator('#valley-lock-orders-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('A → B、B → C','まだ終えていない作業');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('invalid serial order accepted');
   await choose([0,2]);await trial();await claim('競合の向きをすべて保ちます');await check();
   await choose([0,2]);await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('partial selection not restored');
   await choose([4]);await trial();await claim('A → B、B → C、C → A','全てを守る直列順はありません');await check();
   await choose([2]);await trial();await claim('B → A で一人ずつ実行した X は 3','ビュー等価');await check();
   await choose([1]);await trial();await claim('Y の鍵を取得しました','Y の鍵を解放しました');await check();
   await choose([0]);await trial();await claim('B は未確定の 7 を読みました。');
   await choose([0,1]);await trial();await claim('B は待ちました','X は 5');await check();
   await choose([1]);await trial();await claim('まだ待ちの輪があります');
   await choose([1,2]);await trial();await claim('C を取り消して鍵を返した後','待ちの輪が解けました');await check();
   await choose([1]);await trial();await claim('B は X を持つ A を待ちます','B も両方を取れます');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('直列順'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-lock-orders.webp"]');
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
