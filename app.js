'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const main=$('main'),modal=$('dialog'),topics=Object.values(course);
const storageKey='orbita-physics-v1';
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;');
const date=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return d.toLocaleDateString('sv-SE')};
const find=id=>bank.find(x=>x.id===id);
const rate=(a,b)=>b?Math.round(a/b*100)+'%':'—';
const word=n=>n%100>=11&&n%100<=14?'задач':n%10===1?'задача':[2,3,4].includes(n%10)?'задачи':'задач';
const link=(href,label,cl='btn')=>`<a class="${cl}" href="#${href}">${label}</a>`;
const action=(key,label,cl='ghost',title='')=>`<button type="button" class="${cl}" data-action="${key}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${label}</button>`;
const back=(href,title)=>link(href,icon('back',17)+title,'back');
const box=(ico,color)=>`<span class="box" style="--tone:${color}">${icon(ico,23)}</span>`;
const mark=(item)=>action('save/'+item.id,icon('save',21,S.saved.includes(item.id)),'plain '+(S.saved.includes(item.id)?'accent':''),S.saved.includes(item.id)?'Убрать из закладок':'В закладки');
let S={log:[],saved:[],read:[],goal:5,history:[]},timer,toastTimer,session=[],returnTo='practice',feedback=null,filter={level:'',section:'',number:'',state:'',key:'',query:''};
try{Object.assign(S,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{}
function toast(s){$('#toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3200)}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(S))}catch{toast('Браузер не сохраняет данные. Прогресс доступен до перезагрузки.')}}
function latest(id){return S.log.findLast(x=>x.id===id)}
function plan(){
 if(S.plan?.day===date())return S.plan;
 const key=S.prefer||topics.find(t=>!S.read.includes(t.key))?.key||topics[S.log.length%topics.length].key;
 const candidates=bank.filter(x=>x.key===key);
 // Сначала ошибки, затем новые задания. Чередуем разные условия.
 const rank=x=>latest(x.id)?.ok===false?0:latest(x.id)?2:1;
 const chosen=[];
 while(chosen.length<Math.min(S.goal,candidates.length)){
  const score=x=>rank(x)*100+chosen.filter(y=>y.title===x.title).length*10+(x.v.toString().startsWith("b")?-1:x.n>20?3:0);
  const next=candidates.filter(x=>!chosen.includes(x)).sort((a,b)=>score(a)-score(b))[0];
  chosen.push(next);
 }
 S.plan={key,day:date(),ids:chosen.map(x=>x.id),read:false};delete S.prefer;save();return S.plan;
}
function todayDone(id){return S.log.some(x=>x.id===id&&x.day===date()&&x.ok)}
function stats(){
 const solved=new Set(S.log.filter(x=>x.ok).map(x=>x.id)).size;
 let days=0,i=S.log.some(x=>x.day===date())?0:1;
 while(S.log.some(x=>x.day===date(-i))){days++;i++}
 return {solved,days,accuracy:rate(S.log.filter(x=>x.ok).length,S.log.length)};
}
function showModal(title,body){
 modal.innerHTML=`<div class="spread"><h2 id="modalTitle">${title}</h2>${action('close',icon('close'),'plain','Закрыть')}</div>${body}`;
 if(!modal.open)modal.showModal();
}
function settings(){
 const p=plan();
 showModal('План на сегодня',`<form id="settings"><label>Тема<select name="topic">${topics.map(t=>`<option value="${t.key}" ${t.key===p.key?'selected':''}>${t.name}</option>`).join('')}</select></label><label>Цель на день<select name="goal">${[3,5,10].map(n=>`<option value="${n}" ${n===S.goal?'selected':''}>${n} ${word(n)}</option>`).join('')}</select></label><p>Если задач по теме меньше, в план попадут все доступные. Результаты сохраняются в этом браузере.</p><button class="btn">Сохранить план</button></form>`);
}
function header(page){
 const nav=[['home','Главная','grid'],['practice','Практика','pen'],['theory','Теория','book'],['exams','Варианты','exam']];
 const active=({task:'practice',lesson:'theory',exam:'exams',result:'exams',stats:'home'})[page]||page;
 $('nav').innerHTML=nav.map(([key,title,ico])=>link(key,icon(ico,18)+title,active===key?'active':'')).join('');
 $('#tools').innerHTML=action('search',icon('search',21),'plain','Поиск по сайту')+link('saved',icon('save',21,page==='saved')+'<span class="sr">Закладки</span>','plain')+'<span class="divider"></span>'+action('settings',icon('settings',20),'round','Настроить план');
}
function sectionCards(){
 return `<div class="sectionGrid">${sections.slice(0,4).map((title,i)=>`<a href="#theory/${i}" style="--tone:${tone[i]}">${artwork(i)}<strong>${title}</strong><small>${topics.filter(x=>x.section===i).length} ${[1,3].includes(i)?"темы":"тем"} · ${bank.filter(x=>course[x.key].section===i).length} ${word(bank.filter(x=>course[x.key].section===i).length)}</small></a>`).join('')}</div>`;
}
function home(){
 const p=plan(),t=course[p.key],ids=p.ids,n=ids.length,k=Math.ceil(.6*n),done=ids.filter(todayDone).length,s=stats();
 const day=new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
 const row=(href,ico,color,title,subtitle,ok)=>link(href,box(ok?'check':ico,ok?'#56d9b0':color)+`<span class="grow"><strong>${title}</strong><small>${subtitle}</small></span>${icon(ok?'check':'right',18)}`,'row'+(ok?' done':''));
 const block=(a,z,ico,col,label)=>{const list=ids.slice(a,z),d=list.filter(todayDone).length;return row('daily/'+a,ico,col,label,`${d} из ${list.length} · ${list.length*3} мин`,d===list.length)};
 const go=!p.read?'lesson/'+p.key+'/day':done===n?'practice/'+p.key:'daily/'+(ids.findIndex(x=>!todayDone(x))<k?0:k);
 const finished=p.read&&done===n;
 main.innerHTML=`<section class="hero">
 <div class="eyebrow"><i></i>ЕГЭ 2027 <span>/</span> ФИЗИКА</div>
 <h1>${t.name}</h1>
 <div class="meta">${icon('book',17)}${sections[t.section]}<b></b>${icon('pen',16)}${n} ${word(n)}<b></b>${icon('clock',17)}${5+3*n} мин</div>
 ${link(go,(finished?'Ещё задачи':p.read||done?'Продолжить':'Начать занятие')+icon('next',19))}
 </section>
 <div class="dashboard">
 <section class="panel plan"><div class="spread"><h2>План на сегодня</h2>${action('settings',icon('calendar',17)+day,'date','Изменить план')}</div>
 ${row('lesson/'+p.key+'/day','book',tone[0],'Теория',t.name+' · 5 мин',p.read)}
 ${block(0,k,'pen',tone[2],'Практика')}
 ${block(k,n,'bolt',tone[3],'Мини-тест')}</section>
 <section class="panel"><div class="spread"><h2>Мой прогресс</h2>${link('stats','Статистика'+icon('right',16),'more')}</div>
 <div class="progress"><div class="ring" style="--pct:${100*done/n}%"><div><strong>${done}<em> / ${n}</em></strong><small>Цель дня</small></div></div>
 <div class="metrics">${[['target','Решено задач',s.solved,tone[0]],['chart','Точность',s.accuracy,tone[1]],['fire','Дней подряд',s.days,tone[3]]].map(([ic,label,val,c])=>`<div><span style="color:${c}">${icon(ic)}</span>${label}<strong>${val}</strong></div>`).join('')}</div></div>
 </section></div>
 <div class="spread sectionHead"><h2>Разделы физики</h2>${link('theory','Все темы'+icon('next',17),'more')}</div>${sectionCards()}`;
}
function searchRows(query){
 const match=s=>s.toLowerCase().includes(query.toLowerCase().trim());
 const list=topics.filter(t=>match([t.name,sections[t.section],t.formulas,t.idea,t.intro.start,t.intro.reason].join(' ')));
 const jobs=bank.filter(t=>match(t.title+' '+t.q));
 return list.map(t=>link('lesson/'+t.key,icon('book')+t.name,'row')).join('')+jobs.slice(0,20).map(t=>link('task/'+t.id,icon('pen')+'№ '+t.n+' · '+t.title+' · '+t.id,'row')).join('')||'<p>Ничего не найдено. Попробуй другое слово.</p>';
}
function theory(id){
 const formulas=id==='formulas';
 main.innerHTML=`<div class="spread"><h1>${formulas?'Формулы':'Теория'}</h1>${link(formulas?'theory':'theory/formulas',formulas?'Конспекты':'Все формулы','ghost')}</div>
 <div class="tabs">${link('theory','Все темы',!id?'selected':'')}${sections.map((s,i)=>link('theory/'+i,s,String(i)===id?'selected':'')).join('')}</div>
 ${sections.map((s,i)=>id&&!formulas&&String(i)!==id?'':`<section class="panel chapter"><h2 style="color:${tone[i]}">${s}</h2>${topics.filter(t=>t.section===i).map(t=>link('lesson/'+t.key,icon(S.read.includes(t.key)?'check':'book')+'<strong class="grow">'+t.name+'</strong>'+icon('right',17),'row')+(formulas?formulaList(t):'')).join('')}</section>`).join('')}`;
}
function formulaList(t){return `<div class="formulas">${t.formulas.map(([f,...desc])=>`<div><b>${f}</b><span>${desc.join(' — ')}</span></div>`).join('')}</div>`}
function lab(key){
 if(key==='motion')return `<div class="lab"><h3>Как скорость связана с путём?</h3><div id="plot"></div><label>Конечная скорость <input id="speed" type="range" min="3" max="18" value="10"></label><p id="labAnswer"></p></div>`;
 if(key==='current')return `<div class="lab"><h3>Два резистора по 6 Ом</h3><label>Соединение<select id="circuit"><option>Параллельное</option><option>Последовательное</option></select></label><label>Напряжение <input id="voltage" type="range" min="1" max="24" value="12"></label><p id="labAnswer"></p></div>`;
 return '';
}
function updateLab(){
 if($('#speed')){
 const v=+$('#speed').value;
 $('#plot').innerHTML=graph([2,v],4);
 $('#labAnswer').textContent=`При разгоне от 2 до ${v} м/с за 4 с ускорение равно ${num((v-2)/4)} м/с². Площадь под графиком даёт путь ${(v+2)*2} м.`;
 }else if($('#voltage')){
 const r=$('#circuit').selectedIndex?12:3,u=+$('#voltage').value;
 $('#labAnswer').textContent=`При U = ${u} В и R = ${r} Ом ток в общей части цепи I = U/R ≈ ${num(+(u/r).toFixed(2))} А.`;
 }
}
function lesson(key,day){
 const t=course[key];if(!t)return theory();
 main.innerHTML=`<article>${day?back('home','К плану'):back('theory/'+t.section,sections[t.section])}<h1>${t.name}</h1><h2>${t.intro.question}</h2><p>${t.intro.start}</p><p>${t.intro.reason}</p><h2>Как подойти к задаче</h2><p class="lead">${t.idea}</p><h2>Формулы</h2>${formulaList(t)}${lab(key)}<h2>Пример</h2><p>${t.example}</p><aside><b>Обрати внимание</b>${t.trap}</aside><div class="actions">${action('read/'+key+(day?'/day':''),'К практике'+icon('next'),'btn')}${action('read/'+key+'/only',S.read.includes(key)?'Прочитано ✓':'Отметить прочитанным')}</div></article>`;
 updateLab();
}
function options(values,current){
 return values.map(([value,label])=>`<option value="${value}" ${String(value)===current?'selected':''}>${label}</option>`).join('');
}
function filtered(){
 return bank.filter(x=>(!filter.level||x.level===filter.level||filter.level==='easy'&&String(x.v).startsWith('b'))&&(!filter.section||course[x.key].section===+filter.section)&&(!filter.key||x.key===filter.key)&&(!filter.number||x.n===+filter.number)&&(!filter.state||(filter.state==='basic'?String(x.v).startsWith('b'):filter.state==='new'?!latest(x.id):latest(x.id)?.ok===(filter.state==='ok')))&&(!filter.query||(x.q+' '+x.title+' '+course[x.key].name).toLowerCase().includes(filter.query.trim().toLowerCase())));
}
function subtitle(x){
 if(x.level)return (x.level==='hard'?'Сложная':'Лёгкая')+' · '+x.version;
 return typeof x.v==='number'?'Вариант '+x.v:x.v.startsWith('b')?'С нуля · '+(+x.v.slice(-1)-2):'Практика '+x.v.slice(-1);
}
function taskRows(list){
 return list.map(x=>`<div class="taskrow">${link('task/'+x.id,`<span class="number">№ ${x.n}</span><span class="grow"><strong>${x.title}</strong><small>${course[x.key].name} · ${subtitle(x)}${latest(x.id)?latest(x.id).ok?' · ✓ Верно':' · Повторить':''}</small></span>`,'row')}${mark(x)}</div>`).join('')||'<p>Здесь пока нет заданий.</p>';
}
function listRefresh(){
 const list=filtered().sort((a,b)=>(b.level==='hard'&&b.version===1)-(a.level==='hard'&&a.version===1));session=list.map(x=>x.id);
 $('#list').innerHTML=`<div class="spread"><h3>${list.length} ${word(list.length)}</h3>${list.length?action('random','Случайная задача','more'):''}</div>${taskRows(list)}`;
}
function practice(key){
 returnTo='practice'+(key?'/'+key:'');
 if(key!==filter.key && (key||filter.key))filter={level:'',section:'',number:'',state:'',query:'',key:key||''};
 const select=(name,label,opts)=>`<select aria-label="${label}" data-filter="${name}"><option value="">${label}</option>${options(opts,filter[name])}</select>`;
 main.innerHTML=`<h1>Практика</h1>
 <div class="training"><div>${box('bolt',tone[0])}<div><h3>Три задачи второй части</h3><small>№ 24, 25 и 26 · промежуточная проверка и разборы</small></div></div>${S.trio?link('trio','Моя тройка'+icon('next',17)):action('newtrio','Собрать тройку'+icon('next',17),'btn')}</div>
 <div class="levels">${[['','Все уровни'],['easy','Лёгкие'],['hard','Сложные']].map(([v,label])=>action('level/'+v,label,filter.level===v?'chosen':'')).join('')}</div>
 <div class="filters"><input placeholder="Поиск по задачам" aria-label="Поиск по задачам" id="query" value="${esc(filter.query)}">
 ${select('section','Все разделы',sections.map((s,i)=>[i,s]))}
 ${select('number','Все номера',points.map((_,i)=>[i+1,'№ '+(i+1)]))}
 ${select('state','Все задачи',[['basic','С нуля'],['new','Новые'],['wrong','С ошибками'],['ok','Решённые']])}
 ${action('clear','Сбросить','more')}</div>${key?link('practice',course[key].name+icon('close',15),'ghost'):''}
 <section id="list" class="panel"></section>`;
 listRefresh();
}
function inputs(item,draft){
 const {a,opts,labels,u}=item;
 if(opts)return `<div class="choices">${opts.map((s,i)=>`<label><input type="checkbox" name="opt" value="${i+1}" ${String(draft||'').includes(i+1)?'checked':''}><span>${i+1}. ${s}</span></label>`).join('')}</div>`;
 if(labels)return labels.map((s,i)=>`<label>${s}<select name="match"><option value="">Выбрать</option>${options(changes.map((x,j)=>[j+1,x]),draft?.[i])}</select></label>`).join('');
 if(a===null)return '<label>Твоё объяснение<textarea name="answer" rows="5" placeholder="Какие законы применимы и что из них следует?">'+esc(draft)+'</textarea></label>';
 return `<div class="response">${(Array.isArray(a)?[0,1]:[0]).map(i=>`${i?' ± ':''}<input name="answer" aria-label="${i?'Погрешность':'Ответ'}" placeholder="${i?'Погрешность':'Ответ'}" inputmode="decimal" autocomplete="off" value="${esc(Array.isArray(draft)?draft[i]:draft)}">`).join('')} ${u}</div>`;
}
function getValue(x){
 if(x.opts)return $$('[name=opt]:checked').map(e=>e.value).join('');
 if(x.labels)return $$('[name=match]').map(e=>e.value||'_').join('');
 const arr=$$('[name=answer]').map(e=>e.value.trim());
 return Array.isArray(x.a)?arr:arr[0];
}
function hasAnswer(x,value){
 return Array.isArray(value)?value.every(Boolean):!!value&&(!x.labels||!value.includes('_'));
}
function solution(x){
 const a=x.labels?[...x.a].map((n,i)=>x.labels[i]+' — '+changes[n-1].toLowerCase()).join(', '):Array.isArray(x.a)?x.a.map(num).join(' ± '):x.a;
 return `<div class="solution"><h3>Разбор</h3><ol>${x.solution.split('|').map(s=>`<li>${s}</li>`).join('')}</ol>${a!==null?`<strong>Ответ &nbsp; ${a} ${x.u}</strong>`:''}${x.n>=21?'<p>Для самопроверки сверь каждый шаг, обоснование законов и единицы. Совпадение числа ещё не означает полный балл.</p>':''}</div>`;
}
function taskPage(id,mode){
 const x=find(id);if(!x)return home();
 const e=mode==='exam'?S.exam:null;
 if(mode==='exam'&&(!e||e.v!==x.v))return exams();
 if(e){e.index=x.n;save()}
 const daily=mode==='day'||mode==='quiz';
 const quiz=mode==='quiz';
 const trio=mode==='trio'&&S.trio?.ids.includes(id);
 const sequence=trio?S.trio.ids:session;
 const pos=sequence.indexOf(x.id),next=sequence[pos+1];
 const f=feedback?.id===id?feedback:null;
 const draft=e?e.answers[id]:f?.value??S.notes?.[id]?.answer;
 const nav=trio?back('trio','Моя тройка · '+(pos+1)+' из 3'):e?examNav(e):back(daily?'home':returnTo,daily?'К плану':returnTo==='saved'?'Закладки':'К задачам');
 const panel=`<div class="spread"><div class="eyebrow">№ ${x.n} <span>/</span> ${course[x.key].name}</div>${mark(x)}</div><h2>${x.title}</h2><p class="lead">${x.q}</p>${x.graph?graph(x.graph):''}${drawing(x)}`;
 main.innerHTML=`<article>${nav}${daily?`<p>${quiz?'Мини-тест':'Практика'} · ${pos+1} из ${session.length}</p>`:''}
 <section class="panel problem">${panel}
 ${x.step&&!f&&!quiz?checkpoint(x):''}<form id="answerForm" data-id="${id}" data-mode="${mode||''}">
 <fieldset ${f?'disabled':''}>${inputs(x,draft)}
 ${x.n>21?`<label>Ход решения<textarea name="work" rows="3" placeholder="Запиши законы, расчёты и обоснование">${esc(e?.work[id]??f?.work??S.notes?.[id]?.work)}</textarea></label>`:''}</fieldset>
 ${f?'':`<div class="actions"><button class="btn">${e?x.n===26?'Завершить':'Дальше':x.a===null?'Сверить решение':'Проверить'}${icon('next',18)}</button>${e?action('finish','Сдать вариант'):quiz?'':action('reveal','Показать решение','more')}</div>`}
 </form>
 ${!e&&!quiz&&!f?`<details><summary>${icon('bulb',18)}Подсказка</summary><p>${x.hint}</p>${link('lesson/'+x.key,'Открыть конспект','more')}</details>`:''}
 ${f?`<div role="status" class="feedback ${f.ok===false?'bad':''}">${f.show?'Решение открыто':f.ok===null?'Сравни свой ответ с разбором':f.ok?x.n>21?'Число верное':'Верно!':'Пока неверно'}</div>
 ${f.ok===false&&!f.show?`<p>${x.hint}</p><div class="actions">${action('retry','Попробовать ещё','btn')}${action('reveal','Разбор','more')}</div>`:solution(x)}
 <div class="actions">${f.ok===null?action('self/yes','Объяснил верно','btn')+action('self/no','Нужно повторить'):`${next&&pos!==-1?link('task/'+next+(mode?'/'+mode:''),'Дальше'+icon('next',18),'btn'):link(trio?'trio':daily?'home':returnTo,trio?'Итоги тройки':daily?'Вернуться к плану':'К списку','btn')}${action('retry','Решить заново','more')}`}</div>`:''}</section></article>`;
 if(e)startClock();
}
function record(x,ok){
 S.log.push({id:x.id,ok,day:date()});save();
}
function checkAnswer(show=false){
 const form=$('#answerForm'),{id,mode}=form.dataset,x=find(id),value=getValue(x);
 if(!show&&!hasAnswer(x,value))return toast('Сначала заполни ответ');
 if(!show&&x.a!==null&&!x.opts&&!x.labels&&[value].flat().some(n=>!/^[-+−]?(?:\d+[.,]?\d*|[.,]\d+)$/.test(n)))return toast('Введи число без единиц измерения');
 const ok=show?false:grade(x,value);
 if(mode==='trio'&&S.trio?.ids.includes(id)&&!feedback)S.trio.results[id]=ok;
 if(ok&&S.notes)delete S.notes[id];
 if(!feedback&&ok!==null)record(x,ok);
 feedback={id,ok,value,show,work:$('[name=work]')?.value};
 taskPage(id,mode);$('.feedback').scrollIntoView({block:'nearest'});
}
function exams(){
 main.innerHTML=`<h1>Пробные варианты</h1><p class="lead">26 заданий · 3 ч 55 мин. Время идёт и после закрытия страницы. Ответы сохраняются автоматически.</p>
 ${S.exam?`<section class="panel chapter"><h2>Начат вариант ${S.exam.v}</h2><div class="actions">${link('exam','Продолжить')}${action('finish','Завершить')}</div></section>`:''}
 <div class="variants">${Array.from({length:6},(_,i)=>`<section class="panel"><div class="spread">${box('exam',tone[i%4])}<small>26 заданий</small></div><h2>Вариант ${i+1}</h2>${S.exam?S.exam.v===i+1?link('exam','Продолжить','more'):'<small>Заверши текущий вариант</small>':action('start/'+(i+1),'Начать'+icon('next',18),'more')}</section>`).join('')}</div><h2>Результаты</h2>${S.history.map((e,i)=>link('result/'+i,'Вариант '+e.v+' · '+e.day+icon('right'),'row')).join('')||'<p>Здесь появятся завершённые варианты.</p>'}${link('about','Как устроен экзамен','more')}`;
}
function examNav(e){
 return `<div class="spread">${back('exams','Вариант '+e.v)}<strong id="time"></strong></div><div class="nums">${bank.filter(x=>x.v===e.v).map(x=>link('task/'+x.id+'/exam',x.n,x.n===e.index?'selected':hasAnswer(x,e.answers[x.id])?'answered':'')).join('')}</div>`;
}
function startClock(){
 clearInterval(timer);
 const tick=()=>{
 if(!S.exam)return;
 const left=Math.max(0,Math.ceil((S.exam.end-Date.now())/1000));
 if(!left){finish();return}
 if($('#time'))$('#time').textContent=[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(x=>String(x).padStart(2,'0')).join(':');
 };
 timer=setInterval(tick,1000);tick();
}
function finish(){
 const e=S.exam;if(!e)return;
 clearInterval(timer);modal.close();
 for(const x of bank.filter(x=>x.v===e.v&&x.a!==null)){
 if(hasAnswer(x,e.answers[x.id]))S.log.push({id:x.id,day:date(),ok:grade(x,e.answers[x.id])});
 }
 e.day=date();S.history.unshift(e);S.exam=null;save();go('result/0');
}
function result(i){
 const e=S.history[i];if(!e)return exams();
 const list=bank.filter(x=>x.v===e.v),ok=x=>grade(x,e.answers[x.id]);
 main.innerHTML=`<article>${back('exams','К вариантам')}<h1>Вариант ${e.v}</h1><p class="lead">Часть 1 · полностью верно ${list.filter(x=>x.n<=20&&ok(x)).length} из 20. Часть 2 · сверь развёрнутые решения по шагам. Здесь нет перевода в экзаменационные баллы.</p>
 ${list.map(x=>`<details><summary>№ ${x.n} · ${x.title}<span class="${ok(x)?'good':''}">${!hasAnswer(x,e.answers[x.id])?'Пропуск':x.a===null?'Самопроверка':ok(x)?x.n>21?'Число верно':'Верно':'Ошибка'}</span></summary><p>${x.q}</p>${x.graph?graph(x.graph):''}${x.opts?'<ol>'+x.opts.map(s=>'<li>'+s+'</li>').join('')+'</ol>':''}${x.labels?'<p>'+x.labels.join(', ')+' · 1 — увеличение, 2 — уменьшение, 3 — без изменений</p>':''}<p>Твой ответ — ${esc([e.answers[x.id]].flat().join(' ± ')||'—')}</p><p>${esc(e.work[x.id])}</p>${solution(x)}</details>`).join('')}</article>`;
}
function statistics(){
 const s=stats(),errors=bank.filter(x=>latest(x.id)?.ok===false);
 returnTo='stats';session=errors.map(x=>x.id);
 main.innerHTML=`${back('home','К плану')}<h1>Статистика</h1><p>Верно решено разных задач — ${s.solved}. Доля верных попыток — ${s.accuracy}. Дней подряд — ${s.days}. Открытие решения до ответа считается неудачной попыткой.</p>
 <section class="panel chapter"><h2>Прогресс по разделам</h2>${sections.map((title,i)=>{
 const list=bank.filter(x=>course[x.key].section===i);
 const n=list.filter(x=>S.log.some(y=>y.id===x.id&&y.ok)).length;
 return `<div class="stat"><div class="spread">${title}<small>${n} из ${list.length}</small></div><progress style="accent-color:${tone[i]}" max="${list.length}" value="${n}"></progress></div>`}).join('')}</section>
 <h2>Работа над ошибками</h2>${taskRows(errors)}`;
}
function about(){
 main.innerHTML=`<article>${back('home','На главную')}<h1>ЕГЭ по физике</h1><p class="lead">В модели 2027 года 26 заданий. На работу отводится 235 минут. Максимум — 45 первичных баллов.</p>
 <h2>Как решать вариант</h2><p>В заданиях 1–20 требуется краткий ответ. В «Орбите» несколько вариантов можно отметить мышью. В бланк ЕГЭ нужно перенести цифры по инструкции к заданию.</p><p>В части 2 нужны пояснения. В № 21 объясни явление, в № 22–25 выпиши законы, преобразования и ответ с единицами. В № 26 отдельно обоснуй выбор физической модели и законов.</p>
 <h2>О материалах</h2><p>Здесь ${bank.length} авторских упражнений, включая числовые вариации одних и тех же моделей. Они составлены для тренировки по типам экзаменационных задач. Это независимый проект. Автопроверка учитывает полное совпадение ответа, без частичных баллов. Развёрнутые решения проверяй самостоятельно.</p>
 <h2>Сложные задачи</h2><p>Серия № 24–26 включает 30 авторских моделей по три версии. Ориентиры — открытые варианты 2024 и 2025 годов. Номер означает тип задания. В тренировке можно проверить один промежуточный шаг и вернуться к черновику. В пробных вариантах этих подсказок нет.</p><h2>Материалы ФИПИ</h2>
 <a class="row" href="https://fipi.ru/ege/demoversii-specifikacii-kodifikatory/" target="_blank" rel="noopener">Демоверсии, спецификации и кодификаторы ↗</a>
 <a class="row" href="https://fipi.ru/ege/otkrytyy-bank-zadaniy-ege/otkrytyye-varianty-kim-ege" target="_blank" rel="noopener">Открытые варианты прошлых лет ↗</a>
 <a class="row" href="https://doc.fipi.ru/navigator-podgotovki/navigator-ege/MR_fizika_ege_2026.pdf" target="_blank" rel="noopener">Рекомендации по подготовке, 2026 ↗</a>
 <a class="row" href="https://fipi.ru/ege/otkrytyy-bank-zadaniy-ege" target="_blank" rel="noopener">Открытый банк заданий ↗</a>
 <p>План, закладки и ответы хранятся только в этом браузере. Очистка данных сайта удалит прогресс. Во время пробника таймер не останавливается, а разделы с подсказками остаются доступны для самостоятельной подготовки.</p></article>`;
}
function go(path){if(location.hash==='#'+path)render();else location.hash=path}
function render(){
 modal.close();feedback=null;
 if(S.exam&&Date.now()>=S.exam.end){finish();return}
 const [page='home',id,mode]=(location.hash.slice(1)||'home').split('/');
 header(page);
 if(page==='daily'){
 const ids=plan().ids,k=Math.ceil(ids.length*.6);
 session=+id?ids.slice(k):ids.slice(0,k);
 const start=session.find(x=>!todayDone(x))||session[0];
 return location.replace('#task/'+start+'/'+(+id?'quiz':'day'));
 }
 if(page==='exam'&&S.exam)return location.replace('#task/'+S.exam.v+'-'+S.exam.index+'/exam');
 switch(page){
 case 'trio':trioPage();break;
 case 'practice':practice(Object.hasOwn(course,id)?id:'');break;
 case 'theory':theory(id);break;
 case 'lesson':lesson(Object.hasOwn(course,id)?id:'',mode==='day');break;
 case 'stats':statistics();break;
 case 'saved':returnTo='saved';session=S.saved.filter(find);main.innerHTML='<h1>Закладки</h1>'+(session.length?taskRows(session.map(find)):'<p>Нажми на значок закладки рядом с задачей, чтобы вернуться к ней позже.</p>'+link('practice','К практике'));break;
 case 'task':
 if(mode==='day'||mode==='quiz'){const ids=plan().ids,k=Math.ceil(ids.length*.6);session=mode==='day'?ids.slice(0,k):ids.slice(k)}
 taskPage(id,['day','quiz','exam','trio'].includes(mode)?mode:'');break;
 case 'exam':case 'exams':exams();break;
 case 'result':result(Number(id));break;
 case 'about':about();break;
 default:home();
 }
 if(S.exam)startClock();window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
 const el=event.target.closest('[data-action]');
 if(!el){if(event.target.closest('dialog a'))modal.close();return}
 const [act,id,mode]=el.dataset.action.split('/');
 switch(act){
 case 'level':
 filter.level=id;
 if(id==='hard'&&filter.state==='basic'){filter.state='';$('[data-filter=state]').value=''}
 $$('.levels button').forEach(b=>b.classList.toggle('chosen',b===el));listRefresh();break;
 case 'newtrio':newTrio();break;
 case 'settings':return settings();
 case 'search':showModal('Поиск','<input type="search" placeholder="Тема, формула или задача" aria-label="Поиск" id="global"><div id="results">'+searchRows('')+'</div>');$('#global').focus();break;
 case 'close':modal.close();break;
 case 'save':
 S.saved=S.saved.includes(id)?S.saved.filter(x=>x!==id):[...S.saved,id];save();
 if(location.hash==='#saved')render();else el.outerHTML=mark(find(id));
 toast(S.saved.includes(id)?'Задача в закладках':'Закладка удалена');break;
 case 'read':
 if(!S.read.includes(id))S.read.push(id);if(plan().key===id)S.plan.read=true;save();
 if(mode==='only'){el.textContent='Прочитано ✓';toast('Тема отмечена');return}
 go(mode==='day'?'daily/0':'practice/'+id);break;
 case 'clear':filter={level:'',section:'',number:'',state:'',key:'',query:''};go('practice');break;
 case 'random':go('task/'+session[Math.floor(Math.random()*session.length)]);break;
 case 'retry':if(S.notes){delete S.notes[$('#answerForm').dataset.id];save()}render();break;
 case 'reveal':checkAnswer(true);break;
 case 'self':record(find(feedback.id),id==='yes');feedback.ok=id==='yes';feedback.show=true;taskPage(feedback.id,$('#answerForm').dataset.mode);toast('Результат сохранён');break;
 case 'start':S.exam={v:+id,index:1,end:Date.now()+235*60000,answers:{},work:{}};save();go('exam');break;
 case 'finish':
 const count=bank.filter(x=>x.v===S.exam.v&&hasAnswer(x,S.exam.answers[x.id])).length;
 showModal('Сдать вариант?',`<p>Заполнено ${count} из 26. После сдачи ответы изменить нельзя.</p><div class="actions">${action('confirm','Сдать','btn')}${action('close','Продолжить')}</div>`);break;
 case 'confirm':finish();break;
 }
});
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.id==='global')$('#results').innerHTML=searchRows(el.value);
 if(el.id==='query'){filter.query=el.value;listRefresh()}
 if(el.closest('.lab'))updateLab();
 const form=el.closest('#answerForm');
 if(form&&find(form.dataset.id)?.step){
 S.notes??={};S.notes[form.dataset.id]={answer:getValue(find(form.dataset.id)),work:$('[name=work]')?.value||''};save();
 }
 if(form?.dataset.mode==='exam'&&S.exam){
 const id=form.dataset.id;S.exam.answers[id]=getValue(find(id));S.exam.work[id]=$('[name=work]')?.value||'';save();
 }
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.dataset.filter){
 filter[el.dataset.filter]=el.value;
 if(filter.state==='basic'&&filter.level==='hard'){filter.level='easy';$$('.levels button').forEach(b=>b.classList.toggle('chosen',b.dataset.action==='level/easy'))}
 if(el.dataset.filter==='section'&&filter.key){filter.key='';go('practice')}else listRefresh();
 }
});
document.addEventListener('submit',event=>{
 event.preventDefault();
 const form=event.target;
 if(form.id==='stepForm'){
 const x=find(form.dataset.id),val=form.elements.mid.value;
 const correct=grade({a:x.check},val);
 const response=$('#stepFeedback');
 response.className=correct?'good':'bad';
 response.textContent=correct?'Верно. Продолжай с этим результатом.':'Проверь единицы и ход решения. '+x.hint;
 return;
 }
 if(form.id==='settings'){
 const key=form.elements.topic.value,goal=+form.elements.goal.value,old=plan();
 if(key!==old.key||goal!==S.goal){
 S.prefer=key;S.goal=goal;S.plan=null;const updated=plan();
 if(old.key===key){updated.read=old.read;updated.ids=[...new Set([...old.ids,...updated.ids])].slice(0,goal)}
 save();
 }
 go('home');return;
 }
 if(form.id==='answerForm'){
 if(form.dataset.mode==='exam'){
 if(S.exam.index===26)return $('[data-action=finish]').click();
 go('task/'+S.exam.v+'-'+(S.exam.index+1)+'/exam');
 }else checkAnswer();
 }
});


