// Static storefront. Read the same project and price records as the themes.
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function studio(root, metrics, domain) {
  const site = path.join(root,'site'), ctx = {window:{}};
  const read = name => fs.readFileSync(path.join(site,name),'utf8');
  vm.runInNewContext(read('assets/content.js'),ctx);
  const c = ctx.window.CONTENT, images = require('./data/images.json');
  const bot = read('assets/data.js').match(/window\.DATA\.bot = (\{[\s\S]*?\n\});/)[1];
  const scenarios = vm.runInNewContext('('+bot+')').scenarios;
  const esc = s => String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const file = src => (images[src] || src).replace(domain,'');
  const portrait = '/img/3366-6336-4861-a230-666439386134-noroot.webp';
  const byId = id => c.cases.find(x=>x.id===id);
  const featured = ['cafe-shop','maxfit','ekskurpiter','sb-jador','nizhavtovykup','pro-technik'];
  const projects = [...new Set([...featured.map(byId),...c.cases])];
  const titles = {qledger:'QLedger · Финансовая платформа','cafe-shop':'Кафе «Приятного аппетита»',maxfit:'Школа MAXFIT',ekskurpiter:'Экскурпитер','sb-jador':'Салон «Жадор»',nizhavtovykup:'НижАвтоВыкуп','vera-portfolio':'Портфолио Веры'};
  const title = x=>esc(titles[x.id]||x.title);
  const route = x=>'/portfolio/'+x.id+'/';
  const groups = [
    ['sites','Сайты на Tilda','Лендинг, сайт компании или магазин с каталогом, оплатой и доставкой.','tilda',['cafe-shop','ekskurpiter','maxfit'],[0,1,2]],
    ['bots','Чат-боты на Salebot','Запись на услуги, ответы на вопросы и сбор заявок в Telegram.','salebot',['sb-jador','sb-cafe','sb-channel'],[2,10,9]],
    ['getcourse','Онлайн-школы на GetCourse','От первого урока до выдачи доступа после оплаты. Настрою кабинеты, рассылки и проверку заданий.','getcourse',['pro-technik','sb-course','maxfit'],[0,1,2]],
    ['design','Дизайн в Figma','Спроектирую структуру, соберу прототип и подготовлю макеты для компьютера и телефона.','figma',['bukh-hero','nova-symphony','figma-webinar'],[0,2,3]],
    ['automation','Автоматизация продаж','Свяжу сайт, бота, оплату и рассылки. Проверю, куда приходит заявка и что видит клиент на каждом шаге.','salebot',['sb-cafe','sb-course','sb-referral'],[0,11,12]],
    ['webinars','Вебинары и рассылки','Настрою регистрацию, напоминания, вебинарную комнату и письма после эфира.','webinar',['sb-autowebinar','webinar-landing','sb-course'],[0,1,2]]
  ];
  const gallery = xs=>'<div class="works">'+xs.map(x=>`<a class="work" href="${route(x)}" data-kind="${x.dir}"><div><img loading="lazy" src="${file(x.cover)}" alt="${esc(x.type)}"></div><small>${esc(x.type)}</small><h3>${title(x)} ↗</h3></a>`).join('')+'</div>';
  const label = s=>'<div class="label">'+s+'</div>';
  const section = (id,name,h,body)=>`<section id="${id}">${label(name)}<h2>${h}</h2>${body}</section>`;
  const ask = (task,caption='Обсудить задачу')=>`<a class="btn" href="#contact" data-task="${esc(task)}">${caption} <span>↗</span></a>`;
  const services = groups.map(([slug,name,desc],i)=>`<a class="service" href="/${slug}/"><small>0${i+1}</small><h3>${name}</h3><span>${desc}</span><b>↗</b></a>`).join('');
  const demo = section('demo','Интерактивная демонстрация','Попробуйте бота в деле',`<p>Выберите сценарий и пройдите его как клиент. Оплата учебная, паузы сокращены до нескольких секунд. Используйте вымышленные данные.</p><div class="demo"><div class="lab"><div class="choices">${scenarios.map(([code,,name,desc])=>`<button type="button" data-code="${code}" data-description="${esc(desc)}" aria-pressed="false">${name}</button>`).join('')}</div><div class="log"><small>За кулисами · симуляция</small><div aria-live="polite" id="events">Запустите диалог, чтобы увидеть работу системы.</div></div><p id="explain">Например, запишитесь в студию красоты и выберите мастера.</p>${ask('Чат-бот','Хочу похожего бота')}</div><div id="botchat-mount"><button class="btn" data-code="booking">Начать онлайн-запись →</button></div></div>`);
  const quotes = ['vera-portfolio','cafe-shop','maxfit'];
  const reviews = list=>'<div class="quotes">'+list.map(id=>{const r=c.reviews[quotes.indexOf(id)];return `<figure><blockquote>«${esc(r.text)}»</blockquote><figcaption>${esc(r.name)} · <a href="${route(byId(id))}">${esc(r.project)} ↗</a></figcaption></figure>`}).join('')+'</div>';

  const about = `<section id="about" class="about"><img loading="lazy" src="${portrait}" alt="Павел Корчагин"><div>${label('Обо мне · Москва, удалённо')}<h2>Павел Корчагин</h2><p>Я дизайнер и технический специалист. Со мной можно начать с наброска или прийти с готовым макетом. Сам проектирую страницы, собираю их на Tilda и настраиваю то, что происходит после нажатия кнопки.</p><p>Начинаю с вопроса «Что человеку нужно сделать на сайте?». Для туриста это выбор рейса, для ученика — доступ к уроку. По этому пути проверяю каждый экран.</p><div class="signature">Павел Корчагин <span>✳</span></div><a class="more" href="/ai/rezume.html">Опыт и навыки ↗</a></div></section>`;
  const steps = section('process','Этапы','Как пройдёт проект','<ol>'+['Знакомство. Согласуем объём работ, стоимость и сроки.','Структура. Вы получаете прототип страницы или схему диалога.','Дизайн. Показываю, как проект выглядит на компьютере и телефоне.','Сборка. Подключаю нужные сервисы и даю ссылку на рабочую версию.','Проверка. Проходим путь клиента и проверяем, куда поступает заявка.','Запуск. Передаю доступы и показываю, как обновлять проект.'].map((s,i)=>'<li><small>0'+(i+1)+'</small><h3>'+s.split('. ')[0]+'</h3>'+s.slice(s.indexOf('. ')+2)+'</li>').join('')+'</ol>');
  const faq=section('faq','Вопросы','До начала работы',[['Как узнать стоимость?', 'Опишите задачу, и я уточню объём работ, назову стоимость и сроки.'],c.faq[3],c.faq[2],c.faq[5],['Как оплачивать работу и согласовывать правки?','До начала работы обсудим состав проекта, график платежей, количество раундов правок и то, какие доступы понадобятся. Напишите, если у вас есть требования к договору или оплате.'],c.faq[4]].map(([q,a])=>'<details><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join(''));

  const logo = '<a class="brand" href="/"><img width="40" height="40" alt="" src="/favicon.svg?v=2">Павел Корчагин</a>';
  const nav = `<header><div class="wrap">${logo}<nav id="nav"><a href="/portfolio/">Работы</a><a href="/#services">Услуги</a><a href="/#about">Обо мне</a><a href="/bots/#demo">Тест-бот</a></nav><a class="switch" href="/styles.html" aria-label="Сменить стиль сайта"><i aria-hidden="true"></i><span>Сменить </span>стиль</a><a class="pill" href="#contact">Обсудить задачу ↗</a><button id="menu" aria-controls="nav" aria-expanded="false">Меню</button></div></header>`;
  const contact = initial=>`<section id="contact"><div>${label('На связи')}<h2>Что хотите сделать?</h2><p>Опишите задачу, и я уточню объём работ, назову стоимость и сроки.</p><a class="more" href="https://t.me/PavelTexSpec">Telegram · @PavelTexSpec ↗</a><div id="builder"></div><a href="/creative/brief.html">Заполнить подробный бриф →</a></div>
  <form method="post"><label>Задача<textarea name="task" rows="3" required maxlength="2000" placeholder="Например, хочу принимать заказы на сайте">${esc(initial)}</textarea></label>
  <label>Telegram или телефон<input name="contact" autocomplete="off" required maxlength="160" placeholder="@username или +7 …"></label>
  <label class="agree"><input type="checkbox" required> <span>Согласен на обработку данных согласно <a href="/ai/politica.html" target="_blank">политике конфиденциальности</a></span></label>
  <button type="submit" class="btn">Обсудить задачу ↗</button><p role="status"></p></form></section>`;
  const foot = `<footer>${logo}<a href="/styles.html">Сменить стиль</a><a href="/ai/blog.html">Блог</a><a href="/#faq">Вопросы</a><a href="/ai/politica.html">Конфиденциальность</a></footer><div class="dock"><a href="/portfolio/">Работы</a><a href="#contact">Обсудить проект ↗</a></div>`;
  const slides = ['qledger','ekskurpiter','cafe-shop'];
  const hero = `<div class="hero" data-slide="0"><div><div class="person"><img src="${portrait}" alt="">Дизайнер и технический специалист</div>
  <h1>От сайта<br>до заявки<br><em>в Telegram</em><span class="dot">.</span></h1>
  <p>Проектирую сайты, создаю ботов и запускаю онлайн‑школы. Сам собираю весь путь клиента от первого экрана до оплаты.</p>
  <div class="actions">${ask('')}<a href="#works">Смотреть работы ↓</a></div><div class="chain"><a href="#demo">Сайт → Бот → CRM <span>Попробовать ↗</span></a></div></div>
  <div class="show" role="region" aria-label="Примеры работ"><div class="stage"><div class="orbit" aria-hidden="true"><i></i><i></i><i></i></div>${slides.map((id,i)=>{const x=byId(id);return `<a href="${route(x)}" ${i?'hidden':''}><img class="screen" ${i?'loading="lazy"':'fetchpriority="high"'} alt="${title(x)}" src="${file(x.cover)}">${i<2?`<img class="phone" alt="" src="/img/${id}-mobile.webp">`: `<strong class="ticket">86 заявок <span>за неделю</span></strong>`}</a>`}).join('')}</div>
  <div class="controls"><div aria-live="polite">${slides.map((id,i)=>`<a href="${route(byId(id))}" ${i?'hidden':''}><small>0${i+1} / 03 · ${esc(byId(id).type)}</small>${title(byId(id))} ↗</a>`).join('')}</div><button aria-label="Предыдущий проект">←</button><button aria-label="Следующий проект">→</button></div></div></div>`;
  const highlights = {
    'cafe-shop':['Кафе «Приятного аппетита»','Онлайн-меню, корзина и доставка. 86 заявок за неделю.'],
    maxfit:['MAXFIT','Помочь будущему тренеру сравнить программы и выбрать обучение.'],
    ekskurpiter:['Экскурпитер','Показать маршрут прогулки, время отправления и стоимость билета.'],
    'sb-jador':['Салон «Жадор»','Ответить на вопросы гостей и записать их к мастеру через чат.'],
    nizhavtovykup:['НижАвтоВыкуп','Провести владельца автомобиля от выбора категории до заявки на оценку.'],
    'pro-technik':['PRO.Техник','Собрать учебную платформу с уроками и доступом к курсам на GetCourse.']
  };
  const showcase = '<div class="collection">'+featured.map((id,i)=>{
    const x=byId(id),[name,summary]=highlights[id];
    return `<a href="${route(x)}"><div class="print"><img loading="lazy" src="${file(x.cover)}" alt=""><span>0${i+1} / 06</span></div><div class="caption"><small>${esc(x.type)}</small><h3>${name}</h3><p>${summary}</p><b aria-hidden="true">↗</b></div></a>`;
  }).join('')+'</div>';
  const home=hero+section('works','Портфолио','Избранные работы',showcase+'<a class="more" href="/portfolio/">Все '+projects.length+' работ →</a>')+section('services','Услуги','Чем могу помочь',services)+demo+about+steps+section('reviews','Отзывы','Слово заказчикам',reviews(quotes.filter(id=>id!=="cafe-shop")))+faq;
  const urls=[], hash = f=>require('crypto').createHash('sha256').update(read('assets/'+f)).digest('hex').slice(0,10);
  const botVersion=hash('botchat.js'), typeVersion=hash('typography.js');
  const css=hash('studio.css'), js=hash('studio.js');
  const page=(url,name,description,body,initial='',image=file(projects[0].cover))=>{
    const dir=path.join(site,url);
    fs.mkdirSync(dir,{recursive:true});
    const full=esc(name+' — Павел Корчагин');
    const header = body.includes('id="demo"') ? nav.replace('/bots/#demo','#demo') : nav;
    fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${full}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${domain+url}">
<meta property="og:title" content="${full}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${domain+image}"><meta property="og:url" content="${domain+url}"><meta property="og:type" content="website">
<link rel="icon" href="/favicon.svg?v=2"><link rel="stylesheet" href="/assets/studio.css?v=${css}">
<script defer src="/assets/typography.js?v=${typeVersion}"></script><script defer src="/assets/studio.js?v=${js}"></script>${metrics}</head><body class="${url==='/'?'front':'inner'}" data-bot-version="${botVersion}">${header}<main class="wrap">${body}${contact(initial)}${foot}</main></body></html>`);
    urls.push(url);
  };
  const intro=(k,h,p)=>`<div class="intro">${label(k)}<h1>${esc(h)}</h1><p>${esc(p)}</p></div>`;
  page('/','Сайты на Tilda, чат-боты и онлайн-школы','Дизайн в Figma, сайты на Tilda, боты Salebot и запуск GetCourse. Работы Павла Корчагина, услуги и 8 интерактивных сценариев.',home);
  page('/portfolio/','Портфолио','Сайты, дизайн, чат-боты и онлайн-школы. Задачи, решения и примеры работ.',intro('Портфолио','Все работы','Выберите направление или откройте проект, чтобы посмотреть задачу и решение.')+'<div class="filters">'+Object.entries({all:'Все',tilda:'Сайты',salebot:'Боты',figma:'Дизайн',getcourse:'Школы'}).map(([id,t])=>'<button data-filter="'+id+'" aria-pressed="'+(id==='all')+'">'+t+'</button>').join('')+'</div>'+gallery(projects));
  for (const g of groups){
    const [slug,name,desc,,ids]=g;
    page('/'+slug+'/',name,desc,intro('Услуги',name,desc)+ask(name)+section('works','Портфолио','Примеры работ',gallery(ids.map(byId)))+(['bots','automation','webinars','getcourse'].includes(slug)?demo:'')+steps+faq,name);
  }
  for(const x of projects){
    const imgs=[...new Set(x.gallery.map(z=>file(z.src)))].filter(s=>s!==file(x.cover));
    const result=x.id==='cafe-shop'?'За неделю сайт получил 557 визитов и 86 заявок. Отношение заявок к визитам составило 15,44%. Для этого же кафе я собрал чат-бота.':x.result.text;
    const url=x.url===domain+'/faq'?'/ai/faq.html':x.url;
    const journey=require('./journeys')[x.id];
    const walk=journey?section('path','Путь клиента',journey[0],'<div class="walk">'+journey.slice(1).map((step,i)=>{const [key,note]=step.split('|');return '<button type="button" aria-pressed="'+(i===0)+'">0'+(i+1)+' · '+key+'</button><p>'+note+'</p>'}).join('')+'</div>'):'';
    const mobile='/img/'+x.id+'-mobile.webp';
    const next=projects[(projects.indexOf(x)+1)%projects.length];
    page(route(x),x.title,x.lead,`<div class="intro"><a href="/portfolio/">← Все работы</a><small>${esc(x.type)} · ${x.year}</small><h1>${esc(x.title)}</h1><p>${esc(x.lead)}</p>${ask('Хочу похожий проект — '+x.title,'Хочу похожий проект')}</div>
    <div class="device"><a href="${file(x.cover)}"><img class="cover" src="${file(x.cover)}" alt="${title(x)}"></a>${fs.existsSync(path.join(site,mobile))?'<a class="handset" href="'+mobile+'"><img src="'+mobile+'" alt="Мобильная версия"></a>':""}</div>
    <section class="story"><div>${label('Задача')}<p>${esc(x.task)}</p><small>${esc(x.tools.join(' · '))}</small></div><div>${label('Что я сделал')}<ul>${x.done.map(v=>'<li>'+esc(v)+'</li>').join('')}</ul></div></section>
    ${walk}<div class="shots">${imgs.map(s=>`<a href="${s}" target="_blank"><img loading="lazy" src="${s}" alt="Фрагмент проекта — ${title(x)}"></a>`).join('')}</div>
    ${x.id==='cafe-shop'?'<div class="stats"><b>557 визитов</b> → <b>86 заявок</b> · 15,44% за неделю</div>':''}${section('result','Результат',esc(x.result.title),'<p>'+esc(result)+'</p>'+(url?'<a class="more" href="'+esc(url)+'" target="_blank" rel="noopener">Открыть проект ↗</a>':'')+(quotes.includes(x.id)?reviews([x.id]):''))}
    <a class="more" href="${route(next)}">Дальше · ${title(next)} →</a>`, 'Хочу похожий проект — '+x.title,file(x.cover));
  }
  return urls;
};
