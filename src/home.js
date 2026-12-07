import './home.css'
import {homeModels,mountHomePreview} from './home-preview.js'
import {homeStories,mountHomeStories} from './home-stories.js'

const icons = {
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  arrowUp:'<path d="M12 20V4m-6 6 6-6 6 6"/>',
  arrowUpRight:'<path d="M6 18 18 6M8 6h10v10"/>',
  cube:'<path d="m12 3 9 5v8l-9 5-9-5V8l9-5Zm0 9 9-4m-9 4L3 8m9 4v9"/>',
  reset:'<path d="M3 11a9 9 0 1 1 2.6 7.4M3 5v6h6"/>',
  minus:'<path d="M5 12h14"/>',
  plus:'<path d="M5 12h14m-7-7v14"/>',
  prev:'<path d="m15 6-6 6 6 6"/>',
  next:'<path d="m9 6 6 6-6 6"/>'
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
        <a class="home-brand" href="#home-title"><img src="${base}brand/kirpichik-app-icon.svg" width="36" height="36" alt=""><span>кирпичик</span></a>
        <nav class="home-nav" aria-label="Разделы главной страницы">
          <a href="#home-process-title">Как устроено</a>
          <a href="#home-features-title">Свои детали</a>
          <a href="#home-faq-title">Вопросы</a>
        </nav>
        <div class="home-header-actions">
          <button class="home-button home-header-link" data-home-action="resume" type="button" hidden>Продолжить проект ${icon('arrowUpRight')}</button>
        </div>
      </div>
    </header>
    <div role="main">
      <div class="home-figure" data-model="bakery" data-scene="poster">
        <div class="home-showcase">
          <div class="home-intro">
            <h1 id="home-title" tabindex="-1"><span>Новый дом</span> <span>из ваших LEGO</span></h1>
            <p>Тысячи уникальных построек. Кирпичик подбирает форму, цвета и размер под детали в ваших наборах.</p>
            <div class="home-actions">
              <button class="home-button home-primary" data-home-action="collection" type="button">Добавить наборы ${icon('plus')}</button>
              <button class="home-button home-secondary" data-home-action="start" type="button">Открыть студию ${icon('arrow')}</button>
            </div>
          </div>
          <div class="home-viewbox">
            <div class="home-stage">
              <img class="home-poster" src="${base+homeModels[0].poster}" srcset="${base+homeModels[0].poster} 1280w, ${base+homeModels[0].posterLarge} 2560w" sizes="(min-width: 901px) 88vw, 134vw" width="1280" height="960" alt="Изображение модели «${homeModels[0].name}»" fetchpriority="high">
              <div class="home-canvas"></div>
            </div>
          </div>
          <div class="home-toolbar">
            <div class="home-wrap home-toolbar-row">
              <div class="home-model-picker" role="group" aria-label="Примеры построек">
                ${homeModels.map((sample,index)=>`
                  <button type="button" data-home-model="${index}" aria-pressed="${index===0}">
                    <img src="${base+sample.poster}" width="56" height="48" alt="">
                    <span>${sample.name}</span>
                  </button>`).join('')}
              </div>
              <div class="home-stage-title" aria-live="polite">
                <strong class="home-model-name">${homeModels[0].name}</strong>
                <span class="home-model-style">${homeModels[0].style}</span>
              </div>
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
                <button type="button" class="home-button home-play" hidden>Показать сборку</button>
              </div>
              <p class="home-preview-note" role="status">Выберите постройку и откройте её в 3D</p>
            </div>
          </div>
          <section class="home-detail-section" aria-labelledby="home-process-title">
            <div class="home-wrap home-detail-layout">
              <div class="home-detail-copy">
                <h2 id="home-process-title" tabindex="-1">Детали и сборка</h2>
                <p>В инструкции детали каждого шага подсвечиваются на модели.</p>
              </div>
              <div class="home-detail-sheet">
                <div class="home-panel-selector" role="group" aria-label="Данные примера">
                  <button type="button" data-home-panel="inventory" aria-pressed="true" aria-controls="home-example-inventory">Детали</button>
                  <button type="button" data-home-panel="instructions" aria-pressed="false" aria-controls="home-example-instructions">Шаги сборки</button>
                </div>
                <div class="home-inspector">
                  <section id="home-example-inventory" data-home-content="inventory" aria-labelledby="home-inventory-heading">
                    <div class="home-panel-heading">
                      <h3 id="home-inventory-heading">Детали примера</h3>
                      <dl class="home-inventory-stats">
                        <div><dd data-home-total></dd><dt>деталей</dt></div>
                        <div><dd data-home-shapes></dd><dt>видов</dt></div>
                      </dl>
                    </div>
                    <ul data-home-inventory class="home-part-list" role="list"></ul>
                    <p class="home-inventory-note" data-home-inventory-note>Загружаем состав примера</p>
                  </section>
                  <section id="home-example-instructions" data-home-content="instructions" aria-label="Текущий шаг сборки" hidden>
                    <div class="home-panel-heading home-step-heading">
                      <div class="home-step-meta" aria-live="polite"><span data-home-step-index></span><h3 data-home-step-title></h3></div>
                      <div class="home-step-controls" role="group" aria-label="Переключение шагов сборки">
                        <button type="button" class="home-button home-step-nav-button" data-home-step-prev aria-label="Предыдущий шаг" title="Предыдущий шаг">${icon('prev')}</button>
                        <button type="button" class="home-button home-step-nav-button" data-home-step-next aria-label="Следующий шаг" title="Следующий шаг">${icon('next')}</button>
                      </div>
                    </div>
                    <ul data-home-step-parts class="home-part-list" role="list"></ul>
                  </section>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
      <section class="home-stock home-wrap" aria-labelledby="home-features-title">
        <h2 id="home-features-title" tabindex="-1">Что есть в ваших коробках?</h2>
        <div class="home-stock-copy">
          <p>Добавьте наборы по номеру или ссылке либо загрузите список отдельных деталей из CSV.</p>
          <p>В режиме «Только мои детали» студия подберёт размер, форму и цвета под ваш запас. Если размер участка уже задан, включите «Сохранить размер участка» и проверьте список недостающих деталей.</p>
        </div>
      </section>
      ${homeStories(base)}
      <section class="home-faq home-wrap" aria-labelledby="home-faq-title">
        <h2 id="home-faq-title" tabindex="-1">Частые вопросы</h2>
        <div class="home-faq-list">
          <details><summary>Можно ли начать без своей коллекции?</summary><p>Да. Откройте студию в режиме свободного проекта и настройте постройку. Коллекцию можно добавить позже.</p></details>
          <details><summary>Можно ли использовать свою пластину?</summary><p>Да. Выберите готовую пластину в настройках основания, задайте её размер и цвет. Из отдельных деталей можно собрать составное основание.</p></details>
          <details><summary>Как сохранить или перенести проект?</summary><p>Проекты и наборы хранятся в этом браузере. Для переноса скачайте файл проекта из библиотеки. Модель отдельно экспортируется в LDraw, а список деталей в CSV.</p></details>
          <details><summary>Нужен ли интернет?</summary><p>Подключение нужно для загрузки приложения и каталога. Для работы с файлами без интернета модель LDraw и список деталей CSV можно скачать заранее.</p></details>
          <details><summary>Почему список деталей может отличаться от моего запаса?</summary><p>Студия сверяет проект с записанным составом коллекции. Если вы меняли детали в реальных наборах, обновите запас и проверьте список недостающих деталей перед сборкой.</p></details>
        </div>
      </section>
    </div>
    <footer class="home-footer">
      <div class="home-wrap home-footer-row">
        <a class="home-back-top" href="#home-title">К началу ${icon('arrowUp')}</a>
        <a class="home-footer-wordmark" href="#home-title">кирпичик</a>
      </div>
    </footer>`
  app.before(home)

  const preview=mountHomePreview(home.querySelector('.home-figure'),base)
  mountHomeStories(home)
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
  function update({hasCurrent}={}) {
    if(hasCurrent===undefined) return
    resume.hidden=!hasCurrent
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
