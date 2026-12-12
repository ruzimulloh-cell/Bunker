'use strict';
const KEY='bunker2077',$=s=>document.querySelector(s),rnd=n=>Math.random()*n|0,pick=a=>a[rnd(a.length)],cl=v=>Math.max(0,Math.min(100,v));
const RN={food:'🍲 Еда',water:'💧 Вода',o2:'🫁 Кислород',mat:'🔩 Металл',med:'💊 Медикам.',sci:'🔬 Наука'};
// название, значок, цвет, цена, продукт, выпуск, энергия, нужная технология
const R={
living:['Жилой отсек','🛏','#8a7f66',20,null,0,-1],power:['Электростанция','⚡','#f2a93b',35,null,0,12],
farm:['Гидропоника','🌱','#7fae6b',30,'food',6,-3],water:['Очиститель воды','💧','#4e9bb5',30,'water',6,-2],
o2:['Кислородная станция','🫁','#9cc9c4',30,'o2',7,-2],workshop:['Мастерская','🔧','#a9744f',35,'mat',4,-2],
kitchen:['Кухня','🍳','#c99a62',25,'food',2,-1],med:['Медблок','➕','#d8d5cb',40,'med',1,-2],
lab:['Лаборатория','🔬','#8d86c9',45,'sci',3,-3],store:['Склад','📦','#6d7c80',25,null,0,0],
rec:['Комната отдыха','🎲','#c4778a',30,null,0,-1],radio:['Радиостанция','📡','#5f8f8a',40,null,0,-2],
defense:['Турели','🛡','#c4552d',45,null,0,-2],hangar:['Ангар роботов','🤖','#7890a8',80,'mat',5,-4,'Робототехника']};
const TECH={'Медицина':'меньше болезней','Энергетика':'+25% энергии','Генетика':'здоровье жителей','Робототехника':'ангар и автоматы','Сельское хозяйство':'+25% еды','Переработка':'+25% металла','Защита от радиации':'меньше радиации','Автоматизация':'работа без людей','Искусственный интеллект':'меньше износа, больше науки'};
const JOBS={farm:'агроном',power:'энергетик',water:'гидротехник',o2:'химик',workshop:'механик',med:'врач',lab:'учёный',kitchen:'повар',radio:'радист',defense:'охранник'};
const T=k=>S.tech[k]||0;
let S,tab='base',sel=null,auto=0,timer;

function person(){const f=rnd(2),job=pick(Object.keys(JOBS));return{id:S.nid++,f,name:pick(f?['Алия','Вера','Дана','Мира','Ольга','Сауле','Инна']:['Арман','Борис','Даурен','Игорь','Лев','Марат','Тимур'])+' '+pick('АБДКМНС'.split(''))+'.',age:18+rnd(40),job,trait:pick(['упрямство','доброта','осторожность','вспыльчивость','оптимизм','замкнутость']),bio:pick(['Потерял(а) семью в первые дни.','Пришёл(ла) пешком из мёртвого города.','Помнит небо и много о нём говорит.','Скрывает, где служил(а) до катастрофы.','Вырос(ла) уже под землёй.']),hp:90,mood:70,tired:10,sick:0,skill:1,room:null,rel:[]}}
function fresh(){S={v:1,day:1,nid:1,res:{food:60,water:60,o2:60,mat:120,med:10,sci:0},rooms:Array(24).fill(null),people:[],tech:{},map:Array(25).fill(0),exp:[],log:['Гермодверь закрыта. Вы — новый смотритель.'],ch:0,trust:0,rad:10,temp:20,ev:null,over:0,pow:0};
['power','farm','water','o2','living'].forEach((t,i)=>S.rooms[[5,6,9,10,13][i]]={t,l:1,w:100});
for(let i=0;i<5;i++){const p=person();p.job=['power','farm','water','o2','med'][i];S.people.push(p)}S.map[12]=2;assign()}
function assign(){const n={};S.people.forEach(p=>{p.room=null;if(S.exp.some(e=>e.p==p.id)||p.sick)return;
let best=-1,sc=-1e9;S.rooms.forEach((r,i)=>{if(!r||!JOBS[r.t]&&r.t!='hangar'||(n[i]||0)>=2)return;const s=(r.t==p.job?10:0)-(n[i]||0)*8;if(s>sc){sc=s;best=i}});
if(best>=0){p.room=best;n[best]=(n[best]||0)+1}})}
const count=t=>S.rooms.reduce((a,r)=>a+(r&&r.t==t&&r.w>0?r.l:0),0);
const cap=()=>100+count('store')*100,beds=()=>4+count('living')*4;
const log=m=>{S.log.unshift(`День ${S.day}. ${m}`);S.log.length=Math.min(S.log.length,30)};
function add(o){for(const k in o)S.res[k]=Math.max(0,Math.min(k=='sci'?9999:cap(),S.res[k]+o[k]))}

