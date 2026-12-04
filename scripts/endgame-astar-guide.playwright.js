async page=>{
 const results=[];
 for(const width of [390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'mountain',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'mountain-connect','mountain-hops','mountain-time','garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   await p.locator('#mountain-open-quests').waitFor();
   const open=async()=>{await p.locator('#mountain-open-quests').waitFor();if(await p.locator('#mountain-open-quests').count()!==1)throw Error('mountain quest entry is not unique');await p.locator('#mountain-open-quests').click();for(let i=0;i<15;i++){const group=p.getByRole('button',{name:/見積もりを使って道を探す/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-astar-guide-action="${x}"]`).click(),sequence=async xs=>{for(const x of xs)await act(x);};
   if(await p.locator('#mountain-open-quests').count()!==1)throw Error('mountain quest entry is not unique');
   for(const selector of ['#astar-uniform','#astar-astar','[data-mountain-quest]','[data-expansion]']){const source=p.locator(selector);for(let i=0;i<await source.count();i++)if(await source.nth(i).isVisible())throw Error(`original quest button visible: ${selector}`);}
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#astar-guide-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/二つの見積もりの使い方を比べる/}).count())throw Error('advanced opened early');
   stage='uniform';await p.getByRole('button',{name:/かかった費用で道を探す/}).focus();await p.keyboard.press('Enter');await p.locator('[data-astar-guide-action="visit:B"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#astar-guide-status').innerText()).includes('Bは2、Aは1'))throw Error('wrong choice hint missing');await act('visit:A');await p.reload();await p.locator('#continue').click();await p.waitForFunction(value=>document.body.innerText.includes(value),'調べた順：A',{timeout:8000});await sequence(['visit:B','visit:G','check']);await review('Aまで1');await p.locator('#astar-guide-back').click();await open();if(await p.getByRole('button',{name:/二つの見積もりの使い方を比べる/}).count())throw Error('advanced opened after one');
   stage='astar';await p.getByRole('button',{name:/費用と見積もりで道を探す/}).click();await act('visit:B');if(!(await p.locator('body').innerText()).includes('G：費用 7'))throw Error('initial goal missing');await act('visit:A');if(!(await p.locator('body').innerText()).includes('G：費用 3'))throw Error('improvement missing');await sequence(['visit:G','check']);await review('候補が3に下がります');await p.locator('#astar-guide-back').click();await open();
   stage='compare';await p.getByRole('button',{name:/二つの見積もりの使い方を比べる/}).click();await sequence(['visit:B','visit:G']);if(!(await p.locator('#inline-quest-reason').innerText()).includes('残りが0のため費用7'))throw Error('first method reason missing');await p.keyboard.press('Enter');await sequence(['visit:B','visit:A','visit:G']);if(!(await p.locator('#inline-quest-reason').innerText()).includes('候補が3に下がります'))throw Error('second method reason missing');await p.keyboard.press('Enter');await act('answer:greedy');if(!(await p.locator('#astar-guide-status').innerText()).includes('選んだ道は費用7'))throw Error('wrong comparison hint missing');await act('answer:astar');await review('Aを経由する道');const body=await p.locator('body').innerText();if(!body.includes('残りの見積もりだけで選ぶ：費用 7')||!body.includes('ここまでの費用と残りの見積もりで選ぶ：費用 3'))throw Error('comparison result missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#astar-guide-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/二つの見積もりの使い方を比べる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
