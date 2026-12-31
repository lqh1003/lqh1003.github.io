### 🌈 项目概述

- 本项目基于 Hexo 和 Butterfly 主题，记录前端开发笔记、技术教程和生活随笔。
- 线上地址为 [https://lqh1003.github.io](https://lqh1003.github.io)。

### 本地运行

以下命令使用 Node.js 22.21.1。如果使用 Node.js 18，请至少使用 18.17.0，以满足 sharp 的版本要求。

```bash
git clone https://github.com/lqh1003/lqh1003.github.io
cd lqh1003.github.io

# 使用 nvm 时切换 Node.js 版本
nvm install 22.21.1
nvm use 22.21.1

npm ci
npm run server
```

打开 [本地博客](http://localhost:4000/)。修改站点配置或 `scripts/` 下的脚本后，请重启预览。

### 写文章和查看效果

```bash
npx hexo new "文章标题"
npm run build
```

- 在 `source/_posts/` 编写文章。代码块使用小写语言名，如 `pug`、`javascript`、`html`、`yaml`、`jsonc` 或 `sql`。目录树和流程图用 `plaintext`。
- 图片放在 `source/images/文章名/`，通过 `![](/images/文章名/截图.png)` 引用。封面使用 `cover` 作为文件名，在文章头部填写实际路径。
- 根据需要使用 `<img src="/images/文章名/截图.png" class="max500" alt="示例截图">` 限制显示宽度。窄屏下图片会随正文缩小。
- 构建时，`scripts/assets.js` 为较大的静态配图和封面生成 WebP 缩略图，自动添加懒加载和尺寸信息。缩略图位于 `public/thumbs/`，不覆盖源图。新增图片时建议先压缩原图。
- 本地可查看[《广告》中的 Pug 示例](http://localhost:4000/2026/12/28/广告/#3-2-在-Pug-项目中接入)和[《埋点》中的 Pug 示例](http://localhost:4000/2026/12/28/埋点/#第二步：在-Pug-中引入-Google-提供的-JS)。

### GitHub Pages

将源码推送到 `main` 分支会触发 GitHub Actions 构建，并将生成的 `public/` 目录发布到 `gh-pages` 分支。

```bash
git add .
git commit -m "提交信息"
git push
```
