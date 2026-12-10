
<template>
  <div class="app-root">
    <div
      ref="backgroundEl"
      class="site-background"
      aria-hidden="true"
    >
      <span class="aurora aurora--violet" />
      <span class="aurora aurora--blue" />
      <span class="aurora aurora--rose" />
      <span class="aurora aurora--teal" />
      <span class="bg-halo" />

      <!-- 彩色柔光圆：宽松分散，数量随设备宽度自适应（见 CSS 媒体查询） -->
      <div class="bg-discs">
        <span
          v-for="(disc, i) in discs"
          :key="i"
          class="bg-disc"
          :style="{
            top: disc.top,
            left: disc.left,
            '--disc-size': disc.size,
            '--disc-rgb': disc.rgb,
            '--disc-alpha': disc.alpha,
            '--disc-depth': disc.depth,
            '--disc-duration': `${disc.duration}s`,
            '--disc-delay': `${disc.delay}s`,
          }"
        />
      </div>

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

/** 彩色柔光圆：色相更丰富，位置宽松分散（四角优先，逐级向内填充）。
 *  实际展示数量由 CSS 按设备宽度控制，窄屏 4 / 平板 6 / 桌面 8 / 宽屏 10。 */
const discs = [
  { top: "16%", left: "16%", size: 26, rgb: "251, 191, 36",  alpha: 0.26, depth: 8,  duration: 38, delay: 0 }, // 琥珀
  { top: "18%", left: "82%", size: 23, rgb: "52, 211, 153",  alpha: 0.24, depth: 12, duration: 44, delay: 3 }, // 薄荷绿
  { top: "80%", left: "18%", size: 25, rgb: "251, 113, 133", alpha: 0.24, depth: 10, duration: 40, delay: 6 }, // 珊瑚粉
  { top: "80%", left: "80%", size: 27, rgb: "56, 189, 248",  alpha: 0.24, depth: 9,  duration: 46, delay: 2 }, // 天蓝
  { top: "48%", left: "12%", size: 22, rgb: "250, 204, 21",  alpha: 0.18, depth: 6,  duration: 42, delay: 9 }, // 淡金
  { top: "50%", left: "88%", size: 20, rgb: "217, 70, 239",  alpha: 0.20, depth: 11, duration: 36, delay: 4 }, // 品红
  { top: "14%", left: "49%", size: 21, rgb: "34, 211, 238",  alpha: 0.20, depth: 13, duration: 48, delay: 7 }, // 青
  { top: "86%", left: "50%", size: 24, rgb: "249, 115, 22",  alpha: 0.20, depth: 8,  duration: 41, delay: 1 }, // 橙
  { top: "34%", left: "36%", size: 19, rgb: "167, 139, 250", alpha: 0.20, depth: 12, duration: 39, delay: 5 }, // 淡紫
  { top: "64%", left: "64%", size: 23, rgb: "20, 184, 166",  alpha: 0.18, depth: 7,  duration: 45, delay: 8 }, // 绿松石
];

/** 背景容器：CSS 变量只写在这一层，避免污染 documentElement
 *  导致整棵文档树每帧样式失效重算 */
const backgroundEl = ref<HTMLElement | null>(null);

/** 鼠标视差目标值与当前值（平滑插值用），均为普通数值，不触发响应式更新 */
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let rafId = 0;
let reduceMotion = false;

function onPointerMove(e: PointerEvent) {
  if (reduceMotion || !backgroundEl.value) return;
  // 归一化到 -1 ~ 1
  targetX = (e.clientX / window.innerWidth - 0.5) * 2;
  targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  // 仅在尚未运行时启动循环，避免重复 rAF
  if (!rafId) rafId = requestAnimationFrame(animate);
}

function animate() {
  const el = backgroundEl.value;
  if (!el) {
    rafId = 0;
    return;
  }

  // 线性插值，让光点跟随鼠标有惯性、轨迹更柔和
  currentX += (targetX - currentX) * 0.09;
  currentY += (targetY - currentY) * 0.09;

  // 只更新背景子树上的变量，光点继承即可
  el.style.setProperty("--pointer-x", currentX.toFixed(3));
  el.style.setProperty("--pointer-y", currentY.toFixed(3));

  // 收敛后停止循环，静止时完全不占用 CPU/GPU
  if (Math.abs(targetX - currentX) < 0.001 && Math.abs(targetY - currentY) < 0.001) {
    rafId = 0;
    return;
  }
  rafId = requestAnimationFrame(animate);
}

