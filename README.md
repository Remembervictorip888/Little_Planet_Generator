# 🪐 Little Planet Generator

纯矢量、零依赖、离线可用的 **SVG 星球生成器**。  
给每个人格类型生成一颗独一无二的星球——带表情、带动作、带星环。

[![npm version](https://img.shields.io/npm/v/little-planet-generator)](https://www.npmjs.com/package/little-planet-generator)
![License](https://img.shields.io/npm/l/little-planet-generator)

---

## 📦 安装

```bash
npm install little-planet-generator
```

### 浏览器 CDN

```html
<script src="https://unpkg.com/little-planet-generator"></script>
```

### ESM / CommonJS

```js
import PlanetGen from 'little-planet-generator';
// 或
const PlanetGen = require('little-planet-generator');
```

---

## ✨ 功能

| 功能 | 说明 |
|------|------|
| **三档脸谱** | SVG 表情脸（眼/眉/嘴/泪/腮红）· Chibi 简笔脸 · Emoji 脸 · 无脸（自动根据尺寸切换） |
| **6 种情绪** | smile / happy / laugh / cry / angry / sleepy |
| **8 种动作** | float / bob / bounce / sway / pulse / tremble / sad / none |
| **4 种气质地表** | NT（星云斑）· NF（气态横纹）· SJ（陨石坑）· SP（光环+卫星） |
| **双配色模式** | 多色气质随机 · 单色系统一 |
| **互动层** | 点击「噗叽」挤压 + SVG 表情脸点击随机换表情彩蛋 |
| **PNG 导出** | 导出为 PNG 图片或直接下载 |
| **动画控制** | 编程式创建/控制/暂停/恢复星球实例 |
| **无障碍** | `prefers-reduced-motion` 自动降级 + `aria-label` |
| **零依赖** | 纯 JavaScript，无任何外部库 |

---

## 🚀 快速使用

```html
<script src="https://unpkg.com/little-planet-generator"></script>
<script>
  // 1. 配置类型映射
  PlanetGen.configure({
    planets: {
      "INTJ": "深空孤星 🌑",
      "ENFP": "快乐彗星 ☄️",
      "ISTJ": "磐石之星 🪨",
      "ESTP": "火焰星球 🔥",
    }
  });

  // 2. 注入 CSS 动画（一次即可）
  PlanetGen.injectCSS();

  // 3. 启用点击互动
  PlanetGen.attachInteractions();

  // 4. 生成星球
  document.getElementById('planet').innerHTML =
    PlanetGen.planetSVG("INTJ", 104, "小明", "兴奋", {
      emotion: "happy",
      motion: "float"
    });
</script>
```

---

## 📐 API

### `PlanetGen.configure({ planets, customTypes, faceColor })`

配置类型映射和全局设置。

| 参数 | 类型 | 说明 |
|------|------|------|
| `planets` | `{ [type]: string }` | 类型 → 名称+emoji 映射（必填） |
| `customTypes` | `{ [type]: { hue, group, ring?, moon? } }` | 自定义类型定义 |
| `faceColor` | `string` | 全局表情描边色（默认 `#231A4D`） |

### `PlanetGen.planetSVG(type, size?, name?, state?, opt?) → string`

生成完整星球 SVG 字符串。

| 参数 | 默认 | 说明 |
|------|------|------|
| `type` | — | 类型代码（如 `"INTJ"` 或自定义类型） |
| `size` | `120` | 像素尺寸 |
| `name` | `""` | 显示名称 |
| `state` | — | 状态文字（`"平静"` / `"兴奋"` / `"疲惫"` / `"压力"`） |
| `opt.emotion` | 自动 | `"smile"` / `"happy"` / `"laugh"` / `"cry"` / `"angry"` / `"sleepy"` |
| `opt.motion` | 自动 | `"float"` / `"bob"` / `"bounce"` / `"sway"` / `"pulse"` / `"tremble"` / `"sad"` / `"none"` |
| `opt.speed` | `1` | 动作节奏倍率 |
| `opt.face` | `"auto"` | `"auto"` / `"svg"` / `"chibi"` / `"emoji"` / `"none"` / `false` |
| `opt.faceColor` | 全局值 | 表情描边色 |
| `opt.colorMode` | `"multi"` | `"multi"` / `"mono"` |
| `opt.hue` | 自动 | 强制色相（mono 模式） |
| `opt.seed` | 自动 | 确定性随机种子 |
| `opt.surface` | `"subtle"` | `"subtle"` / `"off"` |
| `opt.frameBg` | `true` | 是否显示背景框 |

### `PlanetGen.planetMini(type, px?, name?, opt?) → string`

生成行内迷你星球（无文字、无星环）。

### `PlanetGen.planetToPNG(type, size?, name?, state?, opt?) → Promise<string>`

导出为 PNG 数据 URL（浏览器环境）。

```js
const dataUrl = await PlanetGen.planetToPNG("INTJ", 104, "小明", "兴奋");
// dataUrl 是 "data:image/png;base64,..."
```

### `PlanetGen.planetDownload(type, size?, name?, state?, opt?, filename?) → Promise<void>`

直接下载为 PNG 文件。

```js
await PlanetGen.planetDownload("INTJ", 104, "小明", "兴奋", {}, "my-planet.png");
```

### `PlanetGen.create(container, type, size?, name?, state?, opt?) → PlanetInstance`

创建可编程控制的星球实例。

```js
const planet = PlanetGen.create("#container", "INTJ", 104, "小明", "兴奋", {
  emotion: "happy"
});

planet.setEmotion("laugh");   // 换表情
planet.setMotion("bounce");   // 换动作
planet.setOptions({ speed: 2 }); // 调速度
planet.pause();               // 暂停动画
planet.resume();              // 恢复动画
planet.destroy();             // 销毁
```

### `PlanetGen.injectCSS()`

向页面注入动画关键帧（调用一次即可）。

### `PlanetGen.attachInteractions()`

启用全局点击互动（squish + 表情彩蛋）。

### `PlanetGen.getGroup(type) → "NT" | "NF" | "SJ" | "SP"`

获取类型的四气质分组。

---

## 🧩 自定义类型

不限于 MBTI，可以定义任意星球类型：

```js
PlanetGen.configure({
  planets: {
    "MARS": "火星 🔴",
    "SATURN": "土星 🪐",
  },
  customTypes: {
    "MARS":  { hue: 10,  group: "SP", ring: false, moon: false },
    "SATURN": { hue: 45, group: "SJ", ring: true,  moon: true  },
  }
});
```

---

## 🔌 框架封装（React / Vue）

仓库内提供了可直接参考或复制使用的框架封装组件（注：`package.json` 的 `files` 仅发布 `dist/`、`src/`、`types/`，不含以下封装文件）：

- **React**：[`react/Planet.tsx`](react/Planet.tsx) — 导出 `Planet` 组件
- **Vue 3**：[`vue/Planet.vue`](vue/Planet.vue) — `<script setup lang="ts">` 单文件组件

两者均支持 `type`、`size`、`name`、`state`、`emotion`、`motion`、`speed`、`face`、`colorMode`、`seed`、`interactive` 等 props，内部调用 `PlanetGen.planetSVG(...)`，并在 `interactive`（默认 `true`）开启时调用 `PlanetGen.attachInteractions()`。

---

## 📁 项目结构

```
little-planet-generator/
├── src/
│   └── planet-generator.js      # 核心模块
├── dist/
│   └── planet-generator.js      # 压缩构建（CJS / 浏览器全局）
├── types/
│   └── index.d.ts               # TypeScript 声明
├── react/
│   └── Planet.tsx               # React 组件封装
├── vue/
│   └── Planet.vue               # Vue 3 组件封装
├── index.html                   # 交互式 Demo
├── test.js                      # 单元测试
├── package.json
├── README.md
└── LICENSE
```

---

## 🔒 许可

MIT © 2026 Little Planet Generator