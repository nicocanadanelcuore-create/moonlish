import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import '@fontsource-variable/montserrat'
import '@fontsource/caveat/500.css'
import '@fontsource/dancing-script/500.css'
import '@fontsource/gochi-hand'
import '@fontsource/henny-penny'
import '@fontsource/indie-flower'
import '@fontsource/patrick-hand'
import '@fontsource/rock-salt'
import '@fontsource/special-elite'
import './styles/main.css'

const app = createApp(App)

app.use(router)

app.mount('#app')
