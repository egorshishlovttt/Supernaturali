
// Простые SVG-графики строятся из тех же недельных срезов, что и таблицы.
let chartId=0
const dot=color=>`<i class="dot" style="--tone:${color}"></i>`
function curve(points){
 return points.map(([x,y],i)=>{
  if(!i)return `M${x} ${y}`
  const [u,v]=points[i-1],k=(x-u)*.42
  return `C${u+k} ${v} ${x-k} ${y} ${x} ${y}`
 }).join(' ')
}
function seriesPath(points,col,end,thin=false){
 const path=curve(points),id='gr'+(++chartId)
 return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${col}" stop-opacity="${thin?.17:.18}"/><stop offset="1" stop-color="${col}" stop-opacity=".005"/></linearGradient></defs><path fill="url(#${id})" d="${path} L${points.at(-1)[0]} ${end} H${points[0][0]}Z"/><path fill="none" stroke="${col}" stroke-width="${thin?1.8:2.6}" vector-effect="non-scaling-stroke" stroke-linecap="round" d="${path}"/>`
}
function spark(arr,color,small=false){
 const min=Math.min(...arr),max=Math.max(...arr)
 const pts=arr.map((x,i)=>[2+96*i/(arr.length-1),max===min?20:35-29*(x-min)/(max-min)])
 return `<svg aria-hidden="true" class="${small?'micro':'spark'}" viewBox="0 0 100 42" preserveAspectRatio="none">${seriesPath(pts,color,42,true)}</svg>`
}
const metrics=[['a','Посещаемость',purple],['b','Активность',teal],['p','Средний риск',purple],['c','Изменение балла','#347bdb']]
function chart(rows,series,kind='line',small=false){
 return `<div class="chartBox" data-plot="${esc(JSON.stringify({rows,series,kind,small}))}"></div>`
}
function drawPlots(){
 document.querySelectorAll('[data-plot]').forEach(box=>{
 const {rows,series,kind,small}=JSON.parse(box.dataset.plot),bar=kind==='bar',w=Math.max(230,box.clientWidth),h=small?166:w<410?174:innerWidth>=1550?235:198
 const l=43,r=23,t=11,b=h-29
 const nums=series.flatMap(([k])=>rows.map(row=>row[k])).filter(x=>x!=null)
 const isGrade=series[0][0]==='c',unit=bar||isGrade?'':'%'
 if(!nums.length&&!bar){box.innerHTML='<div class="empty">Нет оценок за этот период</div>';return}
 const grid=isGrade?.25:5
 const bottom=bar?0:Math.max(isGrade?-3:0,Math.floor((Math.min(...nums)-grid*.5)/grid)*grid)
 const top=bar?Math.max(...rows.map(row=>row.total)):Math.min(isGrade?3:100,Math.ceil((Math.max(...nums)+grid*.5)/grid)*grid)
 const range=top-bottom||1,step=(w-l-r)/(rows.length-(bar?0:1))
 const x=i=>l+step*(i+(bar?.5:0)),y=n=>b-(b-t)*(n-bottom)/range
 let svg='',hit=''
 const intervals=bar?3:isGrade?4:range===30?3:4
 for(let i=0;i<=intervals;i++){
  const v=bottom+range*i/intervals,yy=y(v)
  svg+=`<path d="M${l} ${yy} H${w-r}" stroke="#e6e8f2" stroke-dasharray="${i?'4 4':'0'}"/><text x="${l-8}" y="${yy+4}" text-anchor="end">${fmt(v,isGrade?2:v%1?1:0)+unit}</text>`
 }
 if(!bar)for(const [k,label,col] of series){
  const points=rows.map((row,j)=>row[k]==null?null:[x(j),y(row[k])])
  for(let i=0;i<points.length;){
   if(!points[i]){i++;continue}
   let j=i+1;while(points[j])j++
   if(j-i>1)svg+=seriesPath(points.slice(i,j),col,b)
   i=j
  }
  svg+=points.filter(Boolean).map(([u,v])=>`<circle cx="${u}" cy="${v}" r="3.7" fill="white" stroke="${col}" stroke-width="2.2"/>`).join('')
 }
 rows.forEach((row,i)=>{
  const xx=x(i),date=day(row.n,1),bw=Math.min(48,step*.64)
  if(bar){
   let cum=0
   series.forEach(([k,label,col])=>{
    const val=row[k]
    cum+=val
    if(val)svg+=`<rect x="${xx-bw/2}" y="${y(cum)}" width="${bw}" height="${Math.max(1,y(0)-y(val)-1)}" rx="3" fill="${col}"/>`
   })
  }
  if(step>=51||i===rows.length-1||i%(Math.ceil(52/step))===0&&i<rows.length-1&&w-r-xx>=45)
   svg+=`<text x="${xx}" y="${h-6}" text-anchor="middle">${date}</text>`
  const title=day(row.n)+'\n'+series.map(([k,name])=>name+' · '+(row[k]==null?'—':fmt(row[k],bar?0:isGrade?2:1)+unit)).join('\n')
  const left=Math.max(l-7,xx-step/2),right=Math.min(w-r+7,xx+step/2)
  hit+=`<rect class="hit" tabindex="0" aria-label="${esc(title)}" data-tip="${esc(title)}" x="${left}" y="0" width="${right-left}" height="${b+2}"/>`
 })
 box.innerHTML=`<svg class="plot${small?' small':''}" viewBox="0 0 ${w} ${h}" role="group" aria-label="Динамика за ${rows.length} нед.">${svg+hit}</svg>`
 })
}
function chartCard(hist,mode=metric,person=false){
 const sets=[[metrics[0],metrics[1]],[['p',person?'Оценка риска':'Средний риск',purple]],[metrics[3]]],series=sets[mode]
 return `<section class="card"><div class="between chartTop"><h2>${person?'Динамика студента':'Динамика показателей'}</h2>${choice('period',period,[4,8,12].map(x=>[x,x+' нед.']),'Период','',true)}</div>
 <div class="between lineLegend"><div class="legend">${series.map(([k,t,c])=>`<span>${dot(c)}${t}</span>`).join('')}</div>${choice(person?'personalMetric':'metric',mode,[[0,'Учёба'],[1,'Риск'],[2,'Балл']],'Показатель','',true,true)}</div>${chart(hist,series)}</section>`
}
function distribution(cur){
 const segs=[0,1,2,3],total=cur.total
 const counts=[...cur.count.slice(0,3),cur.missing]
 let offset=0
 const sectors=segs.map(i=>{
  const len=counts[i]*100/total
  const el=len?`<circle cx="100" cy="100" r="83" fill="none" stroke="${palette[i]}" stroke-width="23" pathLength="100" stroke-dasharray="${Math.max(.1,len-.8)} 100" stroke-dashoffset="${-offset}" transform="rotate(-90 100 100)"/>`:''
  offset+=len;return el
 }).join('')
 return `<section class="card dist"><div class="between chartTop"><h2>Зоны риска</h2>${iconButton('Info','help','Как читать зоны риска')}</div>
 <div class="donutwrap"><div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true">${sectors}</svg><div><b>${total}</b><small>студентов</small></div></div>
 <div class="donutlegend">${[2,1,0,3].map(i=>`<button data-act="zone" data-v="${i===3?'missing':i}">${dot(palette[i])}${i===3?'Без оценки':labels[i]}<b>${counts[i]}</b></button>`).join('')}</div></div>
 <div class="between cardbottom"><span>В зоне риска <b>${cur.marked} из ${total}</b></span>${button('К списку','zone','ArrowRight','text','risk',true)}</div></section>`
}