// сюжет: [условие, текст, [[ответ, эффект, итог]]]
const STORY=[
[()=>S.day>=3,'Глава 1. Стук в дверь. Снаружи женщина с ребёнком. Дозиметр у двери трещит.',[['Впустить',()=>{S.people.push(person(),person());S.trust+=2;S.rad+=12},'Они внутри. Фон в шлюзе вырос.'],['Дать припасы и отправить дальше',()=>{add({food:-15,water:-15});S.trust--},'Шаги стихли в пыли.']]],
[()=>S.day>=15&&count('radio'),'Глава 2. Голос в эфире. Убежище «Арай» просит лекарства и обещает чертежи.',[['Отправить 8 медикаментов',()=>{if(S.res.med>=8){add({med:-8,sci:60});S.trust+=3}else S.trust--},'«Арай» это запомнит.'],['Отследить сигнал и забрать силой',()=>{add({mat:60});S.trust-=4},'Металл ваш. Эфир молчит.']]],
[()=>S.day>=35&&T('Искусственный интеллект')>0,'Глава 3. ИИ нашёл архив: катастрофу начал проект, которым руководил первый смотритель этого бункера.',[['Рассказать всем',()=>{S.people.forEach(p=>p.mood=cl(p.mood-15));S.trust+=4},'Было тяжело, но люди вам верят.'],['Стереть архив',()=>{add({sci:80});S.trust-=3},'Остался только ваш секрет.']]],
[()=>S.day>=55&&S.ch>=3,'Глава 4. К дверям идёт колонна «Пепельных». Их вожак — брат одного из ваших.',[['Переговоры',()=>{if(S.trust>2){add({mat:80});log('Пепельные стали союзниками.')}else{add({food:-50});S.people.forEach(p=>p.hp-=15)}},'Исход решила ваша репутация.'],['Оборона',()=>{if(count('defense')<2)S.people.forEach(p=>p.hp-=35)},'Бой окончен.']]]];
const EVENTS=[
['Прорвало трубу в техотсеке.',[['Чинить: 15 металла',()=>S.res.mat>=15?add({mat:-15}):add({water:-30})],['Перекрыть воду',()=>add({water:-25})]]],
['Двое жителей поссорились из-за пайка.',[['Выдать добавку',()=>add({food:-10})],['Навести порядок',()=>S.people.slice(0,2).forEach(p=>p.mood=cl(p.mood-20))]]],
['Кашель в жилом отсеке.',[['Лечить: 4 медикамента',()=>{if(S.res.med>=4)add({med:-4});else S.people[0].sick=1}],['Подождать',()=>pick(S.people).sick=1]]],
['Пылевая буря забивает фильтры.',[['Чистить снаружи',()=>{pick(S.people).hp-=20}],['Переждать',()=>{add({o2:-30});S.rad+=8}]]],
['Торговый караван у двери.',[['30 металла → 40 еды',()=>{if(S.res.mat>=30)add({mat:-30,food:40})}],['30 еды → 10 медикаментов',()=>{if(S.res.food>=30)add({food:-30,med:10})}],['Отказать',()=>{}]]],
['Редкая находка: за стеной старый серверный зал.',[['Изучить',()=>add({sci:50})],['Разобрать',()=>add({mat:50})]]]];

