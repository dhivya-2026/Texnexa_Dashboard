import type {
  DemoActivityItem,
  DemoAiDetection,
  DemoAlert,
  DemoAuditLogItem,
  DemoDatasetItem,
  DemoDefectCatalogItem,
  DemoDepartment,
  DemoFactory,
  DemoIntegrationItem,
  DemoMachine,
  DemoModelItem,
  DemoOrganisation,
  DemoPredictiveAssessment,
  DemoProcessInstance,
  DemoProductionPoint,
  DemoUserItem,
  DemoVideoJob,
} from "@/lib/demo/types";
import type { ShiftCode } from "@/types/domain";

/**
 * STRICTLY ISOLATED, DETERMINISTIC DEMONSTRATION DATASET.
 * Every record represents clearly labelled `Demo` data for evaluating TexNexa workflows
 * before a live Supabase project is provisioned. Zero randomness (SSR-safe).
 */

export const DEMO_ORGANISATIONS: readonly DemoOrganisation[] = [
  {
    id: "org-meridian-demo",
    name: "Meridian Textile Group (Demo)",
    slug: "meridian-textile-demo",
    dataStatus: "demo",
  },
];

export const DEMO_FACTORIES: readonly DemoFactory[] = [
  {
    id: "fac-cbe-01",
    organisationId: "org-meridian-demo",
    name: "Coimbatore Mill Unit 1",
    code: "CBE-U1",
    city: "Coimbatore",
    timezone: "Asia/Kolkata",
    dataStatus: "demo",
  },
  {
    id: "fac-tir-02",
    organisationId: "org-meridian-demo",
    name: "Tiruppur Knit & Apparel Unit 2",
    code: "TIR-U2",
    city: "Tiruppur",
    timezone: "Asia/Kolkata",
    dataStatus: "demo",
  },
];

