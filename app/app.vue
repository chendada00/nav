
<template>
  <div class="app-root">
    <div
      class="site-background"
      aria-hidden="true"
    >
      <span class="aurora aurora--violet" />
      <span class="aurora aurora--blue" />
      <span class="aurora aurora--rose" />
      <span class="aurora aurora--teal" />
      <span class="bg-halo" />

      <span
        v-for="(orb, i) in orbs"
        :key="i"
        class="bg-orb"
        :class="`bg-orb--${orb.tone}`"
        :style="{
          top: orb.top,
          left: orb.left,
          width: `${orb.size}px`,
          height: `${orb.size}px`,
          '--depth': orb.depth,
          '--float-x': `${orb.floatX}vw`,
          '--float-y': `${orb.floatY}vh`,
          '--float-scale': orb.floatScale,
          '--float-duration': `${orb.duration}s`,
          '--float-delay': `${orb.delay}s`,
        }"
      />

      <span class="bg-grid" />
      <span class="bg-noise" />
    </div>

    <UApp>
      <NuxtLayout>
        <NuxtLoadingIndicator />
        <NuxtPage />
      </NuxtLayout>
    </UApp>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";

/** 背景光点：位置、颜色、视差深度与漂浮参数 */
const orbs = [
  { top: "18%", left: "14%", size: 16, tone: "violet", depth: 18, floatX: 15, floatY: 24, floatScale: 1.4, duration: 13, delay: 0 },
  { top: "28%", left: "82%", size: 22, tone: "blue", depth: 26, floatX: -14, floatY: 30, floatScale: 0.7, duration: 17, delay: 1.2 },
  { top: "74%", left: "40%", size: 14, tone: "rose", depth: 14, floatX: 20, floatY: -28, floatScale: 1.5, duration: 11, delay: 0.6 },
  { top: "12%", left: "55%", size: 11, tone: "teal", depth: 22, floatX: -18, floatY: 20, floatScale: 1.2, duration: 15, delay: 2.1 },
  { top: "62%", left: "9%", size: 19, tone: "blue", depth: 30, floatX: 22, floatY: 18, floatScale: 0.8, duration: 19, delay: 0.9 },
  { top: "48%", left: "70%", size: 13, tone: "violet", depth: 16, floatX: -20, floatY: -22, floatScale: 1.6, duration: 14, delay: 1.7 },
  { top: "84%", left: "78%", size: 17, tone: "rose", depth: 24, floatX: 16, floatY: -20, floatScale: 1.1, duration: 16, delay: 0.3 },
  { top: "36%", left: "33%", size: 10, tone: "teal", depth: 12, floatX: 12, floatY: 28, floatScale: 1.3, duration: 12, delay: 2.6 },
  { top: "8%", left: "30%", size: 12, tone: "violet", depth: 20, floatX: 18, floatY: 16, floatScale: 0.9, duration: 18, delay: 1.1 },
  { top: "58%", left: "90%", size: 15, tone: "blue", depth: 28, floatX: -16, floatY: -26, floatScale: 1.4, duration: 20, delay: 0.5 },
  { top: "90%", left: "20%", size: 12, tone: "teal", depth: 16, floatX: 22, floatY: -18, floatScale: 1.0, duration: 13, delay: 3.0 },
  { top: "42%", left: "52%", size: 9, tone: "rose", depth: 10, floatX: -14, floatY: 22, floatScale: 1.5, duration: 11, delay: 1.9 },
];

/** 鼠标视差目标与当前值（平滑插值用） */
const pointer = ref({ x: 0, y: 0 });
const smooth = ref({ x: 0, y: 0 });
let rafId = 0;
let reduceMotion = false;

function onPointerMove(e: PointerEvent) {
  if (reduceMotion) return;
  // 归一化到 -1 ~ 1
  pointer.value.x = (e.clientX / window.innerWidth - 0.5) * 2;
  pointer.value.y = (e.clientY / window.innerHeight - 0.5) * 2;
}

function animate() {
  // 线性插值，让光点跟随鼠标有惯性、轨迹更柔和
  smooth.value.x += (pointer.value.x - smooth.value.x) * 0.045;
  smooth.value.y += (pointer.value.y - smooth.value.y) * 0.045;
  const root = document.documentElement;
  root.style.setProperty("--pointer-x", smooth.value.x.toFixed(4));
  root.style.setProperty("--pointer-y", smooth.value.y.toFixed(4));
  rafId = requestAnimationFrame(animate);
}

onMounted(() => {
  reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    rafId = requestAnimationFrame(animate);
  }
});

onUnmounted(() => {
  window.removeEventListener("pointermove", onPointerMove);
  if (rafId) cancelAnimationFrame(rafId);
});

useHead({
  link: [
    {
      rel: "icon",
      type: "image/x-icon",
      href: "/favicon.ico",
    },
  ],
  meta: [
    {
      name: "keywords",
      content: "拾光导航,网址导航,效率工具,网站收藏",
    },
    {
      name: "description",
      content: "拾光导航（nav-station），轻量、简洁的个人网址导航。",
    },
  ],
});
</script>

<style>
.app-root {
  position: relative;
  isolation: isolate;
  min-height: 100vh;

  background-color: #f5f2fb;
  color: inherit;
}

html.dark .app-root {
  background-color: #141321;
}

/* 页面切换动画 */
.page-enter-active,
.page-leave-active {
  transition: opacity 220ms ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}

/* =========================================
   动态极光背景：为液态玻璃卡片提供颜色与层次
   ========================================= */
.site-background {
  position: fixed;
  inset: 0;
  z-index: -1;

  overflow: hidden;
  pointer-events: none;

  background-color: #f5f2fb;
  background-image:
    radial-gradient(
      ellipse at 12% 18%,
      rgba(167, 116, 255, 0.20),
      transparent 52%
    ),
    radial-gradient(
      ellipse at 88% 14%,
      rgba(96, 165, 250, 0.16),
      transparent 50%
    ),
    radial-gradient(
      ellipse at 52% 98%,
      rgba(244, 114, 182, 0.13),
      transparent 52%
    );
}

html.dark .site-background {
  background-color: #141321;
  background-image:
    radial-gradient(
      ellipse at 12% 18%,
      rgba(124, 58, 237, 0.20),
      transparent 55%
    ),
    radial-gradient(
      ellipse at 88% 14%,
      rgba(37, 99, 235, 0.16),
      transparent 52%
    ),
    radial-gradient(
      ellipse at 52% 98%,
      rgba(190, 24, 93, 0.12),
      transparent 55%
    );
}

.aurora {
  position: absolute;

  display: block;

  border-radius: 50%;
  filter: blur(66px);

  opacity: 0.9;
  will-change: transform;
}

html.dark .aurora {
  opacity: 0.68;
}

/* 紫色主光团：左上 */
.aurora--violet {
  top: -22%;
  left: -12%;

  width: 62vw;
  height: 62vw;
  min-width: 520px;
  min-height: 520px;

  background: radial-gradient(
    circle at 50% 50%,
    rgba(167, 116, 255, 0.68),
    rgba(139, 92, 246, 0.34) 42%,
    transparent 70%
  );

  animation: aurora-drift-one 18s ease-in-out infinite alternate;
}

/* 蓝色光团：右上 */
.aurora--blue {
  top: -12%;
  right: -16%;

  width: 56vw;
  height: 56vw;
  min-width: 460px;
  min-height: 460px;

  background: radial-gradient(
    circle at 50% 50%,
    rgba(96, 165, 250, 0.56),
    rgba(59, 130, 246, 0.26) 45%,
    transparent 72%
  );

  animation: aurora-drift-two 22s ease-in-out infinite alternate;
}

