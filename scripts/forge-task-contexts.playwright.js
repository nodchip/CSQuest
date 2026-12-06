async page=>{
 const results=[];
 for(const width of [213,390,1200]){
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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies'];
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
   const trial=()=>click('#forge-task-contexts-trial');
   const report=p.locator('#forge-task-contexts-trial-results');
   const quest=p.getByRole('button',{name:/中断した仕事を続きから動かす/});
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
   await choose([1]);await p.locator('#forge-task-contexts-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('実行待ち　B・C','材料待ち　A');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('idling CPU accepted');
   await choose([1,0]);await trial();await claim('完了　なし');await check();
   await choose([1]);await trial();await claim('実行待ち　C・B','材料待ち　A');await check();
   await choose([1]);await trial();await claim('実行待ち　C・B・A','材料待ち　なし');await check();
   await choose([1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('restore choice not persisted');
   await trial();await claim('次の命令番号 1、レジスタ 2','命令番号 2、レジスタ 5');await check();
   await choose([1]);await trial();await claim('物理枠 1','B が読む値は 0','B が読む値は 7');await check();
   await choose([0]);await trial();await claim('最初に読む値は 1','B も終了');await check();
   await choose([1]);await trial();await claim('後は 0','B が 0 を読める');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('7 / 8'))throw Error('independent process with no data accepted');
   await choose([1,2]);await trial();await claim('最初に読む値は 0','後は 1','B が 1 を読める');await check();
   await choose([0]);await trial();await claim('長期。A を受け付ける','中期。材料を待つ','I/O。装置待ち A・B');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('実行位置'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-task-contexts.webp"]');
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
