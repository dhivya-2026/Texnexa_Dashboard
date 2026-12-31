"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts";
import type { EChartsOption } from "echarts";

export const TEXNEXA_CHART_COLORS = {
  indigo: "#1E2A5A",
  teal: "#0F766E",
  slate: "#64748B",
  slateLight: "#CBD5E1",
  border: "#E2E8F0",
  success: "#16A34A",
  warning: "#D97706",
  critical: "#DC2626",
  text: "#0F172A",
  mutedText: "#64748B",
} as const;

export interface EChartBoxProps {
  option: EChartsOption;
  height?: number;
  className?: string;
}

/**
 * Responsive, SSR-safe Apache ECharts wrapper using ResizeObserver.
 * Properly disposes chart instances on unmount.
 */
export function EChartBox({ option, height = 260, className }: EChartBoxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = echarts.init(el, undefined, { renderer: "canvas" });
    instanceRef.current = chart;

    const observer = new ResizeObserver(() => {
      chart.resize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.dispose();
      instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = instanceRef.current;
    if (!chart) return;
    chart.setOption(option, { notMerge: true, lazyUpdate: true });
  }, [option]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className={className ? `w-full ${className}` : "w-full"}
    />
  );
}
