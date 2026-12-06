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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-combinations','garden-mosaic','garden-output-works','garden-frame-works','garden-media-choices','garden-sampling-studio','garden-color-perception'];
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
   const trial=()=>click('#garden-vision-access-trial');
   const report=p.locator('#garden-vision-access-trial-results');
   const quest=p.getByRole('button',{name:/見え方に合わせて庭を案内する/});
   const open=async()=>{
    await click('#garden-open-quests');
    const group=p.getByRole('button',{name:/視点と奥行きを調べる/});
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
   await choose([1]);await p.locator('#garden-vision-access-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('50・0・0・50');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 9'))throw Error('incomplete blur accepted');
   await choose([1,2]);await trial();await claim('25・25・25・25');await check();
   await choose([1]);await trial();await claim('小さい灯 90 Hz、大きい灯 100 Hz','小さい灯 100 Hz、大きい灯 110 Hz');await check();
   await choose([0]);await trial();await claim('RGB 128・128・128','4.50:1','3.31:1');
   const gray=report.locator('.garden-gray-pair > span > span');
   if(await gray.count()!==2)throw Error('comparison tiles missing');
   await check();
   await choose([1]);await trial();await claim('マッハバンド');
   const ramp=report.locator('canvas');
   if(!await ramp.evaluate(canvas=>{
    const context=canvas.getContext('2d');
    return context.getImageData(1,0,1,1).data[0]===97&&context.getImageData(279,0,1,1).data[0]===226;
   }))throw Error('ramp differs from its stated levels');
   await check();
   await choose([2]);await trial();await claim('黒点 2、白点 2');await check();
   await choose([0,2]);await trial();await claim('中央は128');await check();
   if(!(await p.locator('#new-step').innerText()).includes('6 / 9'))throw Error('unfinished comparison accepted');
   await choose([3]);await resume();
   if(await choice(3).getAttribute('aria-pressed')!=='true')throw Error('exhibit parts not restored');
   await trial();await claim('中央は両方128。背景だけ24と235','見え方の関係を説明');await check();
   await choose([1]);await trial();await claim('状態の文字なし');await check();
   if(!(await p.locator('#new-step').innerText()).includes('7 / 9'))throw Error('color-only gates accepted');
   await choose([1,0]);await trial();await claim('東の門 は 通行可','西の門 は 閉鎖');
   const toggle=report.getByRole('button',{name:'見本の色をなくす'});
   const states=report.locator('.garden-wayfinding-sample');
   const distinct=()=>states.evaluate(list=>new Set([...list.querySelectorAll('span')].map(e=>getComputedStyle(e).color)).size);
   if(await distinct()!==2)throw Error('initial sign colors not differentiated');
   await toggle.focus();await p.keyboard.press('Space');
   if(await toggle.getAttribute('aria-pressed')!=='true'||await distinct()!==1)throw Error('monochrome toggle failed');
   if(!(await states.innerText()).includes('東の門 通行可')||!(await states.innerText()).includes('西の門 閉鎖'))throw Error('monochrome removed information');
   if(width===213){
    await p.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
    if(!(await states.innerText()).includes('閉鎖'))throw Error('forced colors removed the gate label');
   }
   await check();
   await choose([1]);await trial();await claim('状態に変化があったら更新');await check();
   await choose([2]);await trial();await claim('手前の鉢、石の橋、東の門');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('平らな地図'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-garden-vision-access.webp"]');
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
