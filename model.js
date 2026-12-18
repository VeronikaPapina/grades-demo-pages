const Grades = (() => {
  const departments = ['Дирекция','Разработка','Продажи','Маркетинг','Поддержка','Финансы','Проектный офис','Логистика'];
  const jobs = ['Руководитель','Специалист','Аналитик','Координатор'];
  const surnames = 'Ветров Жаров Кораблев Рябов Озеров Снежин Ручьев Долин Леснов Речкин Полянов Вишнев'.split(' ');
  const names = ['Алексей','Михаил','Павел','Иван','Денис','Антон','Вадим','Андрей'];
  const women = ['Анна','Мария','Ирина','Елена','Вера','Ольга','Дарья','Софья'];
  const people = Array.from({length:96},(_,id)=>{
    const deptIndex=Math.floor(id/12);
    const female=id%2===(deptIndex%3===2?0:1);
    return {
    id,photoIndex:female?Math.floor(id/2):null,
    name:female?surnames[id%12]+'а '+women[(deptIndex+Math.floor(id%12/2))%women.length]+' '+(['Ильинична','Олеговна','Сергеевна','Андреевна','Павловна','Ивановна'][Math.floor(id%12/2)]):
      surnames[id%12]+' '+names[deptIndex]+' '+(id%2?'Ильич':'Олегович'),
    dept:departments[deptIndex],job:jobs[id%4]
    };
  });
  // demo/back 2690:46949. Цвет хранится в грейде независимо от порядка.
  const palette=["#f6733c","#5c94fb","#4aba7a","#fabf5a","#ff6e6e","#7a69ff","#c968ff","#a5e892","#6ec2ff","#bbe109","#faa75a","#dc2219","#c9dcff","#c7ffdf","#ffe2c7","#ffc7c7","#cec7ff","#618bb8"];
  function blank(id){
    return {id,color:palette[0],name:'',description:'',include:[],exclude:[],docs:[],draft:false};
  }
  function seed(mode){
    const labels=['Top-secret','Специалисты высоких категорий','Руководители и менеджеры проектов','Специалисты','Начальный уровень'];
    const notes=['Топ-менеджмент компании с расширенными полномочиями и максимальным набором привилегий. Сотрудники этого уровня получают лучшие условия работы, включая премиальный соцпакет, особые условия командировок и дополнительные корпоративные привилегии.',
      'Квалифицированные сотрудники с расширенным соцпакетом и дополнительными компенсациями за профессиональные достижения.',
      'Руководители отделов и ведущие специалисты с базовым набором привилегий, улучшенными условиями страхования и дополнительными льготами.','Сотрудники поддерживающих подразделений с базовым набором льгот и компенсаций','Новые сотрудники на испытательном сроке с минимальным социальным пакетом'];
    const top=mode===1?['p0','p1','p2']:[['d0'],['d5']];
    return labels.slice(0,[1,2,5][mode]).map((name,id)=>mode===0?blank(0):{
      ...blank(id),color:palette[[0,1,2,3,5][id]],name,description:notes[id],include:id?['d'+id]:top,exclude:!id&&mode===2?['p66','p67','p68','p69','p70','p71']:[],
      docs:id>1?[]:['Приём на работу','Трудовой договор','Индексация','Перевод','Приказ об изменении оклада',...(mode===2?['Отпуск','Переработка','Премирование']:[])].map((title,i)=>({title,number:100+id*10+i,
        date:'0'+(i+1)+'.07.26',period:i===3?'01.07–31.07.26':'15.07.26',
        attachment:['Трудовой договор','','Приказ об индексации','Заявление на перевод','Дополнительное соглашение'][i]||'',
        detail:['','','Оклад суммой','','','Ежегодный','В счёт отгула'][i]||'',
        authors:i===2?people.slice(id*12+i,id*12+i+(mode===2?8:3)).map(p=>p.name):null,
        author:people[id*12+i].name,amount:(118-i*12)+' 000,00',status:i===3?'pending':'done',type:i%2?'Бухгалтерия':'Кадры'}))
    });
  }
  // Старые одиночные условия и новые блоки объединены по ИЛИ.
  function matches(rules,p){
    const who=['p'+p.id,'d'+departments.indexOf(p.dept)],job='j'+jobs.indexOf(p.job);
    return rules.some(rule=>{
      if(typeof rule==='string')return who.includes(rule)||rule===job;
      const staff=rule.filter(id=>id[0]!=='j'),roles=rule.filter(id=>id[0]==='j');
      return rule.length&&(!staff.length||staff.some(id=>who.includes(id)))&&(!roles.length||roles.includes(job));
    });
  }
  const eligible=(g,p)=>matches(g.include,p)&&(g.overrides?.includes(p.id)||!matches(g.exclude,p));
  function owner(list,p){
    for(let i=list.length-1;i>=0;i--) if(!list[i].draft&&eligible(list[i],p))return list[i].id;
    return -1;
  }
  const members=(list,id)=>people.filter(p=>owner(list,p)===id);
  function conflict(list,g){
    const lower=list.slice(list.indexOf(g)+1);
    return people.find(p=>eligible(g,p)&&owner(lower,p)!==-1);
  }
  function transfer(list,ids,target){
    for(const id of ids){
      const key='p'+id;
      for(const g of list){
        if(g.draft)continue;
        g.include=g.include.flatMap(k=>{
          if(!Array.isArray(k))return k===key?[]:[k];
          const rest=k.filter(v=>v!==key);
          return k.includes(key)&&!rest.some(v=>v[0]!=='j')?[]:[rest];
        });
        g.exclude=g.exclude.filter(k=>k!==key);
        g.overrides=(g.overrides||[]).filter(v=>v!==id);
        if(g.id===target){
          if(matches(g.exclude,people[id]))g.overrides.push(id);
          if(!matches(g.include,people[id]))g.include.push(key);
        }
        else if(matches(g.include,people[id]))g.exclude.push(key);
      }
    }
  }
  return {palette,people,departments,jobs,seed,blank,members,conflict,transfer,owner};
})();
