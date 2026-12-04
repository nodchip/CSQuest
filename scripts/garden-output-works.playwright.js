async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-combinations'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const reasons=["まず白い灯り","赤い小窓自体","白と黒の面積","二度の反転","幅3インチで割る","1.125倍"];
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
   const trial=()=>click('#garden-output-works-trial');
   const report=p.locator('#garden-output-works-trial-results');
   const quest=p.getByRole('button',{name:/花の絵を窓と紙とフィルムに出す/});
   const open=async()=>{
    await click('#garden-open-quests');
    const group=p.getByRole('button',{name:/花壇の絵を作る/});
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
   await choose([0]);await p.locator('#garden-output-works-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('赤 0・緑 0・青 0');await check();
   await claim("通る光がなく、暗いまま");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('unlit backlight accepted');
   await choose([0,1]);await trial();await claim('赤 1・緑 1・青 0');
   if(await report.locator('.garden-output-swatches span').count()!==3)throw Error('LCD subpixels missing');
   await check();
   await choose([0]);await trial();await claim('発する小窓');await check();
   await choose([2]);await trial();await claim('黒点の面積は 50 %','黒点は 2 個');
   if(await report.locator('.garden-output-swatches span').count()!==4)throw Error('print sample missing');
   await check();
   await choose([1]);await trial();await claim('明るい区画 4、暗い区画 5');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 6'))throw Error('negative accepted as positive');
   await choose([1,0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('film selection not restored');
   await trial();await claim('明るい区画 5、暗い区画 4');await check();
   await choose([1]);await trial();await claim('300 ppi','150 ppi','3600 × 2400');await check();
   const mark=report.locator('.garden-output-picture span');
   const ratio=()=>mark.evaluate(element=>{const rect=element.getBoundingClientRect();return rect.width/rect.height;});
   await choose([0]);await trial();await claim('横長になります');
   if(await ratio()<1.2)throw Error('stretch does not deform the mark');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('6 / 6'))throw Error('stretch accepted');
   await choose([0,2]);await trial();await claim('1440 × 1080','片側 240 画素','左右に余白');
   if(Math.abs((await ratio())-1)>.04)throw Error('contain does not preserve the circle');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('縦横比'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-garden-output-works.webp"]');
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
