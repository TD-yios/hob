// 灵感在首页那一节和「发现」页里的卡片长什么样。
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { AssistantSummary, Idea } from "../../../shared/types.ts";

vi.mock("../store.ts", () => ({
  chatIdea: vi.fn(), dismissIdea: vi.fn(), openIdeas: vi.fn(), startIdea: vi.fn(),
}));
vi.mock("../sprites.tsx", () => ({ Avatar: () => <span className="avatar" /> }));
// 「…」里有哪几项直接摊开来看
vi.mock("./CardMore.tsx", () => ({ CardMore: ({ items }: { items: { label: string }[] }) => <span>{items.map((item) => item.label).join(" ")}</span>, onCard: () => () => undefined }));
vi.mock("./HomeBits.tsx", () => ({ HomeSec: ({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) => <section><h2>{title}{aside}</h2>{children}</section> }));

import { HomeIdeas, IdeaCards } from "./Ideas.tsx";

const idea = (id: string, extra: Partial<Idea> = {}): Idea => ({ id, assistantId: "hob", at: "2026-12-03T02:00:00.000Z", text: `想法 ${id}`, action: "来吧", say: "来吧。", ...extra });

describe("首页的灵感", () => {
  it("一条都没有时整节不出现", () => {
    expect(renderToStaticMarkup(<HomeIdeas ideas={[]} assistants={[]} max={4} />)).toBe("");
  });

  it("只放最新几条，只有那句话，带「全部」", () => {
    const html = renderToStaticMarkup(<HomeIdeas ideas={[idea("1", { why: "因为甲" }), idea("2"), idea("3")]} assistants={[]} max={2} />);
    expect(html).toContain("想法 1");
    expect(html).toContain("想法 2");
    expect(html).not.toContain("想法 3");
    expect(html).not.toContain("因为甲");
    expect(html).not.toContain("来吧");
    expect(html).toContain("全部");
  });
});

describe("「发现」里的灵感", () => {
  it("一张卡：名字、那句话、来由、一个动作，聊聊和不需要收在「…」里", () => {
    const html = renderToStaticMarkup(<IdeaCards ideas={[idea("1", { why: "因为甲" })]} assistants={[{ id: "hob", name: "Hob", sprite: "hob" } as AssistantSummary]} focused={null} />);
    for (const piece of ["Hob", "想法 1", "因为甲", "来吧", "聊聊 不需要"]) expect(html).toContain(piece);
    expect(html.match(/<button/g)).toHaveLength(1);
  });
});
