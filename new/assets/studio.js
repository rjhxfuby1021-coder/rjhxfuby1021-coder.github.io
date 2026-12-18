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
  let preset=task.value;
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
  if($('#prices'))new IntersectionObserver(([entry],observer)=>{
    if(entry.isIntersecting){goal('prices_view');observer.disconnect()}
  }).observe($('#prices'));
  form.addEventListener('input',()=>goal('lead_start'),{once:true});
  form.onsubmit=async e=>{
    e.preventDefault();
    const contact=form.elements.contact;
    if(!task.value.trim()||!contact.value.trim()){status.textContent='Укажите задачу и контакт для ответа.';return}
    const btn=form.querySelector('button');
    if(btn.disabled)return;
    const text=['Заявка с сайта',location.pathname,task.value.trim(),contact.value.trim()].join('\n');
    btn.disabled=true;status.textContent='Отправляю…';
    try{
      const response=await fetch('https://texspeckps-form.texspeckps.workers.dev',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:AbortSignal.timeout(15000)});
      if(!response.ok||!(await response.json()).ok)throw Error();
      status.textContent='Заявка отправлена. Спасибо! Отвечу по указанному контакту.';
      form.reset();preset=task.value;goal('lead_sent');
    }catch{
      status.innerHTML='Не удалось подтвердить отправку. Текст сохранён в форме. <a class="more" href="https://t.me/PavelTexSpec">Написать Павлу в Telegram ↗</a>';
    }finally{btn.disabled=false}
  };
})();
