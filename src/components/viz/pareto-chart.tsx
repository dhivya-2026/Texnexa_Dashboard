"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { EChartBox, TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";

export interface ParetoItem {
  label: string;
  count: number;
}

export function ParetoChart({
  items,
  height = 260,
}: {
  items: readonly ParetoItem[];
  height?: number;
}) {
  const option = useMemo<EChartsOption>(() => {
    const sorted = [...items].sort((a, b) => b.count - a.count);
    const total = sorted.reduce((acc, i) => acc + i.count, 0) || 1;
    const cumulative = sorted.reduce<{ sum: number; values: number[] }>(
      (acc, item) => {
        const nextSum = acc.sum + item.count;
        return {
          sum: nextSum,
          values: [...acc.values, Number(((nextSum / total) * 100).toFixed(1))],
        };
      },
      { sum: 0, values: [] },
    ).values;

    return {
      animationDuration: 280,
      tooltip: {
        trigger: "axis",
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
      grid: { left: 10, right: 14, top: 30, bottom: 26, containLabel: true },
      xAxis: {
        type: "category",
        data: sorted.map((i) => i.label),
        axisLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border } },
        axisLabel: {
          color: TEXNEXA_CHART_COLORS.mutedText,
          fontSize: 10,
          interval: 0,
          rotate: sorted.length > 5 ? 18 : 0,
        },
      },
      yAxis: [
        {
          type: "value",
          name: "Count",
          nameTextStyle: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 10 },
          splitLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border, type: "dashed" } },
          axisLabel: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
        },
        {
          type: "value",
          min: 0,
          max: 100,
          splitLine: { show: false },
          axisLabel: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11, formatter: "{value}%" },
        },
      ],
      series: [
        {
          name: "Defect Count",
          type: "bar",
          barMaxWidth: 32,
          data: sorted.map((i) => i.count),
          itemStyle: { color: TEXNEXA_CHART_COLORS.indigo, borderRadius: [3, 3, 0, 0] },
        },
        {
          name: "Cumulative %",
          type: "line",
          yAxisIndex: 1,
          symbol: "circle",
          symbolSize: 5,
          data: cumulative,
          lineStyle: { color: TEXNEXA_CHART_COLORS.teal, width: 2 },
          itemStyle: { color: TEXNEXA_CHART_COLORS.teal },
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { color: TEXNEXA_CHART_COLORS.warning, type: "dashed" },
            label: { formatter: "80%", fontSize: 10, color: "#92400E" },
            data: [{ yAxis: 80 }],
          },
        },
      ],
    };
  }, [items]);

  return <EChartBox option={option} height={height} />;
}
