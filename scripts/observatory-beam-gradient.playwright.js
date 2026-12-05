async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals','observatory-orbit-lights','observatory-taylor-lamps'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/二つのつまみで光を整える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('gradient group missing');
   };
   const id="observatory-beam-gradient",lesson="ヤコビ行列",trials=[
    [
     [["run"],"光の高さ 5.75、一目盛りあたりの増え方 3.5"],
     [["size:0.125","run"],"一目盛りあたりの増え方 3.125"],
     [["axis:depth","size:0.5","run"],"一目盛りあたりの増え方 6"],
     [["size:0.125","run"],"一目盛りあたりの増え方 5.25"],
    ],
    [
     [["run"],"出発点での一目盛りあたりの増え方 3"],
     [["direction:diagonal","run"],"出発点での一目盛りあたりの増え方 5.8"],
     [["direction:high","run"],"出発点での一目盛りあたりの増え方 5.831"],
    ],
    [
     [["run"],"出発点での高さの変わり方 0、動かした後の高さ 4.0028、出発点の高さ 4"],
     [["size:long","run"],"出発点での高さの変わり方 0、動かした後の高さ 4.28、出発点の高さ 4"],
    ],
    [
     [["run"],"横と奥の位置 （0.5、0.25）、横と奥へ進む速さ （1、1）、位置で決まる高さの増え方 （1.25、1.5）、この時刻で高さが増える速さ 2.75"],
     [["clock:later","run"],"横と奥へ進む速さ （1、2）、位置で決まる高さの増え方 （3、5）、この時刻で高さが増える速さ 13"],
    ],
    [
     [["run"],"それぞれの読みの変わる速さ （2、1）"],
     [["direction:depth","run"],"それぞれの読みの変わる速さ （1、1）"],
     [["direction:both","run"],"それぞれの読みの変わる速さ （4、3）"],
    ],
   ];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const explanations=["横に0.5動かしたときの増え方は1目盛りあたり3.5、0.125なら3.125です","横だけでは奥へ進んだ分の高さは増えません","出発点では横5で増える15と手前3で減る15が打ち消し合います","1刻では横に1、奥に2の速さで進むので、その場所での高さの増え方3と5をそれぞれ掛けて足すと13です","一つ目は横に2・奥に1ずつ、二つ目は横に1・奥に1ずつ変わります"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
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
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-beam-gradient.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