function step(){if(S.over||S.ev)return;S.day++;assign();
let make=0,use=0;S.rooms.forEach((r,i)=>{if(!r||r.w<=0)return;const e=R[r.t][6];if(e>0)make+=e*r.l*(1+.25*T('Энергетика'))*(S.people.some(p=>p.room==i)?1:.7);else use-=e*r.l});
S.pow=Math.round(make-use);const eff=use?Math.min(1,make/use):1;
S.rooms.forEach((r,i)=>{if(!r)return;const d=R[r.t];if(d[4]&&r.w>0){const w=S.people.filter(p=>p.room==i);let m=r.l*eff*(.4+.2*T('Автоматизация')+w.reduce((a,p)=>a+.35+.05*p.skill,0));
if(d[4]=='food')m*=1+.25*T('Сельское хозяйство');if(d[4]=='mat')m*=1+.25*T('Переработка');if(d[4]=='sci')m*=1+.2*T('Искусственный интеллект');add({[d[4]]:Math.round(d[5]*m)})}
r.w=cl(r.w-(1.5-.4*T('Искусственный интеллект')))});
const n=S.people.length,miss=['food','water','o2'].filter(k=>S.res[k]<n);add({food:-n,water:-n,o2:-n});
S.temp=Math.round(eff*20-(S.day%40>28?6:0));S.rad=cl(S.rad+1-T('Защита от радиации')*1.2-count('defense')*.3);
S.people.forEach(p=>{const busy=p.room!=null;p.tired=cl(p.tired+(busy?8:-20)-count('rec')*3-3);if(busy&&!rnd(12))p.skill=Math.min(10,p.skill+1);
if(!p.sick&&Math.random()<(S.rad/2000+.008)/(1+T('Медицина')+count('med')*.3))p.sick=1,log(p.name+' заболел(а).');
if(p.sick&&S.res.med>0&&Math.random()<.35+count('med')*.15){add({med:-1});p.sick=0}
p.hp=cl(p.hp-miss.length*12-(p.sick?6:0)-(S.rad>50?4:0)-(S.temp<10?3:0)+(!miss.length&&!p.sick?3+T('Генетика')*2:0));
p.mood=cl(p.mood+(miss.length?-10:2)+count('rec')+count('kitchen')*.5-(p.tired>80?5:0)-(n>beds()?6:0));
if(!(S.day%360))p.age++});
S.people.filter(p=>p.hp<=0).forEach(p=>log(p.name+' погиб(ла).'));S.people=S.people.filter(p=>p.hp>0);
if(miss.length)log('Не хватает: '+miss.map(k=>RN[k]).join(', '));
if(!rnd(9)&&S.people.length>1){const a=pick(S.people),b=pick(S.people);if(a!=b){const ok=a.mood+b.mood>110,fam=ok&&a.f!=b.f&&a.rel.includes('друг: '+b.name);const t=fam?'семья':ok?'друг':'конфликт';a.rel=[...a.rel,`${t}: ${b.name}`].slice(-3);b.rel=[...b.rel,`${t}: ${a.name}`].slice(-3);log(`${a.name} и ${b.name}: ${t}.`)}}
if(count('radio')&&!rnd(8)&&S.people.length<beds()){const p=person();S.people.push(p);log('По радиосигналу пришёл новый житель: '+p.name)}
S.exp.forEach(e=>{if(--e.d>0)return;const p=S.people.find(p=>p.id==e.p);if(!p)return;const k=S.map[e.c]=2,far=Math.abs(e.c%5-2)+Math.abs((e.c/5|0)-2),loot={mat:10+rnd(20)*far,food:rnd(15*far),med:rnd(3*far),sci:e.c%3==0?20*far:0};add(loot);
p.hp=Math.max(5,p.hp-rnd(12*far));let m=`${p.name} вернулся(ась) из «${place(e.c)}»: металл +${loot.mat}, еда +${loot.food}.`;if(!rnd(4)&&S.people.length<beds()){S.people.push(person());m+=' С ним выживший.'}log(m)});S.exp=S.exp.filter(e=>e.d>0&&S.people.some(p=>p.id==e.p));
const s=STORY[S.ch];if(s&&s[0]())S.ev={s:S.ch};else if(!rnd(7)&&S.people.length)S.ev={e:rnd(EVENTS.length)};
if(!S.people.length)S.over=1;save();draw()}
const place=c=>['Мёртвый город','Военная часть','Лаборатория','Убежище','Руины вокзала'][c%5];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Сохранение не удалось: экспортируйте игру')}};
const valid=o=>o&&o.v===1&&Array.isArray(o.rooms)&&o.rooms.length==24&&Array.isArray(o.people)&&o.res;
const btn=(t,a,off,c='')=>`<button class="${c}" data-a="${a}" ${off?'disabled':''}>${t}</button>`;

