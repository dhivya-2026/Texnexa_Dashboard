"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { EChartBox, TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";

export function HeatmapChart({
  xLabels,
  yLabels,
  values,
  min,
  max,
  unit = "%",
  height = 260,
}: {
  xLabels: readonly string[];
  yLabels: readonly string[];
  values: readonly [number, number, number][];
  min: number;
  max: number;
  unit?: string;
  height?: number;
}) {
  const option = useMemo<EChartsOption>(() => {
    return {
      animationDuration: 280,
      tooltip: {
        position: "top",
        backgroundColor: "#FFFFFF",
        borderColor: TEXNEXA_CHART_COLORS.border,
        textStyle: { color: TEXNEXA_CHART_COLORS.text, fontSize: 12 },
        formatter: (params: unknown) => {
          const p = params as { value: [number, number, number] };
          const x = xLabels[p.value[0]] ?? "";
          const y = yLabels[p.value[1]] ?? "";
          return `<strong>${y}</strong> · ${x}<br/>Value: ${p.value[2]}${unit}`;
        },
      },
      grid: { left: 10, right: 20, top: 10, bottom: 44, containLabel: true },
      xAxis: {
        type: "category",
        data: [...xLabels],
        splitArea: { show: true },
        axisLabel: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
      },
      yAxis: {
        type: "category",
        data: [...yLabels],
        splitArea: { show: true },
        axisLabel: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
      },
      visualMap: {
        min,
        max,
        calculable: false,
        orient: "horizontal",
        left: "center",
        bottom: 0,
        itemHeight: 120,
        itemWidth: 10,
        textStyle: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 10 },
        inRange: {
          color: ["#FEE2E2", "#FDE68A", "#CCFBF1", "#0F766E"],
        },
      },
      series: [
        {
          type: "heatmap",
          data: values.map(([x, y, v]) => [x, y, v]),
          label: {
            show: true,
            fontSize: 10,
            color: "#0F172A",
            formatter: (params: unknown) => {
              const p = params as { value: [number, number, number] };
              return `${p.value[2]}${unit}`;
            },
          },
          emphasis: { itemStyle: { borderColor: "#1E2A5A", borderWidth: 1.5 } },
        },
      ],
    };
  }, [xLabels, yLabels, values, min, max, unit]);

  return <EChartBox option={option} height={height} />;
}