export const DEMO_DEPARTMENTS: readonly DemoDepartment[] = [
  { id: "dept-spin", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", name: "Spinning & Yarn Prep", code: "SPN" },
  { id: "dept-weave", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", name: "Weaving Shed", code: "WVG" },
  { id: "dept-insp", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", name: "Fabric Inspection", code: "QAI" },
  { id: "dept-knit", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", name: "Circular Knitting", code: "KNT" },
  { id: "dept-dye", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", name: "Dye House & Finishing", code: "DYE" },
  { id: "dept-garm", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", name: "Garment Sewing & Pack", code: "GRM" },
];

export const DEMO_PROCESS_INSTANCES: readonly DemoProcessInstance[] = [
  { id: "pr-spin", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-spin", processCode: "spinning", name: "Ring Spinning", unit: "kg", targetEfficiencyPct: 91.0, actualEfficiencyPct: 89.4, plannedOutput: 14200, actualOutput: 13680, defectRatePct: 1.4, reworkPct: 0.9, wastePct: 2.1, downtimeMinutes: 195, dataStatus: "demo" },
  { id: "pr-wind", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-spin", processCode: "winding", name: "Auto-Coning / Winding", unit: "kg", targetEfficiencyPct: 88.0, actualEfficiencyPct: 86.2, plannedOutput: 13800, actualOutput: 13310, defectRatePct: 1.1, reworkPct: 0.7, wastePct: 1.3, downtimeMinutes: 140, dataStatus: "demo" },
  { id: "pr-warp", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-weave", processCode: "warping", name: "Direct Warping", unit: "m", targetEfficiencyPct: 86.0, actualEfficiencyPct: 84.9, plannedOutput: 52000, actualOutput: 50420, defectRatePct: 0.9, reworkPct: 0.5, wastePct: 0.8, downtimeMinutes: 112, dataStatus: "demo" },
  { id: "pr-weave", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-weave", processCode: "weaving", name: "Air-Jet Weaving", unit: "m", targetEfficiencyPct: 92.0, actualEfficiencyPct: 87.6, plannedOutput: 48500, actualOutput: 45190, defectRatePct: 2.8, reworkPct: 1.6, wastePct: 1.9, downtimeMinutes: 365, dataStatus: "demo" },
  { id: "pr-insp", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-insp", processCode: "fabric_inspection", name: "4-Point Fabric Inspection", unit: "m", targetEfficiencyPct: 95.0, actualEfficiencyPct: 94.1, plannedOutput: 46000, actualOutput: 44880, defectRatePct: 3.1, reworkPct: 1.4, wastePct: 0.6, downtimeMinutes: 48, dataStatus: "demo" },
  { id: "pr-knit", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-knit", processCode: "knitting", name: "Circular Knitting", unit: "kg", targetEfficiencyPct: 89.0, actualEfficiencyPct: 90.2, plannedOutput: 9600, actualOutput: 9740, defectRatePct: 1.7, reworkPct: 0.8, wastePct: 1.2, downtimeMinutes: 94, dataStatus: "demo" },
  { id: "pr-dye", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-dye", processCode: "dyeing", name: "Soft-Flow Dyeing", unit: "kg", targetEfficiencyPct: 90.0, actualEfficiencyPct: 85.4, plannedOutput: 9200, actualOutput: 8580, defectRatePct: 2.6, reworkPct: 2.4, wastePct: 1.1, downtimeMinutes: 230, dataStatus: "demo" },
  { id: "pr-fin", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-dye", processCode: "finishing", name: "Stenter & Compacting", unit: "m", targetEfficiencyPct: 91.0, actualEfficiencyPct: 89.8, plannedOutput: 31000, actualOutput: 30150, defectRatePct: 1.3, reworkPct: 0.9, wastePct: 0.9, downtimeMinutes: 102, dataStatus: "demo" },
  { id: "pr-garm", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-garm", processCode: "garment_manufacturing", name: "Sewing & Assembly", unit: "pcs", targetEfficiencyPct: 74.0, actualEfficiencyPct: 71.8, plannedOutput: 24500, actualOutput: 23180, defectRatePct: 3.4, reworkPct: 2.8, wastePct: 1.0, downtimeMinutes: 176, dataStatus: "demo" },
  { id: "pr-pack", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-garm", processCode: "packaging", name: "Final Pack & Dispatch", unit: "cartons", targetEfficiencyPct: 96.0, actualEfficiencyPct: 95.3, plannedOutput: 1200, actualOutput: 1184, defectRatePct: 0.4, reworkPct: 0.3, wastePct: 0.2, downtimeMinutes: 28, dataStatus: "demo" },
];

function makeTrend(baseTemp: number, baseVib: number, baseSpd: number, bumpIdx?: number) {
  const labels = ["06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"];
  return labels.map((label, idx) => {
    const wave = ((idx % 3) - 1) * 0.4;
    const spike = bumpIdx !== undefined && idx >= bumpIdx ? (idx - bumpIdx + 1) * 1.1 : 0;
    return {
      label,
      temperatureC: Number((baseTemp + wave + spike * 2.2).toFixed(1)),
      vibrationMmS: Number((baseVib + Math.abs(wave) * 0.3 + spike * 0.75).toFixed(2)),
      speedValue: Math.round(baseSpd - spike * (baseSpd * 0.025) + wave * (baseSpd * 0.01)),
    };
  });
}

export const DEMO_MACHINES: readonly DemoMachine[] = [
  {
    id: "m-ri-01", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-spin", processId: "pr-spin", processCode: "spinning",
    assetCode: "RI-01", name: "Ring Frame 01", manufacturer: "LMW", model: "LR9/AX", status: "running", availabilityPct: 96.4, downtimeMinutes7d: 48,
    temperatureC: 44.2, vibrationMmS: 2.15, speedValue: 18200, speedUnit: "RPM", lastHeartbeatAt: "2026-12-31T10:20:00Z",
    sensorTrend: makeTrend(44.0, 2.1, 18200),
    maintenanceLogs: [{ id: "ml-1", date: "2026-12-22", type: "preventive", summary: "Spindle tape tension check and lubrication", technician: "R. Karthik", downtimeMinutes: 40 }],
    dataStatus: "demo",
  },
  {
    id: "m-ri-02", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-spin", processId: "pr-spin", processCode: "spinning",
    assetCode: "RI-02", name: "Ring Frame 02", manufacturer: "LMW", model: "LR9/AX", status: "running", availabilityPct: 93.8, downtimeMinutes7d: 82,
    temperatureC: 51.6, vibrationMmS: 4.35, speedValue: 17650, speedUnit: "RPM", lastHeartbeatAt: "2026-12-31T10:19:00Z",
    sensorTrend: makeTrend(45.5, 2.4, 18150, 4),
    maintenanceLogs: [{ id: "ml-2", date: "2026-12-18", type: "inspection", summary: "Elevated draft-gear bearing noise logged", technician: "R. Karthik", downtimeMinutes: 25 }],
    dataStatus: "demo",
  },
  {
    id: "m-wn-01", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-spin", processId: "pr-wind", processCode: "winding",
    assetCode: "WN-01", name: "Auto-Coner 01", manufacturer: "Muratec", model: "QPRO EX", status: "running", availabilityPct: 95.1, downtimeMinutes7d: 64,
    temperatureC: 38.4, vibrationMmS: 1.62, speedValue: 1450, speedUnit: "m/min", lastHeartbeatAt: "2026-12-31T10:20:00Z",
    sensorTrend: makeTrend(38.0, 1.6, 1450),
    maintenanceLogs: [],
    dataStatus: "demo",
  },
  {
    id: "m-wp-01", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-weave", processId: "pr-warp", processCode: "warping",
    assetCode: "WP-01", name: "Direct Warper 01", manufacturer: "Karl Mayer", model: "PROSIZE-W", status: "setup", availabilityPct: 91.2, downtimeMinutes7d: 112,
    temperatureC: 34.8, vibrationMmS: 1.28, speedValue: 620, speedUnit: "m/min", lastHeartbeatAt: "2026-12-31T10:18:00Z",
    sensorTrend: makeTrend(34.5, 1.25, 620),
    maintenanceLogs: [{ id: "ml-3", date: "2026-12-27", type: "preventive", summary: "Creel tension disc replacement", technician: "S. Muthu", downtimeMinutes: 65 }],
    dataStatus: "demo",
  },
  {
    id: "m-lm-01", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-weave", processId: "pr-weave", processCode: "weaving",
    assetCode: "LM-01", name: "Air-Jet Loom 01", manufacturer: "Toyota", model: "JAT910", status: "running", availabilityPct: 94.7, downtimeMinutes7d: 71,
    temperatureC: 42.1, vibrationMmS: 3.12, speedValue: 910, speedUnit: "picks/min", lastHeartbeatAt: "2026-12-31T10:20:00Z",
    sensorTrend: makeTrend(42.0, 3.0, 910),
    maintenanceLogs: [],
    dataStatus: "demo",
  },
  {
    id: "m-lm-02", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-weave", processId: "pr-weave", processCode: "weaving",
    assetCode: "LM-02", name: "Air-Jet Loom 02", manufacturer: "Toyota", model: "JAT910", status: "fault", availabilityPct: 81.3, downtimeMinutes7d: 214,
    temperatureC: 56.8, vibrationMmS: 6.42, speedValue: 0, speedUnit: "picks/min", lastHeartbeatAt: "2026-12-31T10:14:00Z",
    sensorTrend: makeTrend(44.2, 3.2, 895, 3),
    maintenanceLogs: [
      { id: "ml-4", date: "2026-12-30", type: "corrective", summary: "Weft insertion solenoid valve drift; awaiting seal kit", technician: "P. Aravind", downtimeMinutes: 145 },
    ],
    dataStatus: "demo",
  },
  {
    id: "m-lm-03", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-weave", processId: "pr-weave", processCode: "weaving",
    assetCode: "LM-03", name: "Air-Jet Loom 03", manufacturer: "Picanol", model: "OMNIplus-i", status: "maintenance", availabilityPct: 88.6, downtimeMinutes7d: 142,
    temperatureC: 31.2, vibrationMmS: 0.45, speedValue: 0, speedUnit: "picks/min", lastHeartbeatAt: "2026-12-31T09:50:00Z",
    sensorTrend: makeTrend(39.0, 2.2, 860),
    maintenanceLogs: [{ id: "ml-5", date: "2026-12-31", type: "preventive", summary: "Scheduled beam change & reed cleaning", technician: "S. Muthu", downtimeMinutes: 80 }],
    dataStatus: "demo",
  },
  {
    id: "m-fi-01", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-insp", processId: "pr-insp", processCode: "fabric_inspection",
    assetCode: "FI-01", name: "Inspection Table 01", manufacturer: "TexNexa Vision Rig", model: "TX-CAM-4P", status: "running", availabilityPct: 97.5, downtimeMinutes7d: 32,
    temperatureC: 29.5, vibrationMmS: 0.35, speedValue: 28, speedUnit: "m/min", lastHeartbeatAt: "2026-12-31T10:20:00Z",
    sensorTrend: makeTrend(29.2, 0.35, 28),
    maintenanceLogs: [{ id: "ml-6", date: "2026-12-26", type: "inspection", summary: "LED line-light uniformity verified", technician: "K. Priya", downtimeMinutes: 15 }],
    dataStatus: "demo",
  },
  {
    id: "m-kn-01", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-knit", processId: "pr-knit", processCode: "knitting",
    assetCode: "KN-01", name: "Circular Knitter 01", manufacturer: "Mayer & Cie", model: "Relanit 3.2", status: "running", availabilityPct: 96.1, downtimeMinutes7d: 44,
    temperatureC: 37.9, vibrationMmS: 1.92, speedValue: 32, speedUnit: "RPM", lastHeartbeatAt: "2026-12-31T10:20:00Z",
    sensorTrend: makeTrend(37.5, 1.9, 32),
    maintenanceLogs: [],
    dataStatus: "demo",
  },
  {
    id: "m-kn-02", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-knit", processId: "pr-knit", processCode: "knitting",
    assetCode: "KN-02", name: "Circular Knitter 02", manufacturer: "Mayer & Cie", model: "Relanit 3.2", status: "idle", availabilityPct: 92.4, downtimeMinutes7d: 58,
    temperatureC: 32.1, vibrationMmS: 0.61, speedValue: 0, speedUnit: "RPM", lastHeartbeatAt: "2026-12-31T10:15:00Z",
    sensorTrend: makeTrend(35.2, 1.5, 30),
    maintenanceLogs: [],
    dataStatus: "demo",
  },
  {
    id: "m-dy-01", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-dye", processId: "pr-dye", processCode: "dyeing",
    assetCode: "DY-01", name: "Soft-Flow Vat 01", manufacturer: "Thies", model: "iMaster H2O", status: "running", availabilityPct: 89.2, downtimeMinutes7d: 148,
    temperatureC: 94.6, vibrationMmS: 2.84, speedValue: 260, speedUnit: "m/min", lastHeartbeatAt: "2026-12-31T10:20:00Z",
    sensorTrend: makeTrend(92.0, 2.7, 260, 5),
    maintenanceLogs: [{ id: "ml-7", date: "2026-12-28", type: "corrective", summary: "Steam inlet valve recalibration", technician: "M. Velu", downtimeMinutes: 90 }],
    dataStatus: "demo",
  },
  {
    id: "m-st-01", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-dye", processId: "pr-fin", processCode: "finishing",
    assetCode: "ST-01", name: "Stenter Line 01", manufacturer: "Bruckner", model: "POWER-FRAME", status: "running", availabilityPct: 93.4, downtimeMinutes7d: 88,
    temperatureC: 178.5, vibrationMmS: 2.05, speedValue: 42, speedUnit: "m/min", lastHeartbeatAt: "2026-12-31T10:19:00Z",
    sensorTrend: makeTrend(177.0, 2.0, 42),
    maintenanceLogs: [],
    dataStatus: "demo",
  },
  {
    id: "m-sw-01", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-garm", processId: "pr-garm", processCode: "garment_manufacturing",
    assetCode: "SW-L1", name: "Sewing Line 01", manufacturer: "Juki", model: "Smart-Line 28", status: "running", availabilityPct: 94.9, downtimeMinutes7d: 62,
    temperatureC: 27.8, vibrationMmS: 0.42, speedValue: 185, speedUnit: "pcs/hr", lastHeartbeatAt: "2026-12-31T10:20:00Z",
    sensorTrend: makeTrend(27.5, 0.4, 185),
    maintenanceLogs: [],
    dataStatus: "demo",
  },
  {
    id: "m-pk-01", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-garm", processId: "pr-pack", processCode: "packaging",
    assetCode: "PK-01", name: "Auto-Pack Line 01", manufacturer: "Meridian Pack", model: "AP-200", status: "offline", availabilityPct: 86.0, downtimeMinutes7d: 120,
    temperatureC: 25.0, vibrationMmS: 0.0, speedValue: 0, speedUnit: "ctns/hr", lastHeartbeatAt: "2026-12-31T08:12:00Z",
    sensorTrend: makeTrend(25.0, 0.1, 14),
    maintenanceLogs: [{ id: "ml-8", date: "2026-12-31", type: "inspection", summary: "PLC gateway heartbeat lost; checking switch port", technician: "A. Deepa", downtimeMinutes: 45 }],
    dataStatus: "demo",
  },
];

// Deterministic 14-day production series across factories, processes & shifts
const DATES_14D = [
  "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24",
  "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31",
] as const;

const SHIFTS: readonly ShiftCode[] = ["shift_a", "shift_b", "shift_c"];

function buildProductionSeries(): DemoProductionPoint[] {
  const rows: DemoProductionPoint[] = [];
  DATES_14D.forEach((date, dIdx) => {
    const shortDate = date.slice(5);
    DEMO_PROCESS_INSTANCES.forEach((proc, pIdx) => {
      SHIFTS.forEach((shift, sIdx) => {
        const shiftFactor = shift === "shift_a" ? 1.03 : shift === "shift_b" ? 0.99 : 0.94;
        const cycle = Math.sin((dIdx + pIdx) * 0.7) * 0.04;
        const dipEvent =
          (proc.processCode === "weaving" && dIdx === 12 && shift === "shift_b") ||
          (proc.processCode === "dyeing" && dIdx === 10 && shift === "shift_c");
        const planned = Math.round((proc.plannedOutput / 14 / 3) * (1 + (pIdx % 2 === 0 ? 0.01 : -0.01)));
        const actual = Math.max(
          1,
          Math.round(planned * (proc.actualEfficiencyPct / proc.targetEfficiencyPct) * shiftFactor * (1 + cycle) * (dipEvent ? 0.74 : 1)),
        );
        const eff = Number(Math.min(100, (actual / Math.max(1, planned)) * proc.targetEfficiencyPct).toFixed(1));
        const inspected = Math.max(40, Math.round(planned * 0.4));
        const defectRate = Number(
          Math.max(0.2, proc.defectRatePct + (sIdx === 2 ? 0.35 : 0) + (dipEvent ? 1.4 : 0) + Math.cos(dIdx + pIdx) * 0.28).toFixed(2),
        );
        const defectsCount = Math.round((inspected * defectRate) / 100);
        const downtimeMinutes = Math.max(
          0,
          Math.round((proc.downtimeMinutes / 14 / 3) * (sIdx === 2 ? 1.25 : 0.9) * (dipEvent ? 2.8 : 1)),
        );

        rows.push({
          date,
          label: shortDate,
          factoryId: proc.factoryId,
          departmentId: proc.departmentId,
          processCode: proc.processCode,
          shift,
          plannedUnits: planned,
          actualUnits: actual,
          efficiencyPct: eff,
          defectRatePct: defectRate,
          defectsCount,
          inspectedCount: inspected,
          downtimeMinutes,
          eventNote:
            proc.processCode === "weaving" && dIdx === 12 && shift === "shift_b"
              ? "LM-02 solenoid fault"
              : proc.processCode === "dyeing" && dIdx === 10 && shift === "shift_c"
                ? "Shade re-dye batch #408"
                : undefined,
        });
      });
    });
  });
  return rows;
}

export const DEMO_PRODUCTION_SERIES: readonly DemoProductionPoint[] = buildProductionSeries();

export const DEMO_DEFECT_CATALOG: readonly DemoDefectCatalogItem[] = [
  { id: "def-01", code: "WVG-BRK", name: "Broken Pick / Missing Weft", processCode: "weaving", defaultSeverity: "major", count7d: 48, description: "Discontinuous weft yarn spanning partial or full fabric width." },
  { id: "def-02", code: "WVG-WRP", name: "Warp End Break / Float", processCode: "weaving", defaultSeverity: "major", count7d: 31, description: "Uninterlaced warp yarns floating across weft picks." },
  { id: "def-03", code: "WVG-OIL", name: "Oil Stain / Grease Mark", processCode: "weaving", defaultSeverity: "critical", count7d: 22, description: "Dark lubricant contamination transferring onto grey fabric." },
  { id: "def-04", code: "SPN-SLB", name: "Slub / Thick Place", processCode: "spinning", defaultSeverity: "minor", count7d: 36, description: "Localized yarn mass irregularity exceeding clearing limit." },
  { id: "def-05", code: "KNT-HOL", name: "Pin Hole / Drop Stitch", processCode: "knitting", defaultSeverity: "critical", count7d: 19, description: "Open loop caused by damaged needle latch or tension surge." },
  { id: "def-06", code: "DYE-SHD", name: "Shade Variation (Delta-E > 1.2)", processCode: "dyeing", defaultSeverity: "major", count7d: 14, description: "Colour difference outside buyer tolerance between roll lots." },
  { id: "def-07", code: "GRM-SKP", name: "Skipped Stitch", processCode: "garment_manufacturing", defaultSeverity: "major", count7d: 27, description: "Missed needle-looper interlacing along garment seam." },
];

export const DEMO_VIDEO_JOBS: readonly DemoVideoJob[] = [
  {
    id: "vid-001", fileName: "loom_02_roll_442_shift_b.mp4", factoryId: "fac-cbe-01", factoryName: "Coimbatore Mill Unit 1",
    departmentId: "dept-insp", processCode: "fabric_inspection", processName: "4-Point Fabric Inspection",
    machineId: "m-fi-01", machineCode: "FI-01", batchRef: "ORD-2026-442", shift: "shift_b",
    durationSec: 184, fps: 30, resolution: "1920x1080", sizeMb: 412.6, status: "completed", progressPct: 100,
    framesExtracted: 368, totalFramesTarget: 368, detectionsCount: 5, uploadedAt: "2026-12-31T08:15:00Z", recordedAt: "2026-12-31T07:40:00Z", dataStatus: "demo",
  },
  {
    id: "vid-002", fileName: "loom_01_roll_445_shift_a.mp4", factoryId: "fac-cbe-01", factoryName: "Coimbatore Mill Unit 1",
    departmentId: "dept-weave", processCode: "weaving", processName: "Air-Jet Weaving",
    machineId: "m-lm-01", machineCode: "LM-01", batchRef: "ORD-2026-445", shift: "shift_a",
    durationSec: 240, fps: 30, resolution: "1920x1080", sizeMb: 538.2, status: "running", progressPct: 64,
    framesExtracted: 307, totalFramesTarget: 480, detectionsCount: 2, uploadedAt: "2026-12-31T09:52:00Z", recordedAt: "2026-12-31T09:10:00Z", dataStatus: "demo",
  },
  {
    id: "vid-003", fileName: "knitter_01_jersey_lot_88.mp4", factoryId: "fac-tir-02", factoryName: "Tiruppur Knit & Apparel Unit 2",
    departmentId: "dept-knit", processCode: "knitting", processName: "Circular Knitting",
    machineId: "m-kn-01", machineCode: "KN-01", batchRef: "LOT-K88-12", shift: "shift_a",
    durationSec: 120, fps: 25, resolution: "1280x720", sizeMb: 196.4, status: "queued", progressPct: 0,
    framesExtracted: 0, totalFramesTarget: 240, detectionsCount: 0, uploadedAt: "2026-12-31T10:12:00Z", recordedAt: "2026-12-31T10:00:00Z", dataStatus: "demo",
  },
  {
    id: "vid-004", fileName: "dye_lot_408_shade_check.mov", factoryId: "fac-tir-02", factoryName: "Tiruppur Knit & Apparel Unit 2",
    departmentId: "dept-dye", processCode: "dyeing", processName: "Soft-Flow Dyeing",
    machineId: "m-dy-01", machineCode: "DY-01", batchRef: "DYE-408", shift: "shift_c",
    durationSec: 95, fps: 30, resolution: "1920x1080", sizeMb: 224.0, status: "retry_scheduled", progressPct: 22,
    framesExtracted: 42, totalFramesTarget: 190, detectionsCount: 0, uploadedAt: "2026-12-31T06:44:00Z", recordedAt: "2026-12-31T06:10:00Z", dataStatus: "demo",
  },
];

export const DEMO_AI_DETECTIONS: readonly DemoAiDetection[] = [
  {
    id: "det-101", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-insp", processCode: "fabric_inspection",
    machineId: "m-fi-01", machineCode: "FI-01", videoJobId: "vid-001", videoTimestampSec: 22, frameRef: "frame_000044.jpg",
    predictedLabel: "Broken Pick / Missing Weft", confidence: 0.91, predictedSeverity: "major", modelVersion: "fabric-cv-demo-v0.4",
    bbox: { x: 0.22, y: 0.36, w: 0.42, h: 0.11 }, detectedAt: "2026-12-31T08:21:00Z",
    initialVerificationStatus: "confirmed", initialVerifiedBy: "K. Priya", initialVerifiedLabel: "Broken Pick / Missing Weft",
    initialNotes: "Verified across 1.4m warp zone on Roll 442.", dataStatus: "demo",
  },
  {
    id: "det-102", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-insp", processCode: "fabric_inspection",
    machineId: "m-fi-01", machineCode: "FI-01", videoJobId: "vid-001", videoTimestampSec: 64, frameRef: "frame_000128.jpg",
    predictedLabel: "Oil Stain / Grease Mark", confidence: 0.87, predictedSeverity: "critical", modelVersion: "fabric-cv-demo-v0.4",
    bbox: { x: 0.56, y: 0.24, w: 0.18, h: 0.22 }, detectedAt: "2026-12-31T08:22:00Z",
    initialVerificationStatus: "pending", initialVerifiedBy: null, initialVerifiedLabel: null, initialNotes: null, dataStatus: "demo",
  },
  {
    id: "det-103", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-insp", processCode: "fabric_inspection",
    machineId: "m-fi-01", machineCode: "FI-01", videoJobId: "vid-001", videoTimestampSec: 98, frameRef: "frame_000196.jpg",
    predictedLabel: "Slub / Thick Place", confidence: 0.62, predictedSeverity: "minor", modelVersion: "fabric-cv-demo-v0.4",
    bbox: { x: 0.31, y: 0.58, w: 0.14, h: 0.09 }, detectedAt: "2026-12-31T08:23:00Z",
    initialVerificationStatus: "rejected", initialVerifiedBy: "K. Priya", initialVerifiedLabel: null,
    initialNotes: "Lint shadow artifact under oblique lighting — false positive.", dataStatus: "demo",
  },
  {
    id: "det-104", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-insp", processCode: "fabric_inspection",
    machineId: "m-fi-01", machineCode: "FI-01", videoJobId: "vid-001", videoTimestampSec: 131, frameRef: "frame_000262.jpg",
    predictedLabel: "Warp End Break / Float", confidence: 0.83, predictedSeverity: "major", modelVersion: "fabric-cv-demo-v0.4",
    bbox: { x: 0.44, y: 0.18, w: 0.12, h: 0.46 }, detectedAt: "2026-12-31T08:24:00Z",
    initialVerificationStatus: "pending", initialVerifiedBy: null, initialVerifiedLabel: null, initialNotes: null, dataStatus: "demo",
  },
  {
    id: "det-105", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-insp", processCode: "fabric_inspection",
    machineId: "m-fi-01", machineCode: "FI-01", videoJobId: "vid-001", videoTimestampSec: 162, frameRef: "frame_000324.jpg",
    predictedLabel: "Broken Pick / Missing Weft", confidence: 0.78, predictedSeverity: "major", modelVersion: "fabric-cv-demo-v0.4",
    bbox: { x: 0.14, y: 0.62, w: 0.55, h: 0.08 }, detectedAt: "2026-12-31T08:25:00Z",
    initialVerificationStatus: "needs_review", initialVerifiedBy: null, initialVerifiedLabel: null,
    initialNotes: "Candidate overlap with selvage zone.", dataStatus: "demo",
  },
  {
    id: "det-106", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-weave", processCode: "weaving",
    machineId: "m-lm-01", machineCode: "LM-01", videoJobId: "vid-002", videoTimestampSec: 47, frameRef: "frame_000094.jpg",
    predictedLabel: "Warp End Break / Float", confidence: 0.74, predictedSeverity: "major", modelVersion: "fabric-cv-demo-v0.4",
    bbox: { x: 0.63, y: 0.28, w: 0.09, h: 0.34 }, detectedAt: "2026-12-31T10:03:00Z",
    initialVerificationStatus: "pending", initialVerifiedBy: null, initialVerifiedLabel: null, initialNotes: null, dataStatus: "demo",
  },
  {
    id: "det-107", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01", departmentId: "dept-weave", processCode: "weaving",
    machineId: "m-lm-01", machineCode: "LM-01", videoJobId: "vid-002", videoTimestampSec: 118, frameRef: "frame_000236.jpg",
    predictedLabel: "Oil Stain / Grease Mark", confidence: 0.69, predictedSeverity: "critical", modelVersion: "fabric-cv-demo-v0.4",
    bbox: { x: 0.28, y: 0.42, w: 0.16, h: 0.16 }, detectedAt: "2026-12-31T10:08:00Z",
    initialVerificationStatus: "pending", initialVerifiedBy: null, initialVerifiedLabel: null, initialNotes: null, dataStatus: "demo",
  },
  {
    id: "det-108", organisationId: "org-meridian-demo", factoryId: "fac-tir-02", departmentId: "dept-garm", processCode: "garment_manufacturing",
    machineId: "m-sw-01", machineCode: "SW-L1", videoJobId: null, videoTimestampSec: null, frameRef: "img_seam_0912.jpg",
    predictedLabel: "Skipped Stitch", confidence: 0.85, predictedSeverity: "major", modelVersion: "seam-cv-demo-v0.2",
    bbox: { x: 0.35, y: 0.51, w: 0.24, h: 0.10 }, detectedAt: "2026-12-31T09:12:00Z",
    initialVerificationStatus: "reclassified", initialVerifiedBy: "N. Lakshmi", initialVerifiedLabel: "Loose Tension Seam",
    initialNotes: "Loop formed without skip — adjusted presser foot.", dataStatus: "demo",
  },
];

export const DEMO_ALERTS: readonly DemoAlert[] = [
  {
    id: "al-001", alertCode: "ALT-2026-084", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01",
    departmentId: "dept-weave", processCode: "weaving", machineId: "m-lm-02", machineCode: "LM-02",
    category: "machine", severity: "critical", status: "investigating",
    title: "Air-Jet Loom LM-02 solenoid fault & vibration spike",
    description: "Vibration rose from 3.2 mm/s baseline to 6.42 mm/s before stoppage. Output lost for 145 min during Shift B.",
    sourceSystem: "IIoT Gateway (Demo)", evidenceRef: "sensor_obs:lm-02/vib_spike_20261230",
    owner: "P. Aravind", detectedAt: "2026-12-30T16:40:00Z",
    comments: [
      { id: "c-1", author: "P. Aravind", body: "Isolated weft insertion valve assembly; replacement seal kit requested from stores.", at: "2026-12-30T17:15:00Z" },
      { id: "c-2", author: "S. Muthu", body: "Backup loom LM-01 absorbing urgent ORD-2026-445 picks.", at: "2026-12-31T08:05:00Z" },
    ],
    correctiveAction: "Replace solenoid seal kit, verify air-pressure curve, run 2-hour stabilization test.",
    dataStatus: "demo",
  },
  {
    id: "al-002", alertCode: "ALT-2026-083", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01",
    departmentId: "dept-insp", processCode: "fabric_inspection", machineId: "m-fi-01", machineCode: "FI-01",
    category: "quality", severity: "high", status: "assigned",
    title: "Unverified candidate oil stain cluster on Roll 442",
    description: "Demo vision run flagged an oil stain (0.87 confidence) at 01:04 on vid-001. Awaiting human QA sign-off.",
    sourceSystem: "Video Inspection (Demo)", evidenceRef: "vid-001@64s (frame_000128.jpg)",
    owner: "K. Priya", detectedAt: "2026-12-31T08:22:00Z",
    comments: [],
    correctiveAction: "Verify candidate frame and inspect upstream guide rollers on LM-02.",
    dataStatus: "demo",
  },
  {
    id: "al-003", alertCode: "ALT-2026-082", organisationId: "org-meridian-demo", factoryId: "fac-cbe-01",
    departmentId: "dept-spin", processCode: "spinning", machineId: "m-ri-02", machineCode: "RI-02",
    category: "sensor", severity: "high", status: "detected",
    title: "Ring Frame RI-02 bearing temperature drifting +7.4°C above baseline",
    description: "Temperature reached 51.6°C with vibration at 4.35 mm/s across the last 4 hours.",
    sourceSystem: "Sensor Monitor (Demo)", evidenceRef: "sensor_obs:ri-02/temp_drift_20261231",
    owner: null, detectedAt: "2026-12-31T09:15:00Z",
    comments: [],
    correctiveAction: "Schedule thermal scan and draft-gear bearing grease check.",
    dataStatus: "demo",
  },
  {
    id: "al-004", alertCode: "ALT-2026-081", organisationId: "org-meridian-demo", factoryId: "fac-tir-02",
    departmentId: "dept-dye", processCode: "dyeing", machineId: "m-dy-01", machineCode: "DY-01",
    category: "production", severity: "medium", status: "reviewed",
    title: "Soft-Flow Dyeing right-first-time dropped to 85.4%",
    description: "Batch DYE-408 triggered re-dye due to shade variance (Delta-E 1.6 > 1.2 tolerance).",
    sourceSystem: "Batch Tracker (Demo)", evidenceRef: "dye_batch:DYE-408",
    owner: "M. Velu", detectedAt: "2026-12-30T22:18:00Z",
    comments: [{ id: "c-3", author: "M. Velu", body: "Checking steam inlet pressure stability log prior to dye addition.", at: "2026-12-31T07:40:00Z" }],
    correctiveAction: "Re-calibrate steam inlet valve PID loop and verify dosing recipe.",
    dataStatus: "demo",
  },
  {
    id: "al-005", alertCode: "ALT-2026-080", organisationId: "org-meridian-demo", factoryId: "fac-tir-02",
    departmentId: "dept-garm", processCode: "packaging", machineId: "m-pk-01", machineCode: "PK-01",
    category: "machine", severity: "medium", status: "assigned",
    title: "Auto-Pack Line PK-01 telemetry offline",
    description: "No heartbeat received since 08:12 UTC. Check network switch port and power.",
    sourceSystem: "Heartbeat Monitor (Demo)", evidenceRef: "machine:m-pk-01",
    owner: "A. Deepa", detectedAt: "2026-12-31T08:25:00Z",
    comments: [],
    correctiveAction: "Inspect Ethernet transceiver on panel box B.",
    dataStatus: "demo",
  },
  {
    id: "al-006", alertCode: "ALT-2026-079", organisationId: "org-meridian-demo", factoryId: "fac-tir-02",
    departmentId: "dept-garm", processCode: "garment_manufacturing", machineId: "m-sw-01", machineCode: "SW-L1",
    category: "quality", severity: "low", status: "resolved",
    title: "Sewing Line SW-L1 minor seam tension drift",
    description: "Two garments reclassified from skipped stitch to loose tension seam during QA audit.",
    sourceSystem: "Quality Audit (Demo)", evidenceRef: "det-108",
    owner: "N. Lakshmi", detectedAt: "2026-12-30T11:30:00Z",
    comments: [],
    correctiveAction: "Presser-foot tension reset and operator briefed.",
    dataStatus: "demo",
  },
];

export const DEMO_PREDICTIVE_ASSESSMENTS: readonly DemoPredictiveAssessment[] = [
  {
    id: "pred-01", machineId: "m-ri-02", machineCode: "RI-02", factoryId: "fac-cbe-01", departmentId: "dept-spin", processCode: "spinning",
    condition: "Draft-gear bearing wear signature (Demo — Unvalidated)", riskScore: 0.78, confidence: 0.64, estimatedRulHours: 140,
    modelVersion: "anomaly-demo-v0.1 (unvalidated)",
    evidence: "4-hour upward trend in RMS vibration (2.4 → 4.35 mm/s) paired with +7.4°C housing delta.",
    limitations: "DEMO ONLY — synthetic example. Not backed by a validated site-specific failure dataset or production RUL model.",
    recommendedInvestigation: "Perform handheld spectrum vibration check and acoustic inspection on next shift stop.",
    assessedAt: "2026-12-31T09:30:00Z", dataStatus: "demo",
  },
  {
    id: "pred-02", machineId: "m-lm-02", machineCode: "LM-02", factoryId: "fac-cbe-01", departmentId: "dept-weave", processCode: "weaving",
    condition: "Repeated weft-insertion valve fault risk (Demo — Unvalidated)", riskScore: 0.86, confidence: 0.71, estimatedRulHours: null,
    modelVersion: "anomaly-demo-v0.1 (unvalidated)",
    evidence: "Preceding fault event accompanied by 2x pressure variance and temperature excursion to 56.8°C.",
    limitations: "DEMO ONLY — RUL omitted because insufficient run-to-failure history exists for this asset class.",
    recommendedInvestigation: "Verify seal kit replacement and inspect compressor moisture trap.",
    assessedAt: "2026-12-31T08:45:00Z", dataStatus: "demo",
  },
  {
    id: "pred-03", machineId: "m-dy-01", machineCode: "DY-01", factoryId: "fac-tir-02", departmentId: "dept-dye", processCode: "dyeing",
    condition: "Thermal overshoot risk during ramp phase (Demo — Unvalidated)", riskScore: 0.59, confidence: 0.58, estimatedRulHours: null,
    modelVersion: "anomaly-demo-v0.1 (unvalidated)",
    evidence: "Two consecutive cycles exceeded target 92°C curve by +2.6°C during dye fixation.",
    limitations: "DEMO ONLY — relies on simulated batch curves; validate against calibrated PLC historian before operational action.",
    recommendedInvestigation: "Audit steam control valve hysteresis and probe calibration certificate.",
    assessedAt: "2026-12-31T07:50:00Z", dataStatus: "demo",
  },
];

export const DEMO_ACTIVITY_FEED: readonly DemoActivityItem[] = [
  { id: "act-1", factoryId: "fac-cbe-01", departmentId: "dept-weave", processCode: "weaving", kind: "video", title: "Video job vid-002 reached 64% frame extraction", detail: "LM-01 · 307/480 frames (Demo pipeline simulation)", timestamp: "2026-12-31T10:18:00Z", actor: "Worker Simulator (Demo)", dataStatus: "demo" },
  { id: "act-2", factoryId: "fac-cbe-01", departmentId: "dept-spin", processCode: "spinning", kind: "alert", title: "Alert ALT-2026-082 detected on RI-02", detail: "Temperature drift +7.4°C above baseline", timestamp: "2026-12-31T09:15:00Z", actor: "Sensor Monitor (Demo)", dataStatus: "demo" },
  { id: "act-3", factoryId: "fac-tir-02", departmentId: "dept-garm", processCode: "garment_manufacturing", kind: "quality", title: "Detection det-108 reclassified by N. Lakshmi", detail: "Skipped Stitch → Loose Tension Seam", timestamp: "2026-12-31T09:12:00Z", actor: "N. Lakshmi", dataStatus: "demo" },
  { id: "act-4", factoryId: "fac-cbe-01", departmentId: "dept-insp", processCode: "fabric_inspection", kind: "quality", title: "Detection det-101 confirmed on Roll 442", detail: "Broken Pick / Missing Weft (vid-001 @ 00:22)", timestamp: "2026-12-31T08:40:00Z", actor: "K. Priya", dataStatus: "demo" },
  { id: "act-5", factoryId: "fac-cbe-01", departmentId: "dept-weave", processCode: "weaving", kind: "machine", title: "Scheduled beam change started on LM-03", detail: "Assigned to S. Muthu · est. 80 min", timestamp: "2026-12-31T08:30:00Z", actor: "S. Muthu", dataStatus: "demo" },
  { id: "act-6", factoryId: "fac-tir-02", departmentId: "dept-dye", processCode: "dyeing", kind: "production", title: "Batch DYE-408 flagged for shade re-check", detail: "Delta-E 1.6 vs 1.2 limit", timestamp: "2026-12-31T07:40:00Z", actor: "M. Velu", dataStatus: "demo" },
];

export const DEMO_MODELS: readonly DemoModelItem[] = [
  { id: "mod-1", name: "Fabric Defect Detector", taskType: "defect_detection", processCode: "fabric_inspection", version: "fabric-cv-demo-v0.4", provider: "Replaceable HTTP CV Worker", deploymentStatus: "evaluating", precision: null, recall: null, limitations: "Evaluation metrics pending curated ground-truth test set.", updatedAt: "2026-12-29T14:00:00Z" },
  { id: "mod-2", name: "Garment Seam Inspector", taskType: "defect_classification", processCode: "garment_manufacturing", version: "seam-cv-demo-v0.2", provider: "Replaceable HTTP CV Worker", deploymentStatus: "draft", precision: null, recall: null, limitations: "Not approved for production inference.", updatedAt: "2026-12-27T11:30:00Z" },
  { id: "mod-3", name: "Loom/Frame Vibration Anomaly", taskType: "anomaly_detection", processCode: "spinning", version: "anomaly-demo-v0.1", provider: "External ML Service (Planned)", deploymentStatus: "draft", precision: null, recall: null, limitations: "Requires >= 90 days verified sensor baseline per machine family.", updatedAt: "2026-12-24T09:10:00Z" },
];

export const DEMO_DATASETS: readonly DemoDatasetItem[] = [
  { id: "ds-1", name: "Woven Grey Fabric Defects", version: "v0.3-draft", processCode: "fabric_inspection", itemCount: 1240, annotationStatus: "in_progress", verificationStatus: "partial", updatedAt: "2026-12-30T16:00:00Z" },
  { id: "ds-2", name: "Circular Knit Hole Samples", version: "v0.1-draft", processCode: "knitting", itemCount: 410, annotationStatus: "draft", verificationStatus: "unverified", updatedAt: "2026-12-26T10:20:00Z" },
  { id: "ds-3", name: "Garment Seam Stitching QA", version: "v0.2-draft", processCode: "garment_manufacturing", itemCount: 680, annotationStatus: "reviewed", verificationStatus: "partial", updatedAt: "2026-12-28T13:15:00Z" },
];

/**
 * HONEST INTEGRATION STATUSES:
 * Never mark any external system "connected" until actually configured and verified!
 */
export const DEMO_INTEGRATIONS: readonly DemoIntegrationItem[] = [
  { id: "int-1", name: "Supabase PostgreSQL & Auth", type: "External API", provider: "Supabase (Hosted)", status: "not_configured", scope: "All Organisations", lastVerifiedAt: null, lastSyncAt: null, note: "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local to connect." },
  { id: "int-2", name: "Private Media Storage", type: "External API", provider: "Supabase Storage", status: "not_configured", scope: "All Factories", lastVerifiedAt: null, lastSyncAt: null, note: "Requires Supabase project & migrations 001–005 applied." },
  { id: "int-3", name: "ERP Production Order Sync", type: "ERP", provider: "SAP / Custom ERP", status: "not_configured", scope: "Meridian Textile Group", lastVerifiedAt: null, lastSyncAt: null, note: "Pending API credentials and field mapping specification." },
  { id: "int-4", name: "MES Shift Output Connector", type: "MES", provider: "Plant MES", status: "not_configured", scope: "Coimbatore Mill Unit 1", lastVerifiedAt: null, lastSyncAt: null, note: "No live MES webhook configured." },
  { id: "int-5", name: "IIoT Sensor Gateway", type: "IIoT", provider: "MQTT / OPC-UA Bridge", status: "pending_verification", scope: "Weaving & Spinning", lastVerifiedAt: null, lastSyncAt: null, note: "Topic schema drafted; broker endpoint and TLS certs pending provisioning." },
  { id: "int-6", name: "Line-Scan Camera Rig", type: "Camera", provider: "Industrial GigE Camera", status: "not_configured", scope: "Inspection Table FI-01", lastVerifiedAt: null, lastSyncAt: null, note: "Upload flow uses private Storage signed URLs; direct stream bridge planned." },
  { id: "int-7", name: "Async FFmpeg Media Worker", type: "External API", provider: "Provider-Independent Container", status: "not_configured", scope: "Video Intelligence", lastVerifiedAt: null, lastSyncAt: null, note: "Deploy outside Edge Functions; configure WORKER_DISPATCH_URL & HMAC secret." },
];

export const DEMO_USERS: readonly DemoUserItem[] = [
  { id: "u-1", fullName: "A. Raghavan", email: "raghavan@example.invalid", role: "factory_owner", scope: "Organisation (All Factories)", status: "active", lastActiveAt: "2026-12-31T09:45:00Z" },
  { id: "u-2", fullName: "S. Muthu", email: "muthu@example.invalid", role: "plant_head", scope: "Coimbatore Mill Unit 1", status: "active", lastActiveAt: "2026-12-31T10:05:00Z" },
  { id: "u-3", fullName: "K. Priya", email: "priya@example.invalid", role: "quality_manager", scope: "Coimbatore Mill Unit 1", status: "active", lastActiveAt: "2026-12-31T10:12:00Z" },
  { id: "u-4", fullName: "M. Velu", email: "velu@example.invalid", role: "production_manager", scope: "Tiruppur Knit & Apparel Unit 2", status: "active", lastActiveAt: "2026-12-31T09:20:00Z" },
  { id: "u-5", fullName: "P. Aravind", email: "aravind@example.invalid", role: "maintenance_engineer", scope: "Coimbatore Mill Unit 1", status: "active", lastActiveAt: "2026-12-31T09:58:00Z" },
  { id: "u-6", fullName: "V. Nandhini", email: "nandhini@example.invalid", role: "ai_system_admin", scope: "Organisation (Platform)", status: "active", lastActiveAt: "2026-12-31T10:19:00Z" },
  { id: "u-7", fullName: "N. Lakshmi", email: "lakshmi@example.invalid", role: "operator_inspector", scope: "Tiruppur Knit & Apparel Unit 2", status: "invited", lastActiveAt: "2026-12-30T18:00:00Z" },
];

export const DEMO_AUDIT_LOGS: readonly DemoAuditLogItem[] = [
  { id: "aud-1", occurredAt: "2026-12-31T09:12:00Z", actor: "N. Lakshmi", role: "operator_inspector", action: "verification.created", entity: "det-108", summary: "Reclassified candidate detection as Loose Tension Seam (Demo log)." },
  { id: "aud-2", occurredAt: "2026-12-31T08:40:00Z", actor: "K. Priya", role: "quality_manager", action: "verification.created", entity: "det-101", summary: "Confirmed Broken Pick defect on Roll 442 (Demo log)." },
  { id: "aud-3", occurredAt: "2026-12-30T17:15:00Z", actor: "P. Aravind", role: "maintenance_engineer", action: "alert.updated", entity: "ALT-2026-084", summary: "Transitioned alert status Assigned → Investigating (Demo log)." },
  { id: "aud-4", occurredAt: "2026-12-29T14:00:00Z", actor: "V. Nandhini", role: "ai_system_admin", action: "model.status_changed", entity: "fabric-cv-demo-v0.4", summary: "Marked model version as evaluating (not production validated)." },
];