function draw(){
$('#res').innerHTML=Object.keys(RN).map(k=>`<div class="${S.res[k]<S.people.length&&k!='sci'&&k!='mat'?'low':''}">${RN[k]}<br>${Math.floor(S.res[k])}</div>`).join('')+`<div class="${S.pow<0?'low':''}">⚡ Энергия<br>${S.pow}</div><div>🌡 ${S.temp}° ☢ ${Math.round(S.rad)}</div>`;
$('#nav').innerHTML=[['base','Бункер'],['ppl','Люди'],['tech','Наука'],['map','Вылазки'],['menu','Меню']].map(x=>btn(x[1],'tab:'+x[0],0,tab==x[0]?'go':'')).join('');
let h='';
if(tab=='base'){h=`<b>День ${S.day}</b>, людей ${S.people.length}/${beds()}<br>`+btn('Следующий день','day',0,'go')+btn(auto?'⏸ Пауза':'▶ Авто','auto');
const r=S.rooms[sel];if(sel==null)h+='<small>Коснитесь клетки, чтобы строить или улучшать.</small>';
else if(r){const c=R[r.t][3]*r.l,fix=Math.ceil((100-r.w)/5);h+=`<h2>${R[r.t][0]}, ур. ${r.l}</h2><small>Состояние ${Math.round(r.w)}%, энергия ${R[r.t][6]*r.l}</small>`+btn(`Улучшить (${c} 🔩)`,'up',r.l>2||S.res.mat<c)+btn(`Чинить (${fix} 🔩)`,'fix',!fix||S.res.mat<fix)+btn('Снести','del')}
else h+='<h2>Построить</h2>'+Object.entries(R).map(([k,d])=>btn(`${d[1]} ${d[0]} · ${d[3]}🔩`,'build:'+k,S.res.mat<d[3]||d[7]&&!T(d[7]))).join('');
h+='<h2>Журнал</h2>'+S.log.slice(0,6).map(l=>`<div class="row">${l}</div>`).join('')}
if(tab=='ppl')h=S.people.map(p=>`<div class="row"><b>${p.name}</b>, ${p.age} — ${JOBS[p.job]} ${p.skill}<small>❤ ${Math.round(p.hp)} · настроение ${Math.round(p.mood)} · усталость ${Math.round(p.tired)}${p.sick?' · болен':''}<br>Характер: ${p.trait}. ${p.bio}<br>${p.room!=null&&S.rooms[p.room]?'Работает: '+R[S.rooms[p.room].t][0]:'Не на смене'}${p.rel.length?'<br>'+p.rel.join('; '):''}</small></div>`).join('');
if(tab=='tech')h=Object.entries(TECH).map(([k,v])=>{const l=T(k),c=50*(l+1);return`<div class="row"><b>${k}</b> ${l}/3<small>${v}</small>${btn(l>2?'Изучено':`Изучить (${c} 🔬)`,'tech:'+k,l>2||S.res.sci<c||!count('lab'))}</div>`}).join('')+(count('lab')?'':'<small>Сначала постройте лабораторию.</small>');
if(tab=='map'){const near=c=>[c-5,c+5,c%5?c-1:-1,c%5<4?c+1:-1].some(n=>S.map[n]==2);
h='<div class="map">'+S.map.map((v,c)=>btn(c==12?'🏠':S.exp.some(e=>e.c==c)?'🚶':v?['🏚','🎖','🧪','🚪','🚉'][c%5]:near(c)?'❔':'▓','go:'+c,c==12||!near(c)||S.exp.some(e=>e.c==c))).join('')+'</div><small>Коснитесь соседней клетки: пойдёт самый здоровый свободный житель. Припасы: 8 еды и 8 воды.</small>'+S.exp.map(e=>`<div class="row">${place(e.c)}: вернётся через ${e.d} дн.</div>`).join('')}
if(tab=='menu'){const goal=Object.values(S.tech).reduce((a,b)=>a+b,0);h=`<h2>Новый город</h2><small>Нужно: 20 жителей (${S.people.length}), 18 уровней науки (${goal}), 500 металла (${Math.floor(S.res.mat)}). Для запаса металла нужны склады.</small>`+btn('Основать город','win',S.people.length<20||goal<18||S.res.mat<500,'go')+
`<h2>Дипломатия</h2><small>Репутация: ${S.trust}</small>`+btn('Дары соседям (20 еды)','gift',S.res.food<20||!count('radio'))+btn('Торговать: 40 металла → 30 воды и 30 еды','trade',S.res.mat<40||!count('radio'))+
'<h2>Сохранения</h2><textarea id="io" placeholder="Код сохранения"></textarea>'+btn('Экспорт','exp')+btn('Импорт','imp')+btn('Новая игра','new')}
$('#view').innerHTML=h;
if(S.over)modal(S.over==2?(S.trust>2?'Новый город основан как союз свободных поселений. Цивилизация вернулась.':'Новый город основан. Он силён, но соседи его боятся.'):'Бункер опустел.',[['Начать заново','new']]);
else if(S.ev){const s=S.ev.s!=null,x=s?STORY[S.ev.s]:EVENTS[S.ev.e];modal(x[s?1:0],x[s?2:1].map((o,i)=>[o[0],'ans:'+i]))}else $('#modal').hidden=true}
function modal(t,o){$('#modal').innerHTML=`<div><p>${t}</p>${o.map(x=>btn(x[0],x[1])).join('')}</div>`;$('#modal').hidden=false}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const[a,v]=b.dataset.a.split(':'),r=S.rooms[sel];
if(a=='tab')tab=v;if(a=='day')return step();
if(a=='auto'){auto=!auto;clearInterval(timer);if(auto)timer=setInterval(()=>{if(!document.hidden)step()},5000)}
if(a=='build'){add({mat:-R[v][3]});S.rooms[sel]={t:v,l:1,w:100};assign()}
if(a=='up'){add({mat:-R[r.t][3]*r.l});r.l++}
if(a=='fix'){add({mat:-Math.ceil((100-r.w)/5)});r.w=100}
if(a=='del'&&confirm('Снести комнату?'))S.rooms[sel]=null;
if(a=='tech'){add({sci:-50*(T(v)+1)});S.tech[v]=T(v)+1}
if(a=='go'){const p=S.people.filter(p=>!p.sick&&!S.exp.some(e=>e.p==p.id)).sort((a,b)=>b.hp-a.hp)[0];if(p&&S.res.food>=8&&S.res.water>=8){add({food:-8,water:-8});S.exp.push({p:p.id,c:+v,d:1+Math.abs(v%5-2)+Math.abs((v/5|0)-2)});assign()}else alert('Нужны свободный здоровый житель, 8 еды и 8 воды')}
if(a=='ans'){const s=S.ev.s!=null,o=(s?STORY[S.ev.s][2]:EVENTS[S.ev.e][1])[v];o[1]();if(s){log(o[2]);S.ch++}S.ev=null}
if(a=='gift'){add({food:-20});S.trust++}if(a=='trade')add({mat:-40,water:30,food:30});
if(a=='win'){add({mat:-500});S.over=2}
if(a=='exp'){const t=$('#io');t.value=JSON.stringify(S);t.select();return}
if(a=='imp'){try{const o=JSON.parse($('#io').value);if(!valid(o))throw 0;S=o}catch(e){return alert('Неверный код сохранения')}}
if(a=='new'){if(!S.over&&!confirm('Стереть текущую игру?'))return;fresh()}
save();draw()});