function newTrio(){
 const ids=[24,25,26].map(n=>{
  const pool=bank.filter(x=>x.level==='hard'&&x.n===n&&!S.trio?.ids.some(id=>find(id).series===x.series));
  const fresh=pool.filter(x=>!latest(x.id));
  const choices=fresh.length?fresh:pool;
  return choices[Math.floor(Math.random()*choices.length)].id;
 });
 S.trio={ids,results:{}};save();go('trio');
}
function trioPage(){
 if(!S.trio)return practice('');
 const {ids,results}=S.trio;
 const count=ids.filter(id=>results[id]).length;
 main.innerHTML=`<article>${back('practice','К практике')}<h1>Моя тройка</h1>
 <p>Три разных сюжета второй части. Сначала составь уравнения в черновике, затем проверь число и сравни обоснование с разбором.</p>
 <section class="panel chapter"><div class="spread"><h2>Верно · ${count} из 3</h2>${icon('target',24)}</div>
 ${ids.map(id=>{const x=find(id);return link('task/'+id+'/trio',`<span class="number">№ ${x.n}</span><span class="grow"><strong>${x.title}</strong><small>${course[x.key].name} · ${results[id]?'Верно':results[id]===false?'Повторить':S.notes?.[id]?'Есть черновик':'Приступить'}</small></span>${icon(results[id]?'check':'right')}`,'row')}).join('')}</section>
 ${action('newtrio','Собрать другую тройку'+icon('refresh',17),'ghost')}
 <p>Новый набор заменит этот. Все попытки останутся в статистике, а черновики — в своих задачах на этом устройстве.</p></article>`;
}
function checkpoint(x){
 return `<details class="checkpoint"><summary>${icon('target')} Проверить промежуточный шаг</summary>
 <form id="stepForm" data-id="${x.id}"><label>${x.step}<input required inputmode="decimal" name="mid" placeholder="Промежуточный результат"></label>
 <button class="ghost">Проверить шаг</button><p id="stepFeedback" aria-live="polite"></p></form>
 <small>Это не влияет на статистику. Черновик основного решения сохраняется автоматически.</small></details>`;
}
function drawing(x){
 if(!x.step)return '';
 const d=x.version+1;
 const diagrams={
 cycle:`<path d="M55 25V177H353M50 32l5-8 5 8M346 172l8 5-8 5" stroke="#aaa"/>
 <path d="M142 143V75L284 41Z" fill="#b398ff22" stroke="#b398ff" stroke-width="2"/>
 <path d="M136 115l6-10 6 10M203 53l12 4-9 8M211 86l-4 11 11-1" stroke="#70dfcd"/>
 <g><text x="21" y="19">p, кПа</text><text x="326" y="198">V, л</text><text x="118" y="150">A</text><text x="124" y="68">B</text><text x="288" y="37">C</text>
 ${[1,3,4].map(n=>`<text x="17" y="${182-34*n}">${100*n}</text>`).join('')}<text x="138" y="196">${d}</text><text x="280" y="196">${2*d}</text></g>`,
 wedge:`<path d="M15 165H365M65 154L245 19V154Z" stroke="#b398ff" fill="#b398ff20"/>
 <g transform="translate(146 93) rotate(-36.87)"><rect x="-32" y="-39" width="64" height="39" rx="3" fill="#64dfc350" stroke="#64dfc3"/><text x="-7" y="-14">m</text><path d="M-42 -17h-40l8-6m-8 6 8 6" stroke="#64dfc3"/></g>
 <text x="175" y="134">M</text><text x="103" y="148">α</text><text x="32" y="89">v отн.</text>`,
 plate:`<path d="M50 32H170M50 152H170M350 15V195" stroke="#b398ff" stroke-width="5"/><path d="M14 92H350" stroke="#aaa" stroke-dasharray="5 4"/>
 <path d="M14 92H50Q110 92 170 ${92+6*d}L350 ${92+24*d}" stroke="#64dfc3" stroke-width="2"/>
 <text x="78" y="21">10 см</text><text x="239" y="21">15 см</text><text x="32" y="197">Один из возможных знаков заряда</text>`,
 beam:`<path d="M30 32V119M30 78H325" stroke="#b398ff" stroke-width="6"/><path d="M325 78L204 8M140 80V143" stroke="#ddd"/><path d="M86 118H194V186H86Z" fill="#659ddd33" stroke="#659ddd"/><rect x="120" y="141" width="40" height="30" stroke="#64dfc3"/><text x="256" y="70">30°</text><text x="75" y="103">x</text><text x="211" y="111">4 м</text>`,
 loopball:`<circle cx="237" cy="96" r="80" stroke="#b398ff" stroke-width="3"/><path d="M22 176H237M237 96h80" stroke="#b398ff"/><circle cx="57" cy="163" r="7" fill="#64dfc3"/><path d="M73 163h34l-8-6m8 6-8 6" stroke="#64dfc3"/><rect x="140" y="149" width="42" height="26" stroke="#ccc"/><text x="266" y="88">R</text><text x="42" y="140">v₀</text>`
 };
 const art=diagrams[x.series];
 return art?`<svg role="img" aria-label="Схема к задаче «${x.title}»" viewBox="0 0 380 208" class="graph sketch" fill="none">${art}</svg>`:'';
}
window.addEventListener('hashchange',render);render();
