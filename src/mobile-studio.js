const numbers=new Intl.NumberFormat('ru-RU')

export function mountMobileStudio(app, compact, icon, edit) {
  const find=selector=>app.querySelector(selector)
  const studio=find('#studio')
  const workspace=find('#workspace')
  const summaryHtml=(name,label,body)=>`
    <dialog class="studio-mobile-dialog" id="mobile-${name}-dialog" aria-labelledby="mobile-${name}-title">
      <div class="dialog-title">
        <h2 id="mobile-${name}-title">${label}</h2>
        <form method="dialog"><button class="bare" aria-label="Закрыть">${icon('close')}</button></form>
      </div>
      ${body}
    </dialog>`

  find('.header-inner').insertAdjacentHTML('beforeend',`
    <h1 class="studio-mobile studio-mobile-title">Студия</h1>
    <button class="studio-mobile subtle" id="mobile-sections" type="button" aria-haspopup="dialog" aria-controls="mobile-sections-dialog">Разделы</button>`)
  find('.preview').insertAdjacentHTML('beforeend',`
    <button class="studio-mobile subtle" id="mobile-views" type="button" popovertarget="mobile-view-options">Вид · <span>3D</span></button>
    <section class="studio-mobile mobile-result" aria-labelledby="mobile-model-name">
      <h2 id="mobile-model-name" tabindex="-1"></h2>
      <p id="mobile-model-summary" aria-live="polite"></p>
      <div class="mobile-result-actions">
        <button id="mobile-edit-model" class="subtle" type="button" aria-controls="settings">Изменить</button>
        <button id="mobile-project-actions" class="subtle" type="button" aria-haspopup="dialog" aria-controls="mobile-project-dialog">Ещё</button>
      </div>
    </section>
    <div id="mobile-view-options" class="studio-mobile-popover" popover aria-labelledby="mobile-view-title">
      <h2 id="mobile-view-title">Вид модели</h2>
      <div class="mobile-view-choices"></div>
      <div class="mobile-view-context"></div>
      <h3>Камера</h3>
      <div class="mobile-camera"></div>
    </div>`)
  find('#settings-build').insertAdjacentHTML('beforeend',`
    <details class="studio-mobile mobile-build-options">
      <summary>Размер участка и окружение</summary>
      <div></div>
    </details>`)
  find('#settings .panel-heading').insertAdjacentHTML('afterend',
    '<p class="studio-mobile mobile-settings-hint">Нажмите «Создать постройку», чтобы увидеть результат с этими параметрами.</p>')
  find('.instruction-selects').insertAdjacentHTML('beforebegin',
    '<details class="studio-mobile mobile-step-options"><summary>Перейти к разделу или шагу</summary></details>')
  app.insertAdjacentHTML('beforeend',
    summaryHtml('sections','Разделы приложения','<div class="mobile-navigation"></div>')+
    summaryHtml('project','Действия с постройкой',`
      <section class="mobile-menu-project" aria-label="Проект"></section>
      <section class="mobile-menu-variants"><h3>Другие варианты</h3></section>
      <section class="mobile-menu-info"><h3>Сведения о модели</h3></section>`))

  const sectionButton=find('#mobile-sections')
  const projectButton=find('#mobile-project-actions')
  const viewButton=find('#mobile-views')
  const resultTitle=find('#mobile-model-name')
  const resultSummary=find('#mobile-model-summary')
  const editButton=find('#mobile-edit-model')
  const settingsBack=find('#settings [data-close-panel]')
  settingsBack.insertAdjacentHTML('beforeend','<span class="studio-mobile">К модели</span>')
  const viewOptions=find('#mobile-view-options')
  const sections=find('#mobile-sections-dialog')
  const project=find('#mobile-project-dialog')
  const assembly=find('#open-instructions')
  const resultActions=find('.mobile-result-actions')

  const moves=[
    ['.app-rail','.mobile-navigation'],
    ['.header-actions','.mobile-menu-project'],
    ['#open-parts','.mobile-menu-project'],
    ['#show-workshop','.mobile-menu-project'],
    ['.studio-actions .stock-mode-badge','.mobile-menu-project'],
    ['.studio-menu-items','.mobile-menu-project'],
    ['.iteration-actions','.mobile-menu-variants'],
    ['.canvas-caption','.mobile-menu-info'],
    ['#result-details','.mobile-menu-info'],
    ['.view-controls','.mobile-view-choices'],
    ['.viewport-controls','.mobile-view-context'],
    ['.canvas-toolbar','.mobile-camera'],
    ['.mode-group','.mobile-build-options > div'],
    ['#plot-dimensions','.mobile-build-options > div'],
    ['#baseplate-lot-hint','.mobile-build-options > div'],
    ['.instruction-selects','.mobile-step-options']
  ].map(([selector,target])=>{
    const node=find(selector)
    const anchor=document.createComment('')
    node.after(anchor)
    return {node,anchor,target:find(target)}
  })
  const assemblyAnchor=document.createComment('')
  assembly.after(assemblyAnchor)

  sectionButton.onclick=()=>sections.showModal()
  projectButton.onclick=()=>project.showModal()
  editButton.onclick=edit
  for(const dialog of [sections,project]) dialog.addEventListener('click',event=>{
    if(event.target.closest('button')&&!event.target.closest('form')) dialog.close()
  },true)
  for(const heading of workspace.querySelectorAll('.panel-heading h2, .instruction-title h3')) heading.tabIndex=-1

  function setLayout() {
    const mobile=compact.matches&&!studio.hidden
    if(app.hasAttribute('data-mobile-studio')===mobile) return
    if(!mobile) {
      sections.close()
      project.close()
      if(viewOptions.matches(':popover-open')) viewOptions.hidePopover()
    }
    app.toggleAttribute('data-mobile-studio',mobile)
    settingsBack.setAttribute('aria-label',mobile?'К модели':'Закрыть настройки')
    for(const {node,anchor,target} of moves) {
      if(mobile) target.append(node)
      else anchor.before(node)
    }
    if(mobile) resultActions.prepend(assembly)
    else assemblyAnchor.before(assembly)
  }

  compact.addEventListener('change',setLayout)
  setLayout()
  return {
    setLayout,
    showPanel(panel,previous) {
      if(!app.hasAttribute('data-mobile-studio')||panel===previous) return
      if(viewOptions.matches(':popover-open')) viewOptions.hidePopover()
      if(!panel) {
        resultTitle.focus({preventScroll:true})
        studio.scrollTop=0
        return
      }
      const aside=workspace.querySelector('.inspector > aside:not([hidden])')
      aside?.querySelector('h2, h3')?.focus({preventScroll:true})
    },
    update({name, type, dimensions, parts, mode, continuing}) {
      resultTitle.textContent=name
      const summary=[type!==name?type:null,dimensions,numbers.format(parts)+' деталей'].filter(Boolean).join(' · ')
      if(resultSummary.textContent!==summary) resultSummary.textContent=summary
      viewButton.querySelector('span').textContent=mode
      assembly.querySelector('.mobile-assembly-label').textContent=continuing?'Продолжить':'Собирать'
    }
  }
}
