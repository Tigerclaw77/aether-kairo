import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { StructuredChangeApplier } from "../src/change-applier.mjs";

test("structured applier performs an exact, allowed frontend replacement", async () => {
  const targetPath = await mkdtemp(path.join(os.tmpdir(), "visual-director-apply-"));
  try {
    await writeFile(path.join(targetPath, "styles.css"), ".hero { width: 120vw; }\n", "utf8");
    const result = await new StructuredChangeApplier().apply({
      targetPath,
      edits: [{
        kind: "replace_text",
        file: "styles.css",
        expected: "width: 120vw",
        replacement: "width: 100%",
        rationale: "Remove overflow"
      }],
      policy: { allowedPaths: ["styles.css"], maxFilesPerPass: 1 }
    });
    assert.deepEqual(result.changedFiles, ["styles.css"]);
    assert.match(await readFile(path.join(targetPath, "styles.css"), "utf8"), /width: 100%/);
  } finally {
    await rm(targetPath, { recursive: true, force: true });
  }
});

test("structured applier rejects sensitive paths and leaves files unchanged", async () => {
  const targetPath = await mkdtemp(path.join(os.tmpdir(), "visual-director-apply-"));
  try {
    const sensitiveDirectory = path.join(targetPath, "app", "api", "payment");
    await mkdir(sensitiveDirectory, { recursive: true });
    const filePath = path.join(sensitiveDirectory, "page.tsx");
    await writeFile(filePath, "export default function Page() { return <div>Pay</div>; }\n", "utf8");
    const original = await readFile(filePath, "utf8");
    const result = await new StructuredChangeApplier().apply({
      targetPath,
      edits: [{
        kind: "replace_text",
        file: "app/api/payment/page.tsx",
        expected: "Pay",
        replacement: "Checkout"
      }],
      policy: { allowedPaths: [], maxFilesPerPass: 2 }
    });
    assert.equal(result.applied.length, 0);
    assert.match(result.rejected[0].reason, /sensitive|out-of-scope/);
    assert.equal(await readFile(filePath, "utf8"), original);
  } finally {
    await rm(targetPath, { recursive: true, force: true });
  }
});
