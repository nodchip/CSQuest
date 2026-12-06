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
   const trial=()=>click('#garden-media-choices-trial');
   const report=p.locator('#garden-media-choices-trial-results');
   const quest=p.getByRole('button',{name:/祭りの絵と音に合う形式を選ぶ/});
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
   await choose([0]);await p.locator('#garden-media-choices-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('240 KB','容量上限');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('oversized photo accepted');
   await choose([0,2]);await trial();await claim('70 KB');await check();
   await choose([0]);await trial();
   const previews=report.locator('.garden-codec-preview img');
   await previews.nth(1).waitFor({state:'visible'});
   if(await previews.count()!==2)throw Error('two image encodings were not rendered');
   await claim('色をそのまま写す絵。違った画素 0 / 576','左上の不透明度 128 / 255','左上の不透明度 255 / 255');
   const codecText=await report.locator('.garden-codec-preview').innerText();
   if(!/細部をまとめた絵。違った画素 [1-9][0-9]* \/ 576/.test(codecText))throw Error('JPEG sampling error was not detected');
   await check();
   await choose([1]);await trial();await claim('最大256色','同じ順番に戻せます','0・0・85・255・255');await check();
   await choose([2]);await trial();await claim('歌だけの巻物なら絵は付きません');await check();
   await choose([1]);await trial();await claim('入れ方によって変わります');await check();
   await choose([1]);await trial();await claim('印の画素は 120 個','96 個');await check();
   if(!(await p.locator('#new-step').innerText()).includes('6 / 8'))throw Error('raster upscale accepted');
   await choose([1,0]);await trial();
   if(await report.locator('.garden-output-swatches span').count()!==256)throw Error('enlarged diagram missing');
   await check();
   await choose([1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('render strategy not restored');
   await trial();await claim('589,824 バイト','20 バイト','記憶量の上限は96,000バイト');await check();
   await choose([0]);await trial();await claim('1枚 2 ミリ秒','1枚 8 ミリ秒','4ミリ秒');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('PNG は画素や透明度を可逆に保存'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-garden-media-choices.webp"]');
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
