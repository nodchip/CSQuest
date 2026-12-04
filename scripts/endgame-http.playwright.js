async page=>{
 const results=[];
 for(const width of [320,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#sky-open-quests').click();
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/塔の記録を受け取る/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('HTTP quest category missing');
   };
   const requestQuest=()=>p.getByRole('button',{name:/記録を頼んで返事を読む/});
   const compareQuest=()=>p.getByRole('button',{name:/二つの頼み方を比べる/});
   const repairQuest=()=>p.getByRole('button',{name:/返事の違いを調べ直す/});
   const advance=async()=>{if(await p.locator('#http-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const act=async a=>{await p.locator(`[data-http-action="${a}"]`).click();await advance();if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},seq=async xs=>{for(const a of xs)await act(a);},finish=async()=>{if(!await p.locator('#success-dialog').isVisible()){await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();}await p.locator('#http-finish').click();await p.locator('#http-back').click();await open();};
   const get=x=>[`path:${x}`,'method:GET','send','check'],request=[...get('river'),...get('hill'),...get('missing')];
   stage='request';await open();await requestQuest().focus();await p.keyboard.press('Enter');
   await p.locator('#http-status').waitFor();
   const firstScreen=await p.locator('body').innerText();
   if(/HTTP|\bGET\b|\bHEAD\b|URL|アドレス/.test(firstScreen))throw Error('technical wording on the request screen');
   if(!await p.getByRole('button',{name:'記録を頼む',exact:true}).isVisible())throw Error('request action lacks a plain label');await seq(['path:hill','method:GET','send','path:river','check']);if(!(await p.locator('#http-status').innerText()).includes('目標'))throw Error('wrong response accepted');await p.reload();await p.locator('#continue').click();await p.locator('#http-status').waitFor();if(!(await p.locator('body').innerText()).includes('丘の道は通れます'))throw Error('response not restored');await seq(['send','check',...get('hill'),'path:missing','method:GET','send']);if(!(await p.locator('body').innerText()).includes('状態 404'))throw Error('404 not displayed');await act('check');
   await p.locator('#open-result').click();if(!(await p.locator('#success-dialog').innerText()).includes('HTTP'))throw Error('HTTP missing from achievement lesson');
   await finish();if(await repairQuest().count())throw Error('advanced opened after one');
   stage='replay';await requestQuest().click();await p.locator('#http-restart').click();await seq(request);await finish();if(await repairQuest().count())throw Error('replay opened advanced');
   stage='compare';await compareQuest().click();await seq(['path:river','method:HEAD','send','check']);if(!(await p.locator('#http-status').innerText()).includes('両方'))throw Error('premature comparison accepted');await seq(['method:GET','send']);if(!(await p.locator('body').innerText()).includes('本文：送られていない'))throw Error('HEAD body absent not shown');await seq(['check','path:hill','method:GET','send','method:HEAD','send','check']);
   stage='uri';const heading=p.locator('#http-uri-heading');
   if(!(await heading.innerText()).includes('地図を預かる書庫の名前'))throw Error('URI practice did not open');
   const resume=async()=>{await p.reload();await p.locator('#continue').click();await heading.waitFor();};
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-http-compare');localStorage.setItem(key,JSON.stringify(saved));
    });
    await resume();
    if(!(await heading.innerText()).includes('地図を預かる書庫の名前'))throw Error('legacy comparison did not reopen in URI practice');
   }
   await act('uri:scheme');
   if(!(await p.locator('#http-status').innerText()).includes('library.example'))throw Error('DNS host hint missing');
   await p.locator('[data-http-action="uri:host"]').focus();await p.keyboard.press('Space');await p.locator('#inline-quest-reason').waitFor();await advance();
   if(await p.evaluate(()=>document.activeElement.id)!=='http-uri-heading')throw Error('next URI heading lost focus');
   if(/URL|アドレス/.test(await p.locator('#http-uri-choices').innerText()))throw Error('technical wording in the map choices');
   await act('uri:reuse');await resume();
   if(!(await heading.innerText()).includes('今いる頁から地図の場所をたどる'))throw Error('URI progress not restored');
   await act('uri:resolved');await act('uri:fragment');
   if(!(await p.locator('#http-status').innerText()).includes('注文の最初の行に書きません'))throw Error('request target hint missing');
   await seq(['uri:target','uri:browser']);
   await p.locator('#open-result').click();
   const uriLesson=await p.locator('#success-dialog').innerText();
   if(!uriLesson.includes('URL')||!uriLesson.includes('IP アドレス'))throw Error('address terminology missing from the achievement lesson');
   await p.locator('#http-finish').click();
   await p.waitForFunction(()=>document.activeElement.id==='http-uri-heading',null,{timeout:3000});
   await resume();
   if(!(await heading.innerText()).includes('地図を開く手順'))throw Error('URI result not restored');
   await p.locator('#http-back').click();await open();if(!await repairQuest().isVisible())throw Error('advanced missing');
   stage='repair';await repairQuest().click();await act('judge:content');if(!(await p.locator('#http-status').innerText()).includes('状態'))throw Error('wrong diagnosis hint missing');await seq(['judge:missing',...get('hill'),'judge:content',...get('river')]);await finish();await p.reload();await p.locator('#continue').click();await open();if(!(await repairQuest().getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
