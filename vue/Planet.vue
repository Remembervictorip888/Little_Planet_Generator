<template>
  <div ref="container"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { PlanetGen } from 'little-planet-generator';

const props = defineProps({
  type: { type: String, required: true },
  size: { type: Number, default: 104 },
  name: { type: String, default: '' },
  state: { type: String, default: '' },
  emotion: { type: String as () => 'smile' | 'happy' | 'laugh' | 'cry' | 'angry' | 'sleepy', default: undefined },
  motion: { type: String as () => 'float' | 'bob' | 'bounce' | 'sway' | 'pulse' | 'tremble' | 'sad' | 'none', default: undefined },
  speed: { type: Number, default: undefined },
  face: { type: String as () => 'auto' | 'svg' | 'chibi' | 'emoji' | 'none' | false, default: undefined },
  colorMode: { type: String as () => 'multi' | 'mono', default: undefined },
  seed: { type: Number, default: undefined },
  interactive: { type: Boolean, default: true },
});

const container = ref<HTMLDivElement | null>(null);

function render() {
  if (!container.value) return;
  container.value.innerHTML = PlanetGen.planetSVG(
    props.type,
    props.size,
    props.name,
    props.state,
    {
      emotion: props.emotion as any,
      motion: props.motion as any,
      speed: props.speed,
      face: props.face as any,
      colorMode: props.colorMode as any,
      seed: props.seed,
    }
  );
}

onMounted(() => {
  render();
  if (props.interactive) PlanetGen.attachInteractions();
});

watch(
  () => [props.type, props.size, props.name, props.state, props.emotion, props.motion, props.speed, props.face, props.colorMode, props.seed],
  render
);
</script>