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
     'observatory-probability-ranking','observatory-decision-tree','observatory-tree-votes','observatory-feature-basis','observatory-learned-features','observatory-cluster-map','observatory-soft-clusters'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const trial=p.locator('#observatory-som-grid-trial');
   const report=p.locator('#observatory-som-grid-trial-results');
   const quest=p.getByRole('button',{name:/似た観測が隣り合う地図を作る/});
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/観測の地図と雲の印を調べる/});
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
   await choose([0,1,3]);await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('二乗距離 0.025','勝者は 2行2列');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('map center accepted without measurements');
   await choose([1,2]);await trial.click();await check();
   await choose([0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('partially selected cards not restored');
   await choose([2,3]);await trial.click();await claim('0.3033 倍','から (0.525、0.575)');await check();
   await choose([0,1,2]);await trial.click();await claim('更新 720 回目','学習率 0.06','影響する広さ 0.25');
   const graphs=report.locator('canvas');
   if(await graphs.count()!==2)throw Error('feature lattice before and after training missing');
   for(const graph of await graphs.all()){
    if(await graph.getAttribute('aria-hidden')!=='true'||!await graph.evaluate(canvas=>canvas.getContext('2d').getImageData(0,0,1,1).data[3]===255))throw Error('feature lattice not drawn');
   }
   if((await report.locator('figcaption').allTextContents()).some(caption=>!caption.includes('同じ行は実線、同じ列は破線')))throw Error('lattice line descriptions missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('feature lattice overflow');
   await check();
   await choose([0,1,3]);await trial.click();await claim('平均距離 0.041','6 / 20 件','平均距離 0.1784','0 / 20 件');await check();
   await choose([0,2,3]);await trial.click();await claim('2行3列。ヴァーシカラー 0 件、ヴァージニカ 6 件');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('自己組織化写像'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-som-grid.webp"]');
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
