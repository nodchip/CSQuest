async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const c=await page.context().browser().newContext({viewport:{width,height:900}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#observatory-open-quests').click();for(let i=0;i<25;i++){const group=p.getByRole('button',{name:/晴れと鐘の印を比べる/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const act=async x=>p.locator(`[data-eventindependence-action="${x}"]`).click(),sequence=async xs=>{for(const x of xs)await act(x);};
   await open();if(await p.getByRole('button',{name:/重ならない印を調べる/}).count())throw Error('advanced opened early');
   stage='balanced';await p.getByRole('button',{name:/印の配置Ａを調べる/}).click();await act('check');if(!(await p.locator('#eventindependence-status').innerText()).includes('両方'))throw Error('wrong selection hint missing');await p.locator('[data-eventindependence-action="toggle:0"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('[data-eventindependence-action="toggle:0"]').evaluate(e=>document.activeElement===e)))throw Error('keyboard focus lost');await p.reload();await p.locator('#continue').click();if(await p.locator('[data-eventindependence-action="toggle:0"]').getAttribute('aria-pressed')!=='true')throw Error('partial state lost');await sequence(['toggle:1','check','relation:independent']);await p.locator('#eventindependence-finish').click();await p.locator('#eventindependence-back').click();await open();if(await p.getByRole('button',{name:/重ならない印を調べる/}).count())throw Error('advanced opened after one');
   stage='linked';await p.getByRole('button',{name:/印の配置Ｂを調べる/}).click();await sequence(['toggle:0','toggle:1','toggle:2','check','relation:dependent']);await p.locator('#eventindependence-finish').click();await p.locator('#eventindependence-back').click();await open();
   stage='disjoint';
   const challenge=p.getByRole('button',{name:/重ならない印を調べる/});
   await challenge.click();
   await sequence(['check','relation:dependent']);
   await act('answer:exclusive-independent');
   const status=p.locator('#eventindependence-status');
   if(!(await status.innerText()).includes('同時'))throw Error('wrong answer hint missing');
   await act('answer:exclusive-dependent');
   const heading=p.locator('#eventindependence-question');
   const assertFocused=async expected=>{
    await p.waitForFunction(e=>e===document.activeElement,await expected.elementHandle(),{timeout:2000});
   };
   const assertFits=async()=>{
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   };
   stage='unequal probabilities';
   await assertFocused(heading);
   if(!(await heading.innerText()).includes('組み合わせ'))throw Error('missing weighted example');
   await assertFits();
   await act('product:independent');
   await assertFocused(status);
   if(!(await status.innerText()).includes('掛けて'))throw Error('missing product rule hint');
   const dependent=p.locator('[data-eventindependence-action="product:dependent"]');
   await dependent.focus();
   await p.keyboard.press('Enter');
   await assertFocused(heading);
   if(!(await heading.innerText()).includes('晴れの札がない'))throw Error('missing probability zero example');
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('晴れの札がない'))throw Error('saved question not restored');
   stage='zero probability';
   await assertFits();
   await act('product:dependent');
   await assertFocused(status);
   await act('product:independent');
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   if(!(await p.locator('main').innerText()).includes('分母が０'))throw Error('zero probability explanation missing');
   await assertFits();
   await p.locator('#eventindependence-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await challenge.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   stage='previously completed save';
   await p.evaluate(()=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='observatory-eventindependence-disjoint';
    saved.eventIndependenceDisjointHistory=['check','relation:dependent','answer:exclusive-dependent'];
    localStorage.setItem(key,JSON.stringify(saved));
   });
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('組み合わせ'))throw Error('older history did not continue');
   await sequence(['product:dependent','product:independent']);
   await dialog.locator('#eventindependence-finish').click();
   await assertFocused(heading);
   await p.locator('#eventindependence-restart').click();
   await assertFocused(heading);
   if(!await p.locator('[data-eventindependence-action="check"]').isVisible())throw Error('restart did not return to card selection');
   await p.locator('#eventindependence-back').click();
   await open();
   if(!(await challenge.getAttribute('aria-label'))?.includes('達成済み'))throw Error('older completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
