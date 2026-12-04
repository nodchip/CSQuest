async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
     'guide-needs','guide-signs','observatory-devices','observatory-iris-fieldwork','observatory-lamp-regression',
     'observatory-prepare-records','observatory-learning-curves','observatory-penalty-tuning','observatory-model-search'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/鑑定の方法を比べる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('observatory quest group missing');
     await next.click();
    }
    await group.click();
   };
   const id="observatory-probability-ranking",lesson="ロジスティック回帰",trials=[
    [
     [["run"],"アヤメである見込み 20％"],
     [["score:middle","run"],"アヤメである見込み 50％"],
     [["score:high","run"],"アヤメである見込み 80％"],
    ],
    [
     [["run"],"当たりにくさの点 0.693"],
     [["count:once","run"],"当たりにくさの点 0.667"],
     [["count:repeat","run"],"当たりにくさの点 0.648"],
    ],
    [
     [["run"],"別に取った花での当たりにくさ"],
     [["turns:many","run"],"別に取った花での当たりにくさ"],
     [["turns:few","rule:charge","run"],"別に取った花での当たりにくさ"],
     [["turns:many","run"],"別に取った花での当たりにくさ 0.394"],
    ],
    [
     [["run"],"正しく紫の籠に入った花 10"],
     [["cut:middle","run"],"正しく紫の籠に入った花 10"],
     [["cut:high","run"],"正しく紫の籠に入った花 10、間違って紫の籠に入った花 0"],
    ],
    [
     [["run"],"曲線と下の軸の間の広さ 1"],
     [["set:tied","run"],"曲線と下の軸の間の広さ 0.875、境目を50％に固定して当たった割合 75％"],
    ],
    [
     [["divisor:normal","run"],"曲線と下の軸の間の広さ 1"],
     [["divisor:small","run"],"曲線と下の軸の間の広さ 1"],
     [["divisor:large","run"],"見込みと結果の差を二乗して平均 0.032"],
    ],
   ];
   let priorChart;
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=["点が0なら0.5","次の予測で損失を下げる","検証","別の種類への誤判定","半点","AUCは同じ"];
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(i===4){
      const graph=p.locator('#experiment-picture canvas');
      await graph.waitFor();
      const drawing=await graph.evaluate(canvas=>canvas.toDataURL());
      if(j===0)priorChart=drawing;
      else if(priorChart===drawing)throw Error('curve did not change');
     }
     if(j===0&&await advance.count())throw Error('scene advanced after one trial');
     if(i===0&&j===0){
      if(await next.getAttribute('open')===null)throw Error('the hint closed during a trial');
      const remaining=await next.locator('li').allTextContents();
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(JSON.stringify(await next.locator('li').allTextContents())!==JSON.stringify(remaining))throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=await p.locator('#new-reason').innerText();
    if(!reason.includes(reasons[i]))throw Error('missing explanation '+reasons[i]+': '+reason);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-probability-ranking.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ending overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
