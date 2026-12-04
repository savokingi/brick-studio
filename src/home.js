import './home.css'

export function mountHome({onStart,onCollection,onResume}) {
  const app=document.querySelector('#app')
  const home=document.createElement('section')
  const assets=import.meta.env.BASE_URL+'brand/'
  home.id='home-screen'
  home.hidden=true
  home.setAttribute('aria-labelledby','home-title')
  home.innerHTML=`
    <header class="home-header">
      <div class="home-wrap home-header-row">
        <a class="home-brand" href="#home-title"><img src="${assets}kirpichik-app-icon.svg" width="36" height="36" alt=""><span>Кирпичик</span></a>
        <nav class="home-nav" aria-label="Разделы главной страницы">
          <a href="#home-process-title">Как это работает</a>
          <a href="#home-features-title">Возможности</a>
        </nav>
        <button class="home-button home-resume" data-home-action="resume" type="button" hidden>Продолжить <span aria-hidden="true">↗</span></button>
      </div>
    </header>
    <div role="main">
      <section class="home-hero" aria-labelledby="home-title">
        <div class="home-wrap home-hero-layout">
          <div class="home-intro">
            <h1 id="home-title" tabindex="-1"><span>Новые постройки</span> <span>из ваших деталей</span></h1>
            <p>Превратите детали из наборов в новый дом или целую улицу. Настройте проект, рассмотрите его в 3D и соберите по инструкции.</p>
            <div class="home-actions">
              <button class="home-button home-primary" data-home-action="start" type="button">Начать создавать <span aria-hidden="true">→</span></button>
              <button class="home-button home-secondary" data-home-action="collection" type="button">Добавить мои наборы</button>
            </div>
          </div>
          <figure class="home-figure">
            <img class="home-art" src="${assets}studio-home-hero.png" width="1536" height="1024" alt="Модульный дом, собранный из деталей конструктора" fetchpriority="high">
            <figcaption>Иллюстрация к студии конструирования</figcaption>
          </figure>
        </div>
      </section>
      <section class="home-process home-wrap" aria-labelledby="home-process-title">
        <h2 id="home-process-title" tabindex="-1" data-home-reveal>Как это работает</h2>
        <ol class="home-steps" role="list" data-home-reveal>
          <li><span class="home-step-number" aria-hidden="true">01</span><h3>Добавьте наборы</h3><p>Найдите свои наборы по номеру или ссылке. Отдельные детали можно добавить из CSV.</p></li>
          <li><span class="home-step-number" aria-hidden="true">02</span><h3>Создайте постройку</h3><p>Задайте тип, размер и стиль. Выберите вариант из своей коллекции или изучайте идеи без ограничений запаса.</p></li>
          <li><span class="home-step-number" aria-hidden="true">03</span><h3>Соберите модель</h3><p>Откройте пошаговую инструкцию. На каждом шаге видны нужные детали и место их установки.</p></li>
        </ol>
      </section>
      <section class="home-features" aria-labelledby="home-features-title">
        <div class="home-wrap home-feature-layout">
          <div data-home-reveal>
            <h2 id="home-features-title" tabindex="-1">Что умеет студия</h2>
            <p class="home-feature-lead">От первого наброска до модели, которую можно собрать.</p>
          </div>
          <dl class="home-feature-list" data-home-reveal>
            <div><dt>Просмотр в 3D</dt><dd>Вращайте модель, открывайте план этажа и рассматривайте интерьер в разрезе.</dd></div>
            <div><dt>Сборка из своих деталей</dt><dd>В строгом режиме студия подбирает модель из доступных деталей и учитывает их цвета и количество.</dd></div>
            <div><dt>Готовое основание</dt><dd>Выберите размер и цвет пластины или соберите основание из отдельных деталей.</dd></div>
            <div><dt>Пошаговая инструкция</dt><dd>Смотрите, какие детали добавляются на текущем шаге, и продолжайте сборку позже.</dd></div>
            <div><dt>Экспорт проекта</dt><dd>Выгрузите модель в LDraw или сохраните список деталей в CSV.</dd></div>
          </dl>
        </div>
      </section>
      <section class="home-faq home-wrap" aria-labelledby="home-faq-title">
        <h2 id="home-faq-title" data-home-reveal>Частые вопросы</h2>
        <div class="home-faq-list" data-home-reveal>
          <details><summary>Можно ли начать без своей коллекции?</summary><p>Да. Нажмите «Начать создавать», настройте постройку и рассмотрите её в 3D. Коллекцию можно добавить позже.</p></details>
          <details><summary>Где хранятся проекты и наборы?</summary><p>Они хранятся в этом браузере. Чтобы перенести проект на другое устройство или сохранить копию, скачайте файл проекта из библиотеки.</p></details>
          <details><summary>Нужен ли интернет?</summary><p>Подключение нужно для загрузки приложения и каталога. Для работы с файлами без интернета можно заранее скачать модель LDraw и список деталей CSV.</p></details>
          <details><summary>Почему список деталей может отличаться от моего запаса?</summary><p>Студия сверяет проект с записанным составом коллекции. Если вы меняли детали в реальных наборах, обновите запас и проверьте список недостающих деталей перед сборкой.</p></details>
        </div>
      </section>
    </div>
    <footer class="home-footer"><div class="home-wrap home-footer-row"><a class="home-footer-brand" href="#home-title">Кирпичик <span aria-hidden="true">↑</span></a><button class="home-button home-primary" data-home-action="start" type="button">Начать создавать <span aria-hidden="true">→</span></button></div></footer>`
  app.before(home)

  const callbacks={start:onStart,collection:onCollection,resume:onResume}
  for(const button of home.querySelectorAll('[data-home-action]')) {
    button.addEventListener('click',()=>callbacks[button.dataset.homeAction]())
  }

  const heading=home.querySelector('#home-title')
  for(const link of home.querySelectorAll('a[href^="#"]')) {
    link.addEventListener('click',event=>{
      event.preventDefault()
      const target=home.querySelector(link.hash)
      target.focus({preventScroll:true})
      if(target===heading) home.scrollTo({top:0})
      else target.scrollIntoView({block:'start'})
    })
  }

  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  if(!motion.matches&&'IntersectionObserver' in window) {
    home.classList.add('home-motion')
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) {
        if(!entry.isIntersecting) continue
        entry.target.classList.add('home-revealed')
        observer.unobserve(entry.target)
      }
    },{root:home,threshold:0.15})
    home.querySelectorAll('[data-home-reveal]').forEach(element=>observer.observe(element))
  }

  const resume=home.querySelector('[data-home-action="resume"]')
  function update({hasCurrent}={}) {
    if(hasCurrent!==undefined) resume.hidden=!hasCurrent
  }

  return {
    show(state) {
      update(state)
      if(!home.hidden) return
      home.hidden=false
      app.hidden=true
      home.scrollTo({top:0,behavior:'instant'})
      heading.focus({preventScroll:true})
    },
    hide() {
      home.hidden=true
      app.hidden=false
    },
    update
  }
}
