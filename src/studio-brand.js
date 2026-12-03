export function mountStudioBrand() {
  const loading = document.querySelector('#loading')
  loading.innerHTML = '<div class="loading-symbol" aria-hidden="true"><i></i><i></i><i></i></div><span>Загрузка геометрии деталей</span>'
  loading.setAttribute('role','status')
  const indicator = document.createElement('div')
  indicator.className = 'build-indicator'
  indicator.hidden = true
  indicator.setAttribute('aria-hidden','true')
  indicator.innerHTML = '<span class="build-meter" aria-hidden="true"></span><span>Создание варианта</span>'
  const viewport = document.querySelector('#viewer')
  viewport.append(indicator)
  const announcement = document.createElement('span')
  announcement.className = 'sr'
  announcement.setAttribute('role','status')
  announcement.setAttribute('aria-atomic','true')
  document.querySelector('.application-status').append(announcement)
  const help = document.querySelector('#studio-help-dialog')
  document.querySelector('#studio-help').onclick = () => help.showModal()
  document.querySelector('#studio-help-menu').onclick = () => {
    document.querySelector('#studio-menu').open = false
    help.showModal()
  }
  return {
    ready() { loading.hidden = true },
    beginBuild() {
      const button = document.querySelector('#generate-model')
      button.disabled = true
      button.setAttribute('aria-busy','true')
      viewport.setAttribute('aria-busy','true')
      indicator.hidden = false
      announcement.textContent = 'Создание варианта'
      return complete => {
        indicator.hidden = true
        button.disabled = false
        button.removeAttribute('aria-busy')
        viewport.removeAttribute('aria-busy')
        announcement.textContent = 'Обработка завершена'
        complete()
      }
    }
  }
}
