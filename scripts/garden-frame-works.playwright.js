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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-combinations','garden-mosaic','garden-output-works'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const trial=()=>click('#garden-frame-works-trial');
   const report=p.locator('#garden-frame-works-trial-results');
   const quest=p.getByRole('button',{name:/月の絵をコマで動かす/});
   const open=async()=>{
    await click('#garden-open-quests');
    const group=p.getByRole('button',{name:/動く絵を映す/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('platform group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([1]);await p.locator('#garden-frame-works-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('2.75 → 2 → 1.25 → 0.5');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('reverse movement accepted');
   await choose([1,2]);await trial();await claim('0.5 → 1.25 → 2 → 2.75');
   const nextFrame=report.getByRole('button',{name:'次のコマ'});
   const moon=report.locator('.garden-moon-frame span');
   const first=await moon.evaluate(element=>element.getBoundingClientRect().left);
   await nextFrame.focus();await p.keyboard.press('Enter');
   if(await moon.evaluate(element=>element.getBoundingClientRect().left)<=first)throw Error('manual frame does not advance');
   if(!(await report.getByRole('status').innerText()).includes('コマ 2'))throw Error('manual frame text missing');
   await check();
   await choose([0]);await trial();await claim('2 fps のコマ番号は 1・1・2・2','4 fps のコマ番号は 1・2・3・4');await check();
   await choose([1]);await trial();await claim('307,200 画素','921,600 バイト');await check();
   await choose([2]);await trial();await claim('1,228,800 バイト');await check();
   await choose([2]);await trial();await claim('各行は 8 バイト。4行で 32 バイト');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 8'))throw Error('unaligned memory accepted');
   await choose([2,0]);await trial();await check();
   await choose([1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('video storage choice not restored');
   await trial();await claim('96 枚','88,473,600 バイト');await check();
   await choose([2]);await trial();await claim('420,000','25.2 MHz','18.432 MHz');await check();
   await choose([0]);await trial();await claim('74.25 MHz','148.5 MHz','16.67 ミリ秒','8.33 ミリ秒');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('表示装置の更新頻度'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-garden-frame-works.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='星読みの庭園へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
