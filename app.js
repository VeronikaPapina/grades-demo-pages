(() => {
'use strict';
const {people,departments,jobs,seed,blank,members,conflict,transfer,owner}=Grades;
const {Button,Checkbox,Input,Tabs}=SabyDemoKit;
const $=s=>document.querySelector(s);
function el(tag,cls='',text){
  const n=document.createElement(tag); n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
}
const div=(cls,text)=>el('div',cls,text);
const button=(caption,onClick,primary=false)=>Button({caption,onClick,viewMode:primary?'filled':'same',buttonStyle:primary?'brand':'info',size:'l'});
function select(label,values,fn){
  const n=el('select'); n.setAttribute('aria-label',label);
  values.forEach(([id,title])=>n.add(new Option(title,id)));
  n.onchange=()=>fn?.(n.value);return n;
}
// Имена и коды из Figma 2690:46436 и Controls-default-theme/fonts/_glyphs.less.
const icons={plus:0xeadd,tree:0xe96d,closedNode:0xe96e,trash:0xeb72,attach:0xe671,selection:0xe644,lock:0xe647,done:0xe75e,close:0xe66c,link:0xe6a7,menu:0xe67d,remove:0xe65c,
  people:0xeb6b,jobs:0xeb2d,filter:0xe64f,search:0xe623,posted:0xe616,pending:0xe62c,
  note:0xea42,call:0xe636,chat:0xe65d,help:0xeb3c};
function glyph(key,size=16){
  const icon=SabyDemoKit.Icon({code:icons[key]});
  icon.classList.add('panel-icon');
  icon.style.setProperty('--glyph',size+'px');
  if(size===24)icon.classList.add('large-icon');
  return icon;
}
function iconButton(key,label,fn){
  const control=button('',fn);control.classList.add('panel-action');
  control.title=label;control.setAttribute('aria-label',label);
  control.replaceChildren(glyph(key));return control;
}
function search(fn){
  const wrap=div('search-field');
  const field=Input({name:'Найти',placeholder:'Найти',onInput:sync});
  const input=field.querySelector('input');
  const clear=iconButton('close','Очистить поиск',()=>{input.value='';sync();input.focus()});
  clear.hidden=true;clear.title='Очистить поиск';clear.setAttribute('aria-label',clear.title);
  function sync(){clear.hidden=!input.value;fn(input.value.trim().toLowerCase())}
  wrap.append(field,clear);return wrap;
}
function scrollEdges(node){
  node.classList.toggle('above',node.scrollTop>0);
  node.classList.toggle('below',node.scrollHeight-node.clientHeight-node.scrollTop>1);
}
function resultsList(){
  const rows=div('results');
  rows.onscroll=()=>scrollEdges(rows);
  rows.onmouseenter=rows.onscroll;
  return rows;
}
const list=$('.grade-list'), shell=$('.saby-shell'), template=$('#grades').content;
const fresh=s=>template.querySelector(s).cloneNode(true);
let locked=false,mode=0,grades=seed(mode),serial=10;
function clickable(n,fn){
  n.tabIndex=0;n.role='button';n.onclick=fn;
  n.onkeydown=e=>{if(e.target===n&&['Enter',' '].includes(e.key)){e.preventDefault();fn()}};
}
function card(g){
  const none=g.id===-1;
  if(!g.name){
    const top=fresh('.grade-top');
    top.querySelector('button').onclick=()=>edit(0);
    return top;
  }
  const n=fresh('.grade-none');
  const ps=members(grades,g.id);
  if(!none){
    n.className='grade-card populated'+(g.id===0?' highest':'');
    const rank=grades.indexOf(g);
    n.querySelector('.grade-lock').style.color=g.color;
    if(rank===1&&!locked)n.querySelector('.grade-lock path').setAttribute('d','M7.25 11V7a4.75 4.75 0 0 1 9.5 0');
    if(rank>0&&!locked){
      const remove=button('×',()=>{edit(rank);panel.querySelector('.card-remove').click()});
      remove.classList.add('tile-delete');remove.title='Удалить грейд';remove.setAttribute('aria-label','Удалить грейд');
      remove.addEventListener('click',e=>e.stopPropagation());n.append(remove);
    }
    const desc=el('p','',g.description);desc.title=g.description;
    n.querySelector('h2').after(desc);
  }
  const h=n.querySelector('h2');
  h.textContent=g.name+(g.draft?' · Черновик':'');h.title=h.textContent;
  const row=n.querySelector('.grade-members');
  row.querySelector('.grade-avatars').innerHTML=ps.slice(0,5).map((p,i)=>gradePortrait(p.id,i===4&&ps.length>5)).join('');
  row.querySelector('.grade-names').textContent=ps.map(p=>p.name.replace(/ (.)\S* (.)\S*/, ' $1.$2.')).join(', ')||'Нет сотрудников';
  const open=()=>none?unassigned():edit(grades.indexOf(g),false,1);
  row.setAttribute('aria-label','Сотрудники · '+g.name);
  clickable(row,open);
  row.addEventListener('click',e=>e.stopPropagation());
  clickable(n,()=>none?unassigned():edit(grades.indexOf(g)));
  return n;
}
function render(){
  $('.sb-toolbar button').disabled=locked;
  list.replaceChildren();
  requestAnimationFrame(()=>scrollEdges(list));
  const empty=grades.length===1&&!grades[0].name;
  list.classList.toggle('initial',empty);
  grades.forEach((g,i)=>{
    list.append(card(g));
    if(!empty&&!locked){
      const gap=div('insert');
      const plus=button('+',()=>edit(i+1,true),true);
      plus.title='Добавить грейд после «'+(g.name||'Высший уровень')+'»';
      plus.setAttribute('aria-label',plus.title);gap.append(plus);list.append(gap);
    }
  });
  if(empty){
    const welcome=fresh('.grade-empty');
    welcome.querySelector('button').disabled=locked;
    welcome.querySelector('button').onclick=()=>edit(1,true);
    list.append(welcome);
  }
  list.append(card({id:-1,name:'Без грейда'}));
}
list.onscroll=()=>scrollEdges(list);
// Локальная адаптация Controls/popup:Stack для сцены demo-frame.
function createStackPanel(stage,shell){
  let returnTo;
  const layer=div('grade-layer'), panel=div('grade-panel'), header=div('line'), body=div('panel-body'), footer=div('line'), error=div('problem');
  layer.hidden=true;stage.append(layer);layer.append(panel);panel.append(header,body,error,footer);
  panel.role='dialog';error.role='alert';
  function close(){
    cardSession=null;
    paintModes(mode,false);
    layer.querySelector(".recipient-layer")?.remove();panel.inert=false;
    panel.querySelector('.confirm')?.remove();body.hidden=footer.hidden=false;layer.hidden=true;shell.inert=false;returnTo?.focus();
  }
  function show(title){
    layer.querySelector(".recipient-layer")?.remove();panel.inert=false;
    panel.querySelector('.confirm')?.remove();
    body.hidden=footer.hidden=false;
    const toolbar=panel.querySelector('.card-tools');
    if(toolbar)toolbar.hidden=true;
    panel.classList.remove('card-mode');header.classList.remove('read-only');
    footer.className='line';
    if(layer.hidden)returnTo=document.activeElement;
    shell.inert=true;layer.hidden=false;panel.setAttribute('aria-label',title);
    header.replaceChildren(el('h2','',title),button('Закрыть',close));
    body.replaceChildren();footer.replaceChildren();error.textContent='';
    header.lastChild.focus();
    body.scrollTop=0;
  }
  panel.classList.add('stack-panel');
  return {layer,panel,header,body,footer,error,show,close};
}
function rightToolbar(panel,closeButton){
  const current=panel.querySelector('.card-tools');
  if(current){
    current.hidden=false;
    current.querySelector('.card-remove').remove();
    return current;
  }
  const rail=div('card-tools sb-services');
  closeButton.classList.add('card-close');closeButton.title='Закрыть';
  closeButton.prepend(glyph('close'));rail.append(closeButton);
  for(const [key,title] of [['link','Ссылка'],['menu','Меню']]){
    const item=el('button','tool-placeholder');item.append(glyph(key,24));
    item.disabled=true;item.title=title;item.setAttribute('aria-label',title);rail.append(item);
  }
  const system=shell.querySelector('.sb-services');
  for(const item of system.querySelectorAll('.sb-note,.sb-note ~ span')){
    const copy=item.cloneNode(true);
    const key=['note','call','chat','help'].find(k=>copy.classList.contains('sb-'+k));
    if(key)copy.replaceChildren(glyph(key));
    rail.append(copy);
  }
  rail.setAttribute('role','toolbar');
  rail.setAttribute('aria-orientation','vertical');
  rail.setAttribute('aria-label','Действия карточки');
  rail.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const available=[...rail.querySelectorAll('button:enabled:not([hidden])')];
    available[(available.indexOf(e.target)+available.length+(e.key==='ArrowDown'?1:-1))%available.length].focus();
  });
  panel.append(rail);
  return rail;
}
const {layer,panel,header,body,footer,error,show,close}=createStackPanel(stage,shell);
function hideSaveOptions(){
  const menu=footer.querySelector('.save-options');
  if(!menu||menu.hidden)return false;
  menu.hidden=true;footer.querySelector('.card-done').setAttribute('aria-expanded','false');
  return true;
}
document.addEventListener('pointerdown',e=>{if(!footer.contains(e.target))hideSaveOptions()});
function commit(next){
  grades=next;close();render();$('.sb-toolbar button').focus();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!layer.hidden){if(layer.querySelector('.recipient-layer')){layer.querySelector('.recipient-layer').dismiss();return}if(hideSaveOptions()){footer.querySelector('.card-done').focus();return}const cancel=panel.querySelector('.confirm button:last-child');if(cancel)cancel.click();else close()}});
