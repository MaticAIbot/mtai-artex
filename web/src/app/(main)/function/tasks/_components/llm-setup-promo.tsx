"use client";

import * as React from "react";

import Link from "next/link";

import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  SparklesIcon,
} from "lucide-react";

import logo from "@/assets/logo.png";
import { Button } from "@/components/ui/button";

const RELAY_URL = "https://maticai.cc";
const RELAY_BASE_URL = "https://maticai.cc/v1";

const PERKS = [
  "一个 Key 打通 DeepSeek / GLM / Kimi / Qwen",
  "Base URL 直接填 https://maticai.cc/v1",
  "在线拉取模型清单，支持真实推理自检",
];

/**
 * 冷启动引导：LLM 通道一个都没有时的第一屏。
 * 原来这里只有一句「去配置 LLM」，新用户拿不到 Key 就卡死——所以把 MaticAI 中转站
 * 摆成主路径：先给 Key，再谈配置。
 */
export function LlmSetupPromo() {
  return (
    <div className="mx-4 lg:mx-6">
      <div className="overflow-hidden rounded-xl border border-dashed">
        <div className="flex flex-col items-center gap-6 px-6 py-10 text-center">
          <div className="flex flex-col items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-medium text-[11px] text-amber-300">
              <SparklesIcon className="size-3" />
              最后一步
            </span>
            <h2 className="font-semibold text-lg tracking-tight">
              先配置 LLM 通道，再创建第一个任务
            </h2>
            <p className="max-w-xl text-muted-foreground text-sm">
              探索由 LLM 多 Agent 驱动：没有可用通道，任务创建后也无法推进。
              支持 Anthropic / OpenAI / 任意 OpenAI 兼容网关，建议配 ≥2 个通道开启轮询。
            </p>
          </div>

          {/* MaticAI 中转站推荐位：冷启动时唯一的最短路径 */}
          <a
            href={RELAY_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="group relative block w-full max-w-2xl overflow-hidden rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/[0.16] via-violet-500/[0.10] to-transparent p-4 text-left transition-colors hover:border-amber-400/50"
          >
            <div className="pointer-events-none absolute -right-16 -top-24 size-56 rounded-full bg-amber-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 right-24 size-40 rounded-full bg-violet-500/20 blur-3xl" />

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
                  <span className="font-semibold text-base tracking-tight">
                    MaticAI 中转站
                  </span>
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
                    <li
                      key={perk}
                      className="flex items-center gap-1.5 text-muted-foreground text-xs sm:text-[13px]"
                    >
                      <CheckIcon className="size-3 shrink-0 text-amber-400/80" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 self-center rounded-lg bg-amber-500 px-3.5 py-2 font-medium text-[13px] text-black transition-colors group-hover:bg-amber-400">
                领 Key
                <ArrowUpRightIcon className="size-3.5" />
              </span>
            </div>
          </a>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button asChild size="sm">
              <Link href="/system/llm">
                已有 Key，去配置
                <ArrowRightIcon className="size-3.5" />
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href={RELAY_URL} target="_blank" rel="noreferrer noopener">
                看看中转站
                <ArrowUpRightIcon className="size-3.5" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
