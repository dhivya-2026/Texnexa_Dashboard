"use client";

import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { EChartBox, TEXNEXA_CHART_COLORS } from "@/components/viz/echart-box";

export interface TimeSeriesEntry {
  name: string;
  data: readonly (number | null)[];
  color?: string;
  type?: "line" | "bar";
  dashed?: boolean;
  area?: boolean;
  yAxisIndex?: 0 | 1;
}

export interface TimeSeriesChartProps {
  labels: readonly string[];
  series: readonly TimeSeriesEntry[];
  height?: number;
  yAxisUnit?: string;
  secondaryAxisUnit?: string;
  thresholdValue?: number;
  thresholdLabel?: string;
  enableZoom?: boolean;
  annotations?: readonly { index: number; label: string }[];
}

export function TimeSeriesChart({
  labels,
  series,
  height = 260,
  yAxisUnit = "",
  secondaryAxisUnit,
  thresholdValue,
  thresholdLabel = "Target",
  enableZoom = false,
  annotations = [],
}: TimeSeriesChartProps) {
  const option = useMemo<EChartsOption>(() => {
    const palette = [
      TEXNEXA_CHART_COLORS.indigo,
      TEXNEXA_CHART_COLORS.teal,
      TEXNEXA_CHART_COLORS.warning,
      TEXNEXA_CHART_COLORS.critical,
      TEXNEXA_CHART_COLORS.slate,
    ];

    const echartsSeries = series.map((s, idx) => {
      const color = s.color ?? palette[idx % palette.length];
      const markLine =
        idx === 0 && thresholdValue !== undefined
          ? {
              silent: true,
              symbol: "none",
              lineStyle: { color: TEXNEXA_CHART_COLORS.warning, type: "dashed" as const, width: 1.5 },
              label: { formatter: `${thresholdLabel}: ${thresholdValue}${yAxisUnit}`, fontSize: 10, color: "#92400E" },
              data: [{ yAxis: thresholdValue }],
            }
          : undefined;

      const markPoint =
        idx === 0 && annotations.length > 0
          ? {
              symbol: "pin",
              symbolSize: 28,
              itemStyle: { color: TEXNEXA_CHART_COLORS.critical },
              label: { show: false },
              data: annotations.map((a) => ({
                coord: [a.index, s.data[a.index] ?? 0],
                name: a.label,
              })),
            }
          : undefined;

      if (s.type === "bar") {
        return {
          name: s.name,
          type: "bar" as const,
          data: [...s.data],
          yAxisIndex: s.yAxisIndex ?? 0,
          barMaxWidth: 26,
          itemStyle: { color, borderRadius: [3, 3, 0, 0] },
          markLine,
          markPoint,
        };
      }

      return {
        name: s.name,
        type: "line" as const,
        smooth: 0.2,
        symbol: "circle",
        symbolSize: 5,
        showSymbol: labels.length <= 15,
        yAxisIndex: s.yAxisIndex ?? 0,
        data: [...s.data],
        lineStyle: {
          color,
          width: 2,
          type: s.dashed ? ("dashed" as const) : ("solid" as const),
        },
        itemStyle: { color },
        areaStyle: s.area
          ? {
              color: {
                type: "linear" as const,
                x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: `${color}22` },
                  { offset: 1, color: `${color}02` },
                ],
              },
            }
          : undefined,
        markLine,
        markPoint,
      };
    });

    const yAxes: Array<{
      type: "value";
      splitLine: { show?: boolean; lineStyle: { color: string; type: "dashed" } };
      axisLabel: { color: string; fontSize: number; formatter: string };
    }> = [
      {
        type: "value",
        splitLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border, type: "dashed" } },
        axisLabel: {
          color: TEXNEXA_CHART_COLORS.mutedText,
          fontSize: 11,
          formatter: yAxisUnit ? `{value}${yAxisUnit}` : "{value}",
        },
      },
    ];

    if (secondaryAxisUnit !== undefined) {
      yAxes.push({
        type: "value",
        splitLine: { show: false, lineStyle: { color: TEXNEXA_CHART_COLORS.border, type: "dashed" } },
        axisLabel: {
          color: TEXNEXA_CHART_COLORS.mutedText,
          fontSize: 11,
          formatter: secondaryAxisUnit ? `{value}${secondaryAxisUnit}` : "{value}",
        },
      });
    }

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
      grid: {
        left: 10,
        right: secondaryAxisUnit !== undefined ? 10 : 14,
        top: 30,
        bottom: enableZoom ? 44 : 12,
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: [...labels],
        axisLine: { lineStyle: { color: TEXNEXA_CHART_COLORS.border } },
        axisTick: { show: false },
        axisLabel: { color: TEXNEXA_CHART_COLORS.mutedText, fontSize: 11 },
      },
      yAxis: yAxes,
      dataZoom: enableZoom
        ? [
            { type: "inside" },
            { type: "slider", height: 18, bottom: 8, borderColor: TEXNEXA_CHART_COLORS.border },
          ]
        : undefined,
      series: echartsSeries,
    };
  }, [labels, series, yAxisUnit, secondaryAxisUnit, thresholdValue, thresholdLabel, enableZoom, annotations]);

  return <EChartBox option={option} height={height} />;
}
