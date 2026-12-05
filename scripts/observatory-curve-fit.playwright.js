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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/推定と区間を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('curve fit group missing');
   };
   const id="observatory-curve-fit",lesson="正規方程式",trials=[
    [
     [["run"],"ずれをそのまま足す 0、ずれの大きさを足す 6、ずれを二乗して足す 10"],
     [["shape:without","run"],"ずれをそのまま足す 0、ずれの大きさを足す 10、ずれを二乗して足す 24"],
    ],
    [
     [["run"],"五回の見立て 3、2、3、6、11、ずれを二乗して足す 10"],
     [["shape:without","run"],"五回の見立て 1、3、5、7、9、ずれを二乗して足す 24"],
     [["shape:large","run"],"五回の見立て 13、-9、-3、31、93"],
    ],
    [
     [["run"],"基準の明るさ 0、時刻で増える分 0、曲がり方の分 0"],
     [["shape:without","run"],"基準の明るさ 0、時刻で増える分 0、曲がり方の分 14"],
    ],
    [
     [["run"],"測った値とのずれの二乗和 10、曲がりの大きさで足した点 0、帳面の点 10"],
     [["cost:on","run"],"曲がりの大きさで足した点 14、帳面の点 24"],
     [["shape:half","run"],"測った値とのずれの二乗和 13.5、曲がりの大きさで足した点 3.5、帳面の点 17"],
    ],
    [
     [["run"],"基準の明るさ 5、時刻で増える分 2、曲がり方の分 1、帳面の点 10"],
     [["cost:medium","run"],"基準の明るさ 5、時刻で増える分 2、曲がり方の分 0.5、帳面の点 17"],
     [["cost:high","run"],"基準の明るさ 5、時刻で増える分 2、曲がり方の分 0.33、帳面の点 19.33"],
    ],
    [
     [["run"],"五回分のずれの二乗和 10、六回目の見立て 18、六回目の測定 15、六回目のずれの二乗 9"],
     [["cost:medium","run"],"五回分のずれの二乗和 13.5、六回目の見立て 14.5、六回目の測定 15、六回目のずれの二乗 0.25"],
    ],
    [
     [["check"],"先に時刻から曲がりの札を作りましょう。"],
     [["prepare","check"],"六回目を比べる前に、初めの五回の記録でつまみの組を求めましょう。"],
     [["fit","check","run"],"六回目の見立て 18と14.5、六回目の測定 15、六回目のずれの二乗 9と0.25"],
    ],
   ];
   let priorImage;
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
   const explanations=["どちらも正と負のずれが打ち消し合って合計は0です","基準5・時刻2はどちらも同じでも、曲がり1を加えると調べた5回のずれの二乗和は24から10に下がります","曲がり0のずれをそのまま足すと0でも、各時刻の曲がり分を掛けて足すと14が残ります","曲がり1は測定とのずれが10ですが、14点を足すと24です","曲がりを抑える点を増やすと、大きな曲がりを付けるほど合計点が上がるため、曲がりは1、0.5、約0.33と下がります","曲がりを抑えない方が5回分のずれは小さい一方、6回目の見立ては18で、実際の15から3離れます","6回目を合わせるときに使わなかったため、この回は新しい測定へのずれを比べる材料になります"];
   for(const [i,comparisons] of trials.entries()){
    stage='compare conditions '+(i+1);
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(i===trials.length-2){
      const canvas=p.locator('#experiment-picture canvas');
      if(!await canvas.count())throw Error('the result image is missing');
      const display=await canvas.evaluate(board=>board.getContext('2d').getImageData(0,0,board.width,board.height).data.join(','));
      if(j===0)priorImage=display;
      else if(display===priorImage)throw Error('the result image did not change');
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
   const art=p.locator('img[src$="result-observatory-curve-fit.webp"]');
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
