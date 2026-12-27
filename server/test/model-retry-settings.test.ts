import { describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fauxAssistantMessage, fauxText } from "@earendil-works/pi-ai";
import { makeHob, waitFor } from "./helpers.ts";
import { SettingsStore } from "../src/settings.ts";
import { userDb } from "../src/db.ts";

const failed503 = () => fauxAssistantMessage("", { stopReason: "error", errorMessage: "upstream API error (503): Service Unavailable" });

describe("模型错误重试设置", () => {
  it("fills defaults when an old settings file has no retry fields", () => {
    const home = mkdtempSync(join(tmpdir(), "hob-old-settings-"));
    try {
      userDb(home).write("system/settings.json", { revision: 1, settings: { models: { roster: [], conversation: { ref: "", thinking: "low" }, work: { ref: "", thinking: "high" } } } });
      const store = new SettingsStore(home);
      expect(store.settings.models.retry).toEqual({ maxRetries: 5, maxAgentDelayMs: 30_000 });
    } finally { rmSync(home, { recursive: true, force: true }); }
  });
  it("uses five retries and a 30-second per-retry cap by default", () => {
    const hob = makeHob();
    try {
      expect(hob.runtime.settings.settings.models.retry).toEqual({ maxRetries: 5, maxAgentDelayMs: 30_000 });
    } finally { hob.close(); }
  });


  it("shows a sanitized retry reason and progress, and removes the activity after settling", async () => {
    const hob = makeHob({}, { retry: { maxRetries: 2, baseDelayMs: 1 } });
    const activities: string[] = [];
    const off = hob.runtime.bus.subscribe((event) => {
      if (event.type === "router-activity" && event.activity) activities.push(event.activity.label);
    });
    try {
      hob.faux.setResponses([failed503(), failed503(), fauxAssistantMessage("完成")]);
      await hob.runtime.router.send("hob", { text: "查一下状态" });
      await waitFor(() => activities.some((label) => label.includes("1 秒后重试（第 2 次）") && label.includes("模型服务返回 503")));
      await waitFor(() => activities.some((label, index) => index > activities.findIndex((item) => item.includes("1 秒后重试（第 2 次）")) && label === "正在思考…"));
      await hob.runtime.router.waitIdle("hob");
      expect(hob.runtime.router.summary(hob.runtime.store.assistant("hob")!).activity).toBeNull();
    } finally { off(); hob.close(); }
  });

  it("publishes retrying on jobs and clears it when the next request starts", async () => {
    const hob = makeHob({}, { retry: { maxRetries: 1, baseDelayMs: 20 } });
    try {
      hob.faux.setResponses([failed503(), fauxAssistantMessage("继续处理")]);
      const job = await hob.runtime.jobs.start("hob", { title: "查一下状态", instruction: "查一下状态" });
      await waitFor(() => Boolean(hob.runtime.store.job(job.id)?.retrying));
      expect(hob.runtime.store.job(job.id)?.retrying).toBe("1 秒后重试（第 2 次）· 模型服务返回 503");
      await waitFor(() => hob.faux.state.callCount >= 2 && !hob.runtime.store.job(job.id)?.retrying);
      await hob.runtime.jobs.stop(job.id);
    } finally { hob.close(); }
  });
  it("stops an in-progress retry sleep", async () => {
    const hob = makeHob({}, { retry: { maxRetries: 3, baseDelayMs: 100 } });
    try {
      hob.faux.setResponses([failed503(), fauxAssistantMessage("不应发送")]);
      await hob.runtime.router.send("hob", { text: "开始" });
      await waitFor(() => Boolean(hob.runtime.router.summary(hob.runtime.store.assistant("hob")!).activity?.label.includes("重试")));
      await hob.runtime.router.stop("hob");
      await hob.runtime.router.waitIdle("hob");
      expect(hob.faux.state.callCount).toBe(1);
    } finally { hob.close(); }
  });

  it("reads changed retry settings in an already-open session", async () => {
    const hob = makeHob({}, { retry: null, settings: { models: { retry: { maxRetries: 0, maxAgentDelayMs: 10_000 } } } });
    try {
      hob.faux.setResponses([failed503()]);
      await hob.runtime.router.send("hob", { text: "第一次" });
      await waitFor(() => hob.runtime.router.items("hob").items.some((item) => item.kind === "note"));

      const revision = hob.runtime.settings.get().revision;
      hob.runtime.settings.patch(revision, { models: { retry: { maxRetries: 3, maxAgentDelayMs: 10_000 } } });
      const settings = hob.runtime.settings;
      hob.runtime.pi.retrySettings = () => ({ maxRetries: settings.settings.models.retry?.maxRetries ?? 0, maxAgentDelayMs: 1, baseDelayMs: 1 });
      hob.faux.setResponses([failed503(), fauxAssistantMessage([fauxText("重试成功")])]);
      await hob.runtime.router.send("hob", { text: "第二次" });
      await hob.runtime.router.waitIdle("hob");
      expect(hob.faux.state.callCount).toBe(3);
      expect(hob.runtime.router.items("hob").items.some((item) => item.kind === "assistant" && item.text.includes("重试成功"))).toBe(true);
    } finally { hob.close(); }
  });
});
