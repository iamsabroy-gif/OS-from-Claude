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

// ---------- Sheets: ranges, clipboard, fill, sort, Excel ----------
const sheetCells=page=>page.evaluate(()=>{const s=[...__os.S.items.values()].filter(i=>i.type==='sheet').sort((a,b)=>(b.updated||0)-(a.updated||0))[0];return s?{...s.cells}:{}});
async function typeCells(page,cells){
  for(const [k,v] of Object.entries(cells)){await page.locator(`input[data-c="${k}"]`).click();await page.keyboard.type(v);await page.keyboard.press('Enter')}
}

test('Sheets: drag and Shift+click select a range with Sum, Average and Count',async()=>{
  const {page,errors}=await boot();
  await page.evaluate(()=>openApp('sheets'));await page.locator('.shn').click();
  await typeCells(page,{A1:'1',A2:'2',A3:'3',B1:'4'});
  const a1=page.locator('input[data-c="A1"]'),b3=page.locator('input[data-c="B3"]');
  await a1.hover();await page.mouse.down();await b3.hover();await page.mouse.up();
  assert.equal(await page.locator('.shg td.rg').count(),6,'drag selects A1:B3');
  assert.match(await page.locator('.shs').textContent(),/Sum:? 10/);
  assert.match(await page.locator('.shs').textContent(),/Count:? 4/);
  await page.locator('input[data-c="A2"]').click();
  await page.locator('input[data-c="A3"]').click({modifiers:['Shift']});
  assert.equal(await page.locator('.shg td.rg').count(),2,'Shift+click extends from the active cell');
  await page.keyboard.press('Shift+ArrowRight');
  assert.equal(await page.locator('.shg td.rg').count(),4,'Shift+arrow extends');
  await page.locator('.shg thead th',{hasText:/^B$/}).click();
  assert.equal(await page.locator('.shg td.rg').count(),200,'column header selects the column');
  assert.deepEqual(errors,[]);
  await page.close();
});

test('Sheets: copy and paste shift formulas, fill down, delete and sort a range',async()=>{
  const {page,errors}=await boot();
  await page.context().grantPermissions(['clipboard-read','clipboard-write']);
  await page.evaluate(()=>openApp('sheets'));await page.locator('.shn').click();
  await typeCells(page,{A1:'3',B1:'=A1*2',A2:'1',A3:'2'});
  // Copy B1, paste into B2:B3: the formula follows its row.
  await page.locator('input[data-c="B1"]').click();
  await page.keyboard.press(ctrl+'+c');
  await page.locator('input[data-c="B2"]').click();
  await page.locator('input[data-c="B3"]').click({modifiers:['Shift']});
  await page.keyboard.press(ctrl+'+v');
  let c=await sheetCells(page);
  assert.equal(c.B2,'=A2*2');assert.equal(c.B3,'=A3*2');
  await page.keyboard.press(ctrl+'+z');
  c=await sheetCells(page);assert.equal(c.B2,undefined,'paste is one undo step');
  // Fill down does the same.
  await page.locator('input[data-c="B1"]').click();
  await page.locator('input[data-c="B3"]').click({modifiers:['Shift']});
  await page.keyboard.press(ctrl+'+d');
  c=await sheetCells(page);assert.equal(c.B3,'=A3*2');
  // Sort A1:B3 from smallest to largest by the first column; formulas move with their row.
  await page.locator('input[data-c="A1"]').click();
  await page.locator('input[data-c="B3"]').click({modifiers:['Shift']});
  await page.locator('input[data-c="A2"]').click({button:'right'});
  await page.locator('#ctx button',{hasText:/Sort A/}).click();
  c=await sheetCells(page);
  assert.deepEqual([c.A1,c.A2,c.A3],['1','2','3']);
  assert.equal(c.B3,'=A3*2');
  assert.equal(await page.locator('input[data-c="B3"]').inputValue(),'6');
  // Delete clears the range.
  await page.locator('input[data-c="A1"]').click();
  await page.locator('input[data-c="B2"]').click({modifiers:['Shift']});
  await page.keyboard.press('Delete');
  c=await sheetCells(page);
  assert.equal(c.A1,undefined);assert.equal(c.B2,undefined);assert.equal(c.A3,'3');
  assert.deepEqual(errors,[]);
  await page.close();
});

test('Sheets: opens an .xlsx workbook and writes one that reads back the same',async()=>{
  const {page,errors}=await boot();
  await page.evaluate(()=>openApp('sheets'));
  await page.locator('.shi').setInputFiles(path.resolve(__dirname,'fixtures','budget.xlsx'));
  await page.waitForFunction(()=>/Opened/.test(document.querySelector('.shs')?.textContent||''),null,{timeout:5000});
  const note=await page.locator('.shs').textContent();
  assert.match(note,/2 sheets/);
  const r=await page.evaluate(async()=>{
    const ss=[...__os.S.items.values()].filter(i=>i.type==='sheet'&&/^budget/.test(i.title));
    const b=ss.find(s=>/Budget$/.test(s.title));
    const back=await xlsxRead(await xlsxWrite([b]).arrayBuffer());
    return {titles:ss.map(s=>s.title).sort(),cells:b.cells,back:back[0].cells};
  });
  assert.deepEqual(r.titles,['budget – Budget','budget – Notes']);
  assert.equal(r.cells.A2,'Rent');assert.equal(r.cells.B5,'=SUM(B2:B4)');assert.equal(r.cells.C2,'2026-01-01');
  assert.equal(r.cells.E2,'Café & "quotes" <tag>');
  assert.deepEqual(r.back,r.cells,'write then read gives the same cells');
  assert.equal(await page.locator('input[data-c="B5"]').inputValue(),'1770.5');
  assert.deepEqual(errors,[]);
  await page.close();
});

