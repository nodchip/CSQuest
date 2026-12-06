async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#workshop-open-quests');
    const group=p.getByRole('button',{name:/工房の近くを手伝う/});
    if(await group.count())await group.click();
    const other=quest.locator('xpath=ancestor::details[not(@open)]');
    if(await other.count())await other.locator('summary').click();
   };
   const id="workshop-expressions",lesson="識別子は変数などを指す名前です",trials=[[[["oil:5","add:3","run"],"合わせた本数 8本、計算したあとの棚の札 5本のまま"],[["oil:2","run"],"合わせた本数 5本、計算したあとの棚の札 2本のまま"],[["add:1","run"],"合わせた本数 3本"]],[[["run"],"札の中身 数 5"],[["card:place","run"],"札の中身 言葉 東"],[["card:check","run"],"札の中身 はい・いいえの印 はい"]],[[["run"],"全部の本数 13本"],[["plan:inside","run"],"全部の本数 16本"]],[[["run"],"足した後の一箱 5本、並べた二箱 10本"],[["oil:5","run"],"足した後の一箱 8本、並べた二箱 16本"]],[[["run"],"道具が返したもの 本数 8本"],[["value:name","run"],"道具が返したもの 棚の印「53」"]],[[["run"],"まだ点検が必要か いいえ"],[["inspected:no","run"],"まだ点検が必要か はい"]],[[["run"],"帳面に書かれる数 3、使った数 5と2の二つ"],[["mode:opposite","run"],"帳面に書かれる数 -5、使った数 5だけ"]],[[["oil:3","run"],"油を配れるか 配る、足りない条件 なし"],[["inspected:no","run"],"足りない条件 点検"],[["oil:2","inspected:yes","run"],"足りない条件 油の本数"]],[[["run"],"3本足した答え 8本、その後、帳面に書かれている数 5本、帳面を読んで1本足した見込み 6本"],[["save:save","run"],"その後、帳面に書かれている数 8本、帳面を読んで1本足した見込み 9本"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   for(const selector of ['#new','#next','#accept','[data-command="forward"]','[data-command="forward"]','#execute','#open-result','#return','#back'])await click(selector);
   await open();await quest.click();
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
    const explanation=(await p.locator('#new-reason').innerText()).trim();
    if(!explanation.includes('。'))throw Error('missing explanation of observations');
    await p.locator('#new-next').click();
   }
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const artwork=p.locator('img[src$="result-workshop-expressions.webp"]');
   await artwork.evaluate(img=>img.decode());
   if(await artwork.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
