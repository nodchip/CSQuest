async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts','forge-memory-layout'];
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
   const trial=()=>click('#forge-link-and-load-trial');
   const report=p.locator('#forge-link-and-load-trial-results');
   const quest=p.getByRole('button',{name:/別々の巻物をつないで灯りをともす/});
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
   await choose([0]);await p.locator('#forge-link-and-load-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('文字を札に分ける　2・+・3・*・4','構文で止まります','型の検査で止まります');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('execute-before-link accepted');
   await choose([0,1]);await trial();await claim('生成した命令');await check();
   await choose([2]);await trial();await claim('14 を積む','元の結果 14、候補の結果 14');await check();
   await choose([2]);await trial();await claim('同名の強い定義が複数');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 8'))throw Error('duplicate symbol accepted');
   await choose([2,0]);await trial();await claim('頼める手順が一つに決まり');await check();
   await choose([1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('relocation choice not persisted');
   await trial();await claim('次は 105、選んだ距離は 95','進む先 200','進む先 300');await check();
   await p.locator('.task-conditions').getByText(/書き換えるデータを置く番地200/u).waitFor();
   await choose([1]);await trial();await claim('7・4・0・0','最初の命令位置は 100');await check();
   await choose([1]);await trial();await claim('共有巻物がない場合','必要な名前の定義がなく','装置を実行できました');await check();
   await choose([2]);await trial();await claim('先に結ぶ方式は 実行開始前に停止','最初の関数呼出しで停止');await check();
   await choose([1]);await trial();await claim('写しは 1 個','値は 1・0');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('コンパイラ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-link-and-load.webp"]');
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
