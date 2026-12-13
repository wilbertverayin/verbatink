import { Notify } from 'quasar'

export default ({ Vue }) => {
  Notify.setDefaults({
    position: 'top',
    timeout: 2500,
    textColor: 'white'
  })

  const notifyHandlers = {
    success: (message) => Notify.create({ color: 'primary', icon: 'check', message }),
    error: (message) => Notify.create({ color: 'negative', icon: 'error_outline', message, timeout: 6000 }),
    undo: (message, handler) => Notify.create({
      color: 'primary',
      message,
      timeout: 6000,
      actions: [{ label: 'Undo', color: 'white', handler }]
    })
  }

  Object.defineProperty(Vue.prototype, '$notify', {
    get () {
      return notifyHandlers
    }
  })
}
