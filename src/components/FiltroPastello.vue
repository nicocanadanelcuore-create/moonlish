<!-- Filtro che rende i bordi dei pulsanti irregolari, come disegnati a mano -->
<template>
  <svg class="filtro" width="0" height="0" aria-hidden="true">
    <filter id="pastello" x="-6%" y="-20%" width="112%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="7" result="onde" />
      <feDisplacementMap in="SourceGraphic" in2="onde" scale="8" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
</template>

<style scoped>
.filtro {
  position: absolute;
}
</style>