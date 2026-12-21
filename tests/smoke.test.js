// Smoke tests for Claude OS. Run with: node --test tests/
// Needs Playwright with Chromium (npm i playwright && npx playwright install chromium).
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');

const URL='file://'+path.resolve(__dirname,'..','index.html')+'?test';
let browser;
before(async()=>{browser=await chromium.launch()});
after(async()=>{await browser?.close()});

// A fresh page with no saved data, the welcome tour skipped, and every page error collected.
async function boot(){
  const page=await browser.newPage({viewport:{width:1366,height:850}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/fonts\.(googleapis|gstatic)|net::ERR/.test(m.text()))errors.push(m.text())});
  await page.goto(URL);
  await page.waitForFunction(()=>typeof openApp==='function'&&!document.querySelector('#boot:not(.gone)')?.offsetParent,null,{timeout:15000}).catch(()=>{});
  await page.waitForTimeout(800);
  const skip=page.getByRole('button',{name:'Skip'});
  if(await skip.count())await skip.first().click();
  return {page,errors};
}
const ctrl=process.platform==='darwin'?'Meta':'Control';

test('boots to the desktop without errors',async()=>{
  const {page,errors}=await boot();
  await assert.doesNotReject(page.locator('#bar').waitFor());
  assert.deepEqual(errors,[]);
  await page.close();
});

test('every app opens and closes without errors',async()=>{
  const {page,errors}=await boot();
  const ids=await page.evaluate(()=>Object.keys(__os.APPS));
  assert.ok(ids.length>20,'expected the full app list, got '+ids.length);
  const failed=[];
  for(const id of ids){
    const before=errors.length;
    await page.evaluate(id=>{try{openApp(id)}catch(e){console.error('openApp '+id+': '+e.message)}},id);
    await page.waitForTimeout(250);
    await page.evaluate(()=>{for(const W of [...__os.WM.wins.values()])closeWin(W)});
    if(errors.length>before)failed.push(id+': '+errors.slice(before).join(' | '));
  }
  assert.deepEqual(failed,[]);
  await page.close();
});

test('desktop icon labels sit on a dark pill',async()=>{
  const {page}=await boot();
  const bg=await page.locator('.dicon>span:last-child').first().evaluate(n=>getComputedStyle(n).backgroundColor);
  assert.match(bg,/rgba?\(20, 12, 8/);
  await page.close();
});

test('Paint: undo and redo strokes',async()=>{
  const {page,errors}=await boot();
  await page.evaluate(()=>openApp('paint'));
  const cv=page.locator('.paint canvas');await cv.waitFor();await page.waitForTimeout(300);
  const box=await cv.boundingBox();
  const px=()=>cv.evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<200)n++;return n});
  await page.mouse.move(box.x+40,box.y+40);await page.mouse.down();await page.mouse.move(box.x+200,box.y+120,{steps:8});await page.mouse.up();
  const drawn=await px();assert.ok(drawn>0,'stroke should be drawn');
  await page.keyboard.press(ctrl+'+z');assert.equal(await px(),0,'undo clears the stroke');
  await page.keyboard.press(ctrl+'+Shift+z');assert.equal(await px(),drawn,'redo brings it back');
  await page.getByRole('button',{name:'Undo'}).click();assert.equal(await px(),0);
  await page.getByRole('button',{name:'Redo'}).click();assert.equal(await px(),drawn);
  assert.deepEqual(errors,[]);
  await page.close();
});

test('Sheets: undo and redo cell edits, typing undo still works',async()=>{
  const {page,errors}=await boot();
  await page.evaluate(()=>openApp('sheets'));
  const c1=page.locator('input[data-c="C1"]'),c2=page.locator('input[data-c="C2"]');
  await c1.click();await page.keyboard.type('hello');await page.keyboard.press('Enter');
  await page.keyboard.type('42');await page.keyboard.press('Enter');
  assert.equal(await c1.inputValue(),'hello');assert.equal(await c2.inputValue(),'42');
  await page.keyboard.press(ctrl+'+z');
  assert.equal(await c2.inputValue(),'','undo removes the last edit');
  assert.equal(await c1.inputValue(),'hello');
  await page.keyboard.press(ctrl+'+z');
  assert.equal(await c1.inputValue(),'');
  await page.keyboard.press(ctrl+'+Shift+z');
  await page.keyboard.press(ctrl+'+y');
  await page.locator('.shs').click();
  assert.equal(await c1.inputValue(),'hello');assert.equal(await c2.inputValue(),'42');
  // While a cell is being typed in, Ctrl+Z belongs to the text box, not to the sheet.
  await c1.click();await page.keyboard.press('End');await page.keyboard.type('X');
  await page.keyboard.press(ctrl+'+z');
  assert.equal(await c2.inputValue(),'42','sheet history untouched while typing');
  assert.deepEqual(errors,[]);
  await page.close();
});

