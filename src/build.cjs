const fs=require('fs'), lucide=require('lucide')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const source='Supernaturali/Защита/'
const icons={}
for(const name of 'LayoutDashboard Users ChartNoAxesCombined Bookmark Bell ChevronDown ChevronRight ChevronLeft ArrowRight ArrowLeft ArrowUpRight ArrowDownRight GraduationCap BookOpen Download FileText Search SlidersHorizontal X ListFilter Check CircleHelp LogOut RefreshCw CalendarDays Ellipsis TriangleAlert CircleAlert CircleCheck UserRoundCheck Activity ChartPie CalendarCheck Settings2 Menu ShieldCheck Lock KeyRound Minus TrendingUp TrendingDown ArrowUpDown Clock3 Info Printer RotateCcw Plus MessageSquareText Trash2 FlaskConical Sparkles Gauge FileSpreadsheet CalendarClock ArrowUp ArrowDown UserRound ChartColumn ChartSpline FolderOpen ChevronUp ChevronsUpDown CircleDot Eye EyeOff Database Zap BookMarked ListChecks Wrench ArrowUpFromLine CircleUserRound NotepadText'.split(' ')){
 if(!lucide[name])throw Error(name)
 icons[name]=lucide[name].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')
}
const test=read(source+'synthetic.csv').split(/\r?\n/).filter(l=>l.startsWith('test,')).map(l=>l.split(',').slice(1).map(Number))
const body=read('src/base.html').replace('/*STYLE*/',()=>read('src/style.css')).replace('/*DATA*/',()=> 'const icons='+JSON.stringify(icons)+',model='+read(source+'model.json')+',testSet='+JSON.stringify(test)+';').replace('/*MAIN*/',()=>['data','charts','ui','pages','extra','events'].map(f=>read('src/'+f+'.js')).join('\n')).replace('LICENSE',()=>read('node_modules/lucide/LICENSE'))
new Function(body.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('Supernaturali/Прототип.html',body)


