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
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts','forge-memory-layout','forge-memory-latencies','forge-memory-workloads','forge-memory-maintenance'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#forge-memory-recovery-trial');
   const report=p.locator('#forge-memory-recovery-trial-results');
   const quest=p.getByRole('button',{name:/壊れた記録を見分け、正しい控えを戻す/});
   const open=async()=>{
    await click('#forge-open-quests');
    const group=p.getByRole('button',{name:/計算道具を動かす/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('latency group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([1]);await p.locator('#forge-memory-recovery-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('7ビットは 0110011');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('invalid parity bits accepted');
   await choose([1,0]);await trial();await claim('8番目に 0');await check();
   await choose([1]);await trial();await claim('合わせると 6、全体の1の個数は奇数','修正後の符号は 01100110');await check();
   await choose([0]);await trial();await claim('合わせた数は 6、全体は偶数');await check();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 7'))throw Error('repairing a dual-bit error as a single-bit error accepted');
   await choose([0,2]);await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('corrected choice not saved');
   await trial();await claim('訂正せず');await check();
   await choose([0]);await trial();await claim('巡回なしでは','最後は記録の利用を止めました','途中で巡回では','受取りができました');await check();
   await choose([2]);await trial();await claim('最後に確定した版2の内容は戻りません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 7'))throw Error('older copy accepted as the latest version');
   await choose([2,1]);await trial();await claim('別の装置にあった検査済みの版 2','灯の油は7本');await check();
   await choose([1]);await trial();await claim('AAAAABBCCD に戻せます','18 ビット','20 ビット');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('bit report overflow');
   await check();await choose([0]);await trial();await claim('26個の印','98個の印','100個');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('誤り訂正符号'))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-memory-recovery.webp"]');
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
