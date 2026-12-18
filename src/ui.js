
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=(n,s=18)=>n?`<svg width="${s}" height="${s}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`:''
const button=(label,act,ic='',cls='btn',v='',last=false)=>`<button class="${cls}" data-act="${act}" data-v="${esc(v)}">${last?'':icon(ic,cls==='text'?15:16)}${label}${last?icon(ic,16):''}</button>`
const iconButton=(ic,act,title,v='',cl='')=>`<button class="ico ${cl}" title="${esc(title)}" aria-label="${esc(title)}" data-act="${act}" data-v="${v}">${icon(ic,18)}</button>`
const choice=(key,val,opts,name,ic='',tiny=false,flat=false)=>`<label class="choice ${tiny?'tiny':''} ${flat?'flat':''}">${icon(ic,16)}${esc(opts.find(([k])=>String(k)===String(val))?.[1]??name)}${icon('ChevronDown',14)}<select data-change="${key}" aria-label="${name}">${opts.map(([i,t])=>`<option value="${esc(i)}" ${String(i)===String(val)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`
const tabs=(which,selected,arr)=>`<div class="tabbar">${arr.map((v,i)=>button(v,which,'',i===selected?'on':'',i)).join('')}</div>`
const colors=[['#6444d9','#efebff'],['#157867','#ddf7ee'],['#bc3e61','#ffe7ef'],['#2466bf','#e1edff'],['#95591c','#fff0d7'],['#7e429f','#f2e3fc']]
const tone=i=>`--tone:${colors[i][0]};--tint:${colors[i][1]}`
function avatar(name,i){
 const [c,b]=colors[(i*5+i%3)%colors.length]
 return `<span class="avatar" style="--av:${c};--ab:${b}">${name.split(' ').map(x=>x[0]).join('')}</span>`
}
const person=v=>`<button class="person" data-act="student" data-v="${v.i}">${avatar(v.name,v.i)}<span>${v.name}<small>${v.id}${role===1?' · '+groups[v.g]:''}</small></span></button>`
const badge=z=>`<span class="tag" style="--tone:${['#088268','#a6600c','#d53558','#687890','#687890'][z]};--tint:${['#e2f8f0','#fff3dc','#ffe9ef','#eef1f8','#eef1f8'][z]}">${dot(palette[z])}${labels[z]}</span>`
const delta=(v,positive=false,suffix=' п. п.',precision=1)=>{
 if(v==null)return '<span class="neutral">—</span>'
 v=+v.toFixed(precision)
 return `<span class="change ${!v?'neutral':(v>0)===positive?'down':'up'}">${icon(!v?'Minus':v>0?'ArrowUpRight':'ArrowDownRight',14)}${fmt(Math.abs(v),precision)}${suffix}</span>`
}
const cardStat=(title,ic,toneIndex,value,desc='',points=null,col=purple,action='',v='')=>{
 const tag=action?'button':'div'
 return `<${tag} class="stat" ${action?`data-act="${action}" data-v="${v}"`:''}><div class="metricHead"><span class="tile" style="${tone(toneIndex)}">${icon(ic,18)}</span>${title}</div><strong>${value}</strong>${points?spark(points,col):''}${desc?`<small>${desc}</small>`:''}</${tag}>`
}
function summaryCards(hist){
 const last=hist.at(-1),prev=hist.at(-2),each=k=>hist.map(v=>v[k])
 return `<div class="grid4">
 ${cardStat('Всего студентов','Users',0,last.total,`${last.total-last.missing} с оценкой риска`,null,purple,'zone','all')}
 ${cardStat('В зоне риска','TriangleAlert',2,last.marked,delta(last.marked-prev.marked,false,'',0)+' за неделю',each('marked'),red,'zone','risk')}
 ${cardStat('Посещаемость','CalendarCheck',1,pct(last.a),delta(last.a-prev.a,true),each('a'),teal,'attendance')}
 ${cardStat('Средний риск','Activity',0,pct(last.p),delta(last.p-prev.p),each('p'),purple,'trends')}
 </div>`
}
const navItems=[['home','Обзор','LayoutDashboard'],['list','Студенты','Users'],['watch','Наблюдение','Bookmark'],['reports','Отчёты','ChartNoAxesCombined'],['quality','Качество модели','Gauge'],['threshold','Пороги риска','FlaskConical'],['admin','Обновления','RefreshCw'],['rights','Доступы','ShieldCheck'],['log','Журнал событий','ListChecks']]
const pagesFor=()=>[['home','list','watch','reports'],['home','list','reports'],['admin','rights','log'],['quality','threshold']][role]
const brand=`<div class="brand"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M1 12 20 2l19 10-19 10Z" fill="#b8abff"/><path d="m1 20 6-3 13 7 13-7 6 3-19 10Z" fill="#927bff"/><path d="m1 28 6-3 13 7 13-7 6 3-19 10Z" fill="#7052fa"/></svg>Supernaturali</div>`
function sidebar(){
 const watched=role===0?subset().filter(v=>state.watch[v.i]).length:0
 return `${mobile?'<div class="scrim" data-act="mobile"></div>':''}<aside class="${mobile?'open':''}">${brand}<div class="caption">Рабочая область</div><nav>
 ${navItems.filter(([id])=>pagesFor().includes(id)).map(([id,label,ic])=>`<button data-act="page" data-v="${id}" class="${page===id?'on':''}">${icon(ic,19)}${label}${id==='watch'&&watched?`<em>${watched}</em>`:''}</button>`).join('')}</nav>
 <div class="caption">Материалы</div><nav><a href="Note.pdf" target="_blank" rel="noopener">${icon('FileText',19)}Записка${icon('ArrowUpRight',14)}</a>${button('О модели','help','CircleHelp','')}</nav>
 <div class="tail"><div class="demo"><svg width="110" height="103" viewBox="0 0 105 105">${seq(11,j=>`<ellipse cx="90" cy="53" rx="${16+2.8*j}" ry="52" fill="none" stroke="#9e8aff" stroke-width=".85" transform="rotate(${j*9} 90 53)"/>`).join('')}</svg><b>Демо-режим</b><p>Все данные<br>вымышлены</p></div>
 <nav>${button('Сбросить демо','reset','RotateCcw','')}${button('Выйти','logout','LogOut','')}</nav>
 <div class="campus">${icon('GraduationCap',25)}<div>РТУ МИРЭА<small>Проектная деятельность</small></div></div></div></aside>`
}
function roleOption(i,entry=false){
 return `<button data-act="role" data-v="${i}" class="person ${i===role&&!entry?'on':''}">${avatar(profiles[i],i)}<span>${roles[i]}<small>${profiles[i]}</small></span><span class="push">${icon(entry?'ChevronRight':i===role?'Check':'',17)}</span></button>`
}
function notes(){
 const arr=[]
 if(state.stale)arr.push(['TriangleAlert','Сбой обновления','Сохранён прогноз от '+day(state.n),'close'])
 if(allowed()){
  const vals=comparisons()
  const entrants=vals.filter(v=>v.entered)
  if(entrants.length)arr.push(['TrendingUp','Новые случаи риска',entrants.length+' за неделю · '+day(week),'new'])
  const count=vals.filter(v=>v.z===3).length
  if(count)arr.push(['CircleAlert','Неполные сведения','Нет оценки из-за пропусков в данных · '+count,'noData'])
  if(!role){
   const plans=vals.filter(v=>state.watch[v.i]?.status===0).length
   if(plans)arr.push(['CalendarClock','Запланированы беседы','Открытых записей · '+plans,'plans'])
  }
 }
 if(role===2)arr.push(['ListChecks','Последние события',state.log[0][2],'logs'])
 if(role===3)arr.push(['Gauge','Обновление отчёта','Фактических исходов за неделю · '+quality(week).total,'quality'])
 return arr
}
const noticeKey=()=>[role,area,week,JSON.stringify(notes())].join('/')
function header(){
 const panel=menu==='roles'?`<div class="panel"><h3>Сменить демо-роль</h3>${roles.map((_,i)=>roleOption(i)).join('')}<p class="sub">Вход имитируется локально. Пароль не нужен.</p></div>`:menu==='bell'?`<div class="panel"><h3>Уведомления</h3>${notes().map(([ic,t,d,act])=>`<button data-act="${act}">${icon(ic)}<span>${t}<small style="display:block">${esc(d)}</small></span></button>`).join('')||'<p class="sub">Нет новых уведомлений</p>'}</div>`:''
 return `<header>${iconButton('Menu','mobile','Меню','','mobile')}<div class="context">${icon(role<2?'GraduationCap':role===2?'Settings2':'Gauge',22)}${role<2?`<span>${role?'Дисциплина':'Группа'}</span>${choice('area',area,(role?courses:groups).map((g,i)=>[i,g]),role?'Дисциплина':'Группа','',false,true)}`:`<b>${roles[role]}</b>`}</div>
 <button title="Уведомления" aria-label="Уведомления" class="ico push" data-act="bell">${icon('Bell',20)}${state.read!==noticeKey()&&notes().length?'<i class="ping"></i>':''}</button><div class="divider"></div>
 <button class="user" data-act="roles" aria-label="Сменить роль" title="Сменить роль">${avatar(profiles[role],role)}<div>${profiles[role]}<small>${roles[role]}</small></div>${icon('ChevronDown',16)}</button>${panel}</header>`
}
const weekSelector=()=>choice('week',week,seq(Math.max(12,state.n-week+1),i=>[state.n-i,day(state.n-i,2)]),'Неделя','CalendarDays')
function heading(title,description='',buttons=''){
 return `<div class="between heading"><div><h1>${title}</h1>${description?`<p>${description}</p>`:''}</div><div class="options">${buttons}</div></div>`
}
const exportBtn=(label='Экспорт CSV')=>button(label,'csv','Download','btn primary')
const empty=(title,desc='',extra='')=>`<div class="empty">${icon('FolderOpen',30)}<h3>${title}</h3><small>${desc}</small>${extra}</div>`
const table=(cols,rows,cls='')=>`<div class="scroll"><table class="${cls}"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
function loginView(){
 return `<div class="login"><div>${brand}<section class="card stack"><h1>Вход в сервис</h1><p class="sub">Выберите демо-роль для работы с вымышленными данными.</p>${roles.map((_,i)=>roleOption(i,true)).join('')}</section></div></div>`
}
function render(top=false){
 if(top)$('#toast').textContent=''
 $('#tip').hidden=true
 chartId=0
 if(!logged){root.innerHTML=loginView();return}
 if(!pagesFor().includes(page))page=pagesFor()[0]
 const blocked=role<2&&!allowed()
 if(blocked||!within(students[selected]))selected=null
 const view=blocked?`<div class="card">${empty('Доступ запрещён',`Нет назначения на ${role?'дисциплину':'группу'} «${scope()}». Попытка записана в журнал.`,button('Ко входу','logout','ArrowLeft'))}</div>`:selected!=null?detail():({home,list,watch,reports,quality:qualityPage,threshold:thresholdPage,admin,rights,log:logPage}[page])()
 root.innerHTML=`${sidebar()}<div class="content">${header()}<main>
 ${volatile?'<div class="signal">Хранилище браузера недоступно. Изменения сохраняются до закрытия вкладки.</div>':''}
 ${state.stale?`<div class="signal">${icon('TriangleAlert')}Сбой обновления. Последний полный прогноз от ${day(state.n)}. Данные могут устареть.</div>`:''}
 ${role!==2&&week!==state.n?`<div class="signal info" style="margin-bottom:14px">Архивная неделя от ${day(week)}.${button('К текущей неделе','latest','','text push')}</div>`:''}
 <p class="printOnly">Supernaturali · ${scope()||roles[role]} · ${day(week)} · Учебные данные</p>${view}</main></div>`
 drawPlots()
 if(top)window.scrollTo(0,0)
}