test('windows resize from the left edge and the top-right corner',async()=>{
  const {page,errors}=await boot();
  await page.evaluate(()=>openApp('notes'));
  const win=page.locator('.win.top');await page.waitForTimeout(600);
  const b0=await win.boundingBox();
  const w=await win.locator('.rz-w').boundingBox();
  await page.mouse.move(w.x+3,w.y+w.height/2);await page.mouse.down();await page.mouse.move(w.x-97,w.y+w.height/2,{steps:4});await page.mouse.up();
  const b1=await win.boundingBox();
  assert.ok(Math.abs(b1.width-(b0.width+100))<=2,'left edge widens by 100: '+b0.width+' → '+b1.width);
  assert.ok(Math.abs(b1.x+b1.width-(b0.x+b0.width))<=2,'right edge stays put');
  const ne=await win.locator('.rz-ne').boundingBox();
  await page.mouse.move(ne.x+7,ne.y+7);await page.mouse.down();await page.mouse.move(ne.x-1000,ne.y+1000,{steps:4});await page.mouse.up();
  const b2=await win.boundingBox();
  assert.ok(b2.width>=299&&b2.height>=199,'never smaller than the minimum size');
  assert.deepEqual(errors,[]);
  await page.close();
});

test('Settings: Display, Mouse and Date and time pages work',async()=>{
  const {page,errors}=await boot();
  await page.evaluate(()=>openApp('set',{page:'display'}));
  const set=page.locator('.win.top .set');
  assert.match(await set.textContent(),/Brightness/);
  await set.locator('button[data-set="bright"][data-v="70"]').click();
  await set.locator('button[data-set="night"][data-v="true"]').click();
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#dimov')).display),'block');
  assert.match(await page.evaluate(()=>document.querySelector('#dimov').style.backgroundColor),/rgb\(178\.5, 149\.8, 119\)|rgb\(179, 150, 119\)/);
  await set.locator('button[data-set="bright"][data-v="100"]').click();
  await set.locator('button[data-set="night"][data-v="false"]').click();
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#dimov')).display),'none');
  await page.locator('.win.top nav button[data-p="mouse"]').click();
  await set.locator('button[data-set="cursor"][data-v="large"]').click();
  assert.ok(await page.evaluate(()=>document.documentElement.classList.contains('bigcur')));
  await set.locator('button[data-set="clickOpen"][data-v="single"]').click();
  await page.locator('.win.top nav button[data-p="datetime"]').click();
  await set.locator('button[data-set="clock24"][data-v="24"]').click();
  await set.locator('button[data-set="clockDate"][data-v="false"]').click();
  assert.match(await page.locator('#clock').textContent(),/^\d{2}:\d{2}$/);
  await page.locator('.win.top nav button[data-p="keys"]').click();
  assert.match(await set.textContent(),/Show this list of shortcuts/);
  assert.deepEqual(errors,[]);
  await page.close();
});

test('right-click menus: desktop file, Files row and empty space, window body',async()=>{
  const {page,errors}=await boot();
  const items=async()=>(await page.locator('#ctx.on button').allTextContents());
  await page.locator('#icons .dicon').first().click({button:'right'});
  assert.ok((await items()).includes('Show in Files'),'desktop file menu');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>openApp('files'));
  const fw=page.locator('.win.top');
  await fw.locator('tbody tr[data-id]').first().click({button:'right'});
  const fm=await items();assert.ok(fm.includes('Duplicate')&&fm.includes('Open'),'file row menu: '+fm);
  await page.keyboard.press('Escape');
  await fw.locator('.body').click({button:'right',position:{x:400,y:420}});
  assert.ok((await items()).includes('New folder'),'empty space menu');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>openApp('calc'));
  const cw=page.locator('.win.top');
  await cw.locator('header h2').click({button:'right'});
  assert.ok((await items()).includes('Minimize'),'title bar menu');
  await page.keyboard.press('Escape');
  const bb=await cw.locator('.body').boundingBox();
  await page.mouse.click(bb.x+4,bb.y+bb.height-4,{button:'right'});
  assert.ok((await items()).includes('Close'),'window body falls back to the window menu');
  await page.locator('#ctx.on button',{hasText:'Close'}).click();
  assert.equal(await page.evaluate(()=>[...__os.WM.wins.values()].some(w=>w.app.id==='calc')),false);
  assert.deepEqual(errors,[]);
  await page.close();
});
