async page=>{
 const results=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[],positions={};
  p.setDefaultTimeout(9000);
  p.on('pageerror',error=>errors.push(error.message));
  const url=new URL('./',page.url()).href,key='csquest-workshop-journey-story-v2';
  const click=selector=>p.locator(selector).click();
  let stage='start';
  async function firstView(name,selectors){
   await p.evaluate(()=>scrollTo(0,0));
   const boxes=[];
   for(const selector of selectors){
    const element=p.locator(selector).first();
    await element.waitFor();
    const box=await element.boundingBox();
    if(viewport.width===1280&&(box.y<0||box.y+box.height>viewport.height+1))throw Error(name+' outside first view: '+selector+' '+JSON.stringify(box));
    boxes.push(Math.round(box.y+box.height));
   }
   positions[name]=boxes;
  }
  async function finish(returnButton='#finish'){
   const dialog=p.locator('#success-dialog[open]');
   if(!await dialog.isVisible())await click('#open-result');
   await click(returnButton);
  }
  try{
   await p.goto(url);
   stage='workshop';
   await click('#new');
   if(await p.locator('.workshop-at-night img').evaluate(img=>getComputedStyle(img).filter)==='none')throw Error('the dark workshop has no night treatment');
   await click('#next');await click('#accept');
   await click('[data-command=forward]');await click('[data-command=forward]');await click('#execute');
   await finish('#return');
   if(await p.locator('img[src$="result-opening.webp"]').evaluate(img=>getComputedStyle(img).filter)!=='none')throw Error('the restored lights are still dark');
   await click('[data-result-next="forest"]');await click('#forest-accept');
   for(const id of ['forward','right','forward'])await click('[data-command='+id+']');
   await click('#execute');await finish('#return');
   await click('[data-result-next="branch"]');
   if(await p.locator('#story-conversation-next').isVisible())await click('#story-conversation-next');
   await click('#accept');
   for(const id of ['forward','ifWall','forward'])await click('[data-command='+id+']');
   await click('#execute');await finish('#return');
   await click('[data-result-map]');
   for(let i=0;i<5;i++){
    const overlay=p.locator('#story-conversation-next, #unlock-map').first();
    if(!await overlay.isVisible())break;
    await overlay.click();
   }
   if(await p.locator('[data-travel-place]').count()!==4)throw Error('the first map did not open the three new destinations');
   await click('[data-travel-place="river"]');
   await firstView('first-map',['#travel-window','#travel-depart']);
   await click('#travel-depart');

   const saved=await p.evaluate(async()=>{
    const {storyRegions,worldRegionQuests}=await import('./src/world-progress.js');
    const {climaxSteps}=await import('./src/story-climax.js');
    const completed=[...new Set(storyRegions.flatMap(id=>worldRegionQuests[id].slice(0,2)))];
    completed.push('tower-retry','forge-memory','station-round');
    return {program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     mapVisited:storyRegions,storyClimaxHistory:climaxSteps.map(step=>step.answer),storyClimaxComplete:true,storyHeard:storyRegions,
     storyReflectionSeen:true,travelPending:[]};
   });
   const load=async(overrides={})=>{
    await p.evaluate(({key,record})=>localStorage.setItem(key,JSON.stringify(record)),{key,record:{...saved,...overrides}});
    await p.reload();await click('#continue');
    await p.locator('#continue').waitFor({state:'detached'});
   };
   stage='map';
   await load({place:'travel',travelFrom:'choices'});
   const pins=p.locator('[data-travel-place]');
   await pins.first().waitFor();
   if(await pins.count()!==16)throw Error('all destinations are not visible on the map');
   const map=p.locator('#travel-window');
   if(!await map.evaluate(element=>{
    const frame=element.getBoundingClientRect();
    return [...element.querySelectorAll('[data-travel-place]')].every(pin=>{
     const r=pin.getBoundingClientRect();
     return r.left>=frame.left&&r.right<=frame.right&&r.top>=frame.top&&r.bottom<=frame.bottom;
    });
   }))throw Error('a destination is clipped');
   await p.locator('#travel-list').selectOption('garden');
   if(!(await p.locator('#travel-detail-title').innerText()).includes('庭園'))throw Error('the list did not select the destination');
   await firstView('16-map',['#travel-window','#travel-depart']);
   await click('[data-travel-place="guide"]');
   if(await p.locator('#travel-list').inputValue()!=='guide')throw Error('the map pin and list disagree');
   const depart=await p.locator('#travel-depart').boundingBox();
   if(depart.y<0||depart.y+depart.height>viewport.height+1)throw Error('the selected destination is not ready to depart');
   await click('#travel-depart');

   stage='record';
   await p.getByRole('button',{name:'冒険と学びの記録',exact:true}).click();
   const progress=p.locator('.adventure-record .curriculum-progress').first();
   await progress.locator('li').first().waitFor();
   if(await progress.locator('li').count()<=3)throw Error('played subjects are still grouped as untouched');
   if(!(await p.locator('.record-totals').innerText()).includes('12 / 12'))throw Error('missing main story allies');
   if(parseInt(await p.locator('.record-totals dd').last().innerText(),10)<25)throw Error('the record did not count the completed quests');
   const strict=progress.locator('details').first();
   await strict.locator('summary').click();
   if(!(await strict.innerText()).includes('例示学習成果'))throw Error('strict curriculum progress is missing');

   stage='city';
   await load({place:'city-quest',cityQuest:'city-queue',cityFrom:'city',cityQueue:[]});
   await click('#queue-put');await click('#queue-put');await click('#queue-put');
   if((await p.locator('.parcel-lane').first().locator('li strong').allTextContents()).join('')!=='ABC')throw Error('waiting order is not displayed');
   await click('[data-take=B]');
   if((await p.locator('.parcel-lane').first().locator('li strong').allTextContents()).join('')!=='ABC')throw Error('a failed delivery changed the queue');
   for(const selector of ['[data-take=A]','#queue-put','[data-take=B]','[data-take=C]','[data-take=D]'])await click(selector);
   if((await p.locator('.parcel-lane').last().locator('li strong').allTextContents()).join('')!=='ABCD')throw Error('delivery order is not displayed');
   await finish();await click('[data-result-map], .story-copy #travel');
   if(await p.locator('#travel-list').inputValue()!=='city')throw Error('the result map opened at the wrong location');

   stage='harbor';
   await load({place:'harbor-quest',harborRoute:[]});
   await click('[data-point=fog]');await click('[data-point=hill]');
   if(!(await p.locator('#route-status').innerText()).includes('渡せる道がありません'))throw Error('fog still appears connected to the hill');
   await click('#undo');
   for(const id of ['light','hill','home'])await click('[data-point='+id+']');
   await finish();

   stage='windmill';
   await load({place:'mid-quest',midActive:'windmill-lamp',midDrafts:{}});
   await click('[data-mid-action=OR]');await click('[data-mid-action=test]');
   if(!(await p.locator('.lamp-output').innerText()).includes('点灯'))throw Error('the faulty lamp state is missing');
   await click('[data-mid-action=AND]');await click('[data-mid-action=test]');
   await finish();

   stage='mountain';
   await load({place:'mountain-quest',mountainActive:'mountain-time',mountainRoutes:{}});
   await firstView('mountain',['.mountain-quest .map-canvas','#undo']);
   for(const id of ['forest','stream','village'])await click('[data-mountain-next='+id+']');
   await finish();

   stage='valley';
   await load({place:'expansion-quest',expansionActive:'data-join',expansionDrafts:{}});
   const join=p.locator('.valley-join');
   await join.getByRole('heading',{name:/^目標：/}).waitFor();
   if((await join.innerText()).match(/目標：/g)?.length!==1)throw Error('duplicated goal in the join quest');
   await firstView('valley',['.task-visual table','.shipment-card:last-child button:last-child']);
   for(const pair of ['A:10','B:20','C:10','D:10'])await click('[data-expansion-action="'+pair+'"]');
   await finish();

   stage='gate';
   await load({place:'tower-gate-quest',towerGateActive:'gate-access',towerGateDrafts:{}});
   if(!await p.locator('[data-tg-action=check].primary').isVisible())throw Error('permission check is not a primary action');
   const check=await p.locator('.gate-access-check').boundingBox(),status=await p.locator('#tg-status').boundingBox();
   if(check.y+check.height>=status.y)throw Error('permission status overlaps the check button');
   for(const action of ['cycle:ren','cycle:yuno','cycle:yuno','check'])await click('[data-tg-action="'+action+'"]');
   await finish();

   stage='forge';
   await load({place:'forge-station-quest',forgeStationActive:'forge-cpu',forgeStationDrafts:{}});
   for(const [i,action] of ['fetch','decode','execute','fetch','decode','execute'].entries()){
    if(!(await p.locator('.cpu-phases [aria-current=step]').innerText()).startsWith(String(i%3+1)))throw Error('CPU step indicator is stale');
    await click('[data-fs-action='+action+']');
   }
   await finish();
   results.push({viewport,ok:errors.length===0,positions,errors});
  }catch(error){results.push({viewport,ok:false,stage,error:String(error),heading:await p.locator('h1').allTextContents(),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