/* 玫瑰光团：左下 */
.aurora--rose {
  bottom: -28%;
  left: 12%;

  width: 58vw;
  height: 58vw;
  min-width: 460px;
  min-height: 460px;

  background: radial-gradient(
    circle at 50% 50%,
    rgba(244, 114, 182, 0.42),
    rgba(192, 132, 252, 0.24) 45%,
    transparent 72%
  );

  animation: aurora-drift-three 20s ease-in-out infinite alternate;
}

/* 青色光团：右下 */
.aurora--teal {
  right: 6%;
  bottom: -34%;

  width: 52vw;
  height: 52vw;
  min-width: 420px;
  min-height: 420px;

  background: radial-gradient(
    circle at 50% 50%,
    rgba(45, 212, 191, 0.32),
    rgba(129, 140, 248, 0.22) 46%,
    transparent 72%
  );

  animation: aurora-drift-four 24s ease-in-out infinite alternate;
}

html.dark .aurora--violet {
  background: radial-gradient(
    circle at 50% 50%,
    rgba(124, 58, 237, 0.62),
    rgba(91, 33, 182, 0.32) 45%,
    transparent 72%
  );
}

html.dark .aurora--blue {
  background: radial-gradient(
    circle at 50% 50%,
    rgba(37, 99, 235, 0.48),
    rgba(29, 78, 216, 0.24) 46%,
    transparent 72%
  );
}

html.dark .aurora--rose {
  background: radial-gradient(
    circle at 50% 50%,
    rgba(190, 24, 93, 0.38),
    rgba(147, 51, 234, 0.24) 46%,
    transparent 72%
  );
}

html.dark .aurora--teal {
  background: radial-gradient(
    circle at 50% 50%,
    rgba(13, 148, 136, 0.34),
    rgba(79, 70, 229, 0.2) 46%,
    transparent 72%
  );
}

@keyframes aurora-drift-one {
  from {
    transform: translate3d(-4vw, -3vh, 0) scale(1) rotate(0deg);
  }
  to {
    transform: translate3d(20vw, 14vh, 0) scale(1.28) rotate(24deg);
  }
}

@keyframes aurora-drift-two {
  from {
    transform: translate3d(5vw, -2vh, 0) scale(1.16) rotate(0deg);
  }
  to {
    transform: translate3d(-20vw, 18vh, 0) scale(0.86) rotate(-28deg);
  }
}

@keyframes aurora-drift-three {
  from {
    transform: translate3d(-3vw, 4vh, 0) scale(0.9) rotate(0deg);
  }
  to {
    transform: translate3d(22vw, -16vh, 0) scale(1.24) rotate(30deg);
  }
}

@keyframes aurora-drift-four {
  from {
    transform: translate3d(4vw, 3vh, 0) scale(1.18) rotate(0deg);
  }
  to {
    transform: translate3d(-18vw, -20vh, 0) scale(0.88) rotate(-24deg);
  }
}

/* 缓慢旋转的锥形光晕：让背景整体持续流动 */
.bg-halo {
  position: absolute;
  top: 50%;
  left: 50%;

  width: 150vmax;
  height: 150vmax;
  margin: -75vmax 0 0 -75vmax;

  border-radius: 50%;
  filter: blur(90px);

  background: conic-gradient(
    from 0deg,
    transparent 0deg,
    rgba(167, 116, 255, 0.16) 55deg,
    transparent 115deg,
    rgba(96, 165, 250, 0.16) 195deg,
    transparent 255deg,
    rgba(244, 114, 182, 0.13) 315deg,
    transparent 360deg
  );

  opacity: 0.75;
  will-change: transform;

  animation: halo-spin 44s linear infinite;
}

html.dark .bg-halo {
  background: conic-gradient(
    from 0deg,
    transparent 0deg,
    rgba(124, 58, 237, 0.28) 55deg,
    transparent 115deg,
    rgba(37, 99, 235, 0.24) 195deg,
    transparent 255deg,
    rgba(190, 24, 93, 0.2) 315deg,
    transparent 360deg
  );
  opacity: 0.6;
}

