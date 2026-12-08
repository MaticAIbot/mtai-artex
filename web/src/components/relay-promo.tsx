"use client";

import * as React from "react";

import Link from "next/link";

import { ArrowUpRightIcon, CheckIcon, SparklesIcon, XIcon } from "lucide-react";

import logo from "@/assets/logo.png";
import { Button } from "@/components/ui/button";

export const RELAY_URL = "https://maticai.cc";
export const RELAY_BASE_URL = "https://maticai.cc/v1";

const PERKS = [
  "一个 Key 打通 DeepSeek / GLM / Kimi / Qwen",
  "Base URL 直接填 https://maticai.cc/v1",
  "在线拉取模型清单，支持真实推理自检",
];

/**
 * 中转站推荐位的显隐状态。
 * 首屏默认可见（SSR 就有内容，避免水合后闪现），挂载后再读 localStorage 决定是否隐藏。
 */
function useDismissible(storageKey: string) {
  const [visible, setVisible] = React.useState(true);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    try {
      if (localStorage.getItem(storageKey) === "1") setVisible(false);
    } catch {
      /* 隐私模式下 localStorage 不可用：保持可见 */
    }
  }, [storageKey]);

  const dismiss = React.useCallback(() => {
    setVisible(false);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      /* 忽略 */
    }
  }, [storageKey]);

  return { visible, mounted, dismiss };
}

type PromoProps = {
  /** 关闭状态的存储键，每个投放位一个，互不影响。 */
  storageKey: string;
  /** 传了就走自定义动作（例如直接打开新建向导），否则跳 /system/llm。 */
  onUse?: () => void;
  useLabel?: string;
  className?: string;
};

/**
 * 紧凑横条：用在页面顶部，不打断原有布局。
 * 适合「已经有内容、但要提醒一句」的位置（LLM 配置页、任务列表顶部）。
 */
export function RelayPromoBar({ storageKey, onUse, useLabel = "用它配置", className }: PromoProps) {
  const { visible, mounted, dismiss } = useDismissible(storageKey);
  if (!visible) return null;

  return (
    <div
      className={[
        "group relative overflow-hidden rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/[0.16] via-violet-500/[0.10] to-transparent px-3 py-2.5 transition-colors hover:border-amber-400/50",
        className ?? "",
      ].join(" ")}
      style={mounted ? undefined : { opacity: 0 }}
    >
      <div className="pointer-events-none absolute -right-16 -top-24 size-56 rounded-full bg-amber-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-24 size-40 rounded-full bg-violet-500/20 blur-3xl" />

      <div className="relative flex flex-wrap items-center gap-3">
        <img
          src={logo.src}
          alt="MaticAI"
          width={34}
          height={34}
          className="size-[34px] shrink-0 rounded-lg bg-background/40 p-1 ring-1 ring-amber-500/30"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[13px] tracking-tight">MaticAI 中转站</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-medium text-[10px] text-amber-300">
              <SparklesIcon className="size-2.5" />
              官方推荐
            </span>
            <span className="rounded-full border border-border/60 bg-background/40 px-1.5 py-0.5 text-[10px] text-muted-foreground">
              OpenAI 兼容
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground leading-snug sm:text-xs">
            Base URL 填 https://maticai.cc/v1，一个 Key 全模型可用，无需逐家申请。
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onUse ? (
            <Button size="sm" onClick={onUse} className="h-7 bg-amber-500 px-2.5 text-[12px] text-black hover:bg-amber-400">
              {useLabel}
            </Button>
          ) : (
            <Button asChild size="sm" className="h-7 bg-amber-500 px-2.5 text-[12px] text-black hover:bg-amber-400">
              <Link href="/system/llm">{useLabel}</Link>
            </Button>
          )}
          <a
            href={RELAY_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-0.5 rounded-md border border-border/60 px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
          >
            领 Key
            <ArrowUpRightIcon className="size-3" />
          </a>
          <button
            type="button"
            onClick={dismiss}
            aria-label="不再显示"
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
          >
            <XIcon className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * 大块推荐位：用在空状态里，替代「什么都没有」的空白。
 * 冷启动时这是最短路径——先给 Key，再谈配置。
 */
export function RelayPromoCard({ storageKey, onUse, useLabel = "用它配置", className }: PromoProps) {
  const { visible, mounted, dismiss } = useDismissible(storageKey);
  if (!visible) return null;

  return (
    <div
      className={[
        "relative overflow-hidden rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/[0.16] via-violet-500/[0.10] to-transparent p-4 transition-colors hover:border-amber-400/50",
        className ?? "",
      ].join(" ")}
      style={mounted ? undefined : { opacity: 0 }}
    >
      <div className="pointer-events-none absolute -right-16 -top-24 size-56 rounded-full bg-amber-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-24 size-40 rounded-full bg-violet-500/20 blur-3xl" />

      <button
        type="button"
        onClick={dismiss}
        aria-label="不再显示"
        className="absolute right-2 top-2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
      >
        <XIcon className="size-3.5" />
      </button>

      <div className="relative flex flex-wrap items-start gap-4">
        <img
          src={logo.src}
          alt="MaticAI"
          width={48}
          height={48}
          className="size-12 shrink-0 rounded-xl bg-background/40 p-1 ring-1 ring-amber-500/30"
        />

        <div className="min-w-[12rem] flex-1">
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

          <ul className="mt-2 flex flex-col gap-1">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-1.5 text-muted-foreground text-xs sm:text-[13px]">
                <CheckIcon className="size-3 shrink-0 text-amber-400/80" />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-2 self-center">
          {onUse ? (
            <Button size="sm" onClick={onUse} className="bg-amber-500 text-black hover:bg-amber-400">
              {useLabel}
            </Button>
          ) : (
            <Button asChild size="sm" className="bg-amber-500 text-black hover:bg-amber-400">
              <Link href="/system/llm">{useLabel}</Link>
            </Button>
          )}
          <a
            href={RELAY_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-border/60 px-3 py-1.5 text-[12px] text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
          >
            去 maticai.cc 领 Key
            <ArrowUpRightIcon className="size-3" />
          </a>
        </div>
      </div>
    </div>
  );
}

/**
 * 登录页专用：窄栏里的紧凑推荐位。
 * 登录卡片是 max-w-sm，宽横条在这里会被挤成三行，所以单独做一版：整块可点，一行副标题。
 */
export function RelayPromoCompact() {
  return (
    <a
      href={RELAY_URL}
      target="_blank"
      rel="noreferrer noopener"
      className="group mt-5 flex items-center gap-3 overflow-hidden rounded-xl border border-amber-500/25 bg-gradient-to-r from-amber-500/[0.14] via-violet-500/[0.08] to-transparent px-3 py-2.5 transition-colors hover:border-amber-400/45"
    >
      <img
        src={logo.src}
        alt="MaticAI"
        width={32}
        height={32}
        className="size-8 shrink-0 rounded-lg bg-background/40 p-0.5 ring-1 ring-amber-500/25"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-[13px] tracking-tight">MaticAI 中转站</span>
          <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-1.5 py-px font-medium text-[9px] text-amber-300">
            <SparklesIcon className="size-2" />
            官方推荐
          </span>
        </div>
        <p className="truncate text-[11px] text-muted-foreground">一个 Key 直连 DeepSeek / GLM / Kimi，注册即用</p>
      </div>
      <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
    </a>
  );
}