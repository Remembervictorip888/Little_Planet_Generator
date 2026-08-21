# 🪐 Little Planet Generator

纯矢量、零依赖、离线可用的 **SVG 星球生成器**。  
给每个人格类型生成一颗独一无二的星球——带表情、带动作、带星环。

## ✨ 功能

- **三档脸谱**：SVG 表情脸（眼/眉/嘴/泪/腮红）| Emoji 脸 | 无脸（自动根据尺寸切换）
- **6 种情绪**：smile / happy / laugh / cry / angry / sleepy
- **8 种动作**：float / bob / bounce / sway / pulse / tremble / sad / none
- **4 种气质地表**：NT（冰晶）、NF（星云）、SJ（岩层）、SP（熔岩）
- **随机配色**：气质组内多色随机 + 单色系随机
- **互动层**：点击「噗叽」挤压 + SVG 表情脸点击随机换表情彩蛋
- **无障碍**：`prefers-reduced-motion` 自动降级

## 🚀 快速使用

```html
<script src="planet-generator.js"></script>
<script>
  // 1. 配置类型映射
  PlanetGen.configure({
    planets: { "INTJ":"深空孤星 🌑", "ENFP":"快乐彗星 ☄️", ... }
  });

  // 2. 注入 CSS 动画（一次即可）
  PlanetGen.injectCSS();

  // 3. 启用点击互动
  PlanetGen.attachInteractions();

  // 4. 生成星球
  el.innerHTML = PlanetGen.planetSVG("INTJ", 104, "小明", "兴奋", {
    emotion: "happy",
    motion: "float"
  });
</script>
```

## 📁 文件

| 文件 | 说明 |
|------|------|
| `planet-generator.js` | 核心模块（304 行，零依赖） |
| `index.html` | 交互式 Demo 页面 |
| `planet-style-requirements.md` | 设计规格文档 |

## 📐 API

### `PlanetGen.configure({ planets })`
**必填**。配置类型 → 名称 + emoji 映射。

### `PlanetGen.planetSVG(type, size, name, state, opt)`
生成完整星球 SVG 字符串。

- `type` — MBTI 类型（如 `"INTJ"`）
- `size` — 像素尺寸（如 `104`）
- `name` — 显示名称
- `state` — 状态文字
- `opt.emotion` — `"smile"` / `"happy"` / `"laugh"` / `"cry"` / `"angry"` / `"sleepy"`
- `opt.motion` — `"float"` / `"bob"` / `"bounce"` / `"sway"` / `"pulse"` / `"tremble"` / `"sad"` / `"none"`
- `opt.speed` — 动作节奏倍率（默认 `1`）
- `opt.face` — `"auto"` / `"svg"` / `"emoji"` / `false`
- `opt.faceColor` — 表情描边色

### `PlanetGen.planetMini(type, px, name, opt)`
生成迷你星球（无文字、无星环）。

### `PlanetGen.injectCSS()`
向页面注入动画关键帧（调用一次即可）。

### `PlanetGen.attachInteractions()`
启用全局点击互动（squish + 表情彩蛋）。

## 🔒 许可

© 2026 Little Planet Generator · 保留所有权利。