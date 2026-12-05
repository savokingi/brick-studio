import './home.css'
import {homeModels,mountHomePreview} from './home-preview.js'

const icons = {
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  arrowUp:'<path d="M12 20V4m-6 6 6-6 6 6"/>',
  arrowUpRight:'<path d="M6 18 18 6M8 6h10v10"/>',
  cube:'<path d="m12 3 9 5v8l-9 5-9-5V8l9-5Zm0 9 9-4m-9 4L3 8m9 4v9"/>',
  reset:'<path d="M3 11a9 9 0 1 1 2.6 7.4M3 5v6h6"/>',
  minus:'<path d="M5 12h14"/>',
  plus:'<path d="M5 12h14m-7-7v14"/>'
}

const icon=name=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`

export function mountHome({onStart,onCollection,onResume}) {
  const app=document.querySelector('#app')
  const home=document.createElement('section')
  const base=import.meta.env.BASE_URL
  home.id='home-screen'
  home.hidden=true
  home.setAttribute('aria-labelledby','home-title')
  home.innerHTML=`
    <header class="home-header">
      <div class="home-wrap home-header-row">
        <a class="home-brand" href="#home-title"><img src="${base}brand/kirpichik-app-icon.svg" width="36" height="36" alt=""><span>Кирпичик</span></a>
        <nav class="home-nav" aria-label="Разделы главной страницы">
          <a href="#home-process-title">Как это работает</a>
          <a href="#home-features-title">Возможности</a>
          <a href="#home-faq-title">Вопросы</a>
        </nav>
        <div class="home-header-actions">
          <button class="home-button home-header-link" data-home-action="start" type="button">Открыть студию ${icon('arrowUpRight')}</button>
          <button class="home-button home-header-link" data-home-action="resume" type="button" hidden>Продолжить проект ${icon('arrowUpRight')}</button>
        </div>
      </div>
    </header>
    <div role="main">
      <section class="home-hero" aria-labelledby="home-title">
        <div class="home-wrap home-hero-layout">
          <div class="home-intro">
            <h1 id="home-title" tabindex="-1">Соберите город из деталей LEGO</h1>
            <p>Спроектируйте дом или целую улицу из своих наборов. Рассмотрите модель в 3D и соберите её по шагам.</p>
            <div class="home-actions">
              <button class="home-button home-primary" data-home-action="start" type="button">Начать создавать ${icon('arrow')}</button>
              <button class="home-button home-secondary" data-home-action="collection" type="button">Добавить наборы</button>
            </div>
          </div>
          <figure class="home-figure" data-model="bakery" data-scene="poster">
            <div class="home-figure-head">
              <span>Модели из студии</span>
              <span class="home-figure-index"><span class="home-model-index">01</span> / 03</span>
            </div>
            <div class="home-stage">
              <img class="home-poster" src="${base+homeModels[0].poster}" width="1000" height="800" alt="Изображение модели «Пекарня»" fetchpriority="high">
              <div class="home-canvas"></div>
              <div class="home-stage-title" aria-live="polite">
                <strong class="home-model-name">${homeModels[0].name}</strong>
                <span class="home-model-style">${homeModels[0].style}</span>
              </div>
              <button type="button" class="home-button home-play" hidden>Показать сборку</button>
              <div class="home-stage-tools">
                <button class="home-button home-open-scene" type="button">${icon('cube')} Открыть в 3D</button>
                <div class="home-scene-controls" hidden>
                  <div class="home-view-selector" role="group" aria-label="Вид модели">
                    <button type="button" data-home-view="all" aria-pressed="true" aria-label="Модель в сборе">В сборе</button>
                    <button type="button" data-home-view="exploded" aria-pressed="false" aria-label="Разнести этажи">Этажи</button>
                    <button type="button" data-home-view="plan" aria-pressed="false" aria-label="План первого этажа">План</button>
                  </div>
                  <div class="home-camera" role="group" aria-label="Камера">
                    <button type="button" data-home-zoom="1.25" aria-label="Отдалить" title="Отдалить">${icon('minus')}</button>
                    <button type="button" data-home-zoom="0.8" aria-label="Приблизить" title="Приблизить">${icon('plus')}</button>
                    <button type="button" data-home-reset aria-label="Сбросить ракурс" title="Сбросить ракурс">${icon('reset')}</button>
                  </div>
                </div>
              </div>
            </div>
            <figcaption>
              <div class="home-model-picker" role="group" aria-label="Выбор постройки">
                ${homeModels.map((sample,index)=>`<button type="button" data-home-model="${index}" aria-pressed="${index===0}">${sample.name}</button>`).join('')}
              </div>
              <p class="home-preview-note" role="status">Выберите постройку и откройте её в 3D</p>
            </figcaption>
          </figure>
        </div>
      </section>
      <section class="home-process home-wrap" aria-labelledby="home-process-title">
        <h2 id="home-process-title" tabindex="-1">Как это работает</h2>
        <ol class="home-steps" role="list">
          <li><span class="home-step-number" aria-hidden="true">01</span><h3>Добавьте наборы</h3><p>Найдите свои наборы по номеру или ссылке. Отдельные детали можно добавить из CSV.</p></li>
          <li><span class="home-step-number" aria-hidden="true">02</span><h3>Создайте постройку</h3><p>Задайте тип, размер и стиль. Выберите вариант из своей коллекции или изучайте идеи без ограничений запаса.</p></li>
          <li><span class="home-step-number" aria-hidden="true">03</span><h3>Соберите модель</h3><p>Откройте пошаговую инструкцию. На каждом шаге видны нужные детали и место их установки.</p></li>
        </ol>
      </section>
      <section class="home-features" aria-labelledby="home-features-title">
        <div class="home-wrap home-feature-layout">
          <h2 id="home-features-title" tabindex="-1">Что умеет студия</h2>
          <dl class="home-feature-list">
            <div><dt>Просмотр в 3D</dt><dd>Вращайте модель, открывайте план этажа и рассматривайте интерьер в разрезе.</dd></div>
            <div><dt>Сборка из своих деталей</dt><dd>В строгом режиме студия подбирает модель из доступных деталей и учитывает их цвета и количество.</dd></div>
            <div><dt>Готовое основание</dt><dd>Выберите размер и цвет пластины или соберите основание из отдельных деталей.</dd></div>
            <div><dt>Пошаговая инструкция</dt><dd>Смотрите, какие детали добавляются на текущем шаге, и продолжайте сборку позже.</dd></div>
            <div><dt>Экспорт проекта</dt><dd>Выгрузите модель в LDraw или сохраните список деталей в CSV.</dd></div>
          </dl>
        </div>
      </section>
      <section class="home-faq home-wrap" aria-labelledby="home-faq-title">
        <h2 id="home-faq-title" tabindex="-1">Частые вопросы</h2>
        <div class="home-faq-list">
          <details><summary>Можно ли начать без своей коллекции?</summary><p>Да. Нажмите «Начать создавать», настройте постройку и рассмотрите её в 3D. Коллекцию можно добавить позже.</p></details>
          <details><summary>Где хранятся проекты и наборы?</summary><p>Они хранятся в этом браузере. Чтобы перенести проект на другое устройство или сохранить копию, скачайте файл проекта из библиотеки.</p></details>
          <details><summary>Нужен ли интернет?</summary><p>Подключение нужно для загрузки приложения и каталога. Для работы с файлами без интернета можно заранее скачать модель LDraw и список деталей CSV.</p></details>
          <details><summary>Почему список деталей может отличаться от моего запаса?</summary><p>Студия сверяет проект с записанным составом коллекции. Если вы меняли детали в реальных наборах, обновите запас и проверьте список недостающих деталей перед сборкой.</p></details>
        </div>
      </section>
    </div>
    <footer class="home-footer">
      <div class="home-wrap home-footer-row">
        <a class="home-brand" href="#home-title">Кирпичик ${icon('arrowUp')}</a>
        <button class="home-button home-primary" data-home-action="start" type="button">Начать создавать ${icon('arrow')}</button>
      </div>
    </footer>`
  app.before(home)

  const preview=mountHomePreview(home.querySelector('.home-figure'),base)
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

  const resume=home.querySelector('[data-home-action="resume"]')
  const start=home.querySelector('.home-header [data-home-action="start"]')
  function update({hasCurrent}={}) {
    if(hasCurrent===undefined) return
    resume.hidden=!hasCurrent
    start.hidden=hasCurrent
  }

  return {
    show(state) {
      update(state)
      if(!home.hidden) return
      home.hidden=false
      app.hidden=true
      home.scrollTo({top:0,behavior:'instant'})
      heading.focus({preventScroll:true})
      preview.show()
    },
    hide() {
      preview.hide()
      home.hidden=true
      app.hidden=false
    },
    update
  }
}
