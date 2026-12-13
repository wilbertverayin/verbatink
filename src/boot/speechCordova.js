import { Loading, QSpinnerAudio, Platform } from 'quasar'
export default async ({ Vue }) => {
  const lang = 'en-US'
  Vue.prototype.$speechTalk = (text) => {
    return new Promise((resolve, reject) => {
      if (Platform.is.cordova) {
        cordova.plugins.diagnostic.requestMicrophoneAuthorization(function (status) {
          if (status === cordova.plugins.diagnostic.permissionStatus.GRANTED) {
            Loading.show({
              delay: 0,
              spinner: QSpinnerAudio, // ms,
              backgroundColor: 'primary'
            })
            window.TTS.speak({
              text: text,
              locale: lang,
              rate: 0.60
            }, () => {
              Loading.hide()
              setTimeout(() => {
                resolve(true)
              }, 400)
            }, (reason) => {
              reject(reason)
            })
          }
        }, function (error) {
          reject(error)
          console.error(error)
        })
      } else {
        let speech = new SpeechSynthesisUtterance()
        // Set the text and voice attributes.
        speech.lang = lang
        speech.text = text
        speech.volume = 1
        speech.rate = 1
        speech.pitch = 1
        setTimeout(() => {
          window.speechSynthesis.speak(speech)
        }, 300)

        speech.addEventListener('end', () => {
          Loading.hide()
          resolve(true)
        })
      }
    })
  }

  let recognition = null

  const requestMicrophone = () => {
    return new Promise((resolve, reject) => {
      if (!Platform.is.cordova) {
        resolve()
        return
      }
      cordova.plugins.diagnostic.requestMicrophoneAuthorization((status) => {
        if (status === cordova.plugins.diagnostic.permissionStatus.GRANTED) {
          resolve()
        } else {
          reject(new Error('Microphone permission was not granted'))
        }
      }, reject)
    })
  }

  Vue.prototype.$speechToText = {
    start: (callback) => {
      return new Promise((resolve, reject) => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        if (!SpeechRecognition) {
          reject(new Error('Speech recognition is not supported in this browser'))
          return
        }

        if (recognition) {
          recognition.abort()
        }
        const instance = new SpeechRecognition()
        recognition = instance
        let text = ''

        instance.lang = lang
        instance.continuous = true
        instance.onresult = (event) => {
          const transcript = event.results[event.resultIndex][0].transcript
          text += transcript
          callback(transcript)
          resolve(text)
        }
        instance.onerror = (event) => {
          reject(new Error(event.error))
        }
        instance.onend = () => {
          if (recognition === instance) {
            recognition = null
          }
          resolve(text)
        }

        requestMicrophone()
          .then(() => {
            setTimeout(() => {
              if (recognition !== instance) {
                return
              }
              try {
                instance.start()
              } catch (error) {
                reject(error)
              }
            }, 400)
          })
          .catch(reject)
      })
    },
    stop: () => {
      if (recognition) {
        recognition.stop()
        recognition = null
      }
    }
  }
}
