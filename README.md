# TsumegoLab Mobile

基于 TsumegoLab 题库的围棋游戏，计划支持 iOS 和 Android。日常开发环境为 Windows。

## 界面语言

| 语言 | 语言标签 |
| --- | --- |
| 简体中文 | zh-Hans |
| 繁體中文 | zh-Hant |
| English | en |
| 日本語 | ja |
| 한국어 | ko |

## 本地试玩

完成首次导入后运行 `npm.cmd start`，打开 [Go Arena](http://127.0.0.1:5173/)。详见[Windows 安装、玩法和晋级规则](docs/PLAYTEST.md)。

## 开发接手

从[开发手册](docs/DEVELOPMENT.md)开始。手册包含换机准备、目录导航、Worker 接口、D1 存档、验证命令和发布前待办。

## 项目状态

查看[新手成长与结算规则](docs/PROGRESSION.md)，或用浏览器打开[成长模拟器](prototype/progression.html)，体验首局、复盘、再战和跨日结算。

已整理[产品与试玩方案](docs/GAME_DESIGN.md)和[技术选型与界面设计](docs/TECH_AND_UI.md)。参考方案采用 React、TypeScript、Vite、PixiJS 和 Capacitor，服务端选用 Cloudflare Workers，首发仅与明确标注的 AI 棋士竞技，通过 HTTP 开局与结算。本地可试玩版已接入工厂题库快照。原生工程已生成，尚未完成真机构建和云端部署。

题库由独立项目 [tsumego-factory](https://github.com/yanshuran/tsumego-factory) 维护。本仓库不包含题库原始数据、服务端凭据或应用签名文件。