onMounted(() => {
  reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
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

  /* 把背景层的布局/绘制完全隔离，内部动画不会触发主文档重排或重绘 */
  contain: layout paint style;
  isolation: isolate;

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

  /* 不再使用 filter: blur()：radial-gradient 本身已是平滑过渡，
     大面积高斯卷积在每帧 transform 动画时会被反复重算，代价极高。
     改用更宽的渐变色标实现同等柔和度，纯合成层动画由 GPU 直接处理。 */
  opacity: 0.82;
  will-change: transform;
  backface-visibility: hidden;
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

/* 缓慢旋转的锥形光晕：让背景整体持续流动。
   用径向遮罩代替 filter: blur() 做边缘柔化——超大元素上的高斯模糊
   配合逐帧旋转会造成持续的滤镜重算，是背景里最昂贵的一层。
   遮罩与 transform 旋转都由合成器处理，开销极低。 */
.bg-halo {
  position: absolute;
  top: 50%;
  left: 50%;

  width: 90vmax;
  height: 90vmax;
  margin: -45vmax 0 0 -45vmax;

  border-radius: 50%;

  background: conic-gradient(
    from 0deg,
    transparent 0deg,
    rgba(167, 116, 255, 0.18) 55deg,
    transparent 115deg,
    rgba(96, 165, 250, 0.18) 195deg,
    transparent 255deg,
    rgba(244, 114, 182, 0.15) 315deg,
    transparent 360deg
  );

  mask-image: radial-gradient(
    circle at 50% 50%,
    #000 0%,
    rgba(0, 0, 0, 0.65) 40%,
    transparent 72%
  );
  -webkit-mask-image: radial-gradient(
    circle at 50% 50%,
    #000 0%,
    rgba(0, 0, 0, 0.65) 40%,
    transparent 72%
  );

  opacity: 0.75;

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

/* =========================================
   彩色柔光圆：给极光背景补上更多色相，位置宽松分散不拥挤。
   数量随设备宽度自适应：窄屏 4 → 6 → 8 → 10；被隐藏的圆
   display:none，不产生任何绘制开销。
   纯 radial-gradient + transform 动画，无 blur / blend / will-change，
   与上一轮性能优化的约束保持一致。
   ========================================= */
.bg-discs {
  position: absolute;
  inset: 0;
  display: block;
}

.bg-disc {
  position: absolute;
  display: block;

  width: clamp(150px, calc(var(--disc-size, 24) * 1vmin), 320px);
  height: clamp(150px, calc(var(--disc-size, 24) * 1vmin), 320px);

  border-radius: 50%;

  background: radial-gradient(
    circle at 50% 50%,
    rgba(var(--disc-rgb), var(--disc-alpha, 0.22)) 0%,
    rgba(var(--disc-rgb), 0.08) 46%,
    transparent 72%
  );

  /* translate 同时承担「自身居中」与「鼠标视差」，
     与 transform 的漂浮动画互不干扰（两个独立属性可叠加） */
  translate:
    calc(-50% + var(--pointer-x, 0) * var(--disc-depth, 8) * 1px)
    calc(-50% + var(--pointer-y, 0) * var(--disc-depth, 8) * 1px);

  transform: translate3d(0, 0, 0) scale(1);
  animation: disc-float var(--disc-duration, 40s) ease-in-out infinite alternate;
  animation-delay: var(--disc-delay, 0s);
  backface-visibility: hidden;
}

html.dark .bg-disc {
  opacity: 0.6;
}

@keyframes disc-float {
  from {
    transform: translate3d(-2vw, 1vh, 0) scale(0.9);
  }
  to {
    transform: translate3d(3vw, -3vh, 0) scale(1.12);
  }
}

/* 按设备宽度决定展示数量：屏幕越宽，补进来的圆越多，始终留足间距 */
.bg-disc:nth-child(n + 5) {
  display: none;
}

@media (min-width: 768px) {
  .bg-disc:nth-child(n + 5) {
    display: block;
  }

  .bg-disc:nth-child(n + 7) {
    display: none;
  }
}

@media (min-width: 1280px) {
  .bg-disc:nth-child(n + 7) {
    display: block;
  }

  .bg-disc:nth-child(n + 9) {
    display: none;
  }
}

@media (min-width: 1600px) {
  .bg-disc:nth-child(n + 9) {
    display: block;
  }
}

/* 漂浮光点：数量更多，自动漂浮 + 鼠标视差跟随（轨迹随鼠标变化）。
   radial-gradient 已足够柔和，无需 filter；视差由 rAF 直接插值，
   不再叠加 CSS transition（两者同时做插值会造成重复计算）。 */
.bg-orb {
  position: absolute;

  display: block;

  border-radius: 50%;

  opacity: 0.6;

  /* translate 用于鼠标视差，transform 用于自动漂浮，两者可叠加 */
  translate: calc(var(--pointer-x, 0) * var(--depth) * 1px)
    calc(var(--pointer-y, 0) * var(--depth) * 1px);

  transform: translate3d(0, 0, 0) scale(1);
  animation: orb-float var(--float-duration, 14s) ease-in-out infinite alternate;
  animation-delay: var(--float-delay, 0s);
  backface-visibility: hidden;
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

  /* 不使用 mix-blend-mode：混合模式会强制整层离屏合成并逐像素混合。
     直接以更低透明度叠加即可获得同等细腻的颗粒感。 */
  opacity: 0.05;
}

html.dark .bg-noise {
  opacity: 0.07;
}

@media (prefers-reduced-motion: reduce) {
  .aurora,
  .bg-halo,
  .bg-disc,
  .bg-orb,
  .bg-grid {
    animation: none !important;
  }

  .bg-orb {
    translate: 0 0 !important;
    transition: none !important;
  }

  /* 光圆仍需保持居中，只去掉视差偏移 */
  .bg-disc {
    translate: -50% -50% !important;
  }

  .page-enter-active,
  .page-leave-active {
    transition: none;
  }
}

</style>
