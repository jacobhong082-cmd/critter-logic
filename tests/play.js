// Plays the game on a simulated iPhone 13: solves 6 levels (one with a wrong move + undo),
// opens the chest, the album and the daily puzzle. Fails on any page error.
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});
await c.route(/sdk\.crazygames\.com/,r=>r.abort());
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../game/index.html'));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
const solve=async(wrong)=>{const sol=await p.evaluate(()=>__c.sol);const N=sol.length;
  if(wrong){const c2=(sol[0]+2)%N;for(let k=0;k<2;k++){await (await p.$(`.cell[data-r="0"][data-c="${c2}"]`)).tap();await p.waitForTimeout(60)}await p.click('#bUndo');await p.click('#bUndo')}
  for(let r=0;r<N;r++){let st=await p.evaluate(([r,c])=>__c.st[r][c],[r,sol[r]]);let n=0;while(st!==2){if(n++>5)throw new Error('cell stuck');await (await p.$(`.cell[data-r="${r}"][data-c="${sol[r]}"]`)).tap();await p.waitForTimeout(50);st=await p.evaluate(([r,c])=>__c.st[r][c],[r,sol[r]])}}
  await p.waitForSelector('#ovWin.on',{timeout:5000})};
for(let L=0;L<5;L++){await solve(L===1);await p.click('#bNext');await p.waitForTimeout(300)}
await p.waitForSelector('#ovChest.on',{timeout:5000});await p.waitForTimeout(800);await p.click('#bChOk');await p.waitForTimeout(400);
await solve(false);await p.click('#bNext');await p.waitForTimeout(300);
await p.click('#bAlbum');await p.waitForSelector('#ovAlbum.on');await p.click('#bAlClose');
await p.click('#bDaily');await p.waitForTimeout(400);await solve(false);
const s=await p.evaluate(()=>({paws:__c.paws,got:__c.got.length,chest:__c.chestN}));console.log('state',s);
await p.screenshot({path:'screenshot.png'});await b.close();
if(errs.length){console.error('PAGE ERRORS',errs);process.exit(1)}
if(s.got<3)throw new Error('chest did not unlock a critter');console.log('OK: all checks passed')})().catch(e=>{console.error(e);process.exit(1)});
