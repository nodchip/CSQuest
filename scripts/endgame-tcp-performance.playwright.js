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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'tower-layers-wrap','tower-layers-relay','tower-ipv4pieces-capacity','tower-ipv4pieces-parts',
     'tower-window-clean','tower-window-gap','tower-handshaketowers-first','tower-handshaketowers-second'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#sky-open-quests');
    for(let i=0;i<20;i++){
     const group=p.getByRole('button',{name:/伝令路の混雑を調べる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('congestion group missing');
   };
   const id="tower-tcp-performance",lesson="CUBIC",trials=[
    [
     [["run"],"次に出せる枠 1通、増やし方が変わる目印 4通"],
     [["start:12","run"],"次に出せる枠 1通、増やし方が変わる目印 6通"],
    ],
    [
     [["start:12","run"],"次に出せる枠 9通"],
     [["event:received","run"],"次に出せる枠 6通、待っていた知らせ 全て届いた"],
     [["start:8","run"],"次に出せる枠 4通"],
    ],
    [
     [["run"],"次に出せる枠 9通"],
     [["event:timeout","run"],"次に出せる枠 1通"],
    ],
    [
     [["run"],"順番を待つ通数の見当 2通、次に出せる枠 12通"],
     [["beat:150","run"],"順番を待つ通数の見当 4通、次に出せる枠 11通"],
    ],
    [
     [["run"],"一刻で増えた分 2.8通"],
     [["span:1","run"],"一刻で増えた分 0.4通"],
     [["span:2","run"],"一刻で増えた分 0.4通"],
     [["span:3","run"],"一刻で増えた分 2.8通"],
    ],
    [
     [["quota:8","run"],"五刻で届いた数 30通、まだ順番を待つ数 10通"],
     [["lane:narrow","run"],"五刻で届いた数 20通、まだ順番を待つ数 20通"],
     [["quota:3","run"],"五刻で届いた数 15通、まだ順番を待つ数 0通"],
    ],
    [
     [["run"],"110拍までに収まるか 収まる"],
     [["quota:8","run"],"110拍までに収まるか 超える"],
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
   const explanations=["8通で混んだなら目印は4通、12通で混んだなら6通です","三度戻った直後は目印の6に3を足した9通の枠で、不足している知らせを送り直します","三度戻れば後の便が届いているので、枠を9通にして足りない一通を送り直せます","120拍なら余分な20拍の割合が6分の1なので、待ちは2通と見積もり、次も12通です","はじめは8.8から11.6へ2.8通増えますが、12通に近い前後では一刻に0.4通ずつです","一刻に8通出すと、五刻で広い橋は30通、狭い橋は20通が届き、待つ便はそれぞれ10通と20通です","3通ずつなら橋の枠に収まり、五刻で15通届いて真ん中は100拍です"];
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
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result',null,{timeout:3000});
   await click('#open-result');
   await click('#finish');
   await resume();
   const art=p.locator('img[src$="result-tower-tcp-performance.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('result art did not load');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');
   await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
