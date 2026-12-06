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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const trial=()=>click('#guide-platform-workbench-trial');
   const report=p.locator('#guide-platform-workbench-trial-results');
   const quest=p.getByRole('button',{name:/案内の道具を試作する/});
   const open=async()=>{
    await click('#guide-open-quests');
    const group=p.getByRole('button',{name:/案内を作る道具を使う/});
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
   await choose([0]);await p.locator('#guide-platform-workbench-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('合計は 20 分');await check();
   await choose([0]);await trial();await claim('案内なしと表示');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 8'))throw Error('collapsed errors accepted');
   await choose([0,1]);await trial();await claim('南の地区。案内を取得','伝言の道が途切れて送れない','窓口が不調で返事を出せない');await check();
   await choose([0]);await trial();await claim('葦の札と水辺の机','木の札と山の机');await check();
   await choose([2]);await trial();await claim('名簿は入力が変わるたびに集計し直せます','遊びの途中で案内を替える仕事');await check();
   await choose([0,2]);await trial();await claim('次の作業は「動作例を変更せずに実行する」');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 8'))throw Error('early change accepted');
   await choose([2,1,2,3,4]);await resume();
   if(await choice(4).getAttribute('aria-pressed')!=='true')throw Error('study sequence not restored');
   await trial();await claim('変更前の結果を記録','対象端末の差を確認');await check();
   await choose([1]);await trial();await claim('値 10。期待 点灯、結果 点灯');await check();
   await choose([2,0,1,3]);await trial();await claim('数を行に絞ることはできない');await check();
   if(!(await p.locator('#new-step').innerText()).includes('7 / 8'))throw Error('count before filter accepted');
   await choose([2,0,1,3,2,1,0,3]);await trial();await claim('記録 3 件');await check();
   await choose([2]);await trial();await claim('通常の巻物。3 件','空の巻物。0 件','読めない巻物。読込み失敗');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   const dialog=p.locator('#success-dialog');
   const lesson=await dialog.innerText();
   if(!lesson.includes('KotlinとAndroid Studio')||!lesson.includes('SwiftとXcode')||!lesson.includes('HTTPの503'))throw Error('lesson missing');
   const sources=dialog.locator('details').filter({hasText:'出典'});
   await sources.locator('summary').click();
   if(await sources.getByRole('link').count()!==3)throw Error('lesson sources missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-guide-platform-workbench.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='旅人の案内所へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
