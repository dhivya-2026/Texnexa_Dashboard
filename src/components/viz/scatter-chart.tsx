"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { EChartBox, TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";

export interface ScatterPoint {
  name: string;
  x: number;
  y: number;
  flagged?: boolean;
}

export function ScatterChart({
  points,
  xLabel,
  yLabel,
  height = 250,
}: {
  points: readonly ScatterPoint[];
  xLabel: string;
  yLabel: string;
  height?: number;
}) {
  const option = useMemo<EChartsOption>(() => {
    const normal = points.filter((p) => !p.flagged);
    const flagged = points.filter((p) => p.flagged);

    return {
      animationDuration: 280,
      tooltip: {
        trigger: "item",
        backgroundColor: "#FFFFFF",
        borderColor: TEXNEXA_CHART_COLORS.border,
        textStyle: { color: TEXNEXA_CHART_COLORS.text, fontSize: 12 },
        formatter: (params: unknown) => {
          const p = params as { data: { name: string; value: [number, number] } };
          return `<strong>${p.data.name}</strong><br/>${xLabel}: ${p.data.value[0]}<br/>${yLabel}: ${p.data.value[1]}`;
        },
      },
      legend: {
        top: 0,
        right: 0,
        textStyle: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
      },
      grid: { left: 10, right: 20, top: 30, bottom: 26, containLabel: true },
      xAxis: {
        type: "value",
        name: xLabel,
        nameLocation: "middle",
        nameGap: 24,
        nameTextStyle: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
        splitLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border, type: "dashed" } },
        axisLabel: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
      },
      yAxis: {
        type: "value",
        name: yLabel,
        nameTextStyle: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
        splitLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border, type: "dashed" } },
        axisLabel: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
      },
      series: [
        {
          name: "Normal",
          type: "scatter",
          symbolSize: 10,
          itemStyle: { color: TEXNEXA_CHART_COLORS.teal },
          data: normal.map((p) => ({ name: p.name, value: [p.x, p.y] })),
        },
        {
          name: "Elevated / Alerted",
          type: "scatter",
          symbolSize: 12,
          itemStyle: { color: TEXNEXA_CHART_COLORS.critical },
          data: flagged.map((p) => ({ name: p.name, value: [p.x, p.y] })),
        },
      ],
    };
  }, [points, xLabel, yLabel]);

  return <EChartBox option={option} height={height} />;
}
