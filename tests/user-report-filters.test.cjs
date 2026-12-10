const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const output = ts.transpileModule(fs.readFileSync("src/lib/userReportFilters.ts", "utf8"), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const exportsObject={}; vm.runInNewContext(output,{exports:exportsObject});
const filters={search:"  person@example.com  ",state:"restricted",activityKind:"trade",activeSince:"2026-12-09T18:30:00.000Z",activeUntil:"2026-12-10T18:30:00.000Z"};
test("all-users exports do not accidentally retain current filters",()=>{
 assert.deepEqual({...exportsObject.reportParameters({scope:"all",...filters})},{});
});
test("filtered exports retain the same period and action as the directory",()=>{
 assert.deepEqual({...exportsObject.reportParameters({scope:"filtered",...filters})},{search:"person@example.com",state:"restricted",activity_kind:"trade",active_since:filters.activeSince,active_until:filters.activeUntil});
});