const cv=$('#cv'),g=cv.getContext&&cv.getContext('2d'),iso=(c,r)=>[(c-r)*40+240,(c+r)*20+45];
function poly(col,p){g.fillStyle=col;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...q));g.fill()}
function paint(t){g.clearRect(0,0,400,260);g.fillStyle='#cfd8d655';for(let i=0;i<40;i++)g.fillRect((i*97+t/40)%400,(i*53+t/90)%55,2,2);
for(let i=0;i<24;i++){const c=i%4,r=i/4|0,[x,y]=iso(c,r),m=S.rooms[i],h=m?8+m.l*6:2,col=m?R[m.t][2]:'#2b3b42';
poly(col,[[x-39,y+20-h],[x,y+40-h],[x,y+40],[x-39,y+20]]);poly('#0006',[[x-39,y+20-h],[x,y+40-h],[x,y+40],[x-39,y+20]]);
poly(col,[[x,y+40-h],[x+39,y+20-h],[x+39,y+20],[x,y+40]]);poly('#0004',[[x,y+40-h],[x+39,y+20-h],[x+39,y+20],[x,y+40]]);
const top=[[x,y-h],[x+39,y+20-h],[x,y+40-h],[x-39,y+20-h]];poly(col,top);if(i==sel)poly('#fff6',top);
if(!m)continue;g.font='15px sans-serif';g.textAlign='center';g.fillText(R[m.t][1],x,y+17-h);
if(m.w>0&&S.pow>=0){g.fillStyle=`rgba(255,220,140,${.5+.4*Math.sin(t/300+i)})`;g.fillRect(x-24,y+17-h,4,4)}
S.people.filter(p=>p.room==i).forEach((p,j)=>{const px=x-12+j*22+Math.sin(t/600+p.id)*8,py=y+28-h;g.fillStyle='#0005';g.fillRect(px-4,py,9,3);g.fillStyle=p.f?'#e9785a':'#3f6fae';g.fillRect(px-3,py-9,6,9);g.fillStyle='#f0cfa8';g.fillRect(px-2,py-14,5,5)})}}
cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*400/b.width-240,y=(e.clientY-b.top)*260/b.height-45+8;const c=Math.floor((x/40+y/20)/2),r=Math.floor((y/20-x/40)/2);if(c>=0&&c<4&&r>=0&&r<6){sel=r*4+c;tab='base';draw()}});
try{const o=JSON.parse(localStorage.getItem(KEY));if(valid(o))S=o}catch(e){}
if(!S)fresh();draw();
if(g){const loop=t=>{paint(t);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
