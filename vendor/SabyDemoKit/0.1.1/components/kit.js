(()=>{
'use strict';
const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;return e};
function glyph(code){let i=el('span','btn__icon',String.fromCodePoint(code));i.setAttribute('aria-hidden','true');return i}
function Button({caption='Кнопка',viewMode='outlined',buttonStyle='primary',size='m',icon,disabled=false,onClick,href}={}){
 let e=el(href?'a':'button','btn btn--'+viewMode+' btn--style-'+buttonStyle+' btn--size-'+size);
 if(href){e.setAttribute('role','link');if(!/^(https?:|#|\.\.?\/)/i.test(href))throw Error('URL');if(!disabled)e.href=href;else{e.classList.add('is-readonly');e.setAttribute('aria-disabled','true')}}else{e.type='button';e.disabled=disabled}
 if(icon)e.append(glyph(icon));e.append(el('span','btn__caption',caption));if(onClick&&!disabled)e.onclick=onClick;return e
}
function Input({label='',name='Текст',placeholder='',size='m',value='',contrast=false,readOnly=false,disabled=false,onInput}={}){
 const e=el('label','input input--size-'+size+(contrast?' input--contrast':'')),b=el('span','input__body'),f=el('span','input__field'),i=el('input','input__control');
 if(label)e.append(el('span','input__label',label));else i.setAttribute('aria-label',name);
 Object.assign(i,{placeholder,value,readOnly,disabled});if(onInput)i.oninput=onInput;f.append(i);b.append(f);e.append(b);return e
}
function Checkbox({caption='Содержание',value=false,disabled=false,viewMode='outlined',onChange}={}){
 const e=el('label','checkbox checkbox--'+viewMode+(disabled?' is-readonly':'')),i=el('input','checkbox__input');
 i.type='checkbox';i.checked=value===true;i.indeterminate=value===null;i.disabled=disabled;if(onChange)i.onchange=onChange;
 e.append(i,el('span','checkbox__box'),el('span','checkbox__caption',caption));return e
}
function Icon({code=59874,size='m',label}={}){
 const i=el('span','sdk-icon',String.fromCodePoint(code));i.style.setProperty('--glyph','var(--icon-icon_size-icon-size_'+size+')');
 if(size!=='m')i.dataset.small='';if(label){i.role='img';i.setAttribute('aria-label',label)}else i.setAttribute('aria-hidden','true');return i
}
function Counter({value=0,label='Количество',live=false}={}){
 const e=el('span','sdk-counter',String(value));e.setAttribute('role','group');e.setAttribute('aria-label',label+' '+value);if(live)e.setAttribute('aria-live','polite');return e
}
let seq=0;
function Tabs({items,selected=0,label='Разделы',style='primary',onSelect}){
 const wrap=el('div','sdk-tabs'),nav=el('div','tabs tabs--no-border tabs--style-'+style),prefix='sdk'+(++seq)+'-';nav.role='tablist';nav.setAttribute('aria-label',label);wrap.append(nav);
 function choose(k,notify){Array.from(nav.children).forEach((t,i)=>{t.tabIndex=k===i?0:-1;t.setAttribute('aria-selected',String(k===i));wrap.children[i+1].hidden=i!==k});if(notify){nav.children[k].focus();onSelect?.(k)}}
 items.forEach(({caption,content,leading},i)=>{
 const t=el('button','tabs__item'),panel=el('div','sdk-panel');t.type='button';t.role='tab';t.id=prefix+i;panel.id=t.id+'p';panel.role='tabpanel';panel.tabIndex=0;
 t.setAttribute('aria-controls',panel.id);panel.setAttribute('aria-labelledby',t.id);if(leading)t.append(...leading);
 const l=el('span','tabs__caption',caption);l.dataset.caption=caption;t.append(l);panel.append(content??'');nav.append(t);wrap.append(panel);
 t.onclick=()=>choose(i,true);t.onkeydown=e=>{let k={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:items.length-1}[e.key];if(k!==undefined){e.preventDefault();choose((k+items.length)%items.length,true)}}});
 if(items.length)choose(items[selected]?selected:0,false);return wrap
}
window.SabyDemoKit=Object.freeze({version:'0.1.1',Button,Input,Checkbox,Icon,Tabs,Counter});
})();
