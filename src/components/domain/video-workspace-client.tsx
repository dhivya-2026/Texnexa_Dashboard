"use client";

import { useMemo, useRef, useState, type DragEvent } from "react";
import {
  CheckCircle2,
  Download,
  FileVideo,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Upload,
} from "lucide-react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataStatusPill } from "@/components/ui/data-status-pill";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { DemoBanner } from "@/components/ui/demo-banner";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Select } from "@/components/ui/select";
import { JobStatusBadge, VerificationBadge } from "@/components/ui/status-badge";
import { Tabs } from "@/components/ui/tabs";
import { DEMO_FACTORIES, DEMO_MACHINES } from "@/lib/demo/dataset";
import { downloadCsv, getFilteredDetections, getFilteredVideoJobs } from "@/lib/demo/selectors";
import type { DemoVideoJob } from "@/lib/demo/types";
import { TEXTILE_PROCESS_CATALOG } from "@/lib/taxonomy";
import { formatTimestamp } from "@/lib/utils";
import type { ShiftCode } from "@/types/domain";

const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/x-matroska",
]);

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function VideoWorkspaceClient() {
  const { filters, supabaseConfigured } = useWorkspace();
  const [tab, setTab] = useState<"workspace" | "upload" | "queue">("workspace");
  const [localJobs, setLocalJobs] = useState<DemoVideoJob[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>("vid-001");
  const [playheadSec, setPlayheadSec] = useState<number>(22);
  const [playing, setPlaying] = useState(false);

  // Upload context state
  const [dragActive, setDragActive] = useState(false);
  const [uploadFactoryId, setUploadFactoryId] = useState("fac-cbe-01");
  const [uploadProcessCode, setUploadProcessCode] = useState("fabric_inspection");
  const [uploadMachineId, setUploadMachineId] = useState("m-fi-01");
  const [uploadBatchRef, setUploadBatchRef] = useState("ORD-2026-449");
  const [uploadShift, setUploadShift] = useState<ShiftCode>("shift_a");
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const jobs = useMemo(() => {
    const base = getFilteredVideoJobs(filters);
    return [...localJobs, ...base];
  }, [filters, localJobs]);

  const selectedJob = jobs.find((j) => j.id === selectedJobId) ?? jobs[0] ?? null;

  const jobDetections = useMemo(() => {
    if (!selectedJob) return [];
    return getFilteredDetections({ ...filters, factoryId: "all", departmentId: "all", processCode: "all", machineOrLineId: "all" })
      .filter((d) => d.videoJobId === selectedJob.id)
      .sort((a, b) => (a.videoTimestampSec ?? 0) - (b.videoTimestampSec ?? 0));
  }, [selectedJob, filters]);

  const nearestDetection = useMemo(() => {
    let best = jobDetections[0] ?? null;
    let bestDist = Infinity;
    for (const d of jobDetections) {
      const dist = Math.abs((d.videoTimestampSec ?? 0) - playheadSec);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    return bestDist <= 12 ? best : null;
  }, [jobDetections, playheadSec]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const accepted: DemoVideoJob[] = [];
    const rejected: string[] = [];

    Array.from(files).forEach((file, idx) => {
      if (!ALLOWED_VIDEO_TYPES.has(file.type) && !/\.(mp4|mov|webm|mkv)$/i.test(file.name)) {
        rejected.push(`${file.name} (unsupported format)`);
        return;
      }
      const fac = DEMO_FACTORIES.find((f) => f.id === uploadFactoryId);
      const mac = DEMO_MACHINES.find((m) => m.id === uploadMachineId);
      const proc = TEXTILE_PROCESS_CATALOG.find((p) => p.code === uploadProcessCode);
      accepted.push({
        id: `vid-local-${Date.now()}-${idx}`,
        fileName: file.name,
        factoryId: uploadFactoryId,
        factoryName: fac?.name ?? "Demo Factory",
        departmentId: mac?.departmentId ?? "dept-insp",
        processCode: uploadProcessCode,
        processName: proc?.name ?? uploadProcessCode,
        machineId: uploadMachineId,
        machineCode: mac?.assetCode ?? "UNASSIGNED",
        batchRef: uploadBatchRef || "UNSPECIFIED",
        shift: uploadShift,
        durationSec: 0,
        fps: 0,
        resolution: "Pending FFprobe",
        sizeMb: Number((file.size / (1024 * 1024)).toFixed(2)),
        status: "queued",
        progressPct: 0,
        framesExtracted: 0,
        totalFramesTarget: 0,
        detectionsCount: 0,
        uploadedAt: new Date().toISOString(),
        recordedAt: new Date().toISOString(),
        dataStatus: "demo",
      });
    });

    if (accepted.length > 0) {
      setLocalJobs((prev) => [...accepted, ...prev]);
      setUploadMessage(
        `Validated ${accepted.length} file(s) and staged in local Demo queue. Real binary upload to private Supabase Storage requires linked credentials (Stage 5).${rejected.length > 0 ? ` Rejected: ${rejected.join(", ")}.` : ""}`,
      );
      setTab("queue");
    } else if (rejected.length > 0) {
      setUploadMessage(`Rejected: ${rejected.join(", ")}. Supported: MP4, MOV, WebM, MKV.`);
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    handleFiles(event.dataTransfer.files);
  };

  const queueColumns: DataTableColumn<DemoVideoJob>[] = [
    {
      key: "file",
      header: "Video Asset",
      render: (r) => (
        <div className="flex items-center gap-2">
          <FileVideo className="h-4 w-4 shrink-0 text-[#1E2A5A]" aria-hidden="true" />
          <div>
            <div className="font-semibold text-[#0F172A]">{r.fileName}</div>
            <div className="text-[10px] text-[#64748B] tabular-nums">
              {r.id} · {r.sizeMb} MB · {r.resolution}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "context",
      header: "Manufacturing Context",
      render: (r) => (
        <div className="text-[11px]">
          <div className="font-medium text-[#0F172A]">{r.processName} · {r.machineCode}</div>
          <div className="text-[#64748B]">Batch {r.batchRef} · {r.shift.replace("_", " ").toUpperCase()}</div>
        </div>
      ),
    },
    { key: "status", header: "Pipeline Status", render: (r) => <JobStatusBadge status={r.status} /> },
    {
      key: "progress",
      header: "Frame Extraction",
      render: (r) => (
        <div className="w-36 space-y-1">
          <div className="flex justify-between text-[10px] text-[#64748B] tabular-nums">
            <span>{r.framesExtracted}/{r.totalFramesTarget || "—"}</span>
            <span>{r.progressPct}%</span>
          </div>
          <ProgressBar
            value={r.progressPct}
            tone={r.status === "completed" ? "success" : r.status === "retry_scheduled" ? "warning" : "teal"}
          />
        </div>
      ),
    },
    {
      key: "detections",
      header: "AI Detections",
      align: "right",
      render: (r) => <span className="font-semibold tabular-nums">{r.detectionsCount}</span>,
    },
    {
      key: "uploaded",
      header: "Uploaded",
      render: (r) => <span className="text-[11px] tabular-nums text-[#64748B]">{formatTimestamp(r.uploadedAt)}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Video Intelligence & Inspection Workspace"
        description="Private object storage upload staging, asynchronous FFmpeg job queue, synchronized defect timeline markers, and human verification workflow. Heavy video processing never executes inside Edge Functions."
        dataStatus={supabaseConfigured ? "live" : "demo"}
        actions={
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              downloadCsv(
                `texnexa-video-report-${selectedJob?.id ?? "demo"}.csv`,
                ["Video Job", "Detection ID", "Timestamp (s)", "AI Label", "Confidence", "Model Version", "QA Status"],
                jobDetections.map((d) => [
                  selectedJob?.fileName ?? "",
                  d.id,
                  d.videoTimestampSec ?? "",
                  d.predictedLabel,
                  d.confidence,
                  d.modelVersion,
                  d.initialVerificationStatus,
                ]),
              )
            }
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export Report CSV
          </Button>
        }
      />

      <DemoBanner supabaseConfigured={supabaseConfigured} />

      <Tabs
        tabs={[
          { id: "workspace", label: "Inspection Timeline Workspace" },
          { id: "upload", label: "Upload & Context Binding" },
          { id: "queue", label: "Upload History & Processing Queue", count: jobs.length },
        ]}
        activeId={tab}
        onChange={setTab}
      />

      {tab === "workspace" ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <CardHeader>
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle>{selectedJob?.fileName ?? "No video selected"}</CardTitle>
                    <DataStatusPill status="demo" compact />
                  </div>
                  <CardDescription>
                    {selectedJob
                      ? `${selectedJob.factoryName} · ${selectedJob.processName} · ${selectedJob.machineCode} · Batch ${selectedJob.batchRef}`
                      : "Select a video job from the queue."}
                  </CardDescription>
                </div>
                {selectedJob ? (
                  <select
                    aria-label="Select inspection video"
                    value={selectedJob.id}
                    onChange={(e) => {
                      setSelectedJobId(e.target.value);
                      setPlayheadSec(0);
                    }}
                    className="h-8 rounded-md border border-[#E2E8F0] bg-white px-2 text-xs text-[#0F172A]"
                  >
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.fileName} ({j.detectionsCount} flags)
                      </option>
                    ))}
                  </select>
                ) : null}
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Synchronized schematic inspection viewport (honest — no fake streamed MP4) */}
                <div className="relative aspect-video w-full overflow-hidden rounded-md border border-[#CBD5E1] bg-[repeating-linear-gradient(0deg,#0F172A0D,#0F172A0D_1px,transparent_1px,transparent_14px),repeating-linear-gradient(90deg,#0F172A0D,#0F172A0D_1px,transparent_1px,transparent_18px),#F8FAFC]">
                  <div className="absolute left-3 top-3 flex items-center gap-2">
                    <Badge tone="indigo">Schematic Demo Player</Badge>
                    <Badge tone="neutral">
                      <span className="tabular-nums">{formatDuration(playheadSec)} / {formatDuration(selectedJob?.durationSec ?? 0)}</span>
                    </Badge>
                  </div>

                  {nearestDetection ? (
                    <div
                      style={{
                        left: `${nearestDetection.bbox.x * 100}%`,
                        top: `${nearestDetection.bbox.y * 100}%`,
                        width: `${nearestDetection.bbox.w * 100}%`,
                        height: `${nearestDetection.bbox.h * 100}%`,
                      }}
                      className="absolute border-2 border-[#DC2626] bg-[#DC2626]/12 transition-all duration-200"
                    >
                      <span className="absolute -top-6 left-0 whitespace-nowrap rounded bg-[#DC2626] px-2 py-0.5 text-[10px] font-semibold text-white">
                        {nearestDetection.predictedLabel} ({Math.round(nearestDetection.confidence * 100)}%)
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center p-6 text-center text-xs text-[#64748B]">
                      No candidate defect flagged at {formatDuration(playheadSec)}. Click a red marker on the timeline below to jump directly to detected evidence.
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] text-[#64748B]">
                    <span>
                      No live Supabase Storage video signed URL connected (bucket: <code>texnexa-raw-videos</code>).
                    </span>
                    <span className="tabular-nums">{selectedJob?.resolution} · {selectedJob?.fps} fps</span>
                  </div>
                </div>

                {/* Controls + Defect Marker Timeline */}
                <div className="space-y-3">
                  <div className="relative pt-4">
                    <input
                      type="range"
                      aria-label="Video timeline scrub"
                      min={0}
                      max={Math.max(1, selectedJob?.durationSec ?? 1)}
                      value={playheadSec}
                      onChange={(e) => setPlayheadSec(Number(e.target.value))}
                      className="h-2 w-full cursor-pointer appearance-none rounded bg-[#E2E8F0] accent-[#1E2A5A]"
                    />
                    {jobDetections.map((d) => {
                      const pct =
                        ((d.videoTimestampSec ?? 0) / Math.max(1, selectedJob?.durationSec ?? 1)) * 100;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          title={`Jump to ${formatDuration(d.videoTimestampSec ?? 0)} — ${d.predictedLabel}`}
                          onClick={() => setPlayheadSec(d.videoTimestampSec ?? 0)}
                          style={{ left: `${pct}%` }}
                          className="absolute top-0 h-3.5 w-2 -translate-x-1/2 rounded-sm bg-[#DC2626] ring-1 ring-white hover:scale-125"
                        />
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setPlayheadSec((p) => Math.max(0, p - 5))}
                      >
                        <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                        -5s
                      </Button>
                      <Button size="sm" variant="primary" onClick={() => setPlaying((p) => !p)}>
                        {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
                        {playing ? "Pause" : "Play (Demo)"}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setPlayheadSec((p) => Math.min(selectedJob?.durationSec ?? 0, p + 5))}
                      >
                        <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                        +5s
                      </Button>
                    </div>
                    <span className="text-[11px] text-[#64748B] tabular-nums">
                      {jobDetections.length} candidate marker{jobDetections.length === 1 ? "" : "s"} plotted
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Synchronized Evidence & Marker Panel */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Detected Evidence Markers</CardTitle>
                <CardDescription>Click a marker to jump the player timestamp</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {jobDetections.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  No AI detections returned for this job yet.
                </p>
              ) : (
                jobDetections.map((det) => {
                  const active = nearestDetection?.id === det.id;
                  return (
                    <button
                      key={det.id}
                      type="button"
                      onClick={() => setPlayheadSec(det.videoTimestampSec ?? 0)}
                      className={`w-full rounded-md border p-3 text-left transition-colors ${
                        active
                          ? "border-[#1E2A5A] bg-[#EEF2FF]/60"
                          : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#CBD5E1]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-[#1E2A5A] px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                          {formatDuration(det.videoTimestampSec ?? 0)}
                        </span>
                        <VerificationBadge status={det.initialVerificationStatus} />
                      </div>
                      <div className="mt-1.5 text-xs font-semibold text-[#0F172A]">
                        {det.predictedLabel}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#64748B]">
                        {Math.round(det.confidence * 100)}% conf · <code>{det.modelVersion}</code>
                      </div>
                      <div className="mt-1 text-[10px] text-[#94A3B8]">{det.frameRef}</div>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      ) : tab === "upload" ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Upload Manufacturing Inspection Videos</CardTitle>
              <CardDescription>
                Binds factory, process, machine, batch, and shift context. Production uploads stream directly to private Supabase Storage via signed URLs.
              </CardDescription>
            </div>
            <Badge tone="teal">Signed Upload Architecture</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#475569]">Factory</label>
                <Select className="w-full" value={uploadFactoryId} onChange={(e) => setUploadFactoryId(e.target.value)}>
                  {DEMO_FACTORIES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#475569]">Process</label>
                <Select className="w-full" value={uploadProcessCode} onChange={(e) => setUploadProcessCode(e.target.value)}>
                  {TEXTILE_PROCESS_CATALOG.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#475569]">Machine / Line</label>
                <Select className="w-full" value={uploadMachineId} onChange={(e) => setUploadMachineId(e.target.value)}>
                  {DEMO_MACHINES.map((m) => <option key={m.id} value={m.id}>{m.assetCode} — {m.name}</option>)}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#475569]">Batch / Order Ref</label>
                <input
                  value={uploadBatchRef}
                  onChange={(e) => setUploadBatchRef(e.target.value)}
                  className="h-8 w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[#475569]">Shift</label>
                <Select className="w-full" value={uploadShift} onChange={(e) => setUploadShift(e.target.value as ShiftCode)}>
                  <option value="shift_a">Shift A</option>
                  <option value="shift_b">Shift B</option>
                  <option value="shift_c">Shift C</option>
                  <option value="general">General</option>
                </Select>
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={`flex flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-12 text-center transition-colors ${
                dragActive
                  ? "border-[#0F766E] bg-[#F0FDFA]"
                  : "border-[#CBD5E1] bg-[#F8FAFC]"
              }`}
            >
              <Upload className="h-8 w-8 text-[#1E2A5A]" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">
                Drag &amp; drop inspection videos here
              </h3>
              <p className="mt-1 text-xs text-[#64748B]">
                Supports MP4, MOV, WebM, MKV (multi-file validation; staged locally in Demo Mode until Supabase Storage is linked).
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="video/mp4,video/quicktime,video/webm,video/x-matroska"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
              <Button
                className="mt-4"
                variant="primary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                Browse Videos
              </Button>
            </div>

            {uploadMessage ? (
              <div className="flex items-start gap-2 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs text-[#166534]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{uploadMessage}</span>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <DataTable
          data={jobs}
          columns={queueColumns}
          rowKey={(r) => r.id}
          onRowClick={(r) => {
            setSelectedJobId(r.id);
            setPlayheadSec(0);
            setTab("workspace");
          }}
          searchPlaceholder="Search video filename, batch, machine..."
          searchFilter={(r, q) =>
            r.fileName.toLowerCase().includes(q) ||
            r.batchRef.toLowerCase().includes(q) ||
            r.machineCode.toLowerCase().includes(q)
          }
        />
      )}
    </div>
  );
}
