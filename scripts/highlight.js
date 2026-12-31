'use strict'

// Prism 的 JSON 语法支持行注释和块注释。保留文章中 wrangler.jsonc 示例的语言名。
const Prism = require('prismjs')
require('prismjs/components/')('json')
Prism.languages.jsonc = Prism.languages.json

// Hexo 将 HTML、gitignore 别名转为 Prism 的内部名称，还原工具栏显示。
hexo.extend.filter.register('after_render:html', html => html
  .replaceAll('data-language="markup"', 'data-language="HTML"')
  .replaceAll('data-language="ignore"', 'data-language="gitignore"')
)
