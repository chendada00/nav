import type { Response } from '~/lib/type'
import { RESPONSE_STATUS_CODE } from '~/lib/enum'

/**
 * 探测网站图标
 *
 * 思路：
 * 1. 服务端抓取目标站点 HTML，解析 <link rel="icon|shortcut|apple-touch-icon"> 标签
 * 2. 解析出的地址按尺寸排序，并补充站点根目录的 favicon.ico / favicon.png
 * 3. 最后追加第三方图标服务作为兜底
 * 4. 返回的候选地址交给浏览器用 <img> 逐个验证，取第一个真实可访问的
 *
 * 注意：这里只做「候选地址收集」，不下载图片本体，避免服务端做无谓的流量开销；
 * 是否可访问由浏览器端最终判定，与预览体验保持一致。
 */

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
const HTML_TIMEOUT = 6000

/** 归一化用户输入的链接，仅允许 http / https */
function parseTarget(raw: unknown): URL | null {
  if (typeof raw !== 'string' || !raw.trim()) return null

  const value = raw.trim()

  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url : null
  } catch {
    try {
      const url = new URL(`https://${value}`)
      return ['http:', 'https:'].includes(url.protocol) ? url : null
    } catch {
      return null
    }
  }
}

/** 从 HTML 中提取所有图标候选地址，并按优先级排序 */
function extractIconLinks(html: string, base: URL): string[] {
  const scored: { url: string; score: number }[] = []
  const seen = new Set<string>()

  const linkTags = html.match(/<link\b[^>]*>/gi) || []

  for (const tag of linkTags) {
    const relMatch = tag.match(/\brel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
    if (!relMatch) continue

    const rel = (relMatch[1] ?? relMatch[2] ?? relMatch[3] ?? '').toLowerCase()
    const relTokens = rel.split(/[\s,]+/).filter(Boolean)
    const isIcon =
      relTokens.includes('icon') ||
      relTokens.includes('shortcut') ||
      relTokens.includes('apple-touch-icon') ||
      relTokens.includes('apple-touch-icon-precomposed')

    if (!isIcon) continue

    const hrefMatch = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
    if (!hrefMatch) continue

    const href = (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '').trim()
    if (!href || /^data:/i.test(href)) continue

    // apple-touch-icon 通常尺寸更大、更清晰，优先采用
    let score = /apple-touch-icon/i.test(rel) ? 600 : 0

    const sizesMatch = tag.match(
      /\bsizes\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i
    )
    const sizes = (
      sizesMatch?.[1] ??
      sizesMatch?.[2] ??
      sizesMatch?.[3] ??
      ''
    ).trim()
    const sizeNum = parseInt(sizes, 10)
    if (Number.isFinite(sizeNum) && sizeNum > 0) {
      score += Math.min(sizeNum, 512)
    }

    try {
      const absolute = new URL(href, base).href
      if (!['http:', 'https:'].includes(new URL(absolute).protocol)) continue
      if (seen.has(absolute)) continue
      seen.add(absolute)
      scored.push({ url: absolute, score })
    } catch {
      // 忽略畸形 href
    }
  }

  scored.sort((a, b) => b.score - a.score)
  return scored.map((item) => item.url)
}

export default defineEventHandler(
  async (event): Promise<Response<{ icons: string[] }>> => {
    const query = getQuery(event)
    const target = parseTarget(query.url)

    if (!target) {
      return {
        code: RESPONSE_STATUS_CODE.FAIL,
        msg: '请输入有效的网站链接',
        data: { icons: [] }
      }
    }

    const host = target.hostname
    const origin = target.origin

    // 兜底地址：站点自身图标 + 第三方图标服务
    const fallbackIcons = [
      `${origin}/favicon.ico`,
      `${origin}/favicon.png`,
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`,
      `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`
    ]

    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), HTML_TIMEOUT)

      let html = ''
      try {
        const res = await fetch(target.href, {
          headers: {
            'User-Agent': UA,
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
          },
          signal: controller.signal,
          redirect: 'follow'
        })

        if (res.ok) {
          const contentType = res.headers.get('content-type') || ''
          if (/text\/html|application\/xhtml\+xml/i.test(contentType)) {
            html = await res.text()
          }
        }
      } finally {
        clearTimeout(timer)
      }

      const parsedIcons = html ? extractIconLinks(html, target) : []
      const icons = [...new Set([...parsedIcons, ...fallbackIcons])].slice(0, 8)

      return {
        code: RESPONSE_STATUS_CODE.SUCCESS,
        msg: '探测完成',
        data: { icons }
      }
    } catch {
      // 抓取 HTML 失败也返回兜底地址，交给浏览器验证可用性
      return {
        code: RESPONSE_STATUS_CODE.SUCCESS,
        msg: '探测完成（已使用兜底图标）',
        data: { icons: [...new Set(fallbackIcons)] }
      }
    }
  }
)
