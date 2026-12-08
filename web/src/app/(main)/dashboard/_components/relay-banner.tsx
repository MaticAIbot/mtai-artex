"use client";

import * as React from "react";

import { ArrowUpRightIcon, SparklesIcon, XIcon } from "lucide-react";

import logo from "@/assets/logo.png";

const HIDE_KEY = "mtai_relay_promo_hidden";
const RELAY_URL = "https://maticai.cc";

/**
 * 仪表盘顶部的 MaticAI 中转站推荐位。
 * 可通过右上角关闭，选择会记在 localStorage（每个浏览器一次）。
 */
export function RelayBanner() {
  // 默认可见：SSR 首屏就能渲染，避免水合后再闪现。
  const [visible, setVisible] = React.useState(true);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    try {
      if (localStorage.getItem(HIDE_KEY) === "1") setVisible(false);
    } catch {
      /* 隐私模式下 localStorage 不可用：保持可见 */
    }
  }, []);

  if (!visible) return null;

  function dismiss(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setVisible(false);
    try {
      localStorage.setItem(HIDE_KEY, "1");
    } catch {
      /* 忽略 */
    }
  }

  return (
    <a
      href={RELAY_URL}
      target="_blank"
      rel="noreferrer noopener"
      className="group relative block overflow-hidden rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/[0.16] via-violet-500/[0.10] to-transparent p-4 transition-colors hover:border-amber-400/50"
      // 首帧不可见时避免闪烁：挂载后统一样式
      style={mounted ? undefined : { opacity: 0 }}
    >
      {/* 背景光效 */}
      <div className="pointer-events-none absolute -right-16 -top-24 size-56 rounded-full bg-amber-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-24 size-40 rounded-full bg-violet-500/20 blur-3xl" />

      <div className="relative flex flex-wrap items-center gap-4 sm:flex-nowrap">
        <img
          src={logo.src}
          alt="MaticAI"
          width={52}
          height={52}
          className="size-[52px] shrink-0 rounded-xl bg-background/40 p-1 ring-1 ring-amber-500/30"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-base tracking-tight">MaticAI 中转站</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-medium text-[10px] text-amber-300">
              <SparklesIcon className="size-3" />
              官方推荐
            </span>
            <span className="rounded-full border border-border/60 bg-background/40 px-2 py-0.5 text-[10px] text-muted-foreground">
              OpenAI 兼容
            </span>
          </div>
          <p className="mt-1 truncate text-muted-foreground text-xs sm:text-[13px]">
            DeepSeek / GLM / Kimi / Qwen 一个 Key 全接入，支持在线拉取模型清单，填 Key 即可用。
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3.5 py-2 font-medium text-[13px] text-black transition-colors group-hover:bg-amber-400">
            立即接入
            <ArrowUpRightIcon className="size-3.5" />
          </span>
          <button
            type="button"
            onClick={dismiss}
            aria-label="不再显示"
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
          >
            <XIcon className="size-3.5" />
          </button>
        </div>
      </div>
    </a>
  );
}
