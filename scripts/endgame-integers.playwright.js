async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(5000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'forge',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#forge-open-quests').click();
    const group=p.getByRole('button',{name:/灯りの計数器を直す/});
    for(let i=0;i<25;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('number representation group missing');
   };
   const unsigned=p.getByRole('button',{name:/灯りで数を作る/});
   const reading=p.getByRole('button',{name:/温度の記録を読む/});
   const addition=p.getByRole('button',{name:/計数器の足し算を確かめる/});
   const toggle=async ns=>{for(const n of ns)await p.locator(`[data-integer-toggle="${n}"]`).click();};const check=async()=>{await p.locator('#integer-check').click();if(await p.locator('#integer-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};
   stage='unsigned';await open();if(await addition.count())throw Error('advanced opened early');await unsigned.click();await p.locator('[data-integer-toggle="0"]').focus();await p.keyboard.press('Enter');await check();if(!(await p.locator('#integer-status').innerText()).includes('目標の数'))throw Error('incorrect bits not explained');await toggle([0]);await check();await p.reload();await p.locator('#continue').click();await p.waitForFunction(value=>document.body.innerText.includes(value),'5を作りましょう',{timeout:8000});await toggle([1,3]);await check();await toggle([0,1,3]);await check();await toggle([0,1,2,3]);await check();await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#integer-finish').click();await p.locator('#integer-back').click();await open();if(await addition.count())throw Error('advanced opened after one');
   stage='reading';await reading.click();await p.locator('[data-integer-choice="-1"]').focus();await p.keyboard.press('Enter');if(await p.evaluate(()=>document.activeElement.getAttribute('data-integer-choice'))!=='-1')throw Error('keyboard focus lost');await check();if(!(await p.locator('#integer-status').innerText()).includes('この読み方では左端が8'))throw Error('wrong reading not explained');for(const n of [15,-1,7,-8]){await p.locator(`[data-integer-choice="${n}"]`).click();await check();}await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('reading success missing');await p.locator('#integer-finish').click();await p.locator('#integer-back').click();await open();if(!await addition.isVisible())throw Error('advanced not opened');
   stage='addition';await addition.click();const answer=async(bits,carry,overflow)=>{await toggle(bits);await p.locator(`[data-integer-carry="${carry}"]`).click();await p.locator(`[data-integer-overflow="${overflow}"]`).click();await check();};await answer([0],'yes','yes');if(!(await p.locator('#integer-status').innerText()).includes('繰り上がりはありません'))throw Error('carry feedback missing');await p.locator('[data-integer-carry="no"]').click();await check();await answer([],'yes','no');await answer([1,2,3],'yes','yes');await p.locator('#open-result').click();if(!await p.locator('#success-dialog').isVisible())throw Error('addition success missing');await p.locator('#integer-finish').click();await p.locator('#integer-back').click();await p.reload();await p.locator('#continue').click();await open();for(const quest of [unsigned,reading,addition])if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   stage='retry';
   for(const [quest,key] of [[unsigned,'integerUnsignedHistory'],[reading,'integerReadingHistory']]){
    const label=await quest.getAttribute('aria-label');
    await quest.click();
    await p.locator('#integer-restart').click();
    const history=await p.evaluate(key=>JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2'))[key],key);
    if(history.length||!await p.locator('#integer-check').isVisible())throw Error('practice did not reset');
    await p.locator('#integer-back').click();
    await open();
    if(await quest.getAttribute('aria-label')!==label)throw Error('retry erased completion');
   }
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
