async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const gearQuest=p.getByRole('button',{name:/旅支度の選び方を並べる/});
   const rolesQuest=p.getByRole('button',{name:/二人の選び方を比べる/});
   const pigeonQuest=p.getByRole('button',{name:/印を箱に配る/});
   const open=async()=>{
    if(await gearQuest.count())return;
    await p.locator('#harbor-open-quests').click({timeout:8000});
    for(let i=0;i<15;i++){
     const group=p.getByRole('button',{name:/旅支度や役割を選ぶ/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('category missing');
     await next.click();
    }
    throw Error('too many pages');
   };
   await open();
   const act=async a=>{await p.locator(`[data-counting-action="${a}"]`).click();
    if(await p.locator('#counting-next').count()){
     if(!/通り|箱/u.test(await p.locator('#inline-quest-reason').innerText()))throw Error('round reason missing');
     if(!await p.locator('#counting-next').evaluate(e=>e===document.activeElement))throw Error('next focus missing');
     await p.keyboard.press('Enter');
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error(`horizontal overflow after ${a}`);},seq=async xs=>{for(const a of xs)await act(a);},finish=async reason=>{
    if(await p.locator('#success-dialog').isVisible()||!(await p.locator('#inline-quest-reason').innerText()).includes(reason))throw Error('completion reason missing');
    if(!await p.locator('#open-result').evaluate(e=>e===document.activeElement))throw Error('completion focus missing');
    await p.keyboard.press('Enter');
    if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');
    await p.locator('#counting-finish').click();
    await p.locator('#counting-back').click();await open();
   };
   const product=(a,b)=>Array.from({length:a},(_,i)=>Array.from({length:b},(_,j)=>`pick:A:${i}:${j}`)).flat(),gear=[...product(2,3),'check',...product(3,2),'check','pick:A:0','pick:A:1','pick:B:0','pick:B:1','pick:B:2','check'];
   stage='gear';await gearQuest.click();await act('pick:A:0:0');await act('pick:A:0:0');if(!(await p.locator('#counting-status').innerText()).includes('同じ'))throw Error('duplicate hint missing');await p.reload();await p.locator('#continue').click();await p.getByText(/選んだ数：1/).waitFor();if(!(await p.locator('body').innerText()).includes('選んだ数：1'))throw Error('choice not restored');await seq(gear.slice(1));await finish('数を足します');if(await pigeonQuest.count())throw Error('advanced opened after one');
   stage='replay';await gearQuest.click();await p.locator('#counting-restart').click();await seq(gear);await finish('数を足します');if(await pigeonQuest.count())throw Error('replay opened advanced');
   stage='roles';await rolesQuest.click();await act('pair:0:0');if(!(await p.locator('#counting-status').innerText()).includes('アオを二回'))throw Error('same person hint missing');const pairs=(n,ordered)=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i!==j&&(ordered||i<j)?`pair:${i}:${j}`:null).filter(Boolean)).flat();await seq([...pairs(3,true),'check',...pairs(3,false),'check',...pairs(4,true),'check',...pairs(4,false),'check']);await finish('半分になります');if(!await pigeonQuest.isVisible())throw Error('advanced missing');
   stage='pigeon';await pigeonQuest.click();await seq(['put:0','put:1','put:2','put:0','check','put:0','put:0','put:1','check']);if(!(await p.locator('#counting-status').innerText()).includes('重ならない'))throw Error('counterexample hint missing');await seq(['reset','put:0','put:1','put:2','check','put:0','put:1','put:1','check']);await finish('重ならない場合');await p.reload();await p.locator('#continue').click();await open();if(!(await pigeonQuest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
