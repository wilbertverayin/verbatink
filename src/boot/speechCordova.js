import { Platform } from 'quasar'

const lang = 'en-US'
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
const synth = window.speechSynthesis
const cordovaTts = () => Platform.is.cordova && window.TTS

const recognitionErrors = {
  'not-allowed': 'Microphone access is blocked. Allow it in your browser\'s site settings, then try again.',
  'service-not-allowed': 'Microphone access is blocked. Allow it in your browser\'s site settings, then try again.',
  'no-speech': 'No speech heard. Tap the mic and try again.',
  'audio-capture': 'No microphone found. Check that one is connected.',
  network: 'Dictation needs an internet connection in this browser.'
}

const requestMicrophone = () => new Promise((resolve, reject) => {
  if (!Platform.is.cordova) {
    resolve()
    return
  }
  cordova.plugins.diagnostic.requestMicrophoneAuthorization((status) => {
    if (status === cordova.plugins.diagnostic.permissionStatus.GRANTED) {
      resolve()
    } else {
      reject(new Error('Microphone permission was not granted.'))
    }
  }, reject)
})

export default ({ Vue }) => {
  let recognition = null

  Vue.prototype.$speechToText = {
    supported: Boolean(Recognition),
    start ({ onInterim, onFinal, onEnd, onError }) {
      if (!Recognition) {
        onError(new Error('Dictation needs Chrome or Edge.'))
        onEnd()
        return
      }
      if (recognition) {
        recognition.abort()
      }
      const instance = new Recognition()
      recognition = instance
      instance.lang = lang
      instance.continuous = true
      instance.interimResults = true
      instance.onresult = (event) => {
        let interim = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]
          if (result.isFinal) {
            onFinal(result[0].transcript.trim())
          } else {
            interim += result[0].transcript
          }
        }
        onInterim(interim.trim())
      }
      instance.onerror = (event) => {
        if (event.error !== 'aborted') {
          onError(new Error(recognitionErrors[event.error] || `Dictation stopped (${event.error}).`))
        }
      }
      instance.onend = () => {
        if (recognition === instance) {
          recognition = null
        }
        onEnd()
      }
      requestMicrophone()
        .then(() => instance.start())
        .catch((error) => {
          onError(error)
          onEnd()
        })
    },
    stop () {
      if (recognition) {
        recognition.stop()
      }
    },
    abort () {
      if (recognition) {
        recognition.abort()
      }
    }
  }

  Vue.prototype.$speech = {
    supported: Boolean(synth) || Platform.is.cordova,
    speak (text) {
      return new Promise((resolve, reject) => {
        if (cordovaTts()) {
          window.TTS.speak({ text, locale: lang, rate: 0.9 }, resolve, reject)
          return
        }
        if (!synth) {
          reject(new Error('Read aloud is not available in this browser.'))
          return
        }
        synth.cancel()
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = lang
        utterance.onend = () => resolve()
        utterance.onerror = (event) => {
          if (event.error === 'interrupted' || event.error === 'canceled') {
            resolve()
          } else {
            reject(new Error(`Read aloud stopped (${event.error}).`))
          }
        }
        synth.speak(utterance)
      })
    },
    stop () {
      if (cordovaTts()) {
        if (window.TTS.stop) window.TTS.stop()
      } else if (synth) {
        synth.cancel()
      }
    }
  }
}
