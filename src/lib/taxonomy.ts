/**
 * Configurable 18-domain textile manufacturing taxonomy.
 * Mirrors public.process_catalog in supabase/seed.sql.
 * Factories enable only the processes relevant to their operations.
 */

export interface ProcessCatalogItem {
  code: string;
  name: string;
  stageGroup: string;
  order: number;
  primaryUnit: string;
  keyMetrics: readonly string[];
}

export const TEXTILE_PROCESS_CATALOG: readonly ProcessCatalogItem[] = [
  { code: "raw_material_fibre", name: "Raw Material & Fibre Processing", stageGroup: "Fibre Preparation", order: 1, primaryUnit: "kg", keyMetrics: ["Bale consumption (kg)", "Moisture (%)", "Trash content (%)"] },
  { code: "blowroom", name: "Blowroom", stageGroup: "Spinning Preparation", order: 2, primaryUnit: "kg", keyMetrics: ["Throughput (kg/hr)", "Cleaning efficiency (%)", "Waste (%)"] },
  { code: "carding", name: "Carding", stageGroup: "Spinning Preparation", order: 3, primaryUnit: "kg", keyMetrics: ["Sliver output (kg)", "Neps count", "Card waste (%)"] },
  { code: "drawing", name: "Drawing", stageGroup: "Spinning Preparation", order: 4, primaryUnit: "m", keyMetrics: ["Delivery speed (m/min)", "CV (%)", "Efficiency (%)"] },
  { code: "combing", name: "Combing", stageGroup: "Spinning Preparation", order: 5, primaryUnit: "kg", keyMetrics: ["Noil (%)", "Output (kg/hr)", "Stoppages"] },
  { code: "roving", name: "Roving", stageGroup: "Spinning Preparation", order: 6, primaryUnit: "kg", keyMetrics: ["Spindle efficiency (%)", "Break rate", "Output (kg)"] },
  { code: "spinning", name: "Spinning", stageGroup: "Yarn Formation", order: 7, primaryUnit: "kg", keyMetrics: ["Grams/spindle/shift", "End breaks / 1000 SH", "Yarn count (Ne)"] },
  { code: "winding", name: "Winding", stageGroup: "Yarn Preparation", order: 8, primaryUnit: "kg", keyMetrics: ["Drum efficiency (%)", "Cuts / 100 km", "Output (kg)"] },
  { code: "warping", name: "Warping", stageGroup: "Fabric Preparation", order: 9, primaryUnit: "m", keyMetrics: ["Warp breaks / 1M m", "Beam output (m)", "Efficiency (%)"] },
  { code: "sizing", name: "Sizing", stageGroup: "Fabric Preparation", order: 10, primaryUnit: "m", keyMetrics: ["Size pickup (%)", "Moisture (%)", "Output (m)"] },
  { code: "weaving", name: "Weaving", stageGroup: "Fabric Formation", order: 11, primaryUnit: "m", keyMetrics: ["Loom efficiency (%)", "Picks/min", "Warp/weft stops"] },
  { code: "knitting", name: "Knitting", stageGroup: "Fabric Formation", order: 12, primaryUnit: "kg", keyMetrics: ["Courses/cm", "Machine efficiency (%)", "Needle breaks"] },
  { code: "dyeing", name: "Dyeing", stageGroup: "Wet Processing", order: 13, primaryUnit: "kg", keyMetrics: ["Right-first-time (%)", "Liquor ratio", "Cycle time (min)", "Delta-E"] },
  { code: "processing", name: "Processing", stageGroup: "Wet Processing", order: 14, primaryUnit: "m", keyMetrics: ["Throughput (m/hr)", "Chemical consumption", "Rework (%)"] },
  { code: "finishing", name: "Finishing", stageGroup: "Wet Processing", order: 15, primaryUnit: "m", keyMetrics: ["GSM variance", "Shrinkage (%)", "Width tolerance (mm)"] },
  { code: "garment_manufacturing", name: "Garment Manufacturing", stageGroup: "Apparel", order: 16, primaryUnit: "pcs", keyMetrics: ["Line efficiency (%)", "SAM produced", "DHU (%)", "WIP (pcs)"] },
  { code: "fabric_inspection", name: "Fabric Inspection", stageGroup: "Quality", order: 17, primaryUnit: "m", keyMetrics: ["Points / 100 sq yd", "Inspected meters", "Verified defects"] },
  { code: "packaging", name: "Packaging", stageGroup: "Dispatch", order: 18, primaryUnit: "cartons", keyMetrics: ["Packed units", "Dispatch accuracy (%)", "Repack rate (%)"] },
];
