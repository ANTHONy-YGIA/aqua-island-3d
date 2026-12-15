import './styles/main.css'
import { Application } from './core/Application.js'
const app = new Application()
const label = document.querySelector('#loading span')
const progress = document.querySelector('progress')
async function load(percent, text) {
  progress.value = percent
  label.textContent = text
  await new Promise((resolve) => requestAnimationFrame(resolve))
}
app.start(load).catch((error) => {
  label.textContent = 'No se pudo iniciar. ' + error.message
  console.error(error)
})
if (import.meta.hot) import.meta.hot.dispose(() => app.dispose())
window.addEventListener(
  'pagehide',
  (e) => {
    if (!e.persisted) app.dispose()
  },
  { once: true },
)
