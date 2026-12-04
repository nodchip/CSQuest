async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#harbor-open-quests').click();for(let i=0;i<10;i++){const group=p.getByRole('button',{name:/届く荷物を待つ/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many category pages');};
   const act=async x=>p.locator(`[data-condition-action="${x}"]`).click(),sequence=async xs=>{for(const x of xs)await act(x);},a=['lock:A','empty:A','wait:A'],b=['lock:B','empty:B','wait:B'],deliver=['lock:P','put','broadcast','unlock:P'],takeA=['lock:A','full:A','take:A','unlock:A'],waitB=['lock:B','empty:B','wait:B'],takeB=['lock:B','full:B','take:B','unlock:B'];
   const review=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#condition-finish').click();
   };
   await open();if(await p.getByRole('button',{name:/目覚めた後の箱を確かめる/}).count())throw Error('advanced opened early');
   stage='wait';await p.getByRole('button',{name:/空の箱で荷物を待つ/}).focus();await p.keyboard.press('Enter');await p.locator('[data-condition-action="empty:A"]').focus();await p.keyboard.press('Enter');if(!(await p.locator('#condition-status').innerText()).includes('鍵を取る'))throw Error('wrong action hint missing');await sequence(a);await p.reload();await p.locator('#continue').click();await p.getByText(/待機中：アオ/).waitFor();if(!(await p.locator('body').innerText()).includes('待機中：アオ'))throw Error('partial wait lost');await sequence([...deliver,...takeA]);await review('届け役が鍵を取って');await p.locator('#condition-back').click();await open();if(await p.getByRole('button',{name:/目覚めた後の箱を確かめる/}).count())throw Error('advanced opened after one');
   stage='notify';await p.getByRole('button',{name:/知らせを受けた二人を調べる/}).click();await sequence([...a,...b,...deliver,...takeA,'lock:B']);if(!(await p.locator('body').innerText()).includes('品：0個'))throw Error('expected empty box');await act('full:B');if(!(await p.locator('#condition-status').innerText()).includes('空'))throw Error('recheck hint missing');await sequence(['empty:B','wait:B']);await review('品は一つ');await p.locator('#condition-back').click();await open();if(!await p.getByRole('button',{name:/目覚めた後の箱を確かめる/}).isVisible())throw Error('advanced missing');
   stage='recheck';await p.getByRole('button',{name:/目覚めた後の箱を確かめる/}).click();await sequence([...a,...b,...deliver,...takeA,...waitB,...deliver,...takeB]);await review('二つ目を入れ');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');await p.locator('#condition-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await p.getByRole('button',{name:/目覚めた後の箱を確かめる/}).getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion lost');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
