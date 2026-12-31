"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { EChartBox, TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";

export interface BarComparisonProps {
  labels: readonly string[];
  series: readonly {
    name: string;
    data: readonly number[];
    color: string;
    stack?: string;
  }[];
  height?: number;
  horizontal?: boolean;
  unit?: string;
}

export function BarComparisonChart({
  labels,
  series,
  height = 260,
  horizontal = false,
  unit = "",
}: BarComparisonProps) {
  const option = useMemo<EChartsOption>(() => {
    const categoryAxis = {
      type: "category" as const,
      data: [...labels],
      axisLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border } },
      axisTick: { show: false },
      axisLabel: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
    };
    const valueAxis = {
      type: "value" as const,
      splitLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border, type: "dashed" as const } },
      axisLabel: {
        color: TEXNEXA_CHART_COLORS.mutedText,
        fontSize: 11,
        formatter: unit ? `{value}${unit}` : "{value}",
      },
    };

    return {
      animationDuration: 280,
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: "#FFFFFF",
        borderColor: TEXNEXA_CHART_COLORS.border,
        textStyle: { color: TEXNEXA_CHART_COLORS.text, fontSize: 12 },
      },
      legend: {
        top: 0,
        right: 0,
        itemWidth: 12,
        itemHeight: 8,
        textStyle: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
      },
      grid: { left: 10, right: 16, top: 30, bottom: 8, containLabel: true },
      xAxis: horizontal ? valueAxis : categoryAxis,
      yAxis: horizontal ? categoryAxis : valueAxis,
      series: series.map((s) => ({
        name: s.name,
        type: "bar" as const,
        stack: s.stack,
        barMaxWidth: 28,
        data: [...s.data],
        itemStyle: {
          color: s.color,
          borderRadius: s.stack ? 0 : horizontal ? [0, 3, 3, 0] : [3, 3, 0, 0],
        },
      })),
    };
  }, [labels, series, horizontal, unit]);

  return <EChartBox option={option} height={height} />;
}
