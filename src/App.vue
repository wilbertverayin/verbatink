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
    colors.setBrand('primary', '#14403A')
    colors.setBrand('secondary', '#2BB3A3')
    colors.setBrand('accent', '#17766B')
  }
}
</script>
