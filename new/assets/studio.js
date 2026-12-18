(() => {
  const $ = sel=>document.querySelector(sel);
  const all = sel=>Array.from(document.querySelectorAll(sel));
  function goal(name, data={}) {
    if(typeof window.ym==='function') for(const id of [112984847,111630027]) { try { window.ym(id,'reachGoal',name,data); } catch {} }
  }
  const menu=$('#menu'), nav=$('#nav');
  function toggle(open) {
    menu.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('open',open);
  }
  menu.onclick=()=>toggle(!nav.classList.contains('open'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')){toggle(false);menu.focus()}});
  const form=$('#contact form'), task=form.elements.task, status=form.querySelector('[role=status]');
  new IntersectionObserver(([entry])=>{
    document.body.classList.toggle('at-contact',entry.isIntersecting);
  }).observe($('#contact'));
  let preset=task.value;
  const plans = {
    'Сайт':['Лендинг','Сайт компании','Интернет-магазин'],
    'Бот':['Онлайн-запись','Продажи','Консультации'],
    'Онлайн-школа':['Первый запуск','Перенос курсов','Настройка кабинета'],
    'Автоматизация':['Передача заявок в CRM','Рассылки','Оплата и выдача доступа'],
    'Нужна консультация':['Получать больше заявок','Сократить ручную работу','Обновить дизайн']
  };
  const prompts=['Что вам нужно?','Выберите задачу','Что уже есть?','Когда начать?'];
  const answers=[];
  const builder=$('#builder');
  function option(label,action){
    const button=document.createElement('button');
    button.type='button';button.textContent=label;button.onclick=action;builder.append(button);
  }
  function draw(){
    const n=answers.length;
    builder.replaceChildren();
    const header=document.createElement('strong');
    header.tabIndex=-1;
    header.textContent=n===4?'Состав проекта':(n+1)+' / 4 · '+prompts[n];
    builder.append(header);header.focus({preventScroll:true});
    const options=[Object.keys(plans),plans[answers[0]],['Только идея','Готовые материалы','Действующий проект'],['В ближайшие дни','В течение месяца','Обсудим сроки']];
    if(n===4){
      const scope=['структура, дизайн, сборка и проверка сайта','сценарий, настройка и проверка диалога','структура курсов, настройка кабинета и доступов','схема обмена данными, подключение и тест','разбор задачи и план действий'][Object.keys(plans).indexOf(answers[0])];
      const summary=answers.join(' · ')+'. В план входит '+scope+'.';
      const p=document.createElement('p');p.textContent=summary;builder.append(p);
      option('Добавить в заявку →',()=>{
        const value=[task.value.trim(),summary].filter(Boolean).join('\n');
        if(value.length>task.maxLength){p.textContent='Сократите текст заявки, чтобы добавить план.';return}
        task.value=value;goal('plan_added');task.focus();builder.replaceChildren();answers.length=0;begin();
      });
    }else options[n].forEach(label=>option(label,()=>{answers.push(label);draw()}));
    option('← Назад',()=>{builder.replaceChildren();if(answers.length){answers.pop();draw()}else begin()});
  }
  function begin(){option('Собрать задачу за 4 шага →',()=>{goal('plan_started');draw()})}
  begin();
  const style=new URLSearchParams(location.search).get('style');
  if(style && style.length<60 && !task.value)task.value='Нравится оформление «'+style+'». ';
  const buttons=all('.walk button');
  buttons.forEach(b=>b.onclick=()=>{
    buttons.forEach(el=>{el.setAttribute('aria-pressed',el===b);el.nextElementSibling.hidden=el!==b});
  });
  buttons[0]?.click();
  const photos=all('.device a,.shots a');
  if(photos.length){
    const viewer=document.createElement('dialog');
    viewer.className='viewer';
    viewer.innerHTML='<div><button aria-label="Назад">←</button><span aria-live="polite"></span><button aria-label="Далее">→</button><button aria-label="Закрыть">×</button></div><img alt="">';
    document.body.append(viewer);
    let at=0;
    const show=i=>{
      at=(i+photos.length)%photos.length;
      const link=photos[at];
      viewer.querySelector('img').src=link.href;
      viewer.querySelector('img').alt=link.firstElementChild.alt;
      viewer.querySelector('span').textContent=(at+1)+' / '+photos.length;
      viewer.scrollTop=0;
    };
    photos.forEach((a,i)=>a.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey)return;
      e.preventDefault();viewer.showModal();show(i);
    });
    const [prev,next,close]=viewer.querySelectorAll('button');
    prev.onclick=()=>show(at-1);next.onclick=()=>show(at+1);close.onclick=()=>viewer.close();
    viewer.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()};
  }
  const events=$('#events');
  if(events){
    const states={web_watch:'Просмотр вебинара',web_pay:'Переход к оплате',ch_renew:'Продление подписки',ch_off:'Подписка отключена',lm_check:'Проверяем подписку',lm_q_ok:'Вопрос принят',quiz_calc:'Считаем баллы',quiz_res:'Подбираем результат',quiz_aband:'Напоминание о тесте',wh_spin:'Розыгрыш приза',wh_res:'Результат розыгрыша',ld_phone:'Запрашиваем телефон',ld_way:'Выбор способа связи',ld_card:'Карточка заявки в CRM',ld_measure_ok:'Заявка на замер',rf_share:'Персональная ссылка',rf_hist:'История приглашений',rf_cab:'Кабинет участника',bk_5:'Услуга выбрана',bk_6:'Мастер выбран',bk_7:'Дата выбрана',bk_8:'Проверяем свободные окна',bk_9:'Время выбрано',bk_10:'Запрашиваем контакт',bk_11:'Сверяем данные записи',bk_12:'Запись создана',bk_12_seen:'Администратор получил уведомление',bk_13:'Напоминание о визите',bk_cancel:'Запись отменена',bk_cancel_seen:'Время снова доступно',bk_drop:'Черновик удалён'};
    let history=[];
    const badge=document.createElement('div');badge.className='mobile-event';$('#botchat-mount').before(badge);
    window.addEventListener('demo-step',({detail:id})=>{
      if(id.endsWith('_intro'))history=[];
      const note=states[id]||(id.endsWith('_intro')?'Диалог начат':id.endsWith('_exit')?'Сценарий завершён':id.endsWith('_crm')?'Обновляем карточку в CRM':id.includes('seen')?'Уведомление сотруднику':id==='menu'?'Выбор сценария':'');
      if(!note)return;
      if(history.at(-1)!==note)history.push(note);
      badge.textContent='Демо · '+note;
      events.replaceChildren(...history.slice(-3).map(t=>{const row=document.createElement('div');row.textContent='✓ '+t;return row}));
    });
  }
  const motion=matchMedia('(prefers-reduced-motion:no-preference)');
  const stageEl=$('.stage');
  if(stageEl&&motion.matches&&matchMedia('(pointer:fine)').matches){
    stageEl.onpointermove=e=>{const r=stageEl.getBoundingClientRect();stageEl.style.translate=(e.clientX-r.left-r.width/2)*.025+'px '+(e.clientY-r.top-r.height/2)*.03+'px'};
    stageEl.onpointerleave=()=>stageEl.style.translate='';
  }

  document.addEventListener('click',e=>{
    if(!menu.contains(e.target))toggle(false);
    const a=e.target.closest('a');
    if(!a)return;
    if(innerWidth>920 && a.getAttribute('href')==='#contact')task.focus({preventScroll:true});
    if(a.hostname==='t.me')goal('telegram_click');
    if(a.dataset.task && (!task.value || task.value===preset))task.value=preset=a.dataset.task;
  });
  const slides=all('.stage a'), names=all('.controls a');
  let current=0;
  all('.controls button').forEach((btn,i)=>btn.onclick=()=>{
    current=(current+(i?1:-1)+slides.length)%slides.length;
    $(".hero").dataset.slide=current;
    slides.forEach((s,j)=>{s.hidden=names[j].hidden=j!==current});
  });
  if(slides.length){
    const stage=$('.stage');
    new IntersectionObserver(([entry])=>{
      document.body.classList.toggle('past-hero',entry.boundingClientRect.bottom<=70);
    },{rootMargin:'-70px 0px 0px 0px'}).observe($('.hero'));
    $('.show').addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const direction=e.key==='ArrowRight'?1:0;
      const button=all('.controls button')[direction];
      button.click();
      button.focus({preventScroll:true});
    });
    let start;
    stage.addEventListener('touchstart',e=>{start=e.touches[0]}, {passive:true});
    stage.addEventListener('touchend',e=>{
      if(!start)return;
      const end=e.changedTouches[0], dx=end.clientX-start.clientX;
      if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5)
        all('.controls button')[dx<0?1:0].click();
      start=null;
    });
  }
  const filters=all('[data-filter]');
  function filter(key){
    filters.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter===key)));
    all('[data-kind]').forEach(x=>x.hidden=key!=='all' && x.dataset.kind!==key);
  }
  if(filters.length){
    const key=location.hash.slice(1);
    if(filters.some(b=>b.dataset.filter===key))filter(key);
    filters.forEach(b=>b.onclick=()=>{filter(b.dataset.filter);history.replaceState(null,'','#'+b.dataset.filter)});
  }
  const box=$('#botchat-mount');
  if(box){
    window.DATA={pages:{form:'#contact'}};
    let loading=false, requested;
    const buttons=all('.choices button');
    window.addEventListener('bot-scenario',({detail:{code,complete}})=>{
      goal(complete?'bot_complete':'bot_start',{scenario:code});
      if(!complete)select(code);
    });
    function select(code){
      const choice=buttons.find(b=>b.dataset.code===code);
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
      $('#explain').textContent=choice.dataset.description;
      $('#demo [data-task]').dataset.task='Чат-бот — '+choice.textContent;
    }
    function activate(code){
      select(code);
      window.BotChat.open(code);
      if(innerWidth<921)box.scrollIntoView({block:'center'});
    }
    function load(code){
      if(window.BotChat){activate(code);return}
      if(code)requested=code;
      if(loading)return;
      loading=true;
      const script=document.createElement('script');
      script.src='/assets/botchat.js?v='+document.body.dataset.botVersion;
      script.onload=()=>{if(requested)activate(requested)};
      script.onerror=()=>{loading=false;box.innerHTML='<a href="https://t.me/Bot_PortfolioRabot">Попробовать в Telegram ↗</a>'};
      box.replaceChildren();
      document.body.append(script);
    }
    all('[data-code]').forEach(b=>b.onclick=()=>load(b.dataset.code));
    new IntersectionObserver(([entry],observer)=>{
      if(entry.isIntersecting){observer.disconnect();load()}
    },{rootMargin:'350px'}).observe(box);
  }
  if(/^\/portfolio\/.+/.test(location.pathname))goal('case_view',{project:location.pathname});
  if(location.hash==='#prices')location.replace('#contact');
  form.addEventListener('input',()=>goal('lead_start'),{once:true});
  form.addEventListener('input',()=>{if(!form.querySelector('button').disabled)status.textContent=''});
  form.onsubmit=async e=>{
    e.preventDefault();
    const contact=form.elements.contact;
    if(!task.value.trim()||!contact.value.trim()){status.textContent='Укажите задачу и контакт для ответа.';return}
    const btn=form.querySelector('button');
    if(btn.disabled)return;
    const text=['Заявка с сайта',location.pathname,task.value.trim(),contact.value.trim()].join('\n');
    btn.disabled=task.readOnly=contact.readOnly=true;status.textContent='Отправляю…';
    try{
      const response=await fetch('https://texspeckps-form.texspeckps.workers.dev',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:AbortSignal.timeout(15000)});
      if(!response.ok||!(await response.json()).ok)throw Error();
      status.textContent='Заявка отправлена. Спасибо! Отвечу по указанному контакту.';
      form.reset();preset=task.value;goal('lead_sent');
    }catch{
      status.innerHTML='Не удалось подтвердить отправку. Текст сохранён в форме. <a class="more" href="https://t.me/PavelTexSpec">Написать Павлу в Telegram ↗</a>';
    }finally{btn.disabled=task.readOnly=contact.readOnly=false}
  };
})();
