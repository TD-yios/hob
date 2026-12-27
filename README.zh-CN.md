<div align="center">

<img src="web/public/icons/icon-192.png" width="88" alt="Hob 的像素小火苗图标">

# Hob Bot

**替你把事情办完的 AI 助手。** 说清要什么结果，Hob 会读邮件、查资料、操作网页和你的电脑，<br>
做完后把结果交给你。需要你决定的，会先问你。

[![npm 版本](https://img.shields.io/npm/v/hob-bot?color=e8590c)](https://www.npmjs.com/package/hob-bot)
[![Docker 镜像](https://img.shields.io/badge/docker-ghcr.io%2Fhob--bot%2Fhob-2496ed)](https://github.com/hob-bot/hob-bot/pkgs/container/hob)
[![需要 Node.js 22 或更高版本](https://img.shields.io/badge/node-%E2%89%A5%2022-339933)](package.json)
[![CNB 一键体验](https://img.shields.io/badge/CNB-30s%20%E4%BD%93%E9%AA%8C-e8590c)](https://cnb.cool/hob-bot/hob)
[![Hob 社区许可证](https://img.shields.io/badge/license-Hob%20Community-blue)](LICENSE)

[官网](https://hob-bot.com/) · [Hob Cloud](https://app.hob-bot.com) · [插件](https://hob-bot.com/market/) · [快速开始](#快速开始) · [English](README.md)

</div>

![请 Hob 比较三家摄影师的报价：后台任务读取邮件，对话里给出对比表格，发送回信前先请求确认](docs/screenshots/assistant.webp)

可以直接使用 [Hob Cloud](https://app.hob-bot.com)，也可以免费部署在自己的电脑或服务器上，接你自己的模型 API Key。在浏览器、手机、微信和 Telegram 等聊天软件，以及代码编辑器里，都可以和它对话。界面支持中文和英文。

## 可以交给它的事

| 你这样说 | Hob 会这样做 |
| --- | --- |
| 「每天早上整理收件箱，把要回的邮件拟好草稿」 | 按时运行。草稿拟好后等你确认，同意后再发出。 |
| 「登录电力公司的网站，下载全年账单」 | 打开网站逐页操作，把账单存到指定目录。 |
| 「往返里斯本的机票降到 4,000 元以下时告诉我」 | 按时检查票价，没有变化不打扰，降价后再通知你。 |
| 「用这周的会议记录写一份周报」 | 按你平时的写法起草，有要改的地方直接说。 |
| 「比较这三款投影仪，哪款适合白天用」 | 查参数和用户评价，给出结论和出处。 |
| 「让 Claude Code 把博客项目里没通过的测试修好」 | 在你的电脑上运行 Claude Code，核对结果后告诉你改了什么。 |
| 「做一个报名页面，收集姓名和人数」 | 写好页面、启动运行，并给你一个可以分享的链接。 |

## 用起来是什么样子

### 替你操作网页，随时可以接管

每个助手在云桌面上都有自己的浏览器。它登录网站、翻页、填表、下载文件，你可以在旁边实时查看。需要自己动手时，点一下接管就能直接在页面上点击和输入，做完再交还。遇到要输密码的网站，你确认后由 Hob 填入，助手看不到密码。

![助手在浏览器里逐份下载账单，用户接管查看后再交还](docs/screenshots/desktop.webp)

### 要你决定时，点一下就行

需要你确认或补充信息时，Hob 会把选项、输入框和日期放在对话卡片里。填完提交，任务继续往下做。哪些事要先问你、哪些可以直接执行，由规则决定；确认一次后可以存成规则，以后同类事情不再重复询问。

![对话里的提问卡询问聚餐餐厅、备注和日期，填写提交后 Hob 继续预订](docs/screenshots/cards.webp)

### 所有进展集中在一页

首页汇总待确认的事项、进行中的任务、今天的定时安排和你的应用。耗时较长的事情会在后台作为任务运行，随时可以点开查看过程、补充说明或停止。

![首页：两项等你处理、三个进行中的任务、今天的安排和已运行的应用](docs/screenshots/home.png)

### 手机上随时联系

把 Hob 添加到手机主屏幕，可以收早报、在需要你确认时收到通知，并与电脑端同步对话。

![手机上的 Hob：首页、早报和等待确认的回信](docs/screenshots/mobile.png)

### 在常用的聊天软件里直接对话

支持微信、飞书、Telegram、Discord、Slack、WhatsApp、LINE 和 Messenger。聊天软件和网页是同一份对话，记忆、规则和任务全部共用：路上在微信里交代，回到电脑前接着做。需要你确认的事可以直接在聊天里答复，表格和图表以图片送达，每个助手或群都可以有自己的机器人。接入时告诉 Hob 要用哪个聊天软件，按它发来的卡片操作即可。WhatsApp、LINE 和 Messenger 需要 Hob 有公网 HTTPS 地址。

![设置里的渠道列表：微信、飞书、Telegram、Discord、Slack、WhatsApp、LINE 和 Messenger 各接入一个助手或群](docs/screenshots/channels.png)

### 不同的事交给不同的助手

可以把写作、旅行或记账交给各自的助手，每个助手有独立的职责、规则、技能、记忆和定时任务，彼此可以转交工作。事情较大时，把几位助手拉进一个群，按话题和待办分工协作。

![群里的一个话题：三位助手协作推进项目，包含提问、任务卡和待办进度](docs/screenshots/chat.png)

### 和编程助手、代码编辑器一起工作

Hob 双向支持 [ACP（Agent Client Protocol）](https://agentclientprotocol.com)。

**把任务交给编程助手。** 说一句「让 Claude Code 去修」，Claude Code、Codex、Antigravity CLI 或 pi 就会在你的 Mac 或 Linux 电脑上、指定的项目目录里完成任务，使用你在那台电脑上登录的账号，也可以指定模型。每一步都能在 Hob 里查看，随时补充说明或停止，也可以设为逐条批准命令。做完后 Hob 先核对结果，再向你汇报。每台电脑按需开启。

![Claude Code 修好博客的一个问题，处理下一个时在对话里请求批准一条命令](docs/screenshots/agents.png)

**在编辑器里使用 Hob。** Zed、JetBrains、T3 Code 等支持 ACP 的程序，可以直接和你的任意一个助手对话。在装有编辑器的电脑上用 npm 安装 Hob，运行一次 `hob login <你的 Hob 地址>`，再把 `hob acp` 添加为智能体。Zed 写在 `settings.json` 里：

```json
{ "agent_servers": { "Hob": { "command": "hob", "args": ["acp"] } } }
```

### 持续运行的小应用

需要打卡页、小看板或表单时，直接告诉 Hob。它会写出程序并保持运行，意外退出时自动重启。默认只有你能打开，需要分享时再放开访问。

![对话里创建的打卡应用、应用页里的访问统计，以及凭访问密钥分享链接](docs/screenshots/apps.webp)

### 连接你常用的工具

插件市场有 300 多个插件，覆盖 Gmail、Slack、Notion、Google Calendar、GitHub、Stripe 等常用服务。安装后完成登录，选定哪些助手可用，就能在对话里直接调用。任意 MCP 服务也可以自行添加。[浏览全部插件](https://hob-bot.com/market/)。

![插件市场：左侧为分类列表，右侧展示沟通、效率与开发工具类插件](docs/screenshots/plugins.png)

## 还有这些功能

- **你自己的电脑**：在 macOS、Windows 或 Linux 上运行一条命令即可接入，助手可以使用那台电脑上的文件和程序，无需开放端口。
- **技能与记忆**：行之有效的做法可以沉淀为技能重复使用。记忆默认存在本机，也可以接入 Kioku 或 [Lore](https://github.com/FFatTiger/lore)。
- **该找你时再找你**：按你关心的主题生成每日动态，提供可供挑选的灵感，助手也会主动跟进有下文的事。这些功能都可以按需关闭。
- **知识库**：集中整理文件供助手检索，回答中的引用可以跳回原文。
- **密码**：自带加密密码库，也可以接入 Bitwarden。
- **模型**：支持 Anthropic、OpenAI、Google、DeepSeek、OpenRouter 及任意 OpenAI 或 Anthropic 兼容接口，也可以通过插件复用已有订阅。
- **联网搜索与图像生成**：支持十余家搜索服务商，并支持通过 OpenAI 兼容接口生成图片。
- **多人共用**：一台服务器支持多人使用，各自拥有独立的账号、数据和容器，支持邮箱、第三方账号或 OIDC 登录。部署方式见 [deploy/server](deploy/server)。
- **远程访问**：可通过 Tailscale 或自己的反向代理从外网访问 Hob。默认关闭。
- **自动化与集成**：支持[入站 Webhook](docs/webhooks.zh-CN.md)和 `hob` 命令行工具。
- **用量统计**：按模型、助手和后台功能统计请求次数、token 和估算费用。

## 快速开始

**无需部署，直接使用：** 注册 [Hob Cloud](https://app.hob-bot.com)，模型、联网搜索和云桌面都已配好。

**30 秒在线体验（免安装、免 API Key）：** 打开 [CNB 一键启动](https://cnb.cool/hob-bot/hob)，点击 **🚀 一键启动 Hob**。环境会在约 30 秒内拉起 Hob、云桌面和内置模型，登录密码为 `hob123456`。

**在自己的电脑上安装**（需要 Node.js 22 或更高版本，以及至少一个模型服务商的 API Key）：

```bash
npm install -g hob-bot
HOB_PASSWORD='设一个密码' hob
```

**使用 Docker**（包含云桌面）：

```bash
curl -O https://raw.githubusercontent.com/hob-bot/hob-bot/main/compose.yaml
echo "HOB_PASSWORD=设一个密码" > .env
docker compose --profile desktop up -d
```

打开 <http://127.0.0.1:30148>，用这个密码登录后：

1. **设置 → 服务商**：添加一个服务商并填入 API Key。
2. **设置 → 模型**：选择对话和任务执行使用的模型。
3. 给 Hob 发一条消息。收到回复，说明已经可以使用。

密码只在首次启动时需要。Docker 默认使用 UTC 时区，定时任务如需使用本地时区，在 `.env` 中加上 `TZ=Asia/Shanghai`。

## 文档

- [自行部署](docs/self-hosting.zh-CN.md)：长期运行、HTTPS、应用地址、备份、子路径与环境变量
- [多人服务器部署](deploy/server/README.md)与[云桌面说明](desktop/README.md)
- [入站 Webhook](docs/webhooks.zh-CN.md)
- [更新记录](https://hob-bot.com/changelog/)与[常见问题](https://hob-bot.com/faq/)
- [架构说明](docs/architecture.md)

使用过程中遇到设置或功能问题，可以直接在 Hob 里提问。主助手熟悉使用手册，大部分设置也可以由它帮你修改。

## 开发

```bash
git clone https://github.com/hob-bot/hob-bot.git
cd hob-bot
npm install
npm run build && npm start   # 从源码运行，等同于 hob 命令
npm run dev:server           # 后端开发服务，自动重载，端口 30148
npm run dev:web              # Vite 前端开发服务，将 /api 代理到 30148
npm test
npm run test:visual          # 界面截图对比，加 -- --update 重拍基准图
npm run typecheck
```

在开发地址后加上 `?mock=1` 可以使用演示数据运行界面，不需要模型和服务端。上方截图与动图即由此生成。

Hob 基于 Node 22 与 TypeScript，服务端使用 Hono，前端使用 Vite 与 React，智能体引擎为 [pi](https://github.com/earendil-works/pi) SDK。

插件维护在 [hob-bot/hob-plugins](https://github.com/hob-bot/hob-plugins)，格式、测试与审核说明见[插件贡献指南](https://github.com/hob-bot/hob-plugins/blob/main/CONTRIBUTING.zh-CN.md)。

## 许可证

[Hob 社区许可证](LICENSE)：Apache License 2.0，另加几条。

- **免费**：给自己、家里人或自己的组织用，可以改，商业用途也行；没改过的可以转发。
- **要商业授权**：把 Hob 作为托管服务提供给外面的人；分发改过的 Hob，或者包含 Hob 大部分代码的产品。为了提修改而公开的分支，以及不包含 Hob 代码的插件、应用、技能，不受影响。
- **贡献**：提交贡献就表示同意它可以按这份许可证、别的条款以及在商业产品里使用，也同意以后的版本可以改许可证。

已经按 MIT 发布的版本继续是 MIT。以[许可证原文](LICENSE)（英文）为准。内置的 noVNC 客户端使用 MPL-2.0 许可证，Playwright 使用 Apache-2.0。

## 社区

欢迎加入[微信交流群](https://github.com/hob-bot/hob-bot/issues/69)一起交流使用经验、反馈问题或分享插件，也可以直接提交 [issue](https://github.com/hob-bot/hob-bot/issues)。本项目已链接并认可 [LINUX DO 社区](https://linux.do)。
