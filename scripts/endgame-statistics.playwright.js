async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','observatory-warningprior-rare','observatory-warningprior-common'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/観測記録を整理する/});
    for(let i=0;i<25;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('statistics category missing');
   };
   const frequency=p.getByRole('button',{name:/観測の札を並べる/});
   const center=p.getByRole('button',{name:/いつもの観測数を調べる/});
   const spread=p.getByRole('button',{name:/記録の広がりを比べる/});
   const back=async()=>{await p.locator('#statistics-back').click();await open();};
   await open();
   const place=async values=>{for(const [i,n] of values.entries()){await p.locator(`[data-statistics-pick="${i}"]`).click();await p.locator(`[data-statistics-shelf="${n}"]`).click();}};
   const advance=async()=>{const button=p.locator('.task-review button');if(await button.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('。'))throw Error('missing explanation');await p.keyboard.press('Enter');}};
   const act=async a=>p.locator(`[data-statistics-action="${a}"]`).click(),check=async()=>{await p.locator('#statistics-check').click();await advance();};
   stage='frequency';await frequency.click();await p.locator('[data-statistics-pick="0"]').focus();await p.keyboard.press('Enter');await p.locator('[data-statistics-shelf="1"]').click();await check();if(!(await p.locator('#statistics-status').innerText()).includes('棚'))throw Error('wrong shelf not explained');await place([3,1,3,2,1,3]);await check();await p.reload();await p.locator('#continue').click();if(!(await p.getByRole('heading',{name:/^記録2：/}).innerText()).includes('記録2'))throw Error('progress not restored');await place([2,3,2,1,3,2]);await check();if(!await p.locator('#success-dialog').isVisible())throw Error('frequency success missing');await p.locator('#statistics-finish').click();await back();if(await spread.count())throw Error('advanced opened after one');
   stage='center';await center.click();for(const i of [0,1,2,3,4])await act(`pick:${i}`);await check();if(!(await p.locator('#statistics-status').innerText()).includes('小さい順'))throw Error('wrong order not explained');for(let i=0;i<5;i++)await act('undo');for(const i of [1,4,3,0,2])await act(`pick:${i}`);await check();await act('mean:3');await act('median:3');await check();if(!(await p.locator('#statistics-status').innerText()).includes('平均'))throw Error('wrong mean not explained');await act('mean:4');await check();for(const i of [1,4,3,0,2])await act(`pick:${i}`);await check();await act('mean:3');await act('median:3');await check();if(!await p.locator('#success-dialog').isVisible())throw Error('center success missing');await p.locator('#statistics-finish').click();await back();if(!await spread.isVisible())throw Error('advanced not opened');
   stage='spread';await spread.click();await place([3,1,5,2,4,3]);await check();await act('range:2');await check();if(!(await p.locator('#statistics-status').innerText()).includes('最大'))throw Error('wrong range not explained');await act('range:4');await check();await place([4,2,3,2,4,3]);await check();await act('range:2');await check();if(!await p.locator('#success-dialog').isVisible())throw Error('spread success missing');await p.locator('#statistics-finish').click();const body=await p.locator('body').innerText();if(!body.includes('平均 3、中央値 3、範囲 4')||!body.includes('平均 3、中央値 3、範囲 2'))throw Error('comparison missing');if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('scene horizontal overflow');await p.locator('#statistics-back').click();await p.reload();await p.locator('#continue').click();await open();if(!(await spread.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');
   results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
