<script setup>
import FiltroPastello from './components/FiltroPastello.vue'
import MenuPrincipale from './components/MenuPrincipale.vue'
import SciaMouse from './components/SciaMouse.vue'
</script>

<template>
  <FiltroPastello />
  <MenuPrincipale />
  <RouterView />
  <SciaMouse />
</template>
