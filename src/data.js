
const $=s=>document.querySelector(s), root=$('#root'), dlg=$('#dialog')
const groups=['ЭФБО-09-25','ЭФБО-10-25','ЭФБО-11-25'], courses=['Алгоритмы','Математика','Базы данных']
const roles=['Куратор','Преподаватель','Администратор','Специалист по данным']
const profiles=['Анна Волкова','Павел Соколов','Фёдор Рыбаков','Егор Шишлов']
const labels=['Низкий','Повышенный','Высокий','Мало данных','Академ. отпуск']
const palette=['#22b795','#f7ac43','#ed5973','#b7bfd2','#929ab2'],purple='#7355ee',teal='#11ad96',red=palette[2]
const surnames='Орлов Кузнецов Беляев Соловьёв Морозов Волков Лебедев Смирнов Фролов Новиков Соколов Зайцев Егоров Васильев Крылов Власов Попов Степанов Зуев Медведев Петров Иванов Максимов Титов Карпов Марков Фомин Алексеев Гусев Лазарев Котов Громов Макаров Семёнов Белов Комаров Богданов Ильин Назаров Дмитриев Павлов Сидоров Грачёв Романов Литвинов Захаров'.split(' ')
const firstNames=['Артём Михаил Кирилл Илья Антон Данил Никита Александр Иван Максим Алексей Дмитрий Андрей Сергей Тимур Владислав Пётр Матвей Роман Лев Марк Фёдор Константин Денис Павел Глеб Ярослав Егор'.split(' '),'София Алина Мария Дарья Варвара Виктория Ольга Анастасия Ксения Елизавета Полина Валерия Екатерина Ева Анна Александра Алиса Елена Арина Диана Ульяна Вероника Надежда Кира Ирина Татьяна'.split(' ')]
const baseline=[[45,30,-1.1],[58,40,-.4],[92,90,.4],[null,57,-.2],[81,72,-.3],[70,70,0],[55,66,-.7],[94,91,.6],[52,36,-1.2],[51,38,-.85],[61,51,-.77],[63,43,-.6],[57,54,-.9],[66,48,-.5],[79,70,-.1],[60,62,-.4],[81,82,.1],[91,72,.3],[77,69,.25],[79,54,.1],[96,99,.7],[85,61,-.4],[83,77,.15],[73,82,0],[90,87,.6],[91,69,-.3],[78,91,.4],[82,84,-.12],[74,62,-.34],[84,71,.12]]
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),seq=(k,fn)=>Array.from({length:k},(_,i)=>fn(i))
const students=seq(90,i=>{
 const g=Math.floor(i/30),j=i%30,f=(i+Math.floor(i/9))%2
 return {i,g,j,id:'С-'+(101+g*100+j),name:surnames[(i*17)%45]+(i>=45?'а':'')+' '+firstNames[+(i>=45)][(i*7+f)%firstNames[+(i>=45)].length],course:j<4?0:j<7?1:j===7?0:(j+g)%3}
})
// Чередуем имена в списке, идентификаторы и курсы сохраняются.
const mixed=students.map(x=>x.name)
students.forEach((x,i)=>x.name=mixed[(i*47)%90])
const key='supernaturali-demo-2', rnd=x=>Math.sin(x*123.42+1.1)
const fmt=(x,n=1)=>x==null?'—':x.toFixed(n).replace('.',','),pct=x=>x==null?'—':fmt(x)+'%',sign=(x,n=1)=>(x>0?'+':'')+fmt(x,n)
const dateObj=n=>new Date(Date.UTC(2026,11,14+n*7,12)),day=(n,style=0)=>dateObj(n).toLocaleDateString('ru-RU',{timeZone:'UTC',...([{day:'2-digit',month:'2-digit',year:'numeric'},{day:'numeric',month:'short'},{day:'numeric',month:'long',year:'numeric'}][style])}).replace(/ г\.$/,'').replace(/\.$/,'')
const iso=n=>dateObj(n).toISOString().slice(0,10)
function score(a,b,c){
 const parts=[1,(75-a)/20,(65-b)/25,-c].map((x,j)=>x*model.weights[j])
 const p=100/(1+Math.exp(-parts.reduce((x,y)=>x+y)))
 return {a,b,c,p,parts,z:p>=70?2:p>=40?1:0}
}
function calc(st,n){
 const {i,j,g}=st
 if(j===5)return {...st,z:4,p:null}
 if(j===3 && n>=-1)return {...st,z:3,p:null}
 let [a,b,c]=baseline[j]
 if(a==null)a=71
 if(!g&&j<8&&n>=-3&&n<=0){
  const h=n*(i%2?1:-1)
  return {...st,...score(Math.min(100,a+5*h),Math.min(100,b+4*h),+(c+.15*h).toFixed(2))}
 }
 // Условные недельные изменения. Для одной и той же даты результат повторяем.
 if(i===8&&n===-2)return {...st,...score(46,33,-1.25)}
 if(i===8&&n===-1)return {...st,...score(48,35,-1.22)}
 if(i===0&&n<-3){
  const shift=Math.sin(n*1.6)*6
  return {...st,...score(Math.round(66+shift),Math.round(49+shift),+(-.35+.22*Math.cos(n)).toFixed(2))}
 }
 const k=(-n)%12,shift=n<0?[0,3,-2,2,5,-1,-4,1,-3,3,0,-2][k]:Math.sin(n*1.6)*4
 const shiftB=n<0?[0,-5,-2,-6,1,2,-5,-8,1,-4,2,1][k]:Math.cos(n*1.7)*5
 const v=n===0?0:Math.sin(.79*n+i)*9+Math.sin(n*.4)*rnd(i)*7
 const offset=g?Math.round(rnd(i)*7)-2*g:0
 if(!n&&!g)return {...st,...score(a,b,c)}
 a=clamp(Math.round(a+shift+v+offset),20,100)
 b=clamp(Math.round(b+shiftB+v*.72+offset+5*rnd(i+n)),10,100)
 c=+clamp(c+v*.038+rnd(i+n*5)*.28,-2,1.5).toFixed(2)
 return {...st,...score(a,b,c)}
}
function initial(){return {n:0,perms:[[true,false,false],[true,false,false]],outcomes:{'0:1':1,'0:2':0,'0:4':1,'0:6':0},watch:{1:{note:'Уточнить причину пропусков и обсудить пропущенные задания.',date:'2026-12-16',status:0},8:{note:'Обсудить результаты контрольной работы.',date:'2026-12-18',status:1}},stale:false,log:[['14.12.2026','Обновление','Опубликованы прогнозы трёх учебных групп']],read:''}}
let state=initial(),volatile=false
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&Array.isArray(saved.perms)&&saved.watch&&saved.outcomes&&saved.log)state=saved}catch{volatile=true}
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{volatile=true}}
let role=0,area=0,week=state.n,page='home',selected=null,period=8,metric=0,report=0,threshold=40,menu='',mobile=false,logged=true
const defaultList=()=>({q:'',zone:'all',sort:'p',asc:false,trend:'all',pg:0})
let filters=defaultList(),status='all'
const scope=()=>[groups,courses][role]?.[area],allowed=()=>role<2&&state.perms[role][area],within=st=>allowed()&&st?.[role?'course':'g']===area
const recent=()=>seq(period,k=>week-period+k+1),subset=()=>students.filter(within),eligible=v=>v.p!=null,signal=v=>v.p>=40
const dataAt=n=>subset().map(st=>calc(st,n))
const mean=(a,k)=>a.length?a.reduce((sum,v)=>sum+v[k],0)/a.length:null
function summary(n){
 const rows=dataAt(n),ok=rows.filter(eligible),count=labels.map((_,z)=>rows.filter(v=>v.z===z).length)
 return {n,total:rows.length,count,marked:count[1]+count[2],p:mean(ok,'p'),a:mean(ok,'a'),b:mean(ok,'b'),c:mean(ok,'c'),missing:count[3]+count[4]}
}
function comparisons(start=week-1){
 return dataAt(week).map(v=>{
  const old=calc(v,start),comparable=eligible(v)&&eligible(old)
  return {...v,old,diff:comparable?v.p-old.p:null,entered:comparable&&signal(v)&&!signal(old),left:comparable&&!signal(v)&&signal(old)}
 })
}
function matrix(pairs,bound=40){
 let tp=0,fp=0,fn=0,tn=0
 for(const [p,y] of pairs){if(p>=bound)y?tp++:fp++;else y?fn++:tn++}
 const ratio=(a,b)=>b?a/b:null
 return {tp,fp,fn,tn,total:pairs.length,f1:ratio(2*tp,2*tp+fp+fn),precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),accuracy:ratio(tp+tn,pairs.length)}
}
const testPred=testSet.map(([a,b,c,y])=>[score(a,b,c).p,y])
function outcomeValue(st,n){
 const y=state.outcomes[n+':'+st.i]
 if(y===-1)return null
 if(y!=null)return y
 if(n<0&&(st.i-n)%3!==1)return +(calc(st,n).p>50+40*rnd(st.i*14+n))
 return null
}
function quality(n){
 const pairs=[]
 students.forEach(st=>{
  const v=calc(st,n),y=outcomeValue(st,n)
  if(!eligible(v))return
  if(y!=null)pairs.push([v.p,y])

 })
 return matrix(pairs)
}
const now=()=>new Date().toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})
function record(kind,text){state.log.unshift([now(),kind,text]);state.log.length=Math.min(160,state.log.length);persist()}

