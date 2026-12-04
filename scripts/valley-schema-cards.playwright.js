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
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join','valley-database-pipeline','valley-query-cards'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor({timeout:8000});
    if(await option.getAttribute('type')==='radio')await option.check();
    else await option.click();
   }};
   const reasons=["両方に薄荷の札","S4で足せ","元の2束に2を足して4","S1の5から4を引く","OLDの2とNEWの4","OLDからS2と2束"];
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
   const trial=()=>click('#valley-schema-cards-trial');
   const report=p.locator('#valley-schema-cards-trial-results');
   const quest=p.getByRole('button',{name:/薬草台帳の決まりと変更の記録を作る/});
   const open=async()=>{
    await click('#valley-open-quests');
    const group=p.getByRole('button',{name:/荷物と届け先を確かめる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('delivery group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([0,1,2,3,5]);await p.locator('#valley-schema-cards-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('UNIQUE (herb)','元の札を取り込めません');await check();
   await claim("B村にも作れるはずの薄荷の札が拒まれます");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('invalid schema accepted');
   await choice(5).click();await resume();
   if(!await choice(3).isChecked())throw Error('partial schema not restored');
   await choose([4]);await trial();await claim('0束の新しい札 → 保存','束数が負 → 拒否');await check();
   await choose([1]);await trial();await claim('S4・B・sage・0');await check();
   await choose([2]);await trial();await claim('S1・A・mint・5','S2・A・sage・4');await check();
   await choose([2]);await trial();await claim('元の札を保持しました','S1・A・mint・5');
   await choose([2,0]);await trial();await claim('S1・A・mint・1');await check();
   await choose([3]);await trial();await claim('束数を2から4に変更。記録　S2・2・2');
   await choose([3,1]);await trial();await claim('束数を2から4に変更。記録　S2・2・4','束数に元の値を代入。記録　なし');await check();
   await choose([0]);await trial();await claim('保管箱　S2・2','残った札　S1・A・mint・5 ／ S3・B・mint・3');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('トリガ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-schema-cards.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
