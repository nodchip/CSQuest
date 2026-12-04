async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#sky-open-quests').click();
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/重ねた荷札を届ける/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('layers quest category missing');
   };
   const wrapQuest=()=>p.getByRole('button',{name:/二つの札を包む/});
   const relayQuest=()=>p.getByRole('button',{name:/中継先を付け替える/});
   const routeQuest=()=>p.getByRole('button',{name:/札を付け替えて届ける/});
   const advance=async()=>{if(await p.locator('#layers-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const act=async a=>{await p.locator(`[data-layers-action="${a}"]`).click();await advance();},set=async(type,value)=>{await p.locator(`#layers-${type}`).selectOption(value);await p.locator(`#layers-set-${type}`).click();},finish=async()=>{if(!await p.locator('#success-dialog').isVisible()){await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();}await p.locator('#layers-finish').click();await p.locator('#layers-back').click();await open();};
   const wrap=async()=>{await set('inner','river');await set('outer','sky');await act('check');await act('next');await set('inner','city');await set('outer','harbor');await act('check');await act('next');};
   stage='wrap';await open();await wrapQuest().click();await set('inner','city');await set('outer','sky');await act('check');if(!(await p.locator('#layers-status').innerText()).includes('最終届け先'))throw Error('wrong label feedback missing');await act('reset');await set('inner','river');await set('outer','sky');await p.reload();await p.locator('#continue').click();await p.locator('#layers-status').waitFor();if(!(await p.locator('body').innerText()).includes('内側の最終届け先：水辺の村。外側の次の場所：中継塔'))throw Error('labels not restored');await act('check');await act('next');await set('inner','city');await set('outer','harbor');await act('check');await act('next');await finish();if(await routeQuest().count())throw Error('advanced opened after one');
   await wrapQuest().click();await p.locator('#layers-restart').click();await wrap();await finish();if(await routeQuest().count())throw Error('replay opened advanced');
   stage='relay';await relayQuest().click();await act('remove');await set('outer','city');await act('send');if(!(await p.locator('#layers-status').innerText()).includes('次の区間'))throw Error('wrong hop feedback missing');await act('remove');await set('outer','archive');if(!(await p.locator('body').innerText()).includes('内側の最終届け先：水辺の村'))throw Error('final destination changed');await act('send');await act('next');await act('remove');await set('outer','windmill');await act('send');await act('next');await finish();if(!await routeQuest().isVisible())throw Error('advanced missing');
   stage='route';await routeQuest().click();await set('outer','archive');await act('send');if(!(await p.locator('#layers-status').innerText()).includes('道順'))throw Error('wrong route feedback missing');for(const x of ['sky','archive','river']){await set('outer',x);await act('send');}await act('next');for(const x of ['windmill','sky','city']){await set('outer',x);await act('send');}await act('next');
   stage='stack';const heading=p.locator('#layers-review-heading');
   if(!(await heading.innerText()).includes('書庫への頼みごとを書く'))throw Error('review not opened');
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-layers-route');localStorage.setItem(key,JSON.stringify(saved));
    });
    await p.reload();await p.locator('#continue').click();
    if(!(await heading.innerText()).includes('書庫への頼みごとを書く'))throw Error('old completed save did not reopen the review');
   }
   await act('layer:transport');
   if(!(await p.locator('#layers-status').innerText()).includes('注文の書き方'))throw Error('stack hint missing');
   await p.locator('[data-layers-action="layer:application"]').focus();await p.keyboard.press('Space');await p.getByText(/何を頼むかと注文の書き方/).waitFor();await advance();
   if(await p.evaluate(()=>document.activeElement.id)!=='layers-review-heading')throw Error('focus lost after correct answer');
   await act('layer:port');await p.reload();await p.locator('#continue').click();
   if(!(await heading.innerText()).includes('違う回線'))throw Error('review state not restored');
   for(const choice of ['ip','frame','physical','ip'])await act('layer:'+choice);
   await p.locator('#open-result').click();if(!(await p.locator('#success-dialog').innerText()).includes('共通の IP'))throw Error('learning summary missing');
   await p.locator('#layers-finish').click();
   await p.waitForFunction(()=>document.activeElement.id==='layers-review-heading',null,{timeout:3000});
   if(!(await heading.innerText()).includes('通信の層を確かめました'))throw Error('completed review missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('review horizontal overflow');
   await p.locator('#layers-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await routeQuest().getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
