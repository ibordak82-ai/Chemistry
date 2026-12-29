// Run with Node.js from the project root. No network or dependencies.
const fs=require('node:fs');
const source=['course','bank','art'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n');
const {course,bank,grade,graph}=Function(source+'\nreturn {course,bank,grade,graph}')();
function check(ok,why){if(!ok)throw Error(why)}
check(new Set(bank.map(x=>x.id)).size===bank.length,'duplicate ID');
for(const t of Object.values(course)){
 check(bank.filter(x=>x.key===t.key).length>=5,t.key);
 check(t.formulas.every(([f,desc])=>f&&desc),t.key+' formula');
}
for(const x of bank){
 check(course[x.key]&&x.hint&&x.solution.split('|').every(s=>s.length>6)&&x.q,x.id+' content');
 check(!/NaN|undefined/.test(JSON.stringify(x)),x.id+' rendering');
 if(x.graph)check(!graph(x.graph).includes('NaN'),x.id);
 if(x.n===21){check(grade(x,'')===null,x.id);continue}
 check(grade(x,x.a)&&!grade(x,'')&&!grade(x,'--'),x.id);
 if(x.opts)check(x.opts.length===5&&/^[1-5]{2,3}$/.test(x.a)&&new Set(x.a).size===x.a.length,x.id);
 if(x.labels)check(/^[123]{2}$/.test(x.a),x.id);
}
const selections=[
 ['245','12','134','13','13','22','12','135','15'],
 ['14','23','15','23','13','21','21','24','14'],
 ['235','12','124','13','14','22','12','35','34'],
 ['24','23','34','23','14','21','21','124','24'],
 ['135','12','245','13','24','22','12','345','12'],
 ['25','23','12','23','24','21','21','12','25']
];
for(let i=1;i<=6;i++){
 const list=bank.filter(x=>x.v===i);
 check(list.length===26&&list.reduce((p,x)=>p+x.points,0)===45,'exam '+i);
 const s=selections[i-1],a=i+1,b=i+2,odd=i%2;
 const key=[
 odd?a*b:10*b**2/2,odd?.2*b*10:(2*a)**2/a,odd?a*b*10:.2*b,odd?a*b/(2*a/2):10*b,
 s[0],s[1],odd?b:100*b/2000*100,odd?a*1e5*b*.001:100*b-120,s[2],s[3],
 odd?a*b*1e-3/(a*1e-6)/1000:b*a*(2/(2*b)),odd?.4*b*.5:b*.01/.01,
 odd?Math.round(1/(Math.round(10000/(a+2))/10000)):a*b,s[4],s[5],
 odd?20+b-11:800*b/2**3,s[6],s[7],[a*b,b*.5],s[8],null,
 odd?100*b*(16/2-4):b*a/Math.sqrt(5*a*a/5),odd?4200*(b*.1)*40/(1400*.8):Math.sqrt(4*b/b)*(2+b),
 [0,1500,180,28.3,3000,180,28.3][i],odd?((4*b/4)/2)**2*6:(b*(b*a))/(b+b*a),
 [0,.67,24,50,.83,49,100][i]];
 for(const [j,x] of list.entries())check(x.n===j+1&&(j===20||grade(x,key[j])),x.id+' expected '+key[j]);
}
for(const x of bank.filter(x=>String(x.v).startsWith('p'))){
 const n=+x.v.at(-1);
 check(grade(x,[n*n,12-n,500*n*n,2*n,15*n,n,200*n][+x.v[1]]),x.id);
}
console.log('OK:',bank.length,'tasks,',Object.keys(course).length,'topics, 6 exams');

for(const x of bank.filter(x=>String(x.v).startsWith('b'))){
 const n=+x.v.at(-1);
 const solutions={motion:n/.5,fall:n*.1,force:n/.5,orbit:120*n/60,energy:n*1000/20,momentum:.2*n,statics:10000*n/1000,waves:n*.1,gas:.25*n,iso:120*n/2,thermo:5*(20-n),heat:Math.round(n*100000/8400)/100,field:n/.02,capacitor:n*10**2/2,current:n*2*60,magnet:n*2**2/2,optics:90-n,photon:n*20,atom:-1-(-n),measure:n*10/20};
 check(grade(x,solutions[x.key])&&course[x.key].intro.start.length>60,x.id);
}
console.log('Beginner exercises OK');
