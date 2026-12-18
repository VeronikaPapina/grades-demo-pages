const stage = document.querySelector('#stage');
const width = 1600;
const height = 900;
stage.style.width = width + 'px';
stage.style.height = height + 'px';

async function checkResources() {
  const missing = [...document.querySelectorAll('link[rel=stylesheet]')]
    .filter(link => !link.sheet).map(link => link.href.split('/').pop());
  if (!window.DemoFrame) missing.push('demo-frame.js');
  const fonts = ['400 16px Inter', '600 16px Inter', '16px cbuc-icons',
    '24px cbuc-icons24', '16px Accordion-Font', '16px "Maison Neue Extended"'];
  await Promise.all(fonts.map(async font => {
    const faces = await document.fonts.load(font).catch(() => []);
    if (!faces.length) missing.push(font);
  }));
  if (missing.length) {
    const errors = document.querySelector('#errors');
    errors.textContent = 'Не загрузились ресурсы — ' + missing.join(', ');
    errors.hidden = false;
  }
}

window.addEventListener('load', checkResources);
const gradeFrame=window.DemoFrame?.mount({
  width, height, stage,
  head: { title: 'Грейды', version: '0.6', status: 'Функциональный прототип' },
  devices: [
    {id:'small',icon:'laptop',label:'Ноутбук 1024×768',size:'1024х768',name:'ноутбук'},
    {id:'wide',icon:'laptop',label:'Ноутбук 1280×768',size:'1280х768',name:'ноутбук'},
    {id:'monitor',icon:'monitor',label:'Монитор 1600×900',size:'1600х900',name:'монитор'}
  ],
  device:'monitor',
  scenarios:['Первый вход','Типовое представление','Максимальное представление'].map((title,i)=>({id:String(i),title})),
  value:{scenario:'0'},
  onDevice:id=>stage.dispatchEvent(new CustomEvent('screenchange',{detail:id})),
  onChange:({scenario})=>stage.dispatchEvent(new CustomEvent('examplechange',{detail:Number(scenario)})),
  team:[
    {label:'',name:'Автор демоверсии',links:[
      {title:'Карточка грейда',href:'#stage'},
      {title:'Реестр грейдов',href:'#stage'}
    ]},
    {label:'',name:'Команда проекта'}
  ]
});
