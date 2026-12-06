// Follow the journal from a fresh save and play the activities it recommends.
async page => {
  const results = [];
  const browser = page.context().browser();
  for (const width of [390, 1280]) {
    const context = await browser.newContext({viewport: {width, height: 900}});
    const p = await context.newPage();
    const errors = [];
    p.on('pageerror', error => errors.push(String(error)));
    let stage = 'opening';
    try {
      await p.goto(new URL('./', page.url()).href);
      const dismiss = async () => {
        for (let n = 0; n < 8; n++) {
          const next = p.locator('#story-conversation-next, #unlock-continue').first();
          if (!await next.isVisible()) return;
          await next.click();
        }
      };
      const click = async locator => {
        await dismiss();
        await p.locator(locator).click({timeout: 10000});
        await p.locator('#lesson-load-status').waitFor({state: 'detached'});
      };
      const commands = async list => {
        for (const action of list) await click(`[data-command="${action}"]`);
        await click('#execute');
        await showResult('#return');
        await click('#back');
      };
      const showResult = async selector => {
        const open = p.locator('#success-dialog[open]'), review = p.locator('#open-result:visible');
        await open.or(review).first().waitFor();
        if (!await open.isVisible()) await click('#open-result');
        await click(selector);
      };
      const followJournal = async (part, advice) => {
        await dismiss();
        const journal = p.locator('.travel-journal');
        const button = journal.locator('.travel-journal-next');
        if (!(await journal.locator('.travel-journal-advice').innerText()).includes(advice)) {
          throw Error('Missing activity advice: ' + advice);
        }
        if (!(await button.innerText()).includes(part)) throw Error('Unexpected journal action: ' + await button.innerText());
        if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) {
          throw Error('The advice overflows the screen');
        }
        await button.click();
      };
      const travel = async id => {
        await click('#travel');
        await click(`[data-travel-place="${id}"]`);
        await click('#travel-depart');
      };
      await click('#new');
      await click('#next');
      await click('#accept');
      await commands(['forward', 'forward']);
      stage = 'forest';
      await followJournal('薬草', 'ノノに進む順番');
      await click('#forest-accept');
      await commands(['forward', 'right', 'forward']);
      stage = 'branch';
      await followJournal('木立', '倒れた木');
      await click('#accept');
      await commands(['forward', 'ifWall', 'forward']);
      stage = 'river';
      await travel('river');
      await followJournal('村の世話役', '川の水かさ');
      await click('#accept');
      await commands(['forward', 'ifWall', 'forward']);
      stage = 'market';
      await travel('city');
      await followJournal('品札', '隣り合う札');
      for (const i of [0, 1, 2, 1, 0]) await click(`[data-swap="${i}"]`);
      await showResult('#finish');
      await click('#back');
      stage = 'queue';
      await followJournal('荷物', '先に来たもの');
      await click('#queue-put');
      await click('#queue-put');
      await p.reload();
      await click('#continue');
      await click('#queue-put');
      await click('[data-take="A"]');
      await click('#queue-put');
      for (const id of ['B', 'C', 'D']) await click(`[data-take="${id}"]`);
      await showResult('#finish');
      const completed = await p.evaluate(() => JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')).completed);
      for (const id of ['forest', 'branch', 'river', 'city-sort', 'city-queue']) {
        if (!completed.includes(id)) throw Error('Missing achievement: ' + id);
      }
      results.push({width, ok: errors.length === 0, errors});
    } catch (error) {
      results.push({width, ok: false, stage, error: String(error), errors});
    } finally {
      await context.close();
    }
  }
  return {ok: results.every(result => result.ok), results};
}
