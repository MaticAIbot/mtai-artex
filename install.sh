#!/usr/bin/env bash
# ============================================================================
# MTAI ARTEX 一键安装脚本
#
#   在线安装（推荐，需要能访问 GitHub）：
#     curl -fsSL https://github.com/MaticAIbot/mtai-artex/releases/latest/download/install.sh | sudo bash
#
#   带参数：
#     curl -fsSL .../install.sh | sudo bash -s -- --with-hostd
#     curl -fsSL .../install.sh | sudo bash -s -- --listen 0.0.0.0:8787
#
#   离线/内网（把包放到服务器上再跑）：
#     sudo ./install.sh --file /root/mtai-0.0.1-linux-amd64.tar.gz
#
#   固定版本：
#     VERSION=v0.0.1 curl -fsSL .../install.sh | sudo bash
#
#   只下载不安装（自检用）：
#     sudo ./install.sh --dry-run
#
# 所有参数都会原样传给包内的 deploy-offline.sh（--with-hostd / --listen / --port）。
# 本脚本幂等：重复执行 = 升级，数据库与配置全部保留。
# ============================================================================
set -euo pipefail

REPO="MaticAIbot/mtai-artex"
VERSION="${VERSION:-latest}"

say() { printf '\033[1;36m[*]\033[0m %s\n' "$*"; }
ok()  { printf '\033[1;32m[✓]\033[0m %s\n' "$*"; }
die() { printf '\033[1;31m[x]\033[0m %s\n' "$*" >&2; exit 1; }

PKG_FILE=""
DRY_RUN=0
PASS_ARGS=()

while [ $# -gt 0 ]; do
  case "$1" in
    --file) PKG_FILE="$2"; shift 2 ;;
    --file=*) PKG_FILE="${1#*=}"; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    -h|--help) sed -n '2,26p' "$0"; exit 0 ;;
    *) PASS_ARGS+=("$1"); shift ;;
  esac
done

[ "$(id -u)" -eq 0 ] || die "需要 root 权限：请用 sudo 运行"

case "$(uname -m)" in
  x86_64|amd64) ARCH="amd64" ;;
  aarch64|arm64) ARCH="arm64" ;;
  *) die "不支持的架构：$(uname -m)（当前只发布 linux/amd64）" ;;
esac

TMP_DIR="$(mktemp -d /tmp/mtai-install.XXXXXX)"
trap 'rm -rf "$TMP_DIR"' EXIT

if [ -n "$PKG_FILE" ]; then
  [ -f "$PKG_FILE" ] || die "找不到文件：$PKG_FILE"
  say "使用本地包 $PKG_FILE"
  cp -f "$PKG_FILE" "$TMP_DIR/pkg.tar.gz"
else
  if [ "$VERSION" = "latest" ]; then
    BASE="https://github.com/$REPO/releases/latest/download"
  else
    BASE="https://github.com/$REPO/releases/download/$VERSION"
  fi
  command -v curl >/dev/null || die "缺少 curl，先装：apt-get install -y curl"
  say "从 $BASE 下载（版本 $VERSION，架构 $ARCH）"
  # 需要走代理时：export https_proxy=http://127.0.0.1:7890
  curl -fL --retry 3 --retry-delay 2 --connect-timeout 15 -o "$TMP_DIR/SHA256SUMS" "$BASE/SHA256SUMS" \
    || die "下载 SHA256SUMS 失败（网络不通？可先用 --file 走离线安装）"
  ASSET="$(awk '{print $2}' "$TMP_DIR/SHA256SUMS" | sed 's/^\*//' | grep -m1 '^mtai-.*linux-'"$ARCH"'\.tar\.gz$' || true)"
  [ -n "$ASSET" ] || die "SHA256SUMS 里没有找到 linux/$ARCH 的发布包"
  curl -fL --retry 3 --retry-delay 2 --connect-timeout 15 -o "$TMP_DIR/pkg.tar.gz" "$BASE/$ASSET" \
    || die "下载 $ASSET 失败"
  say "校验完整性"
  EXPECT="$(awk -v a="$ASSET" '$2==a || $2=="*"a {print $1}' "$TMP_DIR/SHA256SUMS" | head -1)"
  ACTUAL="$(sha256sum "$TMP_DIR/pkg.tar.gz" | awk '{print $1}')"
  [ -n "$EXPECT" ] || die "SHA256SUMS 里没有 $ASSET 的校验值"
  [ "$EXPECT" = "$ACTUAL" ] || die "SHA256 校验失败（期望 ${EXPECT:0:12}…，实际 ${ACTUAL:0:12}…），包可能损坏，请重试"
  ok "校验通过（$ASSET）"
fi

say "解压"
tar xzf "$TMP_DIR/pkg.tar.gz" -C "$TMP_DIR"
PKG_DIR="$(find "$TMP_DIR" -maxdepth 1 -mindepth 1 -type d -name 'mtai-*linux-*' | head -1)"
[ -n "$PKG_DIR" ] || die "压缩包结构异常，未找到 mtai-*linux-* 目录"
[ -x "$PKG_DIR/deploy-offline.sh" ] || chmod +x "$PKG_DIR/deploy-offline.sh"
ok "解压到 $PKG_DIR"

if [ "$DRY_RUN" -eq 1 ]; then
  ok "自检完成（--dry-run 不执行安装）"
  ls -1 "$PKG_DIR"
  exit 0
fi

say "开始安装，参数：${PASS_ARGS[*]:-无}"
cd "$PKG_DIR"
exec ./deploy-offline.sh ${PASS_ARGS[@]+"${PASS_ARGS[@]}"}