async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'choices',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#workshop-open-quests').click();for(let i=0;i<20;i++){const group=p.getByRole('button',{name:/同じ名前の光を調べる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-scopelight-action="${x}"]`).click(),sequence=async xs=>{for(const x of xs)await act(x);};
   await open();if(await p.getByRole('button',{name:/手順を書いた場所と頼んだ場所を比べる/}).count())throw Error('advanced opened early');
   stage='lexical';await p.getByRole('button',{name:/定義した場所から箱を探す/}).focus();await p.keyboard.press('Enter');await p.locator('[data-scopelight-action="box:room"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#scopelight-status').innerText()).includes('手順を書いた部屋'))throw Error('wrong answer hint missing');await act('box:workshop');await p.reload();await p.locator('#continue').click();await p.waitForFunction(text=>document.body.innerText.includes(text),'作業部屋から読み取りを呼びます',{timeout:8000});await act('box:workshop');await p.locator('#scopelight-finish').click();await p.locator('#scopelight-back').click();await open();if(await p.getByRole('button',{name:/手順を書いた場所と頼んだ場所を比べる/}).count())throw Error('advanced opened after one');
   stage='dynamic';await p.getByRole('button',{name:/呼び出した場所から箱を探す/}).click();await sequence(['box:workshop','box:room']);await p.locator('#scopelight-finish').click();await p.locator('#scopelight-back').click();await open();
   stage='compare';
   const comparison=p.getByRole('button',{name:/手順を書いた場所と頼んだ場所を比べる/});
   await comparison.click();
   await sequence(['box:workshop','box:room']);
   const status=p.locator('#scopelight-status');
   await act('answer:lexical');
   if(!(await status.innerText()).includes('探す'))throw Error('wrong comparison hint missing');
   await act('answer:dynamic');
   const heading=p.locator('#scopelight-question');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   await assertFocused(heading);
   if(!(await heading.innerText()).includes('行 A'))throw Error('program question missing');
   stage='program';
   const code=p.locator('pre code');
   if(!(await code.innerText()).includes('console.log(spare); // C'))throw Error('code example incomplete');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('code overflows the page');
   await act('output:5');
   await assertFocused(status);
   const firstAnswer=p.locator('[data-scopelight-action="output:4"]');
   await firstAnswer.focus();
   await p.keyboard.press('Enter');
   await assertFocused(heading);
   if(!(await heading.innerText()).includes('行 B'))throw Error('wrong next question');
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('行 B'))throw Error('saved question not restored');
   await act('output:2');
   await act('output:undefined');
   await assertFocused(status);
   await act('output:reference-error');
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   const review=await p.locator('main').innerText();
   if(!review.includes('外に残した札')||!review.includes('ReferenceError'))throw Error('result explanation missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await p.locator('#scopelight-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await comparison.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   stage='older completed save';
   await p.evaluate(()=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='workshop-scopelight-compare';
    saved.scopeLightCompareHistory=['box:workshop','box:room','answer:dynamic'];
    localStorage.setItem(key,JSON.stringify(saved));
   });
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('行 A'))throw Error('older save did not open the program');
   await sequence(['output:4','output:2','output:reference-error']);
   await dialog.locator('#scopelight-finish').click();
   await assertFocused(heading);
   await p.locator('#scopelight-restart').click();
   await assertFocused(heading);
   if(!await p.locator('[data-scopelight-action="box:workshop"]').isVisible())throw Error('retry did not reset');
   await p.locator('#scopelight-back').click();
   await open();
   if(!(await comparison.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry cleared prior achievement');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
