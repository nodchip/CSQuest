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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-combinations','garden-mosaic','garden-output-works','garden-frame-works','garden-media-choices','garden-sampling-studio','garden-color-perception','garden-viewing-geometry','garden-vision-access'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#garden-exhibit-sources-trial');
   const report=p.locator('#garden-exhibit-sources-trial-results');
   const quest=p.getByRole('button',{name:/春の庭の展示を開く/});
   const open=async()=>{
    await click('#garden-open-quests');
    const group=p.getByRole('button',{name:/展示で伝える方法を選ぶ/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('exhibit group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   const answer=async(index,...expected)=>{
    await choice(index).click();await trial();await claim(...expected);await check();
   };
   await resume();await open();await quest.click();
   await choice(0).click();await p.locator('#garden-exhibit-sources-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('入力と状態');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('fixed film accepted as a game');
   await choice(0).click();
   await answer(1,'ゲームエンジン','創作');
   await answer(0,'設計図を描く','加工の道具','拡張現実');
   await choice(0).click();await trial();await claim('温度計の観測値');await check();
   if(await report.locator('canvas').count())throw Error('a generated image is presented as data');
   if(!(await p.locator('#new-step').innerText()).includes('3 / 8'))throw Error('a generated image accepted as data');
   await choice(0).click();await choice(2).click();await trial();await claim('朝 14 ℃','正午 21 ℃','夕方 17 ℃');
   if(!await report.locator('canvas').evaluate(canvas=>{
    const c=canvas.getContext('2d');
    const green=(x,y)=>c.getImageData(x,y,1,1).data[0]===40;
    return !green(60,62)&&green(143,62)&&!green(226,62)&&[60,143,226].every(x=>green(x,120));
   }))throw Error('displayed bars do not share the scale');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('chart report overflow');
   await check();await answer(1,'VR（仮想現実）','MR（複合現実）');
   await answer(2,'見学を始めます','文字でも知らせます');
   await answer(0,'ミナ作','作者と出典を記載');
   await choice(2).click();await trial();await claim('主張が事実であるか');await check();
   if(!(await p.locator('#new-step').innerText()).includes('7 / 8'))throw Error('signature accepted as proof of the statement');
   await choice(2).click();await choice(1).click();await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('selected provenance decision not restored');
   await trial();await claim('通常どおり通れます');await check();
   await answer(2,'8 組（4%）','12 組（12%）','必要な情報を予約札に');
   if(!(await p.locator('#success-dialog').innerText()).includes('画像や音'))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-garden-exhibit-sources.webp"]');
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
