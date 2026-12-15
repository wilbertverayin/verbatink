<template>
  <div id="q-app">
    <router-view />
  </div>
</template>

<script>
import { colors } from 'quasar'

export default {
  name: 'App',
  created () {
    colors.setBrand('primary', '#17766B')
    colors.setBrand('secondary', '#2BB3A3')
    colors.setBrand('accent', '#17766B')
    colors.setBrand('dark', '#0F2A27')
  }
}
</script>
