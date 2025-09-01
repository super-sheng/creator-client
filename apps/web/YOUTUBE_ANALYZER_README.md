# YouTube 视频分析器 & Story Protocol 集成

这个应用可以分析 YouTube 视频并将其注册到 Story Protocol。

## 功能特性

- 🎬 输入 YouTube 视频链接获取详细信息
- 📊 显示视频的观看次数、点赞数、评论数
- 🖼️ 展示视频缩略图和基本信息
- 🔗 一键注册视频内容到 Story Protocol

## 设置步骤

### 1. 获取 YouTube API 密钥

1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 创建新项目或选择现有项目
3. 启用 YouTube Data API v3
4. 创建 API 密钥
5. （可选）限制 API 密钥的使用范围

### 2. 配置环境变量

```bash
cd apps/web
cp .env.example .env.local
```

编辑 `.env.local` 文件，添加您的 API 密钥：

```bash
YOUTUBE_API_KEY=your_actual_api_key_here
```

### 3. 安装依赖并运行

```bash
# 在项目根目录
pnpm install
pnpm dev
```

应用将在 http://localhost:3000 运行

## 使用方法

1. 在输入框中粘贴 YouTube 视频链接
2. 点击"分析"按钮获取视频信息
3. 查看视频的详细数据（观看次数、点赞、评论等）
4. 点击"注册到 Story Protocol"按钮将内容注册为 IP 资产

## 支持的 YouTube 链接格式

- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`
- `https://www.youtube.com/embed/VIDEO_ID`

## Story Protocol 集成

当前实现包含 Story Protocol 注册的基础框架。要完全集成 Story Protocol，需要：

1. 安装官方 SDK：`pnpm add @story-protocol/core-sdk`
2. 配置钱包和网络连接
3. 实现实际的 IP 资产注册逻辑

## 组件结构

- `components/video-analyzer.tsx` - 主要的视频分析组件
- `app/api/youtube/route.ts` - YouTube API 集成
- `app/api/story-protocol/route.ts` - Story Protocol 集成
- `app/page.tsx` - 主页面

## 技术栈

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui 组件
- YouTube Data API v3
- Story Protocol (计划集成)

## 注意事项

- YouTube API 有配额限制，请合理使用
- Story Protocol 集成目前是模拟实现，需要根据实际需求完善
- 确保 API 密钥的安全性，不要提交到版本控制系统