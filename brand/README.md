# 图铸 Studio 标识

`mark.svg` 是图铸图标的矢量源文件。顶面有方孔，左侧是 T，右侧是 Z。保留三个面的 ID 以便生成启动动画。日常使用直接引用构建注入的 `APP_MARK_URL`。

在仓库根目录运行 `node tuzhu/brand.mjs` 可从源文件重建 `splash.svg`、浏览器图标、桌面 PNG 和 Windows 多尺寸 ICO。脚本使用 text-to-cad 的 npm 依赖 sharp。修改后重建 Studio。启动图标在系统启用减少动态效果时保持静止。

`brand.json` 保存原有应用标识、加载配色、工作台布局及依赖插件的示例任务。`theme.css` 提供默认主题和 CAD 视图的配色。Studio 通过 `T3CODE_BRAND_DIR` 定位这个目录。
