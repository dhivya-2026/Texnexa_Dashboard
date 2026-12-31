import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mediaUploadInitSchema, workerCallbackSchema } from "../src/lib/contracts/worker.ts";
import { DEMO_INTEGRATIONS } from "../src/lib/demo/dataset.ts";
import { computeControlTowerSummary, getFilteredMachines } from "../src/lib/demo/selectors.ts";
import { ALL_ROLES, hasPermission } from "../src/lib/rbac.ts";
import { TEXTILE_PROCESS_CATALOG } from "../src/lib/taxonomy.ts";
import { sanitizeRelativeRedirect } from "../src/lib/utils.ts";
import { buildTenantObjectPath } from "../src/server/adapters/storage.ts";

describe("RBAC permissions", () => {
  it("defines all 7 required industrial roles", () => {
    assert.equal(ALL_ROLES.length, 7);
  });

  it("restricts data_ai:manage to ai_system_admin only", () => {
    assert.equal(hasPermission("ai_system_admin", "data_ai:manage"), true);
    assert.equal(hasPermission("operator_inspector", "data_ai:manage"), false);
    assert.equal(hasPermission("quality_manager", "data_ai:manage"), false);
    assert.equal(hasPermission("maintenance_engineer", "data_ai:manage"), false);
    assert.equal(hasPermission("factory_owner", "data_ai:manage"), false);
  });

  it("allows operators to upload video and verify detections but not administer platform", () => {
    assert.equal(hasPermission("operator_inspector", "video:upload"), true);
    assert.equal(hasPermission("operator_inspector", "quality:verify"), true);
    assert.equal(hasPermission("operator_inspector", "admin:manage"), false);
  });
});

describe("Security utilities", () => {
  it("blocks open redirects in sanitizeRelativeRedirect", () => {
    assert.equal(sanitizeRelativeRedirect("/quality/video?tab=upload"), "/quality/video?tab=upload");
    assert.equal(sanitizeRelativeRedirect("https://evil.example/phish"), "/overview");
    assert.equal(sanitizeRelativeRedirect("//evil.example/phish"), "/overview");
    assert.equal(sanitizeRelativeRedirect("/\\evil"), "/overview");
    assert.equal(sanitizeRelativeRedirect(null), "/overview");
  });

  it("enforces UUID tenant path prefixing and blocks traversal in buildTenantObjectPath", () => {
    const orgId = "11111111-1111-4111-8111-111111111111";
    const facId = "22222222-2222-4222-8222-222222222222";
    const resId = "33333333-3333-4333-8333-333333333333";

    const path = buildTenantObjectPath({
      organisationId: orgId,
      factoryId: facId,
      resourceId: resId,
      filename: "../../roll 442.mp4",
      subfolder: "frames",
    });
    assert.equal(path, `${orgId}/${facId}/${resId}/frames/roll_442.mp4`);

    assert.throws(() =>
      buildTenantObjectPath({
        organisationId: "not-a-uuid",
        factoryId: facId,
        resourceId: resId,
        filename: "clip.mp4",
      }),
    );
  });
});

describe("Textile taxonomy & Demo dataset honesty", () => {
  it("includes all 18 configurable textile manufacturing domains", () => {
    assert.equal(TEXTILE_PROCESS_CATALOG.length, 18);
  });

  it("never falsely marks unconfigured integrations as connected", () => {
    for (const item of DEMO_INTEGRATIONS) {
      assert.notEqual(item.status, "connected");
    }
  });

  it("filters control tower metrics accurately by factory and shift", () => {
    const allSummary = computeControlTowerSummary({
      organisationId: "all",
      factoryId: "all",
      departmentId: "all",
      processCode: "all",
      machineOrLineId: "all",
      dateRange: "7d",
      shift: "all",
    });
    const cbeSummary = computeControlTowerSummary({
      organisationId: "all",
      factoryId: "fac-cbe-01",
      departmentId: "all",
      processCode: "all",
      machineOrLineId: "all",
      dateRange: "7d",
      shift: "shift_a",
    });
    assert.ok(allSummary.totalActualUnits > cbeSummary.totalActualUnits);
    assert.equal(cbeSummary.shiftComparison.length, 1);
    assert.equal(
      getFilteredMachines({
        organisationId: "all",
        factoryId: "fac-tir-02",
        departmentId: "all",
        processCode: "all",
        machineOrLineId: "all",
        dateRange: "7d",
        shift: "all",
      }).every((m) => m.factoryId === "fac-tir-02"),
      true,
    );
  });
});

describe("Zod contracts", () => {
  it("validates mediaUploadInitSchema and rejects oversized videos", () => {
    const ok = mediaUploadInitSchema.safeParse({
      organisationId: "org-1",
      factoryId: "fac-1",
      kind: "video",
      fileName: "roll_1.mp4",
      mimeType: "video/mp4",
      fileSizeBytes: 50_000_000,
    });
    assert.equal(ok.success, true);

    const tooLarge = mediaUploadInitSchema.safeParse({
      organisationId: "org-1",
      factoryId: "fac-1",
      kind: "video",
      fileName: "huge.mp4",
      mimeType: "video/mp4",
      fileSizeBytes: 9_999_999_999,
    });
    assert.equal(tooLarge.success, false);
  });

  it("validates workerCallbackSchema confidence bounds", () => {
    const valid = workerCallbackSchema.safeParse({
      idempotencyKey: "idem-job-12345",
      jobId: "job-1",
      workerId: "worker-a",
      status: "completed",
      progressPct: 100,
      detections: [
        {
          frameIndex: 10,
          videoTimestampMs: 4000,
          predictedLabel: "Oil Stain",
          confidence: 0.87,
        },
      ],
    });
    assert.equal(valid.success, true);

    const invalidConf = workerCallbackSchema.safeParse({
      idempotencyKey: "idem-job-12345",
      jobId: "job-1",
      workerId: "worker-a",
      status: "completed",
      progressPct: 100,
      detections: [
        {
          frameIndex: 10,
          predictedLabel: "Oil Stain",
          confidence: 1.5,
        },
      ],
    });
    assert.equal(invalidConf.success, false);
  });
});
