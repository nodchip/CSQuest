async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(6000);let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'garden',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#garden-open-quests').click();for(let i=0;i<10;i++){const group=p.getByRole('button',{name:/重なる灯りを描く/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const act=async x=>{await p.locator(`[data-depth-action="${x}"]`).click();await advance();},sequence=async xs=>{for(const x of xs)await act(x);},near=['draw:near','draw:far','check'],far=['draw:far','draw:near','check'];
   await open();if(await p.getByRole('button',{name:/同じ深さと別の画素を調べる/}).count())throw Error('advanced opened early');
   stage='painter';await p.getByRole('button',{name:/描く順番で重ねる/}).focus();await p.keyboard.press('Enter');await p.locator('[data-depth-action="draw:far"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#depth-status').innerText()).includes('順番'))throw Error('wrong order hint missing');await act('draw:near');await p.reload();await p.locator('#continue').click();if(!(await p.getByText(/描いた順：青の灯り/).innerText()).includes('描いた順：青の灯り'))throw Error('partial drawing lost');await sequence(['draw:far','check',...far]);await p.locator('#depth-finish').click();await p.locator('#depth-back').click();await open();if(await p.getByRole('button',{name:/同じ深さと別の画素を調べる/}).count())throw Error('advanced opened after one');
   stage='buffer';await p.getByRole('button',{name:/深さを比べて重ねる/}).click();await sequence(['draw:near','draw:far']);if(!(await p.locator('body').innerText()).includes('画素1：青の灯り、記録した深さ 2'))throw Error('depth failure changed stored pixel');await sequence(['check',...far]);await p.locator('#depth-finish').click();await p.locator('#depth-back').click();await open();if(!await p.getByRole('button',{name:/同じ深さと別の画素を調べる/}).isVisible())throw Error('advanced missing');
   stage='equal';
   const quest=p.getByRole('button',{name:/同じ深さと別の画素を調べる/});
   const original=['draw:blue','draw:red','check','draw:red','draw:blue','check','draw:blue','draw:red','draw:gold','check'];
   await quest.click();
   await sequence(original);
   const heading=p.locator('#depth-visibility-step'),status=p.locator('#depth-status');
   const assertFocused=async target=>p.waitForFunction(e=>e===document.activeElement,await target.elementHandle(),{timeout:2000});
   stage='crossing surfaces';
   await assertFocused(heading);
   await act('visibility:blue-first');
   await assertFocused(status);
   if(!(await status.innerText()).includes('赤が画素1の青を覆います'))throw Error('missing overdraw consequence');
   await p.locator('[data-depth-action="visibility:neither"]').focus();
   await p.keyboard.press('Enter');await advance();
   await assertFocused(heading);
   await act('visibility:blue-red');
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('レイ'))throw Error('ray question did not resume');
   await act('visibility:blue');
   await assertFocused(status);
   if(!(await status.innerText()).includes('距離 2'))throw Error('missing ray distance');
   await sequence(['visibility:red','visibility:project-ray']);
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())throw Error('success missing');
   await p.keyboard.press('Escape');
   await assertFocused(heading);
   const body=await p.locator('main').innerText();
   for(const text of ['1つ目：画素1 青の灯り','2つ目：画素1 赤の灯り','画素2 赤の灯り','最も近い交点']){
    if(!body.includes(text))throw Error('review missing '+text);
   }
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await p.locator('#depth-back').click();
   await p.reload();
   await p.locator('#continue').click();
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   stage='older completed save';
   await p.evaluate(history=>{
    const key='csquest-workshop-journey-story-v2', saved=JSON.parse(localStorage.getItem(key));
    saved.place='garden-depth-equal';
    saved.depthEqualHistory=history;
    localStorage.setItem(key,JSON.stringify(saved));
   },original);
   await p.reload();
   await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('面全体'))throw Error('older history did not resume');
   await sequence(['visibility:neither','visibility:blue-red','visibility:red','visibility:project-ray']);
   await dialog.locator('#depth-finish').click();
   await p.locator('#depth-restart').click();
   if(!await p.locator('[data-depth-action="draw:blue"]').isVisible())throw Error('retry failed');
   await p.locator('#depth-back').click();
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('retry erased achievement');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
