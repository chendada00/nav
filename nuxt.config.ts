// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  devServer: {
    port: 5173,
    // 用项目自身的玻璃风格加载页替代 Nuxt 默认页面
    loadingTemplate: ({ loading }) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>拾光导航 · 正在准备</title>
<style>
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body {
    display: grid;
    place-items: center;
    color: #342b4d;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
    background:
      radial-gradient(circle at 18% 12%, rgba(167,116,255,.55), transparent 42%),
      radial-gradient(circle at 82% 80%, rgba(96,165,250,.45), transparent 45%),
      #f5f2fb;
  }
  .panel {
    width: min(88vw, 380px);
    padding: 34px 30px 30px;
    text-align: center;
    border: 1px solid rgba(255,255,255,.8);
    border-radius: 22px;
    background: linear-gradient(145deg, rgba(255,255,255,.78), rgba(237,233,255,.5));
    box-shadow: 0 1px 0 rgba(255,255,255,.95) inset, 0 24px 60px rgba(76,29,149,.14);
    backdrop-filter: blur(24px) saturate(170%);
    -webkit-backdrop-filter: blur(24px) saturate(170%);
  }
  .mark {
    width: 54px; height: 54px; margin: 0 auto 18px;
    display: grid; place-items: center;
    border: 1px solid rgba(255,255,255,.9);
    border-radius: 17px;
    background: linear-gradient(145deg, #a78bfa, #60a5fa);
    box-shadow: 0 8px 20px rgba(109,40,217,.28), 0 1px 0 rgba(255,255,255,.8) inset;
    color: #fff; font-size: 24px; font-weight: 700;
  }
  h1 { margin: 0 0 8px; font-size: 20px; letter-spacing: .04em; }
  p { margin: 0; color: #7c7391; font-size: 13px; }
  .bar { position: relative; height: 3px; margin-top: 24px; overflow: hidden; border-radius: 99px; background: rgba(124,58,237,.12); }
  .bar::after { content: ""; position: absolute; inset: 0; width: 40%; border-radius: inherit; background: linear-gradient(90deg, #8b5cf6, #60a5fa); animation: slide 1.4s ease-in-out infinite; }
  @keyframes slide { from { transform: translateX(-110%); } to { transform: translateX(360%); } }
</style>
</head>
<body>
  <div class="panel">
    <div class="mark">拾</div>
    <h1>拾光导航</h1>
    <p>${loading || "正在准备玻璃界面…"}</p>
    <div class="bar"></div>
  </div>
</body>
</html>`
  },
  runtimeConfig: {
    public: {
      baseUrl: process.env.NODE_ENV === 'production' ? process.env.NUXT_SITE_URL : 'http://localhost:5173',
      siteTitle: process.env.NUXT_SITE_NAME || '拾光导航 | nav-station',
      siteDescription: process.env.NUXT_SITE_DESCRIPTION || '轻量、简洁的个人网址导航',
      siteKeywords: process.env.NUXT_SITE_KEYWORDS || '拾光导航,网址导航,效率工具,网站收藏',
    }
  },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' }, // 页面过渡效果
    head: {
      link: []
    }
  },
  modules: [
    '@nuxt/eslint',
    '@nuxt/icon',
    '@nuxt/image',
    '@nuxtjs/supabase',
    '@nuxtjs/color-mode',
    '@nuxtjs/seo',
    'dayjs-nuxt',
    '@nuxt/ui'
  ],
  // supabase Auth
  supabase: {
    redirectOptions: {
      login: '/login',
      callback: '/confirm',
      exclude: ['/']
    }
  },
  // 禁用运行时 OG 图片生成，避免不必要的图片处理依赖。
  ogImage: { enabled: false },
  // 链接检查是开发期 QA 功能；关闭后可省去每次构建后的链接爬取与网络等待。
  linkChecker: { enabled: false },
  // dayjs 插件
  dayjs: {
    locales: ['zh-cn'],
    plugins: ['relativeTime', 'utc', 'timezone'],
    defaultLocale: 'zh-cn',
    defaultTimezone: 'Asia/Shanghai',
  },
  // @nuxtjs/color-mode 配置
  colorMode: {
    classSuffix: ''
  },
  // @nuxt/icon 配置
  icon: {
    customCollections: [
      {
        prefix: 'my-icon',
        dir: './app/assets/icons'
      },
    ],
  },
  // @nuxt/ui 配置
  ui: {
    fonts: false
  },
  // 站点地图配置
  sitemap: {
    xslColumns: [
      { label: 'URL', width: '50%' },
      { label: 'Last Modified', select: 'sitemap:lastmod', width: '25%' },
      { label: 'Priority', select: 'sitemap:priority', width: '12.5%' },
      { label: 'Change Frequency', select: 'sitemap:changefreq', width: '12.5%' },
    ],
  },
  experimental: {
    viewTransition: false
  },
  css: ['~/assets/css/main.css']
})