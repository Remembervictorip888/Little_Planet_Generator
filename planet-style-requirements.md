# 星球生成器 · 四气质外观映射 + 随机配色 + 表情优先 —— 开发需求规格

> 目标读者：开发代码助手（coding agent）
> 目标文件：`mbti-big5.html`（单文件应用）与 `planet-generator.js`（独立复用模块），**两处必须同步修改，保持逻辑一致**
> 版本：v1.0

---

## 1. 背景与目标

现状：星球为「纯渐变球体 + 表情脸」，外观偏「微笑圆球」，缺乏「星球」辨识度；且表情路径曾依赖 emoji `<text>` 渲染（设备相关、不可靠）。

目标：
1. 给四种人格气质组（NT / NF / SJ / SP）赋予**可区分的星球外观**（地表质感）
2. 配色支持**随机**：既可「多色气质随机」，也可「单色系随机」
3. 地表质感**轻微处理**（不抢表情），表情与动态表现是**核心重点、最高优先级**

## 2. 可行性确认（已评审通过）

| 判定 | 依据 |
|---|---|
| ✅ 可行 | 气质组判定逻辑已存在且稳定（见 §4.1）；四种地表质感均为「clipPath + path/circle 字符串拼接」，纯矢量零依赖；配色随机 = 改造色相函数（确定性种子）；与现有表情系统正交（脸始终在最上层），可无冲突叠加 |

## 3. 总原则（所有改动必须遵守）

- **纯矢量、零依赖、离线可用**：不得引入图片、外部字体、图标库
- **表情核心优先**：脸的渲染层级、对比度、清晰度在任何地表质感之上；地表质感不得遮挡、稀释、干扰表情
- **向后兼容**：既有调用 `planetSVG(t,size,name,state,opt)` 与 `planetMini(t,px,name,opt)` 签名不变，新增参数均为可选项
- **单一真相**：`mbti-big5.html` 与 `planet-generator.js` 中的生成器代码保持一致；关键帧 CSS（PF_CSS）单处定义
- **动画默认全开**：所有动画（float/bob/…/blink/tear/ringspin/twinkle/squish/彩蛋）行为不得回退
- **无障碍**：`prefers-reduced-motion` 降级逻辑保留（温和漂浮 + 关闭泪滴等）
- **可验证**：每次改动后 `node --check` 通过；关键路径用 Playwright 截图/断言回归

---

## 4. 功能需求

### 4.1 气质组判定（复用现有逻辑，不得改动）
```
grp = t[1]==="N" ? (t[2]==="T" ? "NT" : "NF")
                 : (t[3]==="J" ? "SJ" : "SP")
```

### 4.2 需求 R1 —— 四气质外观映射

| 气质组 | 外观名 | 地表元素（全部 clip 到球面圆内） |
|---|---|---|
| NT | 星云 | 2–3 个半透明圆形色斑（错落分布，opacity ≤ 0.4）+ 球外一层细氛围光环 stroke（opacity ≤ 0.5） |
| NF | 气态 | 2–3 条横向弯曲色带（`path M x-r y Q cx y±Δ x+r y`，stroke-width 8–12，fill none），模拟木星横纹 |
| SJ | 岩质 | 3–4 个陨石坑（暗色圆 + 1 个小亮斑做坑缘高光）+ 2–3 个微小颗粒点 |
| SP | 光环 | 土星式双线椭圆环（外环 opacity ≤ 0.85，内环细线 opacity ≤ 0.45）+ 1 颗小卫星（圆 + 坑点） |

结构约束：
- 新增独立函数 **`planetSurface(grp, h, seed)`**，返回地表 SVG 字符串（纯函数、确定性）
- 渲染层级（由底到顶）：`背景星点 → 球面底色 → 地表质感 → 明暗分界 → 高光 → 表情脸`；**地表质感必须在表情之下**
- 既有 J 型土星环、F 型月亮逻辑**保留**（与 SP 光环叠加时不得冲突——若同元素重复出现，以 SP 光环为准，J 环退化为细线或隐藏）

### 4.3 需求 R2 —— 配色随机（双模式）

新增 opt 参数：
```
opt.colorMode : "multi" | "mono" | undefined（默认 "multi"）
opt.hue       : 数字 | undefined（mono 模式下可强制指定主色相；未指定则随机取一个气质主色相）
opt.seed      : 数字 | undefined（确定性随机种子；缺省用类型 seed + name 哈希，保证同参输出稳定）
```

- **模式 A「多色气质随机」**（默认）：
  - 每个气质有专属主色相域：NT≈262（紫）、NF≈322（粉/品红）、SJ≈168（青绿）或灰岩色、SP≈18（橙）——沿用 `planetHue` 现有 base
  - 在气质主色相 ±12° 内按 seed 随机微调（即「多色随机」= 气质色系内随机）
- **模式 B「单色系随机」**：
  - 全局所有星球统一为**同一主色相**（由 opt.hue 指定，或从 4 个气质主色相中随机选一个）
  - 气质差异**只靠地表质感元素区分**（星云斑 vs 横纹 vs 陨石坑 vs 光环），不靠颜色
- 实现位置：改造 `planetHue(t,name)` 为 `planetHue(t,name,opt)`（opt 缺省时行为与现在完全一致，保证向后兼容）
- 确定性：同 (t, name, colorMode, hue, seed) 输出必须一致（不可用 `Math.random()`，一律用 seed 派生）

### 4.4 需求 R3 —— 地表质感轻微化（不抢表情）

- 强度约为评审稿的 **1/3**：元素数量减少、透明度更低、不覆盖球心区域
- 硬约束：
  - 球心 ±18（半径 100 坐标系下）的「脸区」内**不绘制任何地表元素**（元素中心点避开该区域）
  - 所有地表元素 opacity ≤ 0.4；明暗分界（crescent）opacity ≤ 0.22
  - 地表元素不使用与表情描边色相近的高对比色（避免与脸混淆）
- 新增 `opt.surface : "subtle" | "off" | undefined`（默认 "subtle"）；"off" 时完全不绘制地表质感（保留纯渐变球体）

### 4.5 需求 R4 —— 表情与动态为核心（最高优先级）

- **表情永远最后绘制**（最上层），描边色保持高对比（深色 `#231A4D` 系列或 opt.faceColor）
- 表情尺寸覆盖球面中心区（现有坐标体系），不因地表质感而缩小或移位
- 动态表现全部保留并**作为验收重点**：
  - 6 种情绪（smile/happy/laugh/cry/angry/sleepy）的矢量脸渲染正确
  - 8 种动作（float/bob/bounce/sway/pulse/tremble/sad/none）
  - 眨眼（pf-blink）、泪滴掉落（pf-tear）、星环慢旋（pf-ringspin）、星星闪烁（pf-twinkle）、点击 squish、表情彩蛋
- 三档脸谱规则（v1.1）：size≥46 → 全表情脸；32–45 → **chibi 简笔脸**（默认，见 §5）；<32 → 无脸；`opt.face:"emoji"` 仍可显式强制 emoji 脸
- 结果页主星（104px）与情绪选择器的表情联动不得回退

---

## 5. 兜底设计（已确认启用，v1.1）

`planetChibiFace(c, delay)`：粗线条简化脸（大圆眼 r=5.2 ×2 + 微笑弧 stroke-width=3.6 + 腮红 r=4.2，含 pf-blink 眨眼 + pf-settle 入场），**已作为 32–45px 中尺寸的默认脸**（faceMode="chibi"），emoji 不再依赖渲染路径。

- faceMode auto 规则（v1.1）：size≥46 → "svg" 全表情脸；32–45 → **"chibi" 简笔脸**；<32 → "none"
- `opt.face:"emoji"` 仍可显式强制 emoji 脸（设备相关，自行承担渲染风险）
- emoji 仅保留为角落小角标（装饰性，加字体栈；失败不影响主体）
- 彩蛋（随机换表情）仅作用于 "svg" 脸；chibi/emoji/无脸星球只触发 squish

## 6. 验收标准（coding agent 完成判定）

| # | 验收项 | 方法 |
|---|---|---|
| 1 | 四气质外观可区分 | Playwright 截图：同 size/seed 下 INTJ(NT) / ENFP(NF) / ISFJ(SJ) / ESTP(SP) 四图对比，表面质感明显不同 |
| 2 | 多色模式：气质色系内随机 | 同类型不同 seed → 色相 ±12° 内变化；不同气质 → 主色相域不同 |
| 3 | 单色模式：全站同色系 | `colorMode:"mono"` 下 4 气质星球色相一致，仅质感不同 |
| 4 | 地表质感不抢表情 | 104px 全表情脸下，脸（眼/眉/嘴）对比度不受影响；球心 ±18 无地表元素 |
| 5 | 动画默认全开 | computed style：`.pf-move` animationName 非 none；blink/tear/ringspin 存在 |
| 6 | 向后兼容 | 旧调用（无新 opt）输出与改前视觉一致（色相、球体、脸位） |
| 7 | reduced-motion 降级 | `reducedMotion:"reduce"` 下 pf-move→pf-float 5.5s，tear none |
| 8 | 双文件一致 | 提取 `planet-generator.js` 关键函数与 `mbti-big5.html` 内嵌版对比无漂移 |
| 9 | 语法 | `node --check` 两文件均通过 |
| 10 | 全站回归 | 首页/quiz 引导/结果页/我的记录/warnBox 截图无视觉回归 |

## 7. 应用范围

- `mbti-big5.html`：planetSVG / planetSurface / planetHue / PF_CSS 相关段落
- `planet-generator.js`：同名函数同步
- 全站星球位置自动生效（首页星座行、入口卡、底部行、背景、quizTip、科普卡、状态预览、结果主星、warnBox、我的记录、导出报告）

## 8. 变更日志

- v1.0：初稿。四气质映射可行确认；双随机配色；质感轻微化；表情核心优先；10 项验收标准。
