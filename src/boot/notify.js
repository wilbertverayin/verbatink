import { Notify } from 'quasar'

export default ({ Vue }) => {
  Notify.setDefaults({
    position: 'bottom-right',
    timeout: 2500,
    textColor: 'white',
    classes: 'vb-toast'
  })

  const notifyHandlers = {
    success: (message) => Notify.create({ color: 'dark', icon: 'check_circle', message }),
    error: (message) => Notify.create({ color: 'negative', icon: 'error_outline', message, timeout: 6000 }),
    undo: (message, handler) => Notify.create({
      color: 'dark',
      message,
      timeout: 6000,
      actions: [{ label: 'Undo', color: 'secondary', noCaps: true, handler }]
    })
  }

  Object.defineProperty(Vue.prototype, '$notify', {
    get () {
      return notifyHandlers
    }
  })
}