@keyframes halo-spin {
  to {
    transform: rotate(360deg);
  }
}

/* 漂浮光点：数量更多，自动漂浮 + 鼠标视差跟随（轨迹随鼠标变化） */
.bg-orb {
  position: absolute;

  display: block;

  border-radius: 50%;
  filter: blur(1px);

  opacity: 0.6;

  /* translate 用于鼠标视差，transform 用于自动漂浮，两者可叠加 */
  translate: calc(var(--pointer-x, 0) * var(--depth) * 1px)
    calc(var(--pointer-y, 0) * var(--depth) * 1px);
  transition: translate 260ms ease-out;

  transform: translate3d(0, 0, 0) scale(1);
  animation: orb-float var(--float-duration, 14s) ease-in-out infinite alternate;
  animation-delay: var(--float-delay, 0s);
  will-change: transform, translate;
}

.bg-orb--violet {
  background: radial-gradient(
    circle,
    rgba(139, 92, 246, 0.95),
    rgba(139, 92, 246, 0) 72%
  );
}

.bg-orb--blue {
  background: radial-gradient(
    circle,
    rgba(59, 130, 246, 0.9),
    rgba(59, 130, 246, 0) 72%
  );
}

.bg-orb--rose {
  background: radial-gradient(
    circle,
    rgba(236, 72, 153, 0.85),
    rgba(236, 72, 153, 0) 72%
  );
}

.bg-orb--teal {
  background: radial-gradient(
    circle,
    rgba(45, 212, 191, 0.8),
    rgba(45, 212, 191, 0) 72%
  );
}

html.dark .bg-orb {
  opacity: 0.85;
}

@keyframes orb-float {
  from {
    transform: translate3d(0, 0, 0) scale(0.85);
  }
  to {
    transform: translate3d(var(--float-x), var(--float-y), 0)
      scale(var(--float-scale, 1.2));
  }
}

/* 极细网格：增强玻璃折射的空间感 */
.bg-grid {
  position: absolute;
  inset: -10%;

  display: block;

  background-image:
    linear-gradient(
      to right,
      rgba(124, 58, 237, 0.075) 1px,
      transparent 1px
    ),
    linear-gradient(
      to bottom,
      rgba(124, 58, 237, 0.075) 1px,
      transparent 1px
    );

  background-size: 72px 72px;

  mask-image: radial-gradient(
    ellipse at 50% 35%,
    #000 0%,
    transparent 78%
  );
  -webkit-mask-image: radial-gradient(
    ellipse at 50% 35%,
    #000 0%,
    transparent 78%
  );

  opacity: 0.7;
  will-change: transform;

  animation: grid-drift 30s linear infinite;
}

@keyframes grid-drift {
  to {
    transform: translate3d(72px, 72px, 0);
  }
}

html.dark .bg-grid {
  background-image:
    linear-gradient(
      to right,
      rgba(167, 139, 250, 0.085) 1px,
      transparent 1px
    ),
    linear-gradient(
      to bottom,
      rgba(167, 139, 250, 0.085) 1px,
      transparent 1px
    );
}

/* 细微噪点：避免大面积渐变出现色带 */
.bg-noise {
  position: absolute;
  inset: 0;

  display: block;

  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.32'/%3E%3C/svg%3E");

  background-size: 180px 180px;

  opacity: 0.16;
  mix-blend-mode: soft-light;
}

html.dark .bg-noise {
  opacity: 0.11;
}

@media (prefers-reduced-motion: reduce) {
  .aurora,
  .bg-halo,
  .bg-orb,
  .bg-grid {
    animation: none !important;
  }

  .bg-orb {
    translate: 0 0 !important;
    transition: none !important;
  }

  .page-enter-active,
  .page-leave-active {
    transition: none;
  }
}
</style>
