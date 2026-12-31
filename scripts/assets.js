'use strict'

const sharp = require('sharp')
const { statSync } = require('node:fs')
const { text } = require('node:stream/consumers')
const { minify } = require('terser')

const images = new Map()

// 缩略图仅输出到 public。文章页头仍使用封面原图，GIF 保留动画。
hexo.extend.generator.register('responsive-images', async function () {
  images.clear()
  const routes = []
  const assets = this.model('Asset').toArray().filter(({ path }) =>
    /^images\/.*\.(?:png|jpe?g|webp|gif)$/i.test(path))

  await Promise.all(assets.map(async ({ path, source }) => {
    const { width, height, pages } = await sharp(source).metadata()
    const cover = /\/cover\./.test(path)
    const candidates = []
    const bytes = statSync(source).size

    if (!(pages > 1) && bytes > (cover ? 24000 : 90000)) {
      // 列表和归档只需小封面。正文截图保留文字边缘，避免有损重压。
      for (const size of cover ? [240, 480, 840] : [480, 800]) {
        if (width < size * 1.35) continue
        const url = 'thumbs/' + size + '/' + path + '.webp'
        candidates.push('/' + encodeURI(url) + ' ' + size + 'w')
        routes.push({
          path: url,
          data: () => sharp(source).resize({ width: size, withoutEnlargement: true })
            .webp(cover ? { quality: 82 } : { lossless: true }).toBuffer()
        })
      }
    }
    images.set('/' + path, { width, height, cover, candidates })
  }))

  return routes
})

// 兼容 Markdown 图片、手写 img 和 Butterfly 生成的封面，跳过已有的响应式标记。
hexo.extend.filter.register('after_render:html', html => {
  return html.replace(/<img\b[^>]*>/gi, tag => {
    const src = tag.match(/\ssrc=["'](\/images\/[^"'?#]+)["']/i)?.[1]
    if (!src || /\ssrcset=/i.test(tag)) return tag
    const image = images.get(decodeURI(src))
    if (!image) return tag

    const { width, height, cover, candidates } = image
    const attrs = []
    if (!/\sloading=/i.test(tag)) attrs.push('loading="lazy"')
    if (!/\sdecoding=/i.test(tag)) attrs.push('decoding="async"')
    if (!/\s(?:width|height)=/i.test(tag)) attrs.push('width="' + width + '" height="' + height + '"')

    if (candidates.length) {
      const sizes = cover
        ? '(max-width: 768px) 100vw, (min-width: 2000px) 25vw, 400px'
        : '(max-width: 768px) calc(100vw - 38px), (min-width: 2000px) 50vw, 790px'
      const sources = [...candidates, src + ' ' + width + 'w']
      attrs.push('srcset="' + sources.join(', ') + '"')
      if (!/\ssizes=/i.test(tag)) attrs.push('sizes="auto, ' + sizes + '"')
    }

    return tag.replace(/<img\b/i, '<img ' + attrs.join(' '))
  })
})

// 仅压缩发布用的本地脚本，保留源码及已压缩的第三方脚本。
hexo.extend.filter.register('after_generate', async function () {
  if (this.env.cmd !== 'generate') return
  for (const path of this.route.list()) {
    if (!path.startsWith('js/') || !path.endsWith('.js') || path.endsWith('.min.js')) continue
    const source = await text(this.route.get(path))
    const { code } = await minify(source)
    if (code && code.length < source.length) this.route.set(path, code)
  }
})
