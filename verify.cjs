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

// Reference checks use SI units and solve for the physical conditions separately.
const hardSet=bank.filter(x=>x.level==='hard');
check(hardSet.length===90&&new Set(hardSet.map(x=>x.series)).size===30,'model coverage');
check(bank.filter(x=>x.level==='easy').length===60,'warmups');
const round=(v,n=2)=>+v.toFixed(n);
for(let i=1;i<=3;i++){
 const d=i+1,k=i+2;
 const m=d*.05,t=20+10*d;
 const pGas=1e5*((1+i/10)**3)*280/300;
 const Qice=m*(2100*10+336000);
 const e=1.6e-19, U=200*d,r=.01*d,B=.2;
 const mass=e*B**2*r**2/(2*U);
 const exit=.1**2*(10*d)/(.02*4*1000);
 check(exit<.01,'particle must clear plates');
 const total=exit*(1+2*.15/.1);
 const v=Math.sqrt(2*10*.15*d*d/(1+1/2));
 const wedgeAccel=10*(.6-.5*.8)/(.8+.5*.6);
 const T=(10*d+4*d)/3;
 const answers={
  cycle:[round(100*(100*d)/(300*d+350*d+750*d)),100*d],
  limit:[1.5*(150*2*d-100*d)+100*d,300*2],
  divider:[(5*3/(5-3))/(6*2/(6-2)),d*50*2],
  springgas:[1.5*(200*(d+1)-100*d)+100+10000*.1**2/2,100+10000*.1/.01/1000],
  ice:[round((84000-Qice)/(4200*(.45+m)+210),1),Qice],
  steam:[round(1000*.5*4200*(t-20)/(2260000+4200*(100-t)),1),.5*4.2*(t-20)],
  vessel:[(.5*300/300)*1.5*d*100,3*d*100/(1+2*300/600)],
  dew:[(1e5-4000*k/10)*4/1000+4,.4*k],
  engine:[100*d*10*15/.8*3/1000,100*d*10*15/.8/1000],
  bubble:[round((pGas-1e5)/1e4),(1+i/10)**3],
  rod:[(.8*d/(.8*.5))**2*.2*10,2*d],
  loop:[1000*100*d*.002*(.5-Math.cos(2*Math.PI/3))/5,2],
  share:[.5*(2*4/6)*(6*d+1.5*d)**2,d],
  rails:[10*4*(d*(8+4)/(4+4))**2,Math.sqrt(2*8)],
  lens:[60*d-1/(1/(20*d)-1/(40*d)),(90*d-30*d)/2],
  ion:[mass/1e-27,Math.sqrt(2*e*U/mass)/1000],
  plate:[1000*total,1000*exit],
  osc:[Math.round(1000*Math.sqrt((4e-6*10*d)**2/(10e-6*.01))),4*d],
  lamp:[.7*(12*d/2)**2/6*60/(.3*4200),d],
  grating:[k-1,1000*1.5/Math.hypot(1.5,2)],
  wedge:[round(3*d*wedgeAccel),round(wedgeAccel)],
  pulley:[round(T),round(10-T/d)],
  loopball:[4*Math.sqrt(5*10*(d*d/50)),d],
  spring:[round(100*(Math.sqrt(.025**2+.01*d*d)-.025)),.5*4*d**2],
  cart:[round(v+v/2),round(v)],
  threshold:[(4*d-3*d)*1.5+3*d,.5],
  bounce:[round(100*(1-(100+(10*d/3)**2)/(100+(10*d)**2))),3],
  beam:[Math.round(((100+20*d)*.5*4-120*2)*100/(80-20)),60],
  pendulum:[round(.2*(10+10/(1-(100-10*d)/100))),10],
  recoil:[(10*d*.8*.9)*(2*10*d*.6/10),10*d*.8/10]
 };
 for(const [code,[ans,mid]] of Object.entries(answers)){
  const x=hardSet.find(item=>item.series===code&&item.version===i);
  check(x&&grade(x,ans)&&grade({a:x.check},mid)&&!grade({a:x.check},mid+1),code+' '+i);
  check(x.solution.split('|').length>=3&&x.step,code+' explanation');
 }
 const z=i+2;
 const simple={motion:z*1000/40,fall:2*z+10*2,force:8*z,orbit:60/z,energy:1e3*.5*200*(z*.01)**2,momentum:.1*(z+z),statics:1000*(1-.1*z),waves:340*z/2,gas:z*250,iso:z*(450/300-1),thermo:z*1e3,heat:round(z/330*1000),field:z**2,capacitor:12*z,current:120/z,magnet:z*.2*.5,optics:z*60/20,photon:z-1240/620,atom:238-z*4,measure:1000*(1+z/10)};
 for(const x of bank.filter(x=>x.level==='easy'&&x.version===i))check(grade(x,simple[x.key]),x.id);
}
console.log('Checked 90 hard answers, 90 checkpoints and 60 warmups');
