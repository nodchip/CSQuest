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
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#forge-open-quests');
    const group=p.getByRole('button',{name:/計算道具を動かす/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('scheduling group missing');
     await next.click();
    }
    await group.click();
   };
   const id="forge-process-communication",lesson="プロセス間通信",trials=[
    [
     [["run"],"書記に届いた印 なし、鳴った鐘の回数 0"],
     [["way:signal","run"],"書記に届いた印 なし、鳴った鐘の回数 2"],
     [["way:pipe","run"],"書記に届いた印 赤・青"],
    ],
    [
     [["writeA","block","closeA","block","nonblock","run"],"開いた書き口 1"],
     [["writeB","closeB","block","block","run"],"書記が読んだ印 赤・青、開いた書き口 0"],
    ],
    [
     [["run"],"地図を丸ごと別の箱へ写した回数 0"],
     [["how:copy","run"],"地図を丸ごと別の箱へ写した回数 1"],
     [["how:send","run"],"更新した地図の数 出発の控えのまま"],
    ],
    [
     [["run"],"読んだ控え 7・0、読み始める合図 なし"],
     [["timing:finish","run"],"読んだ控え 7・9、読み始める合図 あり"],
     [["timing:early","run"],"読んだ控え 7・0、読み始める合図 あり"],
    ],
    [
     [["run"],"数えられた仕事 1、実際に届いた仕事 2"],
     [["read:ledger","run"],"数えられた仕事 2、実際に届いた仕事 2"],
    ],
    [
     [["run"],"先に動かした道具 青、あとで動かした道具 青"],
     [["new:red","run"],"先に動かした道具 青、あとで動かした道具 赤"],
    ],
    [
     [["run"],"書記が順に読んだ数 1・何もない"],
     [["medium:box","run"],"書記が順に読んだ数 1・1"],
     [["medium:archive","run"],"書記が順に読んだ数 0・1・1"],
    ],
    [
     [["run"],"道具が受け取った色 青、受け取れた結果 なし"],
     [["how:pipe","run"],"道具が受け取った色 青、受け取れた結果 7"],
     [["how:bell","run"],"道具が受け取った色 受け取れなかった"],
    ],
   ];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=["書いた順","書き口が全部","書きかけ","古い0","2件と分かりません","起動時の設定","前の値が見えます","印を読み切って"];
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
   const art=p.locator('img[src$="result-forge-process-communication.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='星鉄の鍛冶街へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
