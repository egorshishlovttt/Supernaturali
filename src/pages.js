
const flowLabels=[['all','Любая динамика'],['up','Риск вырос'],['down','Риск снизился'],['new','Вошли в зону риска'],['left','Вышли из зоны риска']]
const zones=[['all','Все зоны'],['risk','В зоне риска'],['2','Высокий'],['1','Повышенный'],['0','Низкий'],['missing','Без оценки'],['3','Мало данных'],['4','Академ. отпуск']]
function filtered(){
 const {q,zone,sort,asc,trend}=filters
 const query=q.toLowerCase().replace(/ё/g,'е').trim()
 return comparisons().filter(v=>{
 const hay=(v.name+' '+v.id+' '+v.id.replace('С','C')).toLowerCase().replace(/ё/g,'е')
 return hay.includes(query)&&(zone==='all'||zone==='risk'&&signal(v)||zone==='missing'&&!eligible(v)||String(v.z)===zone)&&
 (trend==='all'||trend==='new'&&v.entered||trend==='left'&&v.left||trend==='up'&&v.diff>0||trend==='down'&&v.diff<0)
 }).sort((v,u)=>{
 const a=v[sort],b=u[sort]
 if(a==null||b==null)return (a==null)-(b==null)
 return (asc?1:-1)*(typeof a==='string'?a.localeCompare(b,'ru'):a-b)
 })
}
const riskTop=()=>comparisons().filter(signal).sort((a,b)=>b.p-a.p)
function grid(vals,short=false){
 if(!vals.length)return empty(short?'Нет студентов в зоне риска':'Совпадений нет',short?'Для выбранной недели нет сигналов от 40%.':'Измените поиск или фильтры.',short?'':button('Сбросить фильтры','clear'))
 const cols=[['Студент','name',''],['Зона риска','z','narrowHide'],['Риск','p',''],['За неделю','diff',''],['Посещаемость','a','narrowHide'],['Активность','b','sideHide'],short?['8 недель','','']:['Δ балла','c','sideHide'],['','','narrowHide']]
 const th=cols.map(([title,key,cls])=>`<th class="${cls}">${short||!key?title:button(title,'sort',key===filters.sort?filters.asc?'ArrowUp':'ArrowDown':'ArrowUpDown',key===filters.sort?'sorted':'',key,true)}</th>`).join('')
 return `<div class="scroll"><table class="${short?'compact':''}"><thead><tr>${th}</tr></thead><tbody>${vals.map(v=>{
 const hist=short?seq(8,i=>calc(v,week-7+i).p):[]
 return `<tr data-open="${v.i}"><td>${person(v)}</td><td class="narrowHide">${badge(v.z)}</td>
 <td><div class="pair"><span class="riskNum" style="color:${['#13836d','#b06912','#df4061'][v.z]||'#80879b'}">${pct(v.p)}</span>${eligible(v)?`<span class="track sideHide"><i style="width:${v.p}%;--tone:${palette[v.z]}"></i></span>`:''}</div></td>
 <td>${delta(v.diff)}</td><td class="narrowHide">${eligible(v)?v.a+'%':'—'}</td><td class="sideHide">${eligible(v)?v.b+'%':'—'}</td>
 ${short?`<td>${hist.every(x=>x!=null)?spark(hist,v.diff>0?red:teal,true):'—'}</td>`:`<td class="sideHide">${v.c==null?'—':sign(v.c,2)}</td>`}
 <td class="right narrowHide">${!role&&!short?iconButton('Bookmark','observe',state.watch[v.i]?'Изменить наблюдение':'Добавить в наблюдение',v.i,state.watch[v.i]?'watch':''):`<span class="neutral" style="display:inline-block">${icon('ChevronRight',16)}</span>`}</td></tr>`
 }).join('')}</tbody></table></div>`
}
function home(){
 const hist=recent().map(summary),cur=hist.at(-1),risks=riskTop()
 return heading(role?'Обзор дисциплины':'Обзор группы',`Мониторинг успеваемости и академического риска`,weekSelector()+button('Открыть отчёты','page','ChartNoAxesCombined','btn primary','reports'))+
 `<div class="stack">${summaryCards(hist)}<div class="split">${chartCard(hist)}${distribution(cur)}</div>
 <section class="card edge"><div class="between pad"><div class="pair"><h2>Студенты в зоне риска</h2><span class="badge">${risks.length}</span></div>${button('Все студенты','zone','ArrowRight','text','all',true)}</div>${grid(risks.slice(0,5),true)}
 ${risks.length>5?`<div class="foot">${button('Показать всех в зоне риска','zone','ChevronRight','text','risk',true)}</div>`:''}</section>
 <p class="smallnote">Показатели рассчитаны по студентам с полной записью. В зону риска входят оценки от 40%. Все имена и данные вымышлены.</p></div>`
}
function listBody(){
 const all=filtered(),pages=Math.ceil(all.length/10)
 filters.pg=clamp(filters.pg,0,Math.max(0,pages-1))
 const start=filters.pg*10
 return grid(all.slice(start,start+10))+`<div class="foot between"><span>${all.length?`${start+1}–${Math.min(start+10,all.length)} из ${all.length}`:'Нет результатов'}</span><div class="pager">${seq(pages,i=>button(i+1,'pg','',filters.pg===i?'on':'',i)).join('')}</div></div>`
}
function list(){
 return heading('Студенты',`${scope()} · Студентов в списке — ${subset().length}`,weekSelector()+exportBtn())+`<section class="card edge">
 <div class="toolbar row"><div class="field">${icon('Search',16)}<input type="search" id="search" value="${esc(filters.q)}" aria-label="Поиск" placeholder="Имя или номер студента"></div>
 ${choice('zone',filters.zone,zones,'Зона риска','ListFilter')}${choice('trend',filters.trend,flowLabels,'Динамика','TrendingUp')}${button('Сбросить','clear','','text')}</div>
 <div id="listBody">${listBody()}</div></section><p class="sub">Нажмите на название столбца, чтобы изменить сортировку. Сравнение с неделей от ${day(week-1)}.</p>`
}
const watchLabels=['Запланировано','В работе','Завершено']
function watch(){
 const all=comparisons().filter(v=>state.watch[v.i]).sort((a,b)=>state.watch[a.i].date.localeCompare(state.watch[b.i].date))
 const shown=all.filter(v=>status==='all'||state.watch[v.i].status===+status)
 return heading('Наблюдение',`${scope()} · План бесед и заметки куратора`,choice('status',status,[['all','Все статусы'],...watchLabels.map((x,i)=>[i,x])],'Статус')+button('Добавить','addWatch','Plus','btn primary'))+`<div class="listgrid">${shown.map(v=>{
 const w=state.watch[v.i]
 return `<div class="card stack"><div class="between">${person(v)}${badge(v.z)}</div>
 <div class="between"><span class="pair">${icon('CalendarDays',16)}${w.date.split('-').reverse().join('.')}</span><span class="tag" style="${tone([3,0,1][w.status])}">${watchLabels[w.status]}</span></div>
 <p class="noteText">${esc(w.note||'Пока нет заметки')}</p><div class="between cardbottom">${button('Изменить запись','observe','NotepadText','text',v.i)}${button('Карточка','student','ArrowRight','text',v.i,true)}</div></div>`}).join('')||`<div class="card">${empty('Здесь пока нет записей','Добавьте студента из его карточки или выберите в списке.',button('Выбрать студента','addWatch','Plus'))}</div>`}</div><p class="sub">Список наблюдения общий для всех недель этой группы. Заметки хранятся только в этом браузере. Не вводите реальные персональные данные.</p>`
}
let personalMetric=1
function detail(){
 const v=calc(students[selected],week),was=calc(v,week-1),y=outcomeValue(v,week),hist=recent().map(n=>({...calc(v,n),n})),w=state.watch[v.i]
 const skip=!eligible(v)
 return button(({home:'К обзору',list:'К списку',reports:'К отчётам',watch:'К наблюдению'})[page],'back','ArrowLeft','back')+
 `<div class="between heading detailHeading"><div class="pair">${avatar(v.name,v.i)}<div><h1>${v.name}</h1><p>${v.id} · ${groups[v.g]} · ${courses[v.course]}</p></div></div>
 <div class="options">${weekSelector()}${!role?button(w?'Наблюдение':'Наблюдать','observe','Bookmark',w?'btn lilac':'btn primary',v.i):''}</div></div>
 <div class="stack">${skip?`<div class="signal">${icon('CircleAlert')}${v.z===4?'Академический отпуск. Прогноз не рассчитывается.':'Нет данных о посещаемости. Для оценки нужна полная запись.'}</div>`:
 `<div class="grid4">
 ${cardStat('Риск','Activity',v.z===2?2:v.z===1?4:1,pct(v.p),badge(v.z))}
 ${cardStat('Посещаемость','CalendarCheck',1,v.a+'%',delta(v.a-was.a,true))}
 ${cardStat('Активность','ChartNoAxesCombined',0,v.b+'%',delta(v.b-was.b,true))}
 ${cardStat('Изменение балла','GraduationCap',3,sign(v.c,2),'к прошлой неделе')}</div>`}
 ${v.z===4?'':`<div class="split">${chartCard(hist,personalMetric,true)}
 <section class="card stack"><h2>Вклад факторов</h2>${skip?'<small>Вклад можно рассчитать только при наличии всех трёх показателей.</small>':`<div>${['Посещаемость','Активность','Изменение балла'].map((label,i)=>[label,v.parts[i+1]]).sort((a,b)=>b[1]-a[1]).map(([label,x])=>`<div class="infoRow between"><span>${label}</span><b class="${x>0?'up':'down'}">${sign(x,2)}</b></div>`).join('')}</div><p class="smallnote">Вклад в логарифм шансов. Плюс повышает оценку риска, минус снижает. Это статистические связи.</p>${button('Что, если изменить показатели?','simulate','FlaskConical','btn lilac')}`}</section></div>`}
 ${!role&&!skip?`<section class="card between"><div><h2>Фактический исход</h2><p class="sub">${y==null?'Имитируйте окончание периода, чтобы пересчитать F1.':`Риск ${y?'':'не '}подтвердился · ${day(week)}`}</p></div><div class="options">${button('Подтвердился','outcome','Check',y===1?'btn primary':'btn',1)}${button('Не подтвердился','outcome','X',y===0?'btn primary':'btn',0)}${y==null?'':iconButton('RotateCcw','undoOutcome','Снять отметку')}</div></section>`:''}
 ${!role&&w?`<div class="card"><div class="between"><h2>Заметка куратора</h2>${button('Изменить','observe','','text',v.i)}</div><p class="sub">${watchLabels[w.status]} · ${w.date.split('-').reverse().join('.')}</p><p class="noteText">${esc(w.note)}</p></div>`:''}
 <section class="card edge"><div class="between pad"><h2>История по неделям</h2>${exportBtn()}</div>${table(['Неделя','Зона','Оценка','Посещаемость','Активность','Δ балла'],hist.reverse().map(u=>[day(u.n),badge(u.z),pct(u.p),pct(u.a),pct(u.b),u.c==null?'—':sign(u.c,2)]))}</section></div>`
}
const reportNames=['Динамика риска','Учёба','Изменения зон','Сигналы']
function movement(){
 const arr=comparisons(week-period+1).filter(v=>v.diff!=null)
 return arr.filter(v=>v.z!==v.old.z).sort((a,b)=>b.diff-a.diff)
}
let flagFilter='all'
const flagTypes=['Все сигналы','Высокий риск 3 недели','Рост риска от 10 п. п.','Падение посещаемости от 10 п. п.','Не хватает данных']
function flagged(){
 return comparisons().map(v=>{
  const flags=[]
  if(v.z===2&&v.old.z===2&&calc(v,week-2).z===2)flags.push(1)
  if(v.diff>=10)flags.push(2)
  if(eligible(v)&&eligible(v.old)&&v.old.a-v.a>=10)flags.push(3)
  if(v.z===3)flags.push(4)
  return {...v,flags}
 }).filter(v=>v.flags.length&&(flagFilter==='all'||v.flags.includes(+flagFilter))).sort((a,b)=>b.p-a.p)
}
function signalsReport(){
 const vals=flagged()
 return `<section class="card stack"><div class="between"><h2>На что обратить внимание · ${vals.length}</h2>${choice('signals',flagFilter,flagTypes.map((t,i)=>[i===0?'all':i,t]),'Тип сигнала','ListFilter')}</div>
 <p class="smallnote">Сравниваем неделю от ${day(week)} с неделей от ${day(week-1)}. Порог изменения — не менее 10 п. п. Для устойчивого высокого риска нужны три недели подряд с оценкой от 70%. Правила учебные и не меняют прогноз.</p>
 ${vals.map(v=>`<div class="infoRow between"><div class="stack tight">${person(v)}<div class="row">${v.flags.map(k=>`<span class="tag" style="${tone(k===1||k===2?2:k===3?4:3)}">${[null,flagTypes[1],'Рост риска на '+fmt(v.diff)+' п. п.','Посещаемость −'+(v.old.a-v.a)+' п. п.',flagTypes[4]][k]}</span>`).join('')}</div></div><div class="stack tight right"><b>${pct(v.p)}</b>${!role?button(state.watch[v.i]?'Изменить':'Наблюдать','observe','Bookmark','text',v.i):''}</div></div>`).join('')||empty('Нет сигналов по этому правилу','Выберите другое условие или неделю.')}</section>`
}
function reportData(){
 if(report===3)return [['Код','Студент','Неделя','Риск','Изменение риска, п. п.','Посещаемость','Изменение посещаемости, п. п.','Основания'],flagged().map(v=>[v.id,v.name,day(week),pct(v.p),fmt(v.diff),pct(v.a),v.diff==null?'—':v.a-v.old.a,v.flags.map(k=>flagTypes[k]).join(', ')])]
 const hist=recent().map(summary)
 if(report===2)return [['Студент','Код','Было','Стало','Изменение, п. п.','Зона в начале','Зона в конце'],movement().map(v=>[v.name,v.id,pct(v.old.p),pct(v.p),sign(v.diff),labels[v.old.z],labels[v.z]])]
 if(report===1)return [['Неделя','Студентов с оценкой','Посещаемость','Активность','Среднее изменение балла'],hist.map(h=>[day(h.n),h.total-h.missing,pct(h.a),pct(h.b),fmt(h.c,2)])]
 return [['Неделя','Средний риск','Высокий','Повышенный','Низкий','Мало данных','Академ. отпуск'],hist.map(h=>[day(h.n),pct(h.p),h.count[2],h.count[1],h.count[0],h.count[3],h.count[4]])]
}
function reports(){
 const hist=recent().map(summary),first=hist[0],last=hist.at(-1),changes=movement(),ex=comparisons(first.n).filter(v=>v.diff==null).length
 const series=report===0?[metrics[2]]:metrics.slice(0,2)
 const chartTitle=report?'Показатели учёбы':'Средний риск'
 const zoneSeries=[['low','Низкий',palette[0]],['mid','Повышенный',palette[1]],['high','Высокий',palette[2]],['missing','Без оценки',palette[3]]]
 return heading('Отчёты',`${scope()} · ${day(report===3?week-2:first.n)} — ${day(last.n)}`,weekSelector()+iconButton('Printer','print','Печать или сохранение в PDF')+exportBtn())+`<div class="stack">
 <div class="between">${tabs('report',report,reportNames)}${report===3?'':choice('period',period,[4,8,12].map(x=>[x,x+' нед.']),'Период','CalendarDays')}</div><h2 class="printOnly">${reportNames[report]}</h2>
 ${report===3?signalsReport():report===2?`<div class="grid4 kpis">${cardStat('Сменили зону','Activity',0,changes.length)}${cardStat('Вошли в риск','ArrowUpRight',2,changes.filter(v=>v.entered).length)}${cardStat('Вышли из риска','ArrowDownRight',1,changes.filter(v=>v.left).length)}${cardStat('Без сравнения','CircleAlert',3,ex)}</div>
 <p class="smallnote">Сравнение первой и последней недели. Переход между повышенным и высоким риском считается сменой зоны. Вход и выход определяются по границе 40%.</p>
 <section class="card edge"><div class="pad"><h2>Переходы между зонами</h2></div>${changes.length?table(['Студент',day(first.n),day(last.n),'Динамика','Было','Стало'],changes.map(v=>[person(v),pct(v.old.p),pct(v.p),delta(v.diff),badge(v.old.z),badge(v.z)])):empty('Переходов нет','Попробуйте выбрать другой период.')}</section>`:
 `<div class="grid2">${[[chartTitle,series],[report?'Изменение среднего балла':'Распределение по зонам',report?[metrics[3]]:zoneSeries]].map(([title,ss],i)=>`<section class="card stack tight"><h2>${title}</h2><div class="legend">${ss.map(([k,name,c])=>`<span>${dot(c)}${name}</span>`).join('')}</div>
 ${chart(hist.map(h=>({...h,low:h.count[0],mid:h.count[1],high:h.count[2]})),ss,!report&&i?'bar':'line')}</section>`).join('')}</div>
 <section class="card edge"><div class="pad"><h2>Сводка по неделям</h2><p class="sub">Средние значения по студентам с оценкой. <span class="printHidden">Нажмите на дату, чтобы открыть обзор недели.</span></p></div>
 ${table(reportData()[0],reportData()[1].map(([label,...rest],i)=>[button(label,'date','','text',hist[i].n),...rest]).reverse())}</section>`}
 </div>`
}

