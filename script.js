(() => {
  const $ = id => document.getElementById(id);
  let user;
  try {user=Profiles.active();}catch{}
  if(!user){location.replace('./index.html');return;}
  const key = Profiles.taskKey(user.id);
  let items=[],filter='all', imported=false, blocked=false;
  const priorities=['low','medium','high'];
  const validDate=value=>typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
  const normalize=task=>({id:crypto.randomUUID(),text:String(task.text||'').slice(0,200),done:task.done===true,priority:priorities.includes(task.priority)?task.priority:'medium',dueDate:validDate(task.dueDate),createdDate:task.createdDate||new Date().toISOString()});
  try {
    const stored=JSON.parse(localStorage.getItem(key)||'null');
    if(stored){if(!Array.isArray(stored.items)) throw Error(); items=stored.items.map(task=>({...normalize(task),id:typeof task.id==='string'?task.id:crypto.randomUUID()}));imported=stored.imported===true;}
  }catch{$('status').textContent='Your stored list could not be read. It has not been overwritten.';blocked=true;}
  $('workspace').hidden=false;
  $('welcome').textContent='Hello, '+user.name+'.';
  $('today').textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric'}).format(new Date());
  $('logout').addEventListener('click',()=>{Profiles.logout();location.replace('./index.html');});
  function save(next, nextImported=imported) {
    if(blocked){$('status').textContent='Your stored list is unreadable. No data has been overwritten.';return false;}
    try {localStorage.setItem(key,JSON.stringify({items:next,imported:nextImported}));items=next;imported=nextImported;$('status').textContent='';render();return true;}
    catch{$('status').textContent='Could not save. Browser storage may be full or unavailable.';return false;}
  }
  function visible(){return items.filter(t=>filter==='all'||(filter==='completed'?t.done:!t.done));}
  function update(id,fields){save(items.map(t=>t.id===id?{...t,...fields}:t));}
  function move(id,direction){const list=visible(),i=list.findIndex(t=>t.id===id),other=list[i+direction];if(!other)return;const next=[...items],a=next.findIndex(t=>t.id===id),b=next.findIndex(t=>t.id===other.id);[next[a],next[b]]=[next[b],next[a]];save(next);}
  function daysTo(date){const p=date.split('-').map(Number),now=new Date();return Math.round((Date.UTC(p[0],p[1]-1,p[2])-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);}
  function dueText(date){const days=daysTo(date);return days<0?'Overdue by '+(-days)+' day'+(days===-1?'':'s'):days===0?'Due today':days===1?'Due tomorrow':'Due in '+days+' days';}
  function element(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
  function action(text,label,handler,disabled=false,cls='secondary'){const b=element('button',cls,text);b.type='button';b.setAttribute('aria-label',label);b.disabled=disabled;b.addEventListener('click',handler);return b;}
  function render(){
    const list=visible(), container=$('taskList');container.replaceChildren();
    if(!list.length) container.append(element('p','empty',filter==='completed'?'No completed tasks yet.':filter==='active'?'No active tasks.':'No tasks yet. Add a task to get started.'));
    for(let i=0;i<list.length;i++){
      const t=list[i],row=element('div','task-row'+(t.done?' completed':''));row.dataset.priority=t.priority;
      const check=element('input','task-checkbox');check.type='checkbox';check.checked=t.done;check.setAttribute('aria-label','Complete '+t.text);check.addEventListener('change',()=>update(t.id,{done:check.checked}));
      const content=element('div');content.append(element('span','task-text',t.text));
      const meta=t.priority[0].toUpperCase()+t.priority.slice(1)+' priority'+(t.dueDate?' · '+dueText(t.dueDate):'');
      content.append(element('span','task-meta'+(t.dueDate&&!t.done&&daysTo(t.dueDate)<0?' overdue':''),meta));
      const controls=element('div','task-controls'),select=element('select');select.setAttribute('aria-label','Priority for '+t.text);
      for(const value of priorities){const option=element('option','',value[0].toUpperCase()+value.slice(1));option.value=value;select.append(option);}select.value=t.priority;select.addEventListener('change',()=>update(t.id,{priority:select.value}));
      const date=element('input');date.type='date';date.value=t.dueDate;date.setAttribute('aria-label','Due date for '+t.text);date.addEventListener('change',()=>update(t.id,{dueDate:validDate(date.value)}));
      controls.append(select,date,action('↑','Move '+t.text+' up',()=>move(t.id,-1),i===0),action('↓','Move '+t.text+' down',()=>move(t.id,1),i===list.length-1),action('Delete','Delete '+t.text,()=>{if(confirm('Delete this task?'))save(items.filter(v=>v.id!==t.id));},false,'delete'));
      row.append(check,content,controls);container.append(row);
    }
    const complete=items.filter(t=>t.done).length, active=items.length-complete;
    $('activeCount').textContent=active;$('completedCount').textContent=complete;$('taskCount').textContent=active+' task'+(active===1?'':'s')+' left';$('clearBtn').disabled=complete===0;
    let old=[];try{old=JSON.parse(localStorage.getItem('myTodoTasks')||'[]');}catch{}
    $('legacy').hidden=imported||!Array.isArray(old)||!old.length;
  }
  $('taskForm').addEventListener('submit',event=>{event.preventDefault();const text=$('taskInput').value.trim();if(!text){$('status').textContent='Please enter a task.';return;}const t=normalize({text,priority:$('prioritySelect').value,dueDate:$('dueDateInput').value});if(save([t,...items])){$('taskForm').reset();$('taskInput').focus();}});
  document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();}));
  $('clearBtn').addEventListener('click',()=>{if(items.some(t=>t.done)&&confirm('Clear completed tasks?'))save(items.filter(t=>!t.done));});
  $('importLegacy').addEventListener('click',()=>{try{const old=JSON.parse(localStorage.getItem('myTodoTasks')||'[]');if(Array.isArray(old)&&old.length&&confirm('Copy these previous tasks into this local profile?'))save([...items,...old.filter(t=>t&&typeof t.text==='string').map(normalize)],true);}catch{$('status').textContent='Could not read previous tasks.';}});
  // A change to the active remembered session in another tab must not write into the wrong profile.
  window.addEventListener('storage',event=>{if(event.key==='todo:v2:session' || event.key===key) location.reload();});
  render();
})();
