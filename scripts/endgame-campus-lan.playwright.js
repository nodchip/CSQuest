async page=>{
 const results=[];
 for(const width of [213,390,1280]){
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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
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
     const group=p.getByRole('button',{name:/宛先と送り方を確かめる/});
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('campus group missing');
   };
   const id="tower-campus-lan",lesson="VLAN",trials=[
    [
     [["run"],"手紙が出た口 2と3、Cへの手紙 届いた"],
     [["group:red","run"],"手紙が出た口 2、Cへの手紙 別の組なので届かない"],
    ],
    [
     [["run"],"まだ覚えていなかった、返事が出た口 1と3"],
     [["seen:before","run"],"口1を覚えていた、返事が出た口 1、今の控えにあるB 2"],
    ],
    [
     [["run"],"10番の学び舎、机まで運ぶときの札 組の札を外す"],
     [["tag:twenty","run"],"20番の学び舎"],
     [["tag:missing","run"],"どの学び舎か判別できず預かる"],
    ],
    [
     [["run"],"起点 A、止まる口 BC:C"],
     [["order:second","run"],"起点 B"],
    ],
    [
     [["run"],"待機したまま、Cが使える道 切れた道の手前で止まる"],
     [["rules:revised","run"],"進める、Cが使える道 C→B→A"],
    ],
    [
     [["merge","run"],"1枚目でつながらない"],
     [["reset","local","merge","central","run"],"知らせの行方 別の学び舎へ向かう道に出た"],
    ],
    [
     [["run"],"学び舎A 書庫へ届く、学び舎B 書庫へ届く"],
     [["fault:switch","run"],"学び舎A 書庫へ届かない、学び舎B 書庫へ届かない"],
    ],
    [
     [["run"],"一刻に届く数 6、運んだ合計 24、運べずに残った数 0"],
     [["sources:together","run"],"一刻に届く数 12、運んだ合計 40、運べずに残った数 8"],
    ],
    [
     [["run"],"学び舎の箱からまとめ塔へ"],
     [["review:fault","run"],"片道の故障 別の道がある、まとめる塔の故障 届かなくなる"],
     [["review:capacity","run"],"三つの学び舎から来る数 18、運びきれない数 8"],
     [["review:loop","run"],"輪ができる接続は使う口を決めておく"],
    ],
   ];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=['Cを赤へ移す', '口1だけで足ります', '札がなければ', '輪を切ります', 'B経由でAに届きます', '学び舎の便を束ねます', '二本とも同じ塔', '四刻で8通', '10通の道では8通'];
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
    const reason=p.locator('#new-reason');
    if(!(await reason.innerText()).includes(reasons[i]))throw Error('missing explanation '+reasons[i]);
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
   const art=p.locator('img[src$="result-tower-campus-lan.webp"]');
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