$('.sb-toolbar button').onclick=()=>edit(grades.length,true);
function employeeList(host,ps,onMove,addParticipants){
  let q='',dept='',job='';
  const picked=new Set(),rows=resultsList(),tools=div('line filters'),actions=div('line');
  const targets=locked?[]:grades.filter(g=>g.name&&!g.draft).map(g=>[g.id,g.name]);
  const destination=select('Куда перенести',targets);
  const move=button('Перенести',()=>{
    const next=structuredClone(grades);
    transfer(next,picked,+destination.value);commit(next);
  },true);
  function update(){move.disabled=!picked.size}
  function filter(){
    const visible=ps.filter(p=>(!dept||p.dept===dept)&&(!job||p.job===job)&&[p.name,p.job,p.dept].join(' ').toLowerCase().includes(q));
    rows.replaceChildren();
    if(!visible.length)rows.append(div('empty-msg',ps.length?'Ничего не найдено':'Нет сотрудников'));
    if(onMove&&targets.length&&visible.length){
      const num=visible.filter(p=>picked.has(p.id)).length;
      rows.append(Checkbox({caption:'Выбрать всех',value:num===visible.length?true:num?null:false,onChange:e=>{
        visible.forEach(p=>e.target.checked?picked.add(p.id):picked.delete(p.id));filter();
        rows.querySelector('.checkbox input')?.focus({preventScroll:true});
      }}));
    }
    for(const p of visible){
      const r=div('person'),pic=div('grade-avatars');pic.innerHTML=gradePortrait(p.id);
      if(onMove&&targets.length)r.append(Checkbox({caption:'',value:picked.has(p.id),onChange:e=>{
        if(e.target.checked)picked.add(p.id);else picked.delete(p.id);filter();
        rows.querySelector('[aria-label="'+p.name+'"]')?.focus();
      }}));
      r.querySelector('input')?.setAttribute('aria-label',p.name);
      const info=div('',p.name); info.append(div('muted',onMove?p.job+' · '+p.dept:p.job));r.append(pic,info);rows.append(r);
    }
    update();requestAnimationFrame(()=>scrollEdges(rows));
  }
  tools.append(search(v=>{q=v;filter()}),
    select('Отдел',[['','Все отделы'],...departments.map(d=>[d,d])],v=>{dept=v;filter()}),
    select('Должность',[['','Все должности'],...jobs.map(j=>[j,j])],v=>{job=v;filter()}));
  if(!onMove){
    const choices=div('compact-options');
    choices.append(...tools.querySelectorAll('select'));
    choices.hidden=true;
    const toggle=iconButton('filter','Фильтры участников',()=>{
      choices.hidden=!choices.hidden;
      toggle.setAttribute('aria-expanded',String(!choices.hidden));
    });
    toggle.setAttribute('aria-expanded','false');
    choices.onchange=()=>toggle.classList.toggle('has-filter',[...choices.children].some(n=>n.value));
    toggle.classList.add('member-filter');
    const selection=iconButton('selection','Выбор участников',()=>{});
    selection.classList.add('member-selection');
    selection.replaceChildren(glyph('selection',24));
    selection.disabled=true;
    const plus=Button({caption:'',viewMode:'filled',buttonStyle:'pale',size:'m',disabled:locked,onClick:addParticipants});
    plus.classList.add('member-plus');
    plus.setAttribute('aria-label','Добавить участников');plus.title='Добавить участников';
    plus.replaceChildren(glyph('plus'));
    tools.prepend(plus);tools.append(selection,toggle,choices);
  }
  host.append(tools);
  if(onMove){
    if(targets.length)actions.append(destination,move);
    else actions.append(div('muted',locked?'Заблокировано':'Для переноса сначала настройте или создайте грейд.'));
    host.append(actions);
  }
  host.append(rows);filter();
}
function unassigned(){
  const ps=members(grades,-1);
  show('Без грейда');employeeList(body,ps,true);
}
const options=[...departments.map((v,i)=>['d'+i,v]),...jobs.map((v,i)=>['j'+i,v]),...people.map(p=>['p'+p.id,p.name])];
// Вид адресатора отделён от правил расчёта Grades.
function addressator(g,changed){
  const root=div('addressator');
  root.setAttribute('role','group');root.setAttribute('aria-label','Адресатор');
  const intro=div('condition-intro');
  const art=el('img');art.src='grade-conditions.png';art.alt='';
  const prompt=div('condition-prompt','Укажите, кто будет входить в грейд?');
  const blocks=div('recipient-blocks'),labels=new Map(options);
  const compact=id=>id[0]==='p'?labels.get(id).replace(/ (.)\S* (.)\S*/, ' $1.$2.'):labels.get(id);
  // Импорт плоских условий сохраняет прежнее объединение сотрудников и должностей.
  for(const key of ['include','exclude']){
    const flat=g[key].filter(id=>typeof id==='string');
    g[key]=[...g[key].filter(Array.isArray),flat.filter(id=>id[0]!=='j'),flat.filter(id=>id[0]==='j')].filter(a=>a.length);
  }
  function renderBlocks(){
    blocks.replaceChildren();
    for(const key of ['include','exclude'])g[key].forEach((ids,index)=>{
      const group=div('address-tags');group.dataset.key=key;
      group.onclick=e=>{if(!locked&&!e.target.closest('button'))openRule(key,ids[0][0]==='j'?'j':'people',index)};
      if(key==='exclude')group.append(el('span','recipient-except','Кроме'));
      for(const jobsOnly of [false,true]){
        const subset=ids.filter(id=>(id[0]==='j')===jobsOnly);
        if(!subset.length)continue;
        const row=div('address-group');
        row.role='group';row.setAttribute('aria-label',jobsOnly?'Должности':'Сотрудники и отделы');
        for(const id of subset){
          const chip=button(compact(id),()=>openRule(key,jobsOnly?'j':'people',index));
          chip.title=labels.get(id);chip.dataset.rule=id;row.append(chip);
        }
        group.append(row);
        const more=button('…',()=>openRule(key,jobsOnly?'j':'people',index));
        more.setAttribute('aria-label','Показать все условия группы');
        more.hidden=true;row.append(more);
        requestAnimationFrame(()=>{
          if(!row.isConnected||!row.offsetWidth)return;
          if(row.scrollHeight>60){
            more.hidden=false;
            while(row.scrollHeight>60&&row.children.length>1)more.previousElementSibling.remove();
          }
        });
      }
      blocks.append(group);
    });
  }
  function openRule(key,kind,index=-1,onApply){
    const original=g[key][index]||[],draft=new Set(original);
    const origin=document.activeElement,shade=div('recipient-layer'),picker=div('recipient-picker stack-panel');
    picker.role='dialog';picker.setAttribute('aria-modal','true');
    picker.setAttribute('aria-label',key==='include'?'Добавить в грейд':'Исключить из грейда');
    shade.append(picker);layer.append(shade);panel.inert=true;
    const top=div('recipient-top'),selected=div('recipient-selected'),bar=div('recipient-bar'),items=div('choices');
    let query='',only=false;
    const folded=new Set(departments.map((_,i)=>'d'+i));
    for(const id of original)if(id.startsWith('p'))folded.delete('d'+departments.indexOf(people[+id.slice(1)].dept));
    function dismiss(){
      shade.remove();panel.inert=false;
      (origin.isConnected&&origin.offsetWidth?origin:root.querySelector('button:not([hidden])'))?.focus();
      if(!root.contains(document.activeElement))root.querySelector('.rule-actions a')?.focus();
    }
    function apply(){
      const ids=[...draft],list=g[key];
      if(ids.length===original.length&&ids.every(id=>original.includes(id))){dismiss();return}
      if(index!==-1)list.splice(index,1);
      if(ids.length&&!list.some(a=>a.length===ids.length&&a.every(id=>draft.has(id))))
        list.splice(index<0?list.length:index,0,ids);
      if(key==='exclude')g.overrides=[];
      changed();renderBlocks();dismiss();onApply?.();
    }
    const field=search(v=>{query=v;items.scrollTop=0;draw()});
    const ok=iconButton('done','Готово',apply),cancel=iconButton('close','Закрыть выбор',dismiss);
    ok.replaceChildren(glyph('done',24));ok.classList.add('recipient-ok');
    top.append(field,ok,cancel);
    const staff=button('Сотрудники',()=>switchTo('people')),positions=button('Должности',()=>switchTo('j'));
    field.querySelector('input').placeholder=key==='exclude'?'Найти для исключения':'Найти';
    const mode=iconButton('filter','Только выбранные',()=>{only=!only;draw()});
    mode.classList.add('recipient-filter');
    mode.append(el('span','recipient-filter-label','Все'));
    staff.setAttribute('aria-controls','recipient-list');positions.setAttribute('aria-controls','recipient-list');
    items.id='recipient-list';
    bar.append(mode,staff,positions);
    function switchTo(value){kind=value;items.scrollTop=0;draw()}
    function toggle(id){
      if(draft.has(id))draft.delete(id);else draft.add(id);
      draw();if(!picker.contains(document.activeElement))field.querySelector('input').focus();
    }
    function draw(){
      const focused=items.contains(document.activeElement)?document.activeElement.value:null,scroll=items.scrollTop;
      selected.replaceChildren();items.replaceChildren();
      const mixed=[...draft].some(id=>id[0]==='j')&&[...draft].some(id=>id[0]!=='j');
      selected.classList.toggle('mixed',mixed);
      for(const jobsOnly of [false,true]){
        const ids=[...draft].filter(id=>(id[0]==='j')===jobsOnly);
        if(!ids.length)continue;
        const row=div('recipient-picked');
        row.setAttribute('role','group');row.setAttribute('aria-label',jobsOnly?'Выбранные должности':'Выбранные сотрудники и отделы');
        const chips=div('recipient-chips');row.append(chips);
        if(key==='exclude')chips.append(el('span','recipient-except','Кроме'));
        for(const id of ids){
          const person=id[0]==='p'&&people[+id.slice(1)];
          const chip=button(person?person.name.split(' ').slice(0,2).join(mixed?' ':'\n'):labels.get(id),()=>toggle(id));
          if(person&&!mixed){
            const pic=div('grade-avatars');pic.innerHTML=gradePortrait(person.id);chip.prepend(pic);
          }
          chip.append(glyph('close',12));
          chip.setAttribute('aria-label','Убрать: '+labels.get(id));chips.append(chip);
        }
        const clear=iconButton('trash',jobsOnly?'Очистить должности':'Очистить сотрудников и отделы',()=>{
          ids.forEach(id=>draft.delete(id));draw();field.querySelector('input').focus()
        });
        clear.classList.add('recipient-clear');row.append(clear);selected.append(row);
      }
      mode.setAttribute('aria-pressed',String(only));
      mode.querySelector('.recipient-filter-label').textContent=only?'Выбранные':'Все';
      staff.setAttribute('aria-pressed',String(kind!=='j'));
      positions.setAttribute('aria-pressed',String(kind==='j'));
      const match=id=>(!only||draft.has(id))&&labels.get(id).toLowerCase().includes(query);
      function add(id,person){
        const row=div('recipient-entry '+(person?'recipient-person':''));
        const box=el('button','recipient-choice');
        const title=el('button','recipient-title',labels.get(id));
        title.tabIndex=-1;title.onclick=()=>{if(draft.size&&!draft.has(id))toggle(id)};
        box.setAttribute('aria-label',(draft.has(id)?'Снять выбор: ':'Выбрать: ')+labels.get(id));
        box.value=id;box.onclick=()=>toggle(id);
        box.setAttribute('aria-pressed',String(draft.has(id)));
        if(person){
          const pic=div('grade-avatars');pic.innerHTML=gradePortrait(person.id);
          title.prepend(pic);title.append(el('small','muted',person.job));
        }else if(id[0]==='d'){
          const fold=iconButton(folded.has(id)?'closedNode':'tree',folded.has(id)?'Развернуть отдел':'Свернуть отдел',()=>{
            if(folded.has(id))folded.delete(id);else folded.add(id);draw();
            items.querySelector('[data-department="'+id+'"]')?.focus({preventScroll:true})
          });
          fold.dataset.department=id;fold.setAttribute('aria-expanded',String(!folded.has(id)));
          title.onclick=()=>{if(draft.size&&!draft.has(id))toggle(id);else fold.click()};row.append(fold);
        }
        box.append(glyph(draft.has(id)?'done':'plus'));row.append(title,box);items.append(row);
      }
      if(kind==='j')jobs.forEach((_,i)=>{if(match('j'+i))add('j'+i)});
      else departments.forEach((dept,i)=>{
        const id='d'+i,children=people.filter(p=>p.dept===dept&&match('p'+p.id));
        if(match(id))add(id);
        if(query||only||!folded.has(id))children.forEach(p=>add('p'+p.id,p));
      });
      if(!items.children.length)items.append(div('empty-msg','Ничего не найдено'));
      items.scrollTop=scroll;
      if(focused)(items.querySelector('button[value="'+CSS.escape(focused)+'"]')||mode).focus({preventScroll:true});
    }
    const grip=div('recipient-resize'),rail=div('recipient-rail card-tools sb-services');
    grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);e.preventDefault()};
    grip.onpointermove=e=>{
      if(!grip.hasPointerCapture(e.pointerId))return;
      const rect=shade.getBoundingClientRect();
      picker.style.width=Math.max(400,Math.min(shade.clientWidth,(rect.right-e.clientX)*shade.clientWidth/rect.width))+'px';
    };
    rail.append(cancel);
    const system=panel.querySelector('.card-tools');
    for(const n of system.querySelectorAll('.tool-placeholder + .tool-placeholder,.sb-note,.sb-note ~ span'))rail.append(n.cloneNode(true));
    picker.append(top,selected,bar,items,rail,grip);
    shade.dismiss=dismiss;
    shade.onclick=e=>{if(e.target===shade)dismiss()};
    shade.onkeydown=e=>{
      if(e.key==='Escape'){e.stopPropagation();dismiss()}
      if(e.key==='Tab'){
        const targets=[...picker.querySelectorAll('input,button')].filter(n=>n.offsetWidth&&!n.disabled);
        if(document.activeElement===(e.shiftKey?targets[0]:targets.at(-1))){
          e.preventDefault();targets[e.shiftKey?targets.length-1:0].focus();
        }
      }
    };
    draw();field.querySelector('input').focus();
  }
  function option(label,action,icon){
    const chip=el('button','chips chips--size-xl');
    chip.type='button';chip.onclick=action;
    if(icon){
      const symbol=glyph(icon);symbol.classList.add('chips__icon');chip.append(symbol);
    }
    chip.append(el('span','chips__caption',label));
    return chip;
  }
  for(const [label,kind] of [['Сотрудники, отделы','people'],['Должности','j']]){
    const row=div('line');
    row.append(option(label,()=>openRule('include',kind),kind==='j'?'jobs':'people'),
      option('Кроме',()=>openRule('exclude',kind)));
    prompt.append(row);
  }
  intro.append(art,prompt);
  const promptLine=div('rule-actions','Можно ');
  const link=(caption,key)=>Button({caption,href:'#recipient-'+key,viewMode:'link',buttonStyle:'link',size:'m',disabled:locked,
    onClick:event=>{event.preventDefault();openRule(key,'people')}});
  promptLine.append(link('добавить','include'),' или ',link('исключить','exclude'),' сотрудников, отделы, должности');
  root.addParticipants=done=>openRule('include','people',-1,done);
  root.append(intro,blocks,promptLine);root.refreshGroups=renderBlocks;renderBlocks();
  return root;
}
function emptyPanel(section,title,action){
  const block=div('panel-empty'),image=el('img');
  image.src='grade-'+section+'.png';image.alt='';
  block.append(div('empty-msg',title));
  if(action){
    const hint=div('preview-hint','Для предварительного просмотра нажмите ');
    hint.append(action);block.append(hint);
  }
  block.append(image);return block;
}
function documents(host,docs){
  if(!docs.length){host.append(emptyPanel('documents','Грейд не связан ни с одним документом'));return}
  let q='',type='';
  const rows=resultsList(),tools=div('line');
  function draw(){
    rows.replaceChildren();
    docs.filter(d=>(!type||d.type===type)&&[d.title,d.number,d.attachment,d.detail].join(' ').toLowerCase().includes(q)).forEach(d=>{
      const r=el('details','document-row');
      const summary=el('summary'),stamp=div('doc-date',d.date);
      stamp.append(div('muted',String(d.number)));
      const info=div('doc-info'),heading=div('doc-title',d.title);
      if(d.detail)heading.append(el('span','muted',d.detail));
      const names=d.authors||[d.author];
      const short=name=>name.replace(/ (\S)\S*/g,' $1.').replace('. ','.');
      const person=div('doc-person',names.map(short).join(', '));
      person.title=names.join(', ');
      info.append(heading,person);
      if(!d.authors)info.append(div('muted',d.type));
      if(d.attachment){
        const file=div('doc-attachment');
        file.append(glyph('attach',12),d.attachment);
        info.append(file);
      }
      const amount=div('doc-amount');
      const [whole,fraction]=d.amount.split(',');
      amount.append(whole,el('small','','.'+fraction));
      const status=div('doc-state '+d.status);
      status.title=d.status==='done'?'Проведён':'В обработке';
      status.append(glyph(d.status==='done'?'posted':'pending'));
      summary.append(stamp,info,div('doc-period',d.period),amount,status);
      r.append(summary,div('muted',[d.type,d.title+' № '+d.number,person.title,d.attachment].filter(Boolean).join(' · ')));rows.append(r);
    });
    if(!rows.children.length)rows.append(div('empty-msg','Ничего не найдено'));
    requestAnimationFrame(()=>scrollEdges(rows));
  }
  tools.append(search(v=>{q=v;draw()}),select('Раздел',[['','Все разделы'],...Array.from(new Set(docs.map(d=>d.type)),t=>[t,t])],v=>{type=v;draw()}));
  tools.hidden=true;tools.classList.add('doc-tools');
  const toggle=iconButton('search','Поиск и фильтр документов',()=>{
    tools.hidden=!tools.hidden;
    toggle.setAttribute('aria-expanded',String(!tools.hidden));
    if(!tools.hidden)tools.querySelector('input').focus();
  });
  toggle.setAttribute('aria-expanded','false');
  const mark=()=>toggle.classList.toggle('has-filter',!!(q||type));
  tools.addEventListener('input',mark);tools.addEventListener('change',mark);
  tools.addEventListener('click',()=>queueMicrotask(mark));
  host.append(toggle,tools,rows);draw();
}
// ExtControls/colorPicker:Panel — локальный вариант с иконками из 2690:46949.
function gradeColorPicker(g){
  const host=div('grade-color');
  const trigger=iconButton('lock','Выбрать цвет грейда',open);
  trigger.className='card-lock';trigger.disabled=locked;trigger.style.color=g.color;
  trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
  host.append(trigger);
  function open(){
    if(host.children.length>1)return;
    const grid=div('grade-palette');
    grid.role='dialog';grid.setAttribute('aria-label','Выбор цвета из палитры');
    const names=['Оранжевый','Синий','Зелёный','Золотистый','Коралловый','Фиолетовый','Сиреневый','Салатовый','Голубой','Лаймовый','Абрикосовый','Красный','Светло-синий','Мятный','Персиковый','Розовый','Лавандовый','Серо-синий'];
    function dismiss(restore=true){
      grid.remove();trigger.setAttribute('aria-expanded','false');
      if(restore)trigger.focus();
    }
    Grades.palette.forEach((color,i)=>{
      const item=iconButton('lock',names[i],()=>{g.color=color;trigger.style.color=color;dismiss()});
      item.className='grade-swatch';item.style.color=color;
      item.setAttribute('aria-pressed',String(color===g.color));
      item.tabIndex=color===g.color?0:-1;
      grid.append(item);
    });
    grid.onkeydown=e=>{
      if(e.key==='Escape'){e.stopPropagation();dismiss();return}
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[e.key];
      if(!step)return;
      e.preventDefault();e.stopPropagation();
      const cells=[...grid.children];
      const next=cells[(cells.indexOf(e.target)+step+cells.length)%cells.length];
      e.target.tabIndex=-1;next.tabIndex=0;next.focus();
    };
    grid.onfocusout=e=>{if(grid.isConnected&&!grid.contains(e.relatedTarget))dismiss(false)};
    host.append(grid);trigger.setAttribute('aria-expanded','true');
    grid.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  }
  return host;
}
let cardSession=null;
function paintModes(value,inPanel){
  document.querySelectorAll('.grade-service .df-radio').forEach((radio,i)=>{
    const label=radio.querySelector('span:last-child')||radio;
    if(i===0){
      const text=[...radio.childNodes,...label.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
      if(text)text.textContent=inPanel?'Пустое представление':'Первый вход';
    }
    radio.classList.toggle('is-on',i===value);
    radio.setAttribute('aria-checked',String(i===value));
    radio.tabIndex=i===value?0:-1;
  });
}
function switchCard(value){
  const session=cardSession;
  if(value===session.value)return;
  const selected=[...body.querySelectorAll('[role=tab]')].findIndex(t=>t.getAttribute('aria-selected')==='true');
  if(!session.examples.has(value)){
    const sample=value?seed(value)[0]:blank(session.id);
    sample.id=session.id;
    if(value){
      // Не включать людей, уже занятых нижестоящими грейдами.
      const lower=grades.slice(session.index+(session.creating?0:1));
      if(members([sample],sample.id).some(p=>owner(lower,p)!==-1)){
        sample.exclude=[];
        sample.include=people.filter(p=>owner(lower,p)===-1).slice(0,value===1?3:18).map(p=>'p'+p.id);
      }
    }
    session.examples.set(value,sample);
  }
  session.views.set(session.value,session.view());
  session.value=value;
  edit(session.index,session.creating,Math.max(0,selected),session);
}
function edit(index,creating=false,selected=0,session=null){
  if(!session){
    const original=creating?blank(serial++):structuredClone(grades[index]);
    const value=!original.name?0:mode===2?2:1;
    session={index,creating,initial:value,views:new Map(),id:original.id,value,examples:new Map([[value,original]])};
  }
  cardSession=session;
  const g=session.examples.get(session.value);
  paintModes(session.value,true);
  show(creating?'Новый грейд':g.name||'Грейд высшего уровня');
  const settings=div('settings'),participants=div('participants'),docs=div('documents');
  let {preview,calculated}=session.views.get(session.value)??{
    preview:(!creating||session.value!==session.initial)&&!!g.name&&!g.draft,calculated:false
  };
  session.view=()=>({preview,calculated});
  function candidate(){
    const next=grades.slice();next.splice(index,creating?0:1,g);return next;
  }
  function refresh(){
    participants.replaceChildren();
    if(preview){
      const next=candidate().map(x=>x===g?{...g,draft:false}:x);
      const ps=members(next,g.id);
      if(calculated)participants.append(div('muted','Предварительный состав'));
      employeeList(participants,ps,false,()=>settings.querySelector('.addressator').addParticipants(()=>{
        preview=true;calculated=true;refresh();participants.querySelector('.member-plus')?.focus();
      }));
    }else participants.append(emptyPanel('participants',g.draft?'Черновик · состав появится после публикации':'Список участников появится после сохранения',button('Сформировать',()=>{preview=true;calculated=true;refresh()})));
  }
  const changed=()=>{preview=false;error.textContent=''};
  const name=Input({size:'l',name:'Название',placeholder:'Название',value:g.name,onInput:e=>{g.name=e.target.value;error.textContent=''}});
  const description=Input({name:'Описание',placeholder:'Описание'});
  description.classList.add('input--textarea');
  const desc=el('textarea','input__control');
  desc.rows=1;desc.placeholder='Описание';desc.value=g.description;
  desc.oninput=()=>g.description=desc.value;
  description.querySelector('input').replaceWith(desc);
  panel.classList.add('card-mode');
  const closeButton=panel.querySelector('.card-close')||header.lastChild;
  const lock=gradeColorPicker(g);
  header.replaceChildren(lock,name,description);
  desc.setAttribute('aria-label','Описание');
  const rail=rightToolbar(panel,closeButton);
  footer.classList.add('card-actions');
  if(locked){name.querySelector('input').disabled=true;desc.disabled=true}
  if(creating&&grades.length>1){
    const positions=grades.map((x,i)=>[i+1,'После «'+(x.name||'Грейд высшего уровня')+'»']);
    const position=select('Позиция',positions,v=>{index=session.index=+v;changed()});
    position.value=index;settings.append(el('strong','','Позиция'),position);
  }
  settings.append(addressator(g,changed));
  documents(docs,g.docs);
  body.append(Tabs({selected,items:['Настройка','Участники','Документы'].map((caption,i)=>({caption,content:[settings,participants,docs][i]})),onSelect:i=>{if(!i&&!locked)settings.querySelector('.addressator').refreshGroups();if(i===1)refresh();if(i===2)requestAnimationFrame(()=>scrollEdges(docs.querySelector('.results')||docs))}}));
  const nav=body.querySelector('.tabs');
  nav.setAttribute('aria-orientation','vertical');
  const tabs=[...nav.children];
  for(const caption of ['Привилегии','зарплата']){
    const placeholder=el('button','future-section',caption);
    placeholder.disabled=true;nav.parentElement.append(placeholder);
  }
  nav.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    tabs[(tabs.indexOf(e.target)+(e.key==='ArrowDown'?1:2))%3].click();
  });
  if(selected===1)refresh();
  function save(draft){
    const title=g.name.trim();
    if(!title){error.textContent='Укажите название грейда';body.querySelector('[role=tab]').click();name.querySelector('input').focus();return}
    const next=candidate(),p=conflict(next,g);
    if(p){
      const lower=next.find(x=>x.id===owner(next.slice(index+1),p));
      error.textContent=p.name+' входит в более низкий грейд «'+lower.name+'». Исключите сотрудника из условий этого грейда.';
      return;
    }
    g.name=title;g.draft=draft;commit(next);
  }
  if(!creating&&g.id!==0){
    const remove=button('Удалить',()=>{
      remove.hidden=true;body.hidden=true;footer.hidden=true;error.textContent='';
      const confirm=div('confirm'),dest=select('Изменить на',[[-1,'Без грейда'],...grades.filter(x=>x!==grades[index]&&!x.draft&&x.name).map(x=>[x.id,x.name])]);
      confirm.append(el('h3','','Удалить грейд?'),div('','Перенести участников и заменить грейд в документах'),dest,
        button('Да',()=>{
          const next=structuredClone(grades),[old]=next.splice(index,1);
          transfer(next,members(grades,g.id).map(p=>p.id),+dest.value);
          const target=next.find(x=>x.id===+dest.value);
          if(target)target.docs.push(...old.docs);
          cancel();commit(next);
        },true),button('Отмена',cancel));
      function cancel(){confirm.remove();body.hidden=footer.hidden=remove.hidden=false;remove.focus()}
      panel.append(confirm);dest.focus();
    });
    remove.classList.add('card-remove');remove.title='Удалить';rail.querySelector('.sb-note').before(remove);
  }
  else{
    const disabled=el('button','card-remove');
    disabled.disabled=true;disabled.title='Удаление недоступно';
    rail.querySelector('.sb-note').before(disabled);
  }
  const canDraft=!!((creating||g.draft)&&g.id);
  const menu=div('save-options');menu.hidden=true;
  const done=button('Сохранить',()=>{
    if(!canDraft){save(false);return}
    if(hideSaveOptions())return;
    menu.hidden=false;done.setAttribute('aria-expanded','true');
    menu.firstChild.focus();
  },true);
  done.classList.add('card-done');done.title='Сохранить';
  done.setAttribute('aria-label','Сохранить');done.prepend(glyph('done',24));
  footer.append(done);
  if(canDraft){
    done.setAttribute('aria-expanded','false');
    const choose=draft=>{hideSaveOptions();done.focus();save(draft)};
    menu.append(button('Как черновик',()=>choose(true)),button('Опубликовать сейчас',()=>choose(false)));
    footer.append(menu);
  }
  closeButton.setAttribute('aria-label','Закрыть');
  const removeButton=rail.querySelector('.card-remove');
  if(removeButton){
    removeButton.setAttribute('aria-label',removeButton.disabled?'Удаление недоступно':'Удалить');
    removeButton.prepend(glyph('remove',24));
  }
  if(locked){
    header.classList.add('read-only');
    settings.querySelectorAll('details').forEach(n=>n.inert=true);
    settings.querySelectorAll('input,textarea,select,button').forEach(n=>n.disabled=true);
    footer.replaceChildren();
  }
  if(!selected&&!locked){
    const titleInput=name.querySelector('input');
    titleInput.focus();
    titleInput.setSelectionRange(0,0);
    titleInput.scrollLeft=0;
  }
}
stage.addEventListener('screenchange',({detail})=>{
  const [w,h]={monitor:[1600,900],wide:[1280,768],small:[1024,768]}[detail];
  stage.dataset.size=w;
  shell.style.width=w+'px';shell.style.height=h+'px';
});
stage.addEventListener('examplechange',({detail})=>{
  mode=detail;close();grades=seed(mode);list.scrollTop=0;render();
});
const service=$('.df-panel');
if(service){
  service.classList.add('grade-service');
  const scenarios=service.querySelector('.df-card--scen');
  const toggle=el('label','switch switch--size-s point-toggle');
  toggle.innerHTML='<span class="switch__caption">Точки</span><input class="switch__input" type="checkbox" role="switch" checked><span class="switch__button"></span>';
  scenarios.append(toggle);
  const control=toggle.querySelector('input');
  control.onchange=()=>stage.classList.toggle('dots',control.checked);
  control.onchange();
  const radios=[...scenarios.querySelectorAll('.df-radio')];
  // В карточке переключаются её примеры. Сценарий demo-frame остаётся прежним.
  scenarios.addEventListener('click',e=>{
    const radio=e.target.closest('.df-radio');
    if(!cardSession||!radio)return;
    e.stopPropagation();
    switchCard(radios.indexOf(radio));
    radio.focus();
  },true);
  scenarios.addEventListener('keydown',e=>{
    if(!radios.includes(e.target)||!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const next=radios[(radios.indexOf(e.target)+(e.key==='ArrowDown'?1:2))%3];
    next.click();next.focus();
  });
  const info=service.querySelector('.df-team').parentElement;
  info.classList.add('grade-info');
  info.querySelectorAll('.df-team__link').forEach(a=>{a.removeAttribute('href');a.setAttribute('aria-disabled','true')});
  info.prepend(div('service-state','Демо 0.6  18.12.26'),div('service-summary','Пример реестра.\nДанные вымышлены.'));
}
render();
})();
