require('fs').mkdirSync('test-results',{recursive:true})
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'), assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
const p=await b.newPage({viewport:{width:1440,height:980},acceptDownloads:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack)})
p.on('dialog',d=>d.accept())
p.setDefaultTimeout(3300)
const click=async (act,v)=>p.locator('[data-act="'+act+'"]'+(v===undefined?'':'[data-v="'+v+'"]')).first().click()
const page=k=>click('page',k),input=(k,v)=>p.selectOption('[data-change="'+k+'"]',String(v)),role=async i=>{await click('roles');await click('role',i)}
const check=async t=>assert((await p.innerText('body')).includes(t),t),snap=async name=>{await p.waitForTimeout(120);await p.waitForFunction(()=>document.querySelector('#toast').textContent==='',null,{timeout:4400});await p.screenshot({path:'test-results/'+name+'.png',fullPage:name!=='sim'})}
const csv=async (n)=>{let wait=p.waitForEvent('download');await click('csv');const f=await wait,t=fs.readFileSync(await f.path(),'utf8');console.log(f.suggestedFilename(),t.split('\n').length-1);if(n)assert.equal(t.split('\n').length-1,n)}
try{
await p.goto(pathToFileURL('Supernaturali/Прототип.html').href)
console.log(await p.evaluate(()=>({n:new Set(students.map(v=>v.name)).size,s:summary(0),m:matrix(testPred),q:quality(0),changes:movement().length})))
await check('86,5%');await snap('01')
await click('logout');await snap('00');await click('role',0)
await input('period',12);await input('metric',1);await input('week',-1);await check('Архивная');await click('latest')
await click('zone','2');await check('С-101');await csv(3)
await click('clear');await click('sort','name');await click('pg',1);await check('11–20');await p.fill('#search','104');await click('student',3);await check('Нет данных');await click('back')
await p.fill('#search','106');await click('student',5);await check('Академический отпуск');await click('back');await click('clear')
await click('student',0);await check('Вклад факторов');await input('period',8);await snap('02');await csv(8);await input('period',12);await click('simulate');await p.locator('#sima').fill('94');await check('25,8%');await snap('sim');await click('dismiss')
await click('observe',0);await p.fill('textarea','Уточнить причину пропусков и проверить задания');await p.click('button[type=submit]');await check('Уточнить причину')
await page('watch');await check('Орлов Артём');await snap('watch');await click('observe',0);await click('remove',0)
await page('reports');await snap('report');await csv(12);await click('report',1);await csv(12);await click('report',2);await snap('zones');await csv();await click('report',3);await check('На что обратить внимание');await snap('signals');await csv();await input('signals',1);await csv(1);await input('signals',4);await csv(1);await input('signals','all');await click('report',0)
await p.pdf({path:'test-results/report-test.pdf',format:'A4',printBackground:true,margin:{top:'12mm',bottom:'12mm',left:'10mm',right:'10mm'}})
await page('home');await input('period',8);await click('student',0);await input('week',-2);await check('Фактический исход');await click('undoOutcome');await check('Имитируйте окончание');await click('latest');await click('outcome',1);await check('Риск подтвердился')
await p.reload();await click('student',0);await check('Риск подтвердился')
await role(3);await check('0,667');await check('0,646');await snap('03');await csv(8);await page('threshold');await check('0,646');await p.locator('#threshold').fill('70');await snap('threshold');await click('thresholdReset');await check('0,646')
await role(1);await check('Обзор дисциплины');await input('area',1);await check('Доступ запрещён');assert.equal(await p.locator('.person').count(),0)
await role(2);await check('Отказ');await click('fail');await check('Сбой обновления');await snap('04')
await role(0);await check('14.12.2026');await check('Сбой обновления');await snap('05');await role(2);await click('next');await check('21.12.2026')
await page('rights');await click('grant','0-0');await click('grant','0-1');await role(0);await check('Доступ запрещён');await input('area',1);await check('ЭФБО-10-25');await page('list');await csv(30)
await click('reset');await check('86,5%');await click('bell');await check('Уведомления');await click('bell')
await p.setViewportSize({width:390,height:844});await click('mobile');await page('list');await snap('mobile-list')
await p.fill('#search','Орлов');await click('student',0);await snap('mobile-detail')
await click('mobile');await page('reports');await snap('mobile-report')
assert.deepEqual(errors,[])
console.log('PASS')
}catch(e){await snap('err');console.log(e);process.exitCode=1}finally{await b.close()}
})()

