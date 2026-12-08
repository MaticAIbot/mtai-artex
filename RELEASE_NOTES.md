# MTAI ARTEX v0.0.3

修复版。主要解决使用一段时间后前端提示「宿主助手未运行（未安装 mtai-hostd，或当前是 Docker 部署）」的问题——这条提示是误报，实际是进程句柄被泄漏耗尽。

## 这个版本修了什么

**修复：宿主助手连接泄漏，导致句柄耗尽、服务假死**

- **现象**：跑一段时间后，工具安装页报「宿主助手未运行」；日志里刷 `accept4: too many open files`；`python3 退出码 1`、`fork/exec /usr/bin/python3: too many open files`；hostd 内存和 swap 一路涨；代理端口 8788 也不再接受连接。
- **根因**：`server/hostenv_api.go` 的 `hostdClient()` 每次调用都新建一个 `http.Client` 和 `http.Transport`。新 Transport 的 `IdleConnTimeout` 默认是 0（永不超时），空闲连接被 `readLoop` goroutine 持有，旧 client 被丢弃后句柄也无法回收。结果**每探测一次宿主助手就永久漏一个 unix socket 句柄**，实测约 22 条/秒，两侧一起涨，直到 65536 上限打满。
- **改法**：按 socket 路径缓存复用 client；Transport 设 `IdleConnTimeout=30s`、`MaxIdleConnsPerHost=4`；探测时把响应体读空，连接才能回池复用。
- **验证**：修复后连续采样 60 秒，API 进程句柄稳定在 27–30，hostd 稳定在 10，指向 `hostd.sock` 的连接只剩 5 条空闲池连接；修复前是每 10 秒涨 225 个。

如果你已经装了 v0.0.1 / v0.0.2，建议升级；临时应急可以 `sudo systemctl restart mtai mtai-hostd` 先释放句柄。

## 安装（3 步）

```bash
curl -fsSL https://github.com/MaticAIbot/mtai-artex/releases/latest/download/install.sh | sudo bash
```

或者手动：

```bash
tar xzf mtai-0.0.3-linux-amd64.tar.gz && cd mtai-0.0.3-linux-amd64
chmod +x deploy-offline.sh
sudo ./deploy-offline.sh            # 加 --with-hostd 可启用 Web 端一键装工具
```

部署完成后脚本会打印 Setup Token，用它完成首次初始化（详见包内《部署说明.md》）。

## 升级已有部署

```bash
sudo systemctl stop mtai mtai-hostd
sudo install -o mtai -g mtai -m 0755 mtai /opt/mtai/mtai
sudo install -o root -g root -m 0755 mtai-hostd /opt/mtai/mtai-hostd
sudo systemctl start mtai-hostd mtai
```

`/opt/mtai/data` 里的数据库、密钥、节点配置都不动，无需重新初始化。

## 系统要求

- Ubuntu 22.04 / Debian 12 及以上，x86_64
- 2 核 4 GB 起（推荐 4 核 8 GB）
- 磁盘 40 GB 起
- PostgreSQL 14+（部署脚本自动安装）

## 校验

```bash
sha256sum -c SHA256SUMS
```

---

## 历史版本

### v0.0.1 / v0.0.2

首个对外发布的构建版本。AI 自主渗透测试平台，单机二进制部署，前端已内嵌，目标机器无需 Node / Go。

- **完整的 AI 渗透测试流程**：信息收集 → 资产测绘 → 漏洞验证 → 报告输出，多 Agent 协作推进，全过程留痕可回溯。
- **模型接入开箱可用**：内置 MaticAI 中转站预设（`https://maticai.cc/v1`，OpenAI 兼容），填一个 Key 即可跑通 DeepSeek / GLM / Kimi / Qwen 等模型。
- **工具链一键安装**：可选装 `mtai-hostd` 特权助手，在 Web 端直接安装 nmap / httpx / nuclei / ffuf / sqlmap。
- **出口 IP 可控**：内置 mihomo 节点池管理，支持订阅、测速、分组。
- **报告与证据**：Word 报告导出，漏洞证据、请求响应、截图完整留存。
- v0.0.2 只修了 `install.sh` 的 SHA256 校验逻辑（临时文件名与校验单不匹配导致误报失败），二进制与 v0.0.1 相同。

## 许可与合规

本项目基于 **AGPL-3.0** 发布。作为网络服务对外提供时，需按该许可向使用者提供对应源码。

平台会真实执行 nmap / nuclei / sqlmap 等攻击性操作，**仅可用于已获书面授权的目标**。使用产生的全部法律责任由使用者自行承担。