async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/旅人と案内を試す/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('missing sign study group');
   };
   const quest=p.getByRole('button',{name:/旅人と案内板を試す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["行き先と届け物","情報の不足と操作の迷い","一人一案","発言と操作を分けて","Aは2/4、Bは3/4","別の旅人でも確認"];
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
   const trial=()=>p.locator('#guide-sign-study-trial').click();
   const report=p.locator('#guide-sign-study-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='prototype';
   await choice(1).click();await trial();await mustShow('押す札を先に教えた');
   await check();
   await mustShow("言葉を読んで自力で");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('leading task accepted');
   await choice(1).click();await choice(0).click();await trial();
   const original=report.getByRole('button',{name:'案内を見る'});
   await original.focus();await p.keyboard.press('Space');
   if(!(await report.getByRole('status').first().innerText()).includes('案内所の開く時間'))throw Error('wrong destination');
   const revised=report.getByRole('button',{name:'水辺の村への道'});
   await revised.focus();await p.keyboard.press('Enter');
   if(!(await report.getByRole('status').last().innerText()).includes('水辺の村への道'))throw Error('no destination shown');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('prototype overflow');
   await check();await answer(1);await answer(2);await answer(0);
   stage='resume and compare';
   await choice(1).click();await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('selection not restored');
   await trial();await mustShow('Aが2／4、Bが3／4');await check();
   await choice(0).click();await trial();await mustShow('少人数の架空の試行');await check();
   await mustShow('次の組で同じ結果になるか');
   if(!(await p.locator('#new-step').innerText()).includes('6 / 6'))throw Error('unsupported conclusion accepted');
   await choice(0).click();await answer(2);
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   const dialog=p.locator('#success-dialog');
   if(!(await dialog.innerText()).includes('使いやすさの評価'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-sign-study.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
