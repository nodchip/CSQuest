async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===213?600:width===1280?800:844},deviceScaleFactor:width===213?1.5:1}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'sky',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#sky-open-quests').click();
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/^宛先と送り方を確かめる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('queue quest category missing');
   };
   const quest=p.getByRole('button',{name:/塔の送信口を手伝う/});
   const action=name=>p.locator('[data-queue-action="'+name+'"]');
   const review=async()=>{if(await p.locator('#queue-next').count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};const operate=async name=>{await action(name).click();await review();};
   const advance=async count=>{for(let i=0;i<count;i++)await action('switch:tick').click();};
   const resume=async()=>{await p.reload();await p.locator('#continue').click();await p.locator('#queue-heading').waitFor();};
   stage='entry';await open();await quest.click();await p.locator('[data-queue-action="send:B"]').click();
   if(!(await p.locator('#queue-status').innerText()).includes('先頭'))throw Error('wrong order not explained');
   await p.locator('[data-queue-action="send:A"]').click();
   if(await p.evaluate(()=>document.activeElement?.id)!=='queue-next')throw Error('next correct action was preselected');
   if(!await p.evaluate(()=>{const r=document.activeElement.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;}))throw Error('queue status is off-screen');
   await review();await resume();
   if(!(await p.locator('body').innerText()).includes('待ち列：B'))throw Error('queue state not restored');
   stage='solve';for(const action of ['send:B','send:A','send:B','send:A','send:B','send:C','send:A','wait','wait','send:B'])await operate(action);
   stage='comparison';
   if(!(await p.locator('#queue-heading').innerText()).includes('交互'))throw Error('switching trial not opened');
   if(width===1280){
    await p.evaluate(()=>{
     const key='csquest-workshop-journey-story-v2',saved=JSON.parse(localStorage.getItem(key));
     saved.completed.push('tower-queue-lab');localStorage.setItem(key,JSON.stringify(saved));
    });
    await resume();
   }
   await action('switch:tick').focus();await p.keyboard.press('Space');await advance(3);
   if(!(await p.locator('body').innerText()).includes('空き 2分'))throw Error('idle reservation missing');
   await action('switch:circuit').click();
   if(!(await p.locator('#queue-status').innerText()).includes('B村に貸しません'))throw Error('wrong sparse answer not explained');
   await operate('switch:shared');await advance(2);await resume();
   if(!(await p.locator('body').innerText()).includes('経過 2 / 4 分'))throw Error('trial time not restored');
   await advance(2);
   const busy=await p.locator('body').innerText();
   if(!busy.includes('待ち列に残る伝言 4通')||!busy.includes('B村（2分待ち）'))throw Error('busy queue trace missing');
   await action('switch:tradeoff').click();
   await p.locator('#inline-quest-reason').waitFor();await p.locator('#open-result').click();
   await p.locator('#queue-finish').click();
   await p.waitForFunction(()=>document.activeElement.id==='queue-heading',null,{timeout:3000});
   const text=await p.locator('body').innerText();
   if(!text.includes('Cは2分待ち')||!text.includes('4つ目：Aは0分待ち、Bは0分待ち'))throw Error('wait results missing');
   await resume();
   await p.locator('#queue-restart').waitFor();
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await p.locator('#queue-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
