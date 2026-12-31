"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { EChartBox, TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";

export function ControlChart({
  labels,
  values,
  cl,
  ucl,
  lcl,
  unit = "",
  seriesName = "Observation",
  height = 240,
}: {
  labels: readonly string[];
  values: readonly number[];
  cl: number;
  ucl: number;
  lcl: number;
  unit?: string;
  seriesName?: string;
  height?: number;
}) {
  const option = useMemo<EChartsOption>(() => {
    const pointData = values.map((v) => {
      const outOfControl = v > ucl || v < lcl;
      return {
        value: v,
        itemStyle: {
          color: outOfControl ? TEXNEXA_CHART_COLORS.critical : TEXNEXA_CHART_COLORS.indigo,
        },
        symbolSize: outOfControl ? 8 : 5,
      };
    });

    return {
      animationDuration: 280,
      tooltip: {
        trigger: "axis",
        backgroundColor: "#FFFFFF",
        borderColor: TEXNEXA_CHART_COLORS.border,
        textStyle: { color: TEXNEXA_CHART_COLORS.text, fontSize: 12 },
      },
      grid: { left: 10, right: 56, top: 20, bottom: 12, containLabel: true },
      xAxis: {
        type: "category",
        data: [...labels],
        axisLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border } },
        axisLabel: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
      },
      yAxis: {
        type: "value",
        splitLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border, type: "dashed" } },
        axisLabel: {
          color: TEXNEXA_CHART_COLORS.mutedText,
          fontSize: 11,
          formatter: unit ? `{value}${unit}` : "{value}",
        },
      },
      series: [
        {
          name: seriesName,
          type: "line",
          symbol: "circle",
          data: pointData,
          lineStyle: { color: TEXNEXA_CHART_COLORS.indigo, width: 2 },
          markLine: {
            silent: true,
            symbol: "none",
            data: [
              {
                yAxis: ucl,
                lineStyle: { color: TEXNEXA_CHART_COLORS.critical, type: "dashed" },
                label: { formatter: `UCL ${ucl}`, fontSize: 10, color: TEXNEXA_CHART_COLORS.critical },
              },
              {
                yAxis: cl,
                lineStyle: { color: TEXNEXA_CHART_COLORS.teal, type: "solid", opacity: 0.7 },
                label: { formatter: `CL ${cl}`, fontSize: 10, color: TEXNEXA_CHART_COLORS.teal },
              },
              {
                yAxis: lcl,
                lineStyle: { color: TEXNEXA_CHART_COLORS.warning, type: "dashed" },
                label: { formatter: `LCL ${lcl}`, fontSize: 10, color: "#92400E" },
              },
            ],
          },
        },
      ],
    };
  }, [labels, values, cl, ucl, lcl, unit, seriesName]);

  return <EChartBox option={option} height={height} />;
}
