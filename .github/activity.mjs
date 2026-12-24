import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const api=(...args)=>JSON.parse(execFileSync('gh',['api',...args],{encoding:'utf8'}))
const {user}=api('graphql','-f','query=query {user(login:"Ali8183"){contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount weekday}}}}}}').data
const weeks=user.contributionsCollection.contributionCalendar.weeks
const publicRepos=api('users/Ali8183/repos?per_page=100','--paginate','--slurp').flat().filter(r=>!r.fork && !r.private)
const languages={}
for(const r of publicRepos)if(r.language)languages[r.language]=(languages[r.language]||0)+1
const top=Object.entries(languages).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([l,n])=>l+' '+n).join('   /   ').replaceAll('&','&amp;').replaceAll('<','&lt;')
let cells=[],total=0
for(const [x,w] of weeks.entries()){
 let days=[...w.contributionDays]
 if(x%2)days.reverse()
 for(const day of days){
 let y=day.weekday,n=day.contributionCount
 cells.push([x*16+14,y*16+14,n]);total+=n
 }}
const svg=(h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" width="880" height="'+h+'" viewBox="0 0 880 '+h+'"><rect width="880" height="'+h+'" rx="14" fill="#0e191d"/>'+body+'</svg>'
const fields=[[publicRepos.length,'Original public repos'],[publicRepos.reduce((s,r)=>s+r.stargazers_count,0),'Stars'],[api('users/Ali8183').followers,'Followers'],[total,'Calendar contributions']]
let stats=fields.map(([n,label],i)=>'<g transform="translate('+(24+i*215)+',0)"><text y="42" font-size="29" fill="#ff946f">'+n+'</text><text y="65" font-size="15" fill="#ecf4f3">'+label+'</text></g>').join('')
writeFileSync('assets/stats.svg',svg(118,'<g font-family="sans-serif">'+stats+'<text x="24" y="99" font-size="15" fill="#a7c5be">Primary languages by repository   ·   '+top+'</text></g>'))
let colors=['#25383a','#406361','#528987','#8bc3b4','#dbfff0']
let dots=cells.map(([x,y,n],i)=>{
 let fill=colors[n===0?0:n<=2?1:n<=5?2:n<=10?3:4],pos=((i+1)/(cells.length+3)).toFixed(5)
 return '<rect x="'+(x-6)+'" y="'+(y-6)+'" width="12" height="12" rx="3" fill="'+fill+'">'+(n?'<animate attributeName="fill" values="'+fill+';#25383a;'+fill+'" keyTimes="0;'+pos+';1" calcMode="discrete" dur="28s" repeatCount="indefinite"/>':'')+'</rect>'
}).join('')
let path='M-4 '+cells[0][1]+' '+cells.map(([x,y])=>'L'+x+' '+y).join(' ')+' L870 '+cells.at(-1)[1]
let body=''
for(let i=8;i>=0;i--)body+='<circle cx="0" r="'+(7-i*.39)+'" fill="'+(i?'#ff875e':'#ffe4ae')+'"><animateMotion path="'+path+'" begin="'+(i*.073)+'s" dur="28s" repeatCount="indefinite"/></circle>'
writeFileSync('assets/calendar.svg',svg(126,'<g transform="translate(20,1)">'+dots+body+'</g>'))

