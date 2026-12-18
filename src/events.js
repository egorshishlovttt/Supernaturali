
let toastTimer,scrollReturn=0
const toast=t=>{const el=$('#toast');el.textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',3300)}
function navigate(to){
 page=to;flagFilter='all';mobile=false;menu='';selected=null;filters=defaultList();status='all'
}
function switchArea(i){
 area=i;navigate(pagesFor()[0])
 if(role<2&&!allowed())record('Отказ',roles[role]+' · '+scope())
}
function resetWeek(n){
 week=n;filters.pg=0
 if(selected!=null&&page==='home')scrollReturn=0
}
function action(act,v){
 const i=+v,was=menu
 if(!['mobile','bell','roles'].includes(act)){menu='';mobile=false}
 switch(act){
  case 'mobile':mobile=!mobile;menu='';break
  case 'roles':case 'bell':menu=was===act?'':act;mobile=false;if(act==='bell'){state.read=noticeKey();persist()}break
  case 'dismiss':dlg.close();return
  case 'role':role=i;logged=true;week=state.n;switchArea(0);break
  case 'logout':logged=false;role=0;selected=null;break
  case 'close':break
  case 'page':navigate(v);break
  case 'logs':navigate('log');break
  case 'quality':navigate('quality');break
  case 'new':navigate('list');filters.trend='new';break
  case 'plans':navigate('watch');status='0';break
  case 'noData':navigate('list');filters.zone='3';break
  case 'help':render();return help()
  case 'zone':navigate('list');filters.zone=v;break
  case 'clear':filters=defaultList();break
  case 'sort':filters.asc=filters.sort===v?!filters.asc:v==='name';filters.sort=v;filters.pg=0;break
  case 'pg':filters.pg=i;break
  case 'trends':case 'attendance':navigate('reports');report=act==='trends'?0:1;break
  case 'report':report=i;break
  
  case 'student':if(!within(students[i]))return;scrollReturn=scrollY;selected=i;personalMetric=1;break
  case 'back':selected=null;render();window.scrollTo(0,scrollReturn);return
  case 'latest':resetWeek(state.n);break
  case 'date':resetWeek(i);navigate('home');break
  case 'simulate':if(selected!=null&&within(students[selected]))simulate();return
  case 'observe':return observation(i)
  case 'addWatch':{
   const vals=subset().filter(v=>!state.watch[v.i])
   return modal('Выбрать студента',vals.length?`<select id="addId" aria-label="Студент">${vals.map(st=>`<option value="${st.i}">${st.name} · ${st.id}</option>`).join('')}</select>${button('Продолжить','choose','ArrowRight','btn primary')}`:'Все студенты группы уже в списке наблюдения.')
  }
  case 'choose':return observation(+$('#addId').value)
  case 'remove':if(role===0&&within(students[i])&&confirm('Удалить запись из наблюдения?')){delete state.watch[i];persist();dlg.close();toast('Запись удалена')}else return;break
  case 'outcome':case 'undoOutcome':{
   if(role||selected==null||!within(students[selected])||!eligible(calc(students[selected],week)))return
   const key=week+':'+selected
   if(act==='undoOutcome')state.outcomes[key]=-1;else state.outcomes[key]=i
   persist();toast(act==='outcome'?'Отметка сохранена. Отчёт пересчитан.':'Отметка снята. Отчёт пересчитан.');break
  }
  case 'next':case 'fail':
   if(role!==2)return
   state.stale=act==='fail'
   if(!state.stale){week=++state.n;record('Обновление','Срез от '+day(week)+' · 90 студентов');toast('Новая неделя опубликована')}
   else record('Сбой','Источник недоступен после двух попыток. Сохранён срез от '+day(state.n))
   break
  case 'grant':{
   if(role!==2)return
   const [r,j]=v.split('-').map(Number)
   const enabled=state.perms[r][j]=!state.perms[r][j]
   record('Доступ',roles[r]+' · '+[groups,courses][r][j]+' · '+(enabled?'выдан':'отозван'))
   toast(enabled?'Доступ выдан':'Доступ отозван');break
  }
  case 'thresholdReset':threshold=40;break
  case 'reset':
   if(!confirm('Восстановить исходные демо-данные? Изменения отметок, заметок, недель и прав будут отменены.'))return
   state=initial();persist();week=0;role=area=report=metric=0;threshold=40;period=8;navigate('home');render(true);toast('Демо восстановлено');return
  case 'csv':csv();return
  case 'print':window.print();return
 }
 render(!['roles','mobile','bell','outcome','undoOutcome','sort','grant','report','thresholdReset','close','next','fail'].includes(act))
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-act]'),tr=e.target.closest('[data-open]')
 if(t)return action(t.dataset.act,t.dataset.v)
 if(tr)return action('student',tr.dataset.open)
 if(menu&&!e.target.closest('.panel')&&!e.target.closest('select')){menu='';$('.panel')?.remove()}
 if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}
})
document.addEventListener('change',e=>{
 const el=e.target,k=el.dataset.change,v=el.value
 if(!k)return
 menu=''
 if(k==='area')switchArea(+v)
 if(k==='week')resetWeek(+v)
 if(k==='zone'||k==='trend'){filters[k]=v;filters.pg=0}
 if(k==='status')status=v
 if(k==='signals')flagFilter=v
 if(k==='period')period=+v
 if(k==='metric')metric=+v
 if(k==='personalMetric')personalMetric=+v
 render(k==='area')
})
document.addEventListener('input',e=>{
 const {id,value}=e.target
 if(id==='search'){filters.q=value;filters.pg=0;$('#listBody').innerHTML=listBody()}
 if(id==='threshold'){threshold=+value;$('#bound').textContent=threshold+'%';$('#trial').innerHTML=trial()}
 if(id.startsWith('sim'))simulateResult()
})
dlg.addEventListener('submit',e=>{
 e.preventDefault()
 const i=+e.target.dataset.v
 if(role||!within(students[i]))return
 const f=new FormData(e.target)
 state.watch[i]={note:f.get('note').trim(),date:f.get('date'),status:+f.get('status')}
 status='all';persist();dlg.close();render();toast('Запись сохранена')
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open&&(mobile||menu)){mobile=false;menu='';render()}})
const tip=$('#tip')
function tipShow(e){
 const title=e.target.dataset.tip
 if(!title){tip.hidden=true;return}
 const rc=e.target.getBoundingClientRect()
 tip.innerHTML=esc(title).replaceAll('\n','<br>');tip.hidden=false
 tip.style.left=clamp((e.clientX||rc.left)+13,6,innerWidth-tip.offsetWidth-6)+'px'
 tip.style.top=clamp((e.clientY||rc.top)-tip.offsetHeight-7,6,innerHeight-tip.offsetHeight-6)+'px'
}
document.addEventListener('pointermove',tipShow)
document.addEventListener('focusin',tipShow)
for(const evt of ['scroll','pointerleave','focusout'])document.addEventListener(evt,()=>tip.hidden=true)
let frame
window.addEventListener('resize',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(drawPlots)})
window.addEventListener('beforeprint',drawPlots);window.addEventListener('afterprint',drawPlots)
render()