test('Files: delete and move can be undone and redone',async()=>{
  const {page,errors}=await boot();
  const id=await page.evaluate(()=>put({id:'undo-test-file',type:'file',name:'undo-me.txt',content:'x',folder:''}).id);
  await page.evaluate(()=>openApp('files'));
  const row=page.locator('tr[data-id="'+id+'"]');await row.waitFor();
  await row.getByRole('button',{name:'Delete'}).click();
  await row.getByRole('button',{name:'Delete?'}).click();
  await row.waitFor({state:'detached'});
  const trashedNow=()=>page.evaluate(id=>!!__os.S.items.get(id).trashed,id);
  assert.equal(await trashedNow(),true);
  await page.keyboard.press(ctrl+'+z');await row.waitFor();
  assert.equal(await trashedNow(),false,'undo restores the file');
  await page.keyboard.press(ctrl+'+Shift+z');await row.waitFor({state:'detached'});
  assert.equal(await trashedNow(),true,'redo deletes it again');
  await page.locator('.toast .ta').first().click();await row.waitFor();
  assert.equal(await trashedNow(),false,'toast Undo restores it');
  // Move into a new folder, then undo.
  const fid=await page.evaluate(()=>ensureFolder('Box'));
  await row.locator('select.mv').selectOption(fid);
  assert.equal(await page.evaluate(id=>__os.S.items.get(id).folder,id),fid);
  await page.keyboard.press(ctrl+'+z');
  assert.equal(await page.evaluate(id=>__os.S.items.get(id).folder,id),'','undo moves it back');
  assert.deepEqual(errors,[]);
  await page.close();
});

test('Text Editor: undo history survives autosave',async()=>{
  const {page,errors}=await boot();
  await page.evaluate(()=>newFile(''));
  const ta=page.locator('.win textarea').last();await ta.waitFor();
  await ta.click();await page.keyboard.type('first');await page.waitForTimeout(1200);
  await page.keyboard.type(' second');await page.waitForTimeout(1200);
  // Undo must walk back through the typing (history not wiped by autosave), down to "first".
  let v='';for(let i=0;i<20&&(v=await ta.inputValue())!=='first';i++)await page.keyboard.press(ctrl+'+z');
  assert.equal(v,'first');
  assert.deepEqual(errors,[]);
  await page.close();
});

test('index.html loads every script file exactly once',()=>{
  const fs=require('node:fs');const root=path.resolve(__dirname,'..');
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const loaded=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
  const onDisk=['js','apps'].flatMap(d=>fs.readdirSync(path.join(root,d)).filter(f=>f.endsWith('.js')).map(f=>d+'/'+f));
  assert.deepEqual([...new Set(loaded)].length,loaded.length,'a file is loaded twice');
  assert.deepEqual(onDisk.filter(f=>!loaded.includes(f)),[],'files not loaded by index.html');
  assert.deepEqual(loaded.filter(f=>!onDisk.includes(f)),[],'index.html loads files that do not exist');
  assert.equal(loaded.at(-1),'js/boot.js','boot.js must load last');
});

// ---------- keyboard ----------
const active=page=>page.evaluate(()=>{const a=document.activeElement;return a?(a.id||a.dataset.app||a.dataset.id||a.getAttribute('aria-label')||a.textContent.trim().slice(0,30)):''});

test('shortcuts sheet: ? and Ctrl+/ open it, filter works, Esc closes and gives focus back',async()=>{
  const {page,errors}=await boot();
  await page.locator('#setb').focus();
  await page.keyboard.press('?');
  const sheet=page.locator('#keys.on');await sheet.waitFor();
  assert.ok(await sheet.locator('section').count()>=4,'all groups shown');
  assert.equal(await active(page),'Filter shortcuts','filter box gets focus');
  await page.keyboard.type('quarter');
  assert.equal(await sheet.locator('dl>div').count(),1);
  await page.keyboard.press('Escape');await sheet.waitFor({state:'hidden'});
  assert.equal(await active(page),'setb','focus returns to the button');
  await page.keyboard.press(ctrl+'+/');await sheet.waitFor();
  await page.keyboard.press(ctrl+'+/');await sheet.waitFor({state:'hidden'});
  // ? typed in a text box is just a character
  await page.evaluate(()=>newFile(''));const ta=page.locator('.win textarea').last();await ta.click();
  await page.keyboard.press('?');assert.equal(await page.locator('#keys.on').count(),0);
  assert.equal(await ta.inputValue(),'?');
  const txt=await page.evaluate(()=>__os.S.items.get('sys-shortcuts').content);
  assert.match(txt,/Show this list of shortcuts/);assert.match(txt,/Ctrl \+ Alt \+ U, I, J, K/);
  assert.deepEqual(errors,[]);await page.close();
});

