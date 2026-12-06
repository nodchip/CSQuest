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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-combinations','garden-mosaic','garden-output-works','garden-frame-works','garden-media-choices','garden-sampling-studio','garden-color-perception','garden-viewing-geometry','garden-vision-access'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#garden-display-controls-trial');
   const report=p.locator('#garden-display-controls-trial-results');
   const quest=p.getByRole('button',{name:/操作できる庭の案内板を作る/});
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
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor({timeout:8000});
    if(await option.getAttribute('type')==='radio')await option.check();
    else await option.click();
   }};
   await choose([0,1,2,3,4,5]);await trial();await claim('灯の絵は元の位置に残ります');
   const right=report.getByRole('button',{name:'右へ',exact:true});
   const status=report.getByRole('status');
   const lampAt=async position=>report.locator('canvas').evaluate((canvas,column)=>{
    return canvas.getContext('2d').getImageData(37+50*column,46,1,1).data[0]===180;
   },position);
   await right.click();await claim('灯は左から 3 番目');
   if(!await lampAt(1)||await lampAt(2))throw Error('stale drawing example should update only text');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('frozen canvas accepted');
   await choice(5).click();await trial();
   if(!await lampAt(1))throw Error('initial draw missing');
   await right.focus();await p.keyboard.press('Space');
   await claim('灯は左から 3 番目');
   if(await lampAt(1)||!await lampAt(2))throw Error('redraw left old pixels or missed the new location');
   await right.click();await right.click();await right.click();
   if(!await lampAt(4)||!(await status.innerText()).includes('5 番目'))throw Error('marker moved past the boundary');
   const reset=report.getByRole('button',{name:'出発点へ'});
   await reset.focus();await p.keyboard.press('Enter');
   if(!await lampAt(1)||!(await status.innerText()).includes('2 番目'))throw Error('reset did not restore position');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('report overflow');
   if(width===213){
    await p.evaluate(()=>{
     const read=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(type,...options){
      if(type==='2d'&&this.classList.contains('garden-projection-example'))return null;
      return read.call(this,type,...options);
     };
    });
    await trial();await right.click();await claim('灯は左から 3 番目');
   }
   await check();
   await choose([3,1,2,0]);await trial();await claim('最後には灯が描かれていません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 7'))throw Error('erasing new drawing accepted');
   await choose([3,1,2,0]);await choose([3,1,0,2]);
   await resume();
   if(!(await choice(0).innerText()).startsWith('3番'))throw Error('operation order not restored');
   await trial();await claim('記録 3 番目、図 3 番目、文字 3 番目');await check();
   await answer(1,'小道の上に灯');
   await answer(2,'古い板で読める合図に直した');
   await answer(0,'絵を送れる箱と、絵を運べる線','説明書で照らし合わせ');
   await choice(2).click();await trial();await claim('23.89 目盛り');await check();
   if(!(await p.locator('#new-step').innerText()).includes('6 / 7'))throw Error('unsupported data rate accepted');
   await choice(2).click();await answer(1,'11.94 目盛り');
   await answer(2,'板の札','共通の候補は 1920 × 1080・60 Hz');
   if(!(await p.locator('#success-dialog').innerText()).includes('描画ライブラリ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-garden-display-controls.webp"]');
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
