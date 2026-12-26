// A small scheduling demo for the booking bot page. Plain code reads the sentence here; the real bot uses a local AI model.
{
const $=i=>document.getElementById(i),HOURS=[9,10,11,13,14,15,16],DAYS=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
// The next five working days
const week=[];for(const d=new Date();week.length<5;){d.setDate(d.getDate()+1);if(d.getDay()%6)week.push(new Date(d))}
const clock=h=>(h%12||12)+(h<12?' am':' pm'),dayName=d=>d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
let list=[{name:'Jack',day:1,hour:10},{name:'Lily',day:3,hour:14}],fresh=null; // made-up patients
const taken=(day,hour)=>list.find(b=>b.day===day&&b.hour===hour);

const read=text=>{
 const t=text.toLowerCase();
 const action=/\bcancel|\bdelete/.test(t)?'Cancel':/\bmove|\bresched|\bchange/.test(t)?'Move':/\bbook|\bschedule|\badd/.test(t)?'Book':null;
 const skip=/^(a|an|the|my|me|at|on|to|for|in|appointment|booking|visit|today|tomorrow|(sun|mon|tues|wednes|thurs|fri|satur)day)$/i;
 const known=list.find(b=>new RegExp(`\\b${b.name}\\b`).test(text)||(b.name.length>2&&new RegExp(`\\b${b.name}\\b`,'i').test(text)));
 const after=[...text.matchAll(/\b(?:for|book|move|cancel|reschedule|change|schedule|add|delete)\s+([\p{L}]+)/giu)].map(m=>m[1]).find(w=>!skip.test(w));
 const name=known?.name??(after?after[0].toUpperCase()+after.slice(1):null);
 const said=DAYS.find(d=>new RegExp(`\\b${d}\\b`).test(t))??(/\btomorrow\b/.test(t)?'tomorrow':/\btoday\b/.test(t)?'today':null);
 const m=t.match(/\b(\d{1,2})(?::(\d\d))?\s*(am|pm)\b/)??t.match(/\bat\s+(\d{1,2})(?::(\d\d))?\b/);
 let hour=null;if(m){hour=Number(m[1]);if(m[3]==='pm'&&hour<12)hour+=12;if(m[3]==='am'&&hour===12)hour=0;if(!m[3]&&hour<8)hour+=12}
 return{action,name,said,hour,half:!!m?.[2]&&m[2]!=='00'};
};

// Code decides: it works out the date, checks the calendar and changes it
const decide=r=>{
 if(!r.action)return'I could not tell if you want to book, move or cancel.';
 if(!r.name)return'I need a name. Try "for Emma".';
 const mine=list.find(b=>b.name===r.name);
 if(r.action!=='Book'&&!mine)return`${r.name} has no appointment to ${r.action.toLowerCase()}.`;
 if(r.action==='Cancel'){list=list.filter(b=>b!==mine);return`Cancelled ${r.name} on ${dayName(week[mine.day])}.`}
 if(!r.said)return'I need a day, such as Tuesday.';
 if(r.said==='today')return'This demo starts from the next working day.';
 const soon=new Date();soon.setDate(soon.getDate()+1);
 const day=r.said==='tomorrow'?week.findIndex(d=>d.toDateString()===soon.toDateString()):week.findIndex(d=>d.getDay()===DAYS.indexOf(r.said));
 if(day<0)return'The clinic in this demo is closed at weekends.';
 if(r.hour===null)return'I need a time, such as 3pm.';
 if(r.half||!HOURS.includes(r.hour))return'This demo has whole hours only, 9 am to 4 pm, with a break at 12.';
 const there=taken(day,r.hour);
 if(there&&there!==mine)return`${there.name} already has that time. My real bot doesn't check this yet.`;
 if(r.action==='Book'&&mine)return`${r.name} already has an appointment. Try "Move ${r.name}".`;
 list=list.filter(b=>b!==mine);fresh={name:r.name,day,hour:r.hour};list.push(fresh);
 return`${r.action==='Move'?'Moved':'Booked'} ${r.name} ${r.action==='Move'?'to':'on'} ${dayName(week[day])} at ${clock(r.hour)}.`;
};

const draw=()=>{
 const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text??'';if(cls)e.className=cls;return e};
 const head=document.createElement('tr');head.append(el('td'));week.forEach(d=>{const th=el('th',d.toLocaleDateString('en-GB',{weekday:'short'}));th.scope='col';th.append(el('b',d.getDate()));head.append(th)});
 $('week').replaceChildren(head,...HOURS.map(h=>{const tr=document.createElement('tr'),th=el('th',clock(h));th.scope='row';tr.append(th);
  week.forEach((_,i)=>{const b=taken(i,h);tr.append(el('td',b?.name,b?(b===fresh?'full fresh':'full'):''))});return tr}));
};
const run=()=>{
 fresh=null;const r=read($('say').value),answer=decide(r);
 const shown={Action:r.action,Name:r.name,Day:r.said&&r.said[0].toUpperCase()+r.said.slice(1),Time:r.hour===null?null:clock(r.hour)};
 $('fields').replaceChildren(...Object.entries(shown).map(([k,v],i)=>{const d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v??'Not given';d.style.setProperty('--i',i);d.append(dt,dd);return d}));
 $('answer').textContent=answer;draw();
};
$('ask').addEventListener('submit',e=>{e.preventDefault();run()});
document.querySelectorAll('[data-say]').forEach(b=>b.addEventListener('click',()=>{$('say').value=b.dataset.say;run()}));
draw();
}
