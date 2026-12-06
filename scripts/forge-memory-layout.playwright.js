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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts'];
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
   const trial=()=>click('#forge-memory-layout-trial');
   const report=p.locator('#forge-memory-layout-trial-results');
   const quest=p.getByRole('button',{name:/仕事のために記憶の箱を割り振る/});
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
   await choose([1]);await p.locator('#forge-memory-layout-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('コード（.text）','初期値付きデータ（.data）');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('stack-only layout accepted');
   await choose([1,0]);await trial();await claim('読取りと実行','読取りと書込み');await check();
   await choose([1]);await trial();await claim('ゼロで始まるデータ（.bss）。ファイルの中身 0 枠、起動時に使う場所 2 枠');await check();
   await choose([2]);await trial();await claim('関数から戻った後は 使えない','戻った後も 使える','解放した後は 使えない');await check();
   await choose([1]);await trial();await claim('合計9枠あっても','続いた6枠はありません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 7'))throw Error('fragmented layout accepted');
   await choose([1,0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('allocation choice not persisted');
   await trial();await claim('先頭 11','6枠は先頭 4');await check();
   await choose([1]);await trial();await claim('仮想頁0は物理枠 0','仮想頁1は離れた物理枠 2','2 単位');await check();
   await choose([1]);await trial();await claim('A に 8 枠','内側の 3 枠','C には 4 枠');await check();
   await choose([2]);await trial();await claim('先頭 8 から 4 枠','先頭 8 から 8 枠','先頭 0 から 16 枠');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('ヒープ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-memory-layout.webp"]');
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
