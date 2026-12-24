<!-- Filtro che rende i bordi dei pulsanti irregolari, come disegnati a mano -->
<template>
  <svg class="filtro" width="0" height="0" aria-hidden="true">
    <filter id="pastello" x="-6%" y="-20%" width="112%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="2" seed="7" result="onde" />
      <feDisplacementMap in="SourceGraphic" in2="onde" scale="8" xChannelSelector="R" yChannelSelector="G" />
    </filter>

    <!-- Tratto di matita più ruvido, per i pannelli del gioco -->
    <filter id="matita" x="-3%" y="-6%" width="106%" height="112%">
      <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="2" seed="11" result="onde" />
      <feDisplacementMap in="SourceGraphic" in2="onde" scale="5" xChannelSelector="R" yChannelSelector="G" result="mosso" />
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="5" result="ruvido" />
      <feDisplacementMap in="mosso" in2="ruvido" scale="2.2" xChannelSelector="G" yChannelSelector="R" />
    </filter>
  </svg>
</template>

<style scoped>
.filtro {
  position: absolute;
}
</style>
