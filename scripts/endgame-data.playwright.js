async page=>{
 const results=[];
 for(const width of [320,390,1280]){
  const c=await page.context().browser().newContext({viewport:{width:width===320?213:width,height:width===320?600:width===1280?800:844},deviceScaleFactor:width===320?1.5:1}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));let stage='fixture';
  try{
   await p.goto(new URL('./',page.url()).href);
   const fixture=await p.evaluate(async()=>{const w=await import('./src/world-progress.js'),s=await import('./src/story-climax.js');return {place:'valley',program:['forward','forward'],executed:true,completed:[...new Set([...w.storyRegions.flatMap(r=>w.worldRegionQuests[r].slice(0,2)),'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','valley-query-lab'])],storyClimaxHistory:s.climaxSteps.map(x=>x.answer),storyClimaxComplete:true};});
   await p.evaluate(v=>localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(v)),fixture);await p.reload();await p.locator('#continue').click();
   const open=async()=>{await p.locator('#valley-open-quests').click();for(let i=0;i<25;i++){const group=p.getByRole('button',{name:/^名簿と発送札を整える/});if(await group.count()){await group.click();return;}const next=p.getByRole('button',{name:'次の種類 →'});if(!await next.count())throw Error('category missing');await next.click();}throw Error('too many pages');};
   await open();
   if(await p.getByRole('button',{name:/届け先の記録を守る/}).count())throw Error('next stage opened with one quest');
   const advance=async tag=>{if(await p.locator(`#${tag}-next`).count()){await p.locator('#inline-quest-reason').waitFor();await p.keyboard.press('Enter');}};
   stage='tables';await p.getByRole('button',{name:/二つの名簿を照らし合わせる/}).click();await p.locator('[data-table="check"]').click();if(!(await p.locator('#tables-status').innerText()).includes('10番は左の名簿'))throw Error('wrong set not explained');
   await p.locator('[data-table="choose:10"]').click();await p.reload();await p.locator('#continue').click();if(await p.locator('[data-table="choose:10"]').getAttribute('aria-pressed')!=='true')throw Error('selection not restored');
   for(const action of ['choose:20','choose:30','choose:40','check','choose:20','check','choose:10','choose:30','check','check','choose:30','check','check']){await p.locator(`[data-table="${action}"]`).click();await advance('tables');}
   await p.getByText(/左右の両方に載る番号がない/).waitFor();await p.locator('#open-result').click();await p.locator('#tables-finish').click();await p.locator('#tables-back').click();await open();
   if(!await p.getByRole('button',{name:/届け先の記録を守る/}).count())throw Error('two distinct quests did not unlock next stage');
   stage='integrity';await p.getByRole('button',{name:/届け先の記録を守る/}).click();await p.locator('[data-integrity="parcel:C:30"]').click();if(!(await p.locator('#integrity-status').innerText()).includes('運ぶ場所を調べられません'))throw Error('missing destination not explained');
   await p.locator('[data-integrity="parcel:B:20"]').click();await advance('integrity');await p.reload();await p.locator('#continue').click();await p.locator('#integrity-status').waitFor();if(!(await p.locator('body').innerText()).includes('2つ目：'))throw Error('integrity progress not restored');
   await p.locator('[data-integrity="destination:40"]').click();if(!(await p.locator('#integrity-status').innerText()).includes('今回の新しい届け先は30番'))throw Error('valid unrelated change misclassified');
   await p.locator('[data-integrity="destination:10"]').click();if(!(await p.locator('#integrity-status').innerText()).includes('すでに使われています'))throw Error('duplicate not explained');
   await p.locator('[data-integrity="destination:30"]').click();await advance('integrity');await p.locator('[data-integrity="delete:10"]').click();if(!(await p.locator('#integrity-status').innerText()).includes('荷物Aは10番に向かいます'))throw Error('referenced deletion not explained');
   await p.locator('[data-integrity="delete:20"]').click();await p.getByText(/届け先20番を使う荷物はありません/).waitFor();await p.locator('#open-result').click();await p.locator('#integrity-finish').click();await p.locator('#integrity-back').click();await open();
   if(!(await p.getByRole('button',{name:/届け先の記録を守る/}).getAttribute('aria-label')).includes('達成済み'))throw Error('completion missing');results.push({width,ok:errors.length===0,errors});
  }catch(e){results.push({width,ok:false,stage,error:String(e),errors});}finally{await c.close();}
 }
 return {ok:results.every(r=>r.ok),results};
}
