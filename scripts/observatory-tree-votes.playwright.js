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
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
     'guide-needs','guide-signs','observatory-devices','observatory-iris-fieldwork','observatory-lamp-regression',
     'observatory-prepare-records','observatory-learning-curves','observatory-penalty-tuning','observatory-model-search',
     'observatory-probability-ranking','observatory-decision-tree'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const trial=p.locator('#observatory-tree-votes-trial');
   const report=p.locator('#observatory-tree-votes-trial-results');
   const quest=p.getByRole('button',{name:/仕分けの木の票を合わせる/});
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/質問を枝分かれさせる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('observatory quest group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   await resume();await open();await quest.click();
   await choose([0,2,3]);await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('重み 1・1・2','ヴァーシカラー 2 票分、ヴァージニカ 2 票分','ヴァージニカ 3 票分');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('wrong vote accepted');
   await choose([2,1]);await trial.click();await check();
   await choose([0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('partially selected cards not restored');
   await choose([2,3]);await trial.click();
   await claim('異なる札は 37 枚','15・6・3・49・3・49','9本で 19/20 件が正解');await check();
   await choose([0,1,3]);await trial.click();
   await claim('花弁の幅が 17.5 mm','花弁の長さが 49.5 mm');await check();
   await choose([1,2,3]);await trial.click();await claim('53 / 60 件','残り 37 件は数えません');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('out-of-bag report overflow');
   await check();
   await choose([0,1,3]);await trial.click();
   await claim('重み付き誤り 0.067','重みは 0.017 から 0.125','テストは 19 / 20 件');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('ランダムフォレスト'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-tree-votes.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ending overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
