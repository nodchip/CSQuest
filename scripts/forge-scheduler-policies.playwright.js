async page=>{
 const results=[];
 for(const width of [213,390,1200,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const trial=()=>click('#forge-scheduler-policies-trial');
   const report=p.locator('#forge-scheduler-policies-trial-results');
   const quest=p.getByRole('button',{name:/炉を使う仕事の順番を組み立てる/});
   const open=async()=>{
    await click('#forge-open-quests');
    const group=p.getByRole('button',{name:/計算道具を動かす/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('scheduling group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([0]);await p.locator('#forge-scheduler-policies-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('B の初回待ちは 4 刻','B の初回待ちは 0 刻');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 9'))throw Error('slow response accepted');
   await choose([0,1]);await trial();await claim('長い仕事 A の完了は、先着順では時刻 5');await check();
   await choose([1]);await trial();await claim('29 刻','22 刻','31 刻');await check();
   await choose([1]);await trial();await claim('上 → 上 → 上');
   await choose([1,0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('queue choice not restored');
   await trial();await claim('上 → 上 → 下');await check();
   await choose([1]);await trial();await claim('修理は終わり','手紙が 1 通残り');await check();
   await choose([1]);await trial();await claim('A は 2 刻、B は 6 刻');await check();
   await choose([0]);await trial();await claim('時刻 2。C','時刻 3。A','時刻 7。B・D');await check();
   await choose([0]);await trial();await claim('A は時刻 3 に完了');await check();
   await choose([1]);await trial();await claim('B は時刻 1 から開始');await check();
   await choose([0]);await trial();await claim('B は時刻 6 に終わり');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('9 / 9'))throw Error('missed deadline accepted');
   await choose([0,1]);await trial();await claim('B は時刻 2、A は時刻 6');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('スケジューラ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-scheduler-policies.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='星鉄の鍛冶街へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
