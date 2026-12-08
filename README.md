# MTAI ARTEX

**AI 自主渗透测试平台** · 从一句话目标到可交付漏洞报告

[![Release](https://img.shields.io/github/v/release/MaticAIbot/mtai-artex?label=%E7%89%88%E6%9C%AC&color=e11d48)](https://github.com/MaticAIbot/mtai-artex/releases)
[![License](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-linux%2Famd64-lightgrey)](https://github.com/MaticAIbot/mtai-artex/releases)

多 Agent 协作完成信息收集、资产测绘、漏洞验证与报告输出，全过程留痕可回溯。单机二进制部署，前端已内嵌，目标机器不需要 Node.js / Go。

> 仅用于**已获书面授权**的安全测试。平台会真实执行 nmap / nuclei / sqlmap 等攻击性操作，使用责任由使用者承担。

---

## 快速开始

一行装完（Ubuntu 22.04+ / Debian 12+，需要 root、能访问 GitHub）：

```bash
curl -fsSL https://github.com/MaticAIbot/mtai-artex/releases/latest/download/install.sh | sudo bash
```

要启用 Web 端一键安装渗透工具，加一个参数：

```bash
curl -fsSL https://github.com/MaticAIbot/mtai-artex/releases/latest/download/install.sh | sudo bash -s -- --with-hostd
```

脚本会自动下载最新发布包、校验 SHA256、安装 PostgreSQL、建库建服务、启动并打印 **Setup Token**。之后浏览器打开 `http://127.0.0.1:8787`，用 Token 完成初始化。管理员用户名固定 `MTAI`。

**内网 / 无法访问 GitHub**：把发布包传到服务器，用同一个脚本走本地包：

```bash
sudo ./install.sh --file /root/mtai-0.0.1-linux-amd64.tar.gz
```

完整步骤、Nginx 反代、备份恢复、常见问题见 **[部署说明.md](部署说明.md)**。

## 模型通道

平台由大模型驱动，必须先配通 LLM 通道。推荐直接用官方中转站，一个 Key 打通全部主流模型：

- 控制台：https://maticai.cc
- Base URL：`https://maticai.cc/v1`（OpenAI 兼容）
- 界面路径：系统 → LLM → 新建，向导默认选中「MaticAI 中转站（官方推荐）」

## 系统要求

| 项目 | 最低 | 推荐 |
|---|---|---|
| 系统 | Ubuntu 22.04 / Debian 12 | Ubuntu 24.04 |
| CPU | 2 核 | 4 核 |
| 内存 | 4 GB | 8 GB |
| 磁盘 | 20 GB | 40 GB 以上 |
| 数据库 | PostgreSQL 14+ | 16 / 18 |

## 从源码构建

```bash
./build.sh --target linux/amd64        # 需要 Go 1.27+、Node 22+
```

产物在 `dist/mtai-linux-amd64/`。在 2 核机器上 `next build` 约 8 分钟。

## 许可

AGPL-3.0。作为网络服务对外提供时，需按该许可向使用者提供对应源码。