test('launcher: arrows move through the app grid and results',async()=>{
  const {page,errors}=await boot();
  await page.locator('#search').focus();await page.keyboard.press('Enter');
  await page.locator('#spot.on').waitFor();
  const apps=await page.locator('#spotg [data-app]').evaluateAll(b=>b.map(x=>x.dataset.app));
  await page.keyboard.press('ArrowDown');assert.equal(await active(page),apps[0]);
  await page.keyboard.press('ArrowRight');assert.equal(await active(page),apps[1]);
  await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowUp');
  assert.equal(await active(page),'spotq','Up from the top row goes back to search');
  await page.keyboard.press('ArrowDown');await page.keyboard.type('pai');
  assert.equal(await active(page),'spotq','typing in the grid goes to search');
  assert.equal(await page.locator('#spotq').inputValue(),'pai');
  const opt=await page.locator('#spotq').getAttribute('aria-activedescendant');
  assert.match(await page.locator('#'+opt).innerText(),/Paint/);
  await page.keyboard.press('Enter');await page.locator('.paint canvas').waitFor();await page.waitForTimeout(50);
  assert.equal(await page.evaluate(()=>__os.WM.top.el.contains(document.activeElement)),true,'focus goes into the new window');
  // Esc gives focus back
  await page.locator('#setb').focus();await page.keyboard.press(ctrl+'+k');await page.locator('#spot.on').waitFor();
  await page.keyboard.press('Escape');await page.locator('#spot.on').waitFor({state:'detached'});
  await page.waitForTimeout(50);assert.equal(await active(page),'setb');
  assert.deepEqual(errors,[]);await page.close();
});

test('dock: one tab stop, arrows move, Shift+F10 opens a menu you can arrow through',async()=>{
  const {page,errors}=await boot();
  assert.equal(await page.locator('#dock>button[tabindex="0"]').count(),1);
  await page.locator('#dock>button[tabindex="0"]').focus();
  const first=await active(page);
  await page.keyboard.press('ArrowRight');const second=await active(page);
  assert.notEqual(second,first);
  assert.equal(await page.locator('#dock>button[tabindex="0"]').getAttribute('aria-label'),second,'tab stop follows focus');
  await page.keyboard.press('Shift+F10');await page.locator('#ctx.on').waitFor();
  await page.waitForTimeout(50);
  const items=await page.locator('#ctx [role=menuitem]').allInnerTexts();
  assert.equal(await active(page),items[0],'focus moves into the menu');
  await page.keyboard.press('ArrowDown');assert.equal(await active(page),items[1]);
  await page.keyboard.press('End');assert.equal(await active(page),items.at(-1));
  await page.keyboard.press('Escape');await page.waitForTimeout(50);
  assert.equal(await active(page),second,'Esc returns focus to the dock icon');
  assert.deepEqual(errors,[]);await page.close();
});

test('Files: arrows, Enter and Delete work on rows',async()=>{
  const {page,errors}=await boot();
  await page.evaluate(()=>{['a.txt','b.txt','c.txt'].forEach(n=>put({id:'kb-'+n,type:'file',name:n,content:n,folder:''}))});
  await page.evaluate(()=>openApp('files'));
  const rowA=page.locator('tr[data-id="kb-a.txt"]');await rowA.waitFor();
  assert.equal(await page.locator('.flist tbody tr[tabindex="0"]').count(),1,'one tab stop');
  await rowA.focus();await page.keyboard.press('ArrowDown');
  assert.equal(await active(page),'kb-b.txt');
  await page.keyboard.press('Delete');
  await page.locator('tr[data-id="kb-b.txt"]').waitFor({state:'detached'});await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>!!__os.S.items.get('kb-b.txt').trashed),true);
  assert.equal(await active(page),'kb-c.txt','focus moves to the next row');
  await page.keyboard.press(ctrl+'+z');await page.locator('tr[data-id="kb-b.txt"]').waitFor();
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>[...__os.WM.wins.values()].some(w=>w.app.id==='editor'));
  assert.deepEqual(errors,[]);await page.close();
});

test('F6 moves between the front window, the dock and the top bar',async()=>{
  const {page,errors}=await boot();
  await page.evaluate(()=>openApp('calc'));await page.waitForTimeout(200);
  await page.locator('#dock>button[tabindex="0"]').focus();
  await page.keyboard.press('F6');
  assert.equal(await page.evaluate(()=>!!document.activeElement.closest('#bar')),true,'dock -> top bar');
  await page.keyboard.press('F6');
  assert.equal(await page.evaluate(()=>__os.WM.top.el.contains(document.activeElement)),true,'top bar -> window');
  await page.keyboard.press('F6');
  assert.equal(await page.evaluate(()=>!!document.activeElement.closest('#dock')),true,'window -> dock');
  assert.deepEqual(errors,[]);await page.close();
});
