async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'city-market',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const actions=async list=>{for(const a of list)await (a==='compare'?p.locator('#sorting-compare-action'):p.locator(`[data-sorting-action="${a}"]`)).click();};
   const next=async reason=>{
    if(!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('round reason missing');
    if(!await p.locator('#sorting-next').evaluate(e=>e===document.activeElement))throw Error('round focus missing');
    await p.keyboard.press('Enter');
   };
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
   };
   const insertion1=['compare','swap','compare','swap','compare','keep'],insertion2=['compare','keep','compare','swap','compare','swap'],selection1=['compare','compare','swap','compare','swap'],selection2=['compare','compare','swap','compare','keep'],insertionSorted=['compare','keep','compare','keep'],selectionSorted=['compare','compare','keep','compare','keep'];
   stage='insertion';await p.locator('#sorting-insertion').click();await p.locator('#sorting-compare-action').focus();await p.keyboard.press('Enter');await p.locator('[data-sorting-action="keep"]').click();if(!(await p.locator('#sorting-status').innerText()).includes('大きい'))throw Error('wrong decision not explained');await p.locator('#sorting-undo').click();if(!(await p.locator('body').innerText()).includes('比べた回数：0'))throw Error('undo failed');await actions(insertion1);await next('左が小さい順');await p.reload();await p.locator('#continue').click();await p.getByRole('heading',{name:/2組目/}).waitFor();if(!(await p.locator('body').innerText()).includes('2組目'))throw Error('progress not restored');await actions(insertion2);await review('同じ値の2Aと2Bは交換しません');await p.locator('#sorting-finish').click();await p.locator('#sorting-back').click();if(await p.locator('#sorting-compare').count())throw Error('advanced opened after one');await p.locator('#sorting-insertion').click();await p.locator('#sorting-restart').click();await actions(insertion1);await next('左が小さい順');await actions(insertion2);await review('2Aと2Bは元と同じ順');await p.locator('#sorting-finish').click();await p.locator('#sorting-back').click();if(await p.locator('#sorting-compare').count())throw Error('replay incorrectly opened advanced');
   stage='selection';await p.locator('#sorting-selection').click();await actions(selection1);await next('残りから一番小さい札');await actions(selection2);await review('2Aが2Bより後ろ');await p.locator('#sorting-finish').click();if(!(await p.locator('body').innerText()).includes('1・2B・2A'))throw Error('equal cards result missing');await p.locator('#sorting-back').click();if(!await p.locator('#sorting-compare').isVisible())throw Error('advanced not opened');
   stage='comparison';await p.locator('#sorting-compare').click();await actions(insertion2);await next('2Aと2Bは元と同じ順');await actions(selection2);await next('2Aが2Bより後ろ');await actions(insertionSorted);await next('隣同士を比べるだけ');await p.setViewportSize({width,height:600});await actions(selectionSorted);await review('2Aは2Bより後ろになります');if(!(await p.locator('#success-dialog').innerText()).includes('安定性'))throw Error('stability explanation missing');const fits=await p.locator('#sorting-finish').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;});if(!fits)throw Error('success button outside viewport');await p.locator('#sorting-finish').click();await p.setViewportSize({width,height:width===1280?800:844});const body=await p.locator('body').innerText();if(!body.includes('1・2A・2B')||!body.includes('1・2B・2A')||!body.includes('2 回')||!body.includes('3 回'))throw Error('comparison result missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('scene horizontal overflow');await p.locator('#sorting-back').click();await p.reload();await p.locator('#continue').click();if(!(await p.locator('#sorting-compare').innerText()).includes('達成済み'))throw Error('completion not restored');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
