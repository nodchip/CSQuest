async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';p.setDefaultTimeout(7000);
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'garden',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-lightdot-positive','garden-lightdot-zero'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const answer=async n=>{await p.locator('#matrix-answer').selectOption(String(n));await p.locator('#matrix-submit').click();const advance=p.getByRole('button',{name:'縦の数を選ぶ'});if(await advance.count()){if(!(await p.locator('#inline-quest-reason').innerText()).includes('×'))throw Error('missing row calculation');await p.keyboard.press('Enter');}},next=async()=>{await p.locator('[data-matrix-action="next"]').click();if(await p.locator('#open-result').count())await p.locator('#open-result').click();},finish=async()=>{if(!await p.locator('#success-dialog').isVisible())throw Error('success missing');await p.locator('#matrix-finish').click();await p.locator('#matrix-back').click();};
   const shear=async()=>{for(const n of [4,1])await answer(n);await next();for(const n of [3,2])await answer(n);await next();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/庭の矢印を動かす/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('garden category missing');
   };
   const titles={'shear': '矢印を傾ける', 'rotate': '矢印を回す', 'compare': '変える順番を比べる'};
   const quest=kind=>p.getByRole('button',{name:new RegExp(titles[kind])});
   stage='shear';await open();await quest('shear').click();const fits=await p.locator('figure').evaluate(el=>{const f=el.getBoundingClientRect(),s=el.querySelector('svg').getBoundingClientRect();return s.left>=f.left-1&&s.right<=f.right+1&&s.right<=document.documentElement.clientWidth+1;});if(!fits||await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('diagram overflow');await answer(3);if(!(await p.locator('#matrix-status').innerText()).includes('掛けて'))throw Error('wrong answer feedback missing');await p.locator('#matrix-answer').selectOption('4');await p.locator('#matrix-submit').focus();await p.keyboard.press('Enter');await p.getByRole('button',{name:'縦の数を選ぶ'}).click();await p.reload();await p.locator('#continue').click();if(!(await p.getByText(/横は4/).innerText()).includes('横は4'))throw Error('partial calculation not restored');await answer(1);if(!(await p.locator('figcaption').innerText()).includes('結果(4, 1)'))throw Error('result arrow missing');await next();for(const n of [3,2])await answer(n);await next();await finish();await open();if(await quest('compare').count())throw Error('advanced opened after one');
   await quest('shear').click();await p.locator('#matrix-restart').click();await shear();await finish();await open();if(await quest('compare').count())throw Error('replay opened advanced');
   stage='rotate';await quest('rotate').click();for(const n of [-1,2])await answer(n);await next();for(const n of [-1,-2])await answer(n);await next();await finish();await open();if(!await quest('compare').isVisible())throw Error('advanced missing');
   stage='compare';await quest('compare').click();for(const pair of [[4,1],[-1,4],[-1,2],[3,2]]){for(const n of pair)await answer(n);await next();}const result=await p.locator('#success-dialog').innerText();if(!result.includes('(-1, 4)')||!result.includes('(3, 2)'))throw Error('comparison results missing');await finish();await p.reload();await p.locator('#continue').click();await open();if(!(await quest('compare').getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion not restored');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
