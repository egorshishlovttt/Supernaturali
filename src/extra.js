
function metricGrid(m){
 return `<div class="grid4 kpis">${cardStat('F1-score','Gauge',0,fmt(m.f1,3),'Баланс точности и полноты')}${cardStat('Precision','CircleCheck',3,pct(m.precision==null?null:100*m.precision),'Точность сигналов')}${cardStat('Recall','UserRoundCheck',1,pct(m.recall==null?null:100*m.recall),'Доля найденных случаев')}${cardStat('Accuracy','ChartPie',4,pct(m.accuracy==null?null:100*m.accuracy),'Все верные прогнозы')}</div>`
}
function confusion(m){
 return table(['Прогноз','Риск подтвердился','Не подтвердился'],[['Есть риск',`<b class="down">TP · ${m.tp}</b>`,`<b class="up">FP · ${m.fp}</b>`],['Нет риска',`<b class="up">FN · ${m.fn}</b>`,`<b class="down">TN · ${m.tn}</b>`]])
}
function qualityPage(){
 const m=quality(week)
 return heading('Качество прогноза','Все группы · агрегированные данные без имён',weekSelector()+exportBtn())+`<div class="stack">
 <div class="between"><h2>По фактическим исходам</h2><span class="badge">${m.total} из ${students.length} студентов с парой «прогноз и исход»</span></div>
 ${metricGrid(m)}<div class="grid2"><section class="card edge"><div class="pad"><h2>Матрица ошибок</h2><p class="sub">При пороге 40% · ${day(week)}</p></div>${confusion(m)}<p class="pad smallnote">F1 = 2TP / (2TP + FP + FN). Строки без оценки или исхода исключены. Прочерк означает, что метрику нельзя вычислить.</p></section>
 <section class="card"><div class="between"><h2>F1 по неделям</h2>${choice('period',period,[4,8,12].map(i=>[i,i+' нед.']),'Период','',true)}</div>
 ${chart(recent().map(n=>({n,f:quality(n).f1==null?null:quality(n).f1*100})),[['f','F1 в процентах',purple]],'line',true)}</section></div>
 <section class="card between"><div><h2>Проверка на отложенной выборке</h2><p class="sub">800 примеров для обучения, 200 для теста. При пороге 40% F1 = ${fmt(model.f1,3)}.</p></div>${button('Сравнить пороги','page','FlaskConical','btn lilac','threshold')}</section>
 <section class="card edge"><div class="pad"><h2>История расчётов</h2><p class="sub">До 14.12.2026 показаны вымышленные исторические исходы. С этой даты учитываются исходные четыре отметки и изменения куратора.</p></div>${table(...qualityTable())}</section></div>`
}
function qualityTable(){
 return [['Неделя','Пар','TP','FP','FN','TN','Precision','Recall','F1'],recent().reverse().map(n=>{const m=quality(n);return [day(n),m.total,m.tp,m.fp,m.fn,m.tn,fmt(m.precision,3),fmt(m.recall,3),fmt(m.f1,3)]})]
}
function trial(){
 const m=matrix(testPred,threshold),base=matrix(testPred)
 return `<div class="stack">${metricGrid(m)}<div class="card edge"><div class="pad"><h2>Матрица ошибок при пороге ${threshold}%</h2><p class="sub">Относительно порога 40% · ложные сигналы ${sign(m.fp-base.fp,0)}, пропуски ${sign(m.fn-base.fn,0)}</p></div>${confusion(m)}</div>
 <div class="signal info">${icon('Info')}Меняя порог, вы сравниваете чувствительность модели на 200 тестовых примерах. Для реального подбора порога нужна отдельная выборка. Настройки прогноза и оценки студентов не меняются.</div></div>`
}
function thresholdPage(){
 return heading('Пороги риска','Логистическая регрессия · отложенная синтетическая выборка',button('Вернуть 40%','thresholdReset','RotateCcw'))+
 `<div class="stack"><section class="card stack tight"><div class="between"><h2>Порог сигнала</h2><b class="huge" id="bound">${threshold}%</b></div><input type="range" min="5" max="95" step="1" value="${threshold}" id="threshold" aria-label="Порог сигнала"><div class="between smallnote"><span>5% · больше сигналов</span><span>95% · меньше сигналов</span></div></section>
 <div id="trial">${trial()}</div></div>`
}
function logTable(limit=160){
 return `<section class="card edge"><div class="between pad"><h2>Журнал событий</h2>${limit!==160?button('Все события','page','ChevronRight','text','log',true):''}</div>${table(['Когда','Событие','Подробности'],state.log.slice(0,limit).map(([date,type,text])=>[esc(date),`<span class="tag" style="${tone(type==='Отказ'||type==='Сбой'?2:0)}">${esc(type)}</span>`,esc(text)]))}</section>`
}
function admin(){
 return heading('Обновление прогнозов','Управление учебной выгрузкой')+`<div class="stack"><div class="card stack">
 <div class="between"><div class="pair"><span class="tile" style="${tone(state.stale?2:1)}">${icon('Database')}</span><h2>Система учёта вуза</h2></div><span class="tag" style="${tone(state.stale?2:1)}">${state.stale?'Нет ответа':'Демо-источник доступен'}</span></div>
 <div class="infoRow between"><span>Последний опубликованный срез</span><b>${day(state.n)}</b></div><div class="infoRow between"><span>Студенты и группы</span><b>90 студентов · 3 группы</b></div><p class="sub">«Следующая неделя» создаёт новый набор учебных показателей и пересчитывает риск. Сбой сохраняет прежний срез и его дату. Для восстановления опубликуйте следующую неделю.</p>
 <div class="row">${button('Следующая неделя','next','RefreshCw','btn primary')}${button('Имитировать сбой','fail','TriangleAlert','btn danger')}</div></div>${logTable(5)}</div>`
}
function rights(){
 return heading('Управление доступом','Изменения действуют при следующем открытии группы или дисциплины.')+`<div class="stack">${[groups,courses].map((a,r)=>`<section class="card edge"><div class="pad"><h2>${roles[r]} · ${profiles[r]}</h2></div>${table([r?'Дисциплина':'Группа','Состояние','Действие'],a.map((item,j)=>{
 const enabled=state.perms[r][j]
 return [item,`<span class="tag" style="${tone(enabled?1:2)}">${enabled?'Есть доступ':'Нет доступа'}</span>`,button(enabled?'Отозвать':'Выдать','grant',enabled?'Lock':'KeyRound','btn tiny',r+'-'+j)]
 }))}</section>`).join('')}<p class="smallnote">Права имитируются в браузере. Администратору доступны назначения и журнал, специалисту по данным — сводные метрики.</p></div>`
}
function logPage(){return heading('События системы','Последние 160 событий. Дата среза указана отдельно от времени действия.',exportBtn())+logTable()}
function modal(title,body){
 dlg.innerHTML=`<div class="stack"><div class="between"><h2>${title}</h2>${iconButton('X','dismiss','Закрыть')}</div>${body}</div>`
 if(!dlg.open)dlg.showModal()
}
function help(){
 modal('Как работает оценка',`<p>Модель логистической регрессии оценивает риск серьёзной неуспеваемости. Она учитывает посещаемость, долю выполненных заданий и изменение среднего балла к прошлой неделе.</p>
 ${['Менее 40%','От 40% до 70%, не включая 70%','70% и выше'].map((v,i)=>`<div class="between">${badge(i)}${v}</div>`).join('')}
 <p class="smallnote">Пороговые значения учебные. Зоны определяются по неокруглённой оценке. Изменения долей показаны в процентных пунктах. Средние исключают студентов в отпуске и записи с пропусками.</p>
 <p>Модель обучена на 800 синтетических записях. F1 на 200 отложенных примерах равен ${fmt(model.f1,3)}. Качество на данных вуза неизвестно. Решение о беседе принимает куратор.</p><a class="btn" href="Note.pdf#page=9" target="_blank" rel="noopener">${icon('FileText')}Аналитическая записка</a>`)
}
function observation(i){
 const st=students[i],w=state.watch[i]
 if(role!==0||!within(st))return
 modal(w?'Наблюдение':'Добавить в наблюдение',`<div class="person">${avatar(st.name,st.i)}<span>${st.name}<small>${st.id} · ${scope()}</small></span></div>
 <form id="watchForm" data-v="${i}" class="stack">
 <label class="control">Дата беседы<input name="date" type="date" required value="${w?.date||iso(state.n)}"></label>
 <label class="control">Статус<select name="status">${watchLabels.map((x,j)=>`<option value="${j}" ${w?.status===j?'selected':''}>${x}</option>`).join('')}</select></label>
 <label class="control">Заметка куратора<textarea name="note" maxlength="500" placeholder="Что обсудить со студентом?">${esc(w?.note||'')}</textarea></label>
 <small>Используйте только вымышленные данные. Запись сохраняется в этом браузере.</small>
 <div class="row">${w?`<button type="button" class="btn danger" data-act="remove" data-v="${i}">Удалить</button>`:''}<button type="submit" class="btn primary push">${icon('Check')}Сохранить</button></div></form>`)
}
function simulate(){
 const v=calc(students[selected],week)
 modal('Сценарий «Что, если»',`<p>${v.name} · исходный риск <b>${pct(v.p)}</b></p>
 ${[['a','Посещаемость',0,100,1],['b','Активность',0,100,1],['c','Изменение балла',-2,2,.01]].map(([k,name,min,max,step])=>`<label class="control"><div class="between">${name}<b id="val${k}"></b></div><input type="range" id="sim${k}" min="${min}" max="${max}" step="${step}" value="${v[k]}"></label>`).join('')}
 <div id="simResult" class="sim"></div><small>Пересчёт по тем же коэффициентам. Это иллюстрация поведения модели. Запись студента не изменяется.</small><div class="between">${button('Сбросить','simulate','RotateCcw')}${button('Готово','dismiss','','btn primary')}</div>`)
 simulateResult()
}
function simulateResult(){
 const params=['a','b','c'].map(k=>{
  const v=+$('#sim'+k).value;$('#val'+k).textContent=k==='c'?sign(v,2):v+'%';return v
 })
 const v=score(...params)
 $('#simResult').innerHTML=`<small>Оценка в сценарии</small><div class="between"><span class="huge">${pct(v.p)}</span>${delta(v.p-calc(students[selected],week).p)}${badge(v.z)}</div>`
}
function csv(){
 let cols,rows
 if(allowed()){
  if(selected!=null){
   cols=['Код','Студент','Неделя','Риск','Зона','Посещаемость','Активность','Изменение балла']
   rows=recent().map(n=>{const v=calc(students[selected],n);return [v.id,v.name,day(n),pct(v.p),labels[v.z],pct(v.a),pct(v.b),fmt(v.c,2)]})
  }else if(page==='reports')[cols,rows]=reportData()
  else if(page==='list'){
   cols=['Код','Студент','Группа','Дисциплина','Риск','Зона','За неделю, п. п.','Посещаемость','Активность','Изменение балла']
   rows=filtered().map(v=>[v.id,v.name,groups[v.g],courses[v.course],pct(v.p),labels[v.z],fmt(v.diff),pct(v.a),pct(v.b),fmt(v.c,2)])
  }
 }else if(role===2&&page==='log'){cols=['Время','Событие','Подробности'];rows=state.log}
 else if(role===3&&page==='quality')[cols,rows]=qualityTable()
 if(!rows?.length)return toast('Нет данных для экспорта')
 const data=[cols,...rows].map(row=>row.map(item=>'"'+String(item).replace(/^\+(?=\d)/,'').replaceAll('"','""')+'"').join(';')).join('\r\n')
 const href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8;'}))
 const a=document.createElement('a');a.href=href;a.download=`${scope()||'Supernaturali'}_${selected!=null?students[selected].id:page==='reports'?reportNames[report]:navItems.find(item=>item[0]===page)[1]}_${iso(week)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(href),3000)
 toast('CSV подготовлен · строк данных '+rows.length)
}

