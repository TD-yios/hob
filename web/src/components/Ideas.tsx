// 灵感：助手想到、要用户点头才开始的事。首页放最新几条（电脑四条、手机三条），点了进「发现」定位到那一条；在那里能开始、聊聊、去掉。
import { plainText } from "../../../shared/plain-text.ts";
import { useState } from "react";
import { t } from "../../../shared/i18n.ts";
import type { AssistantSummary, Idea } from "../../../shared/types.ts";
import { Icon } from "../icons.tsx";
import { Avatar } from "../sprites.tsx";
import { chatIdea, dismissIdea, openIdeas, startIdea } from "../store.ts";
import { CardMore, onCard } from "./CardMore.tsx";
import { HomeSec } from "./HomeBits.tsx";

/** 宽屏上收着时放几张，和样式里 .idea-row 的列数一致 */
const ROW = 3;

/** 首页那一节：一条都没有就整节不出现。 */
export function HomeIdeas({ ideas, assistants, max, part }: { ideas: Idea[]; assistants: AssistantSummary[]; max: number; part?: string }) {
  if (!ideas.length) return null;
  return (
    <HomeSec part={part} className="home-ideas" title={t("灵感")} aside={<button type="button" className="hs-link" onClick={() => openIdeas()}>{t("全部")}</button>}>
      <div className="idea-minis">
        {ideas.slice(0, max).map((idea) => (
          <button key={idea.id} type="button" className="idea-mini" data-idea={idea.id} onClick={() => openIdeas(idea.id)}>
            <Avatar assistantId={idea.assistantId} sprite={assistants.find((a) => a.id === idea.assistantId)?.sprite ?? "hob"} size={28} />
            <span>{plainText(idea.text)}</span>
          </button>
        ))}
      </div>
    </HomeSec>
  );
}

function IdeaCard({ idea, owner }: { idea: Idea; owner: AssistantSummary | undefined }) {
  const [busy, setBusy] = useState(false);
  const start = async () => {
    setBusy(true);
    await startIdea(idea.id);
    setBusy(false);
  };
  return (
    <article className="idea" onClick={onCard(() => void chatIdea(idea))}>
      <div className="idea-head">
        <Avatar assistantId={idea.assistantId} sprite={owner?.sprite ?? "hob"} size={28} />
        <span className="hf-name">{owner?.name ?? idea.assistantId}</span>
        <CardMore items={[{ label: t("聊聊"), run: () => void chatIdea(idea) }, { label: t("不需要"), run: () => void dismissIdea(idea.id) }]} />
      </div>
      <p className="idea-text">{plainText(idea.text)}</p>
      {idea.why ? <p className="idea-why">{plainText(idea.why)}</p> : null}
      <button type="button" className="idea-go" disabled={busy} onClick={() => void start()}>{idea.action}<Icon name="chev" size={14} /></button>
    </article>
  );
}

/**
 * 「发现」页上面那一节：能直接开始、聊聊、去掉；一条都没有就整节不出现。
 * 宽屏上只占一行三张，其余点「全部」展开，好让动态在第一屏就看得到；窄的地方是一排横着滑。
 */
export function IdeaCards({ ideas, assistants, focusId, focused }: { ideas: Idea[]; assistants: AssistantSummary[]; focusId: string | null; focused: string | null }) {
  const [all, setAll] = useState(false);
  // 从首页点进来的那条收着时先展开，不然滚不到它
  if (!all && focusId && ideas.findIndex((idea) => idea.id === focusId) >= ROW) setAll(true);
  if (!ideas.length) return null;
  return (
    <HomeSec className="idea-cards" icon="bulb" title={t("灵感")} aside={ideas.length > ROW ? (
      <button type="button" className="hs-link idea-all" aria-expanded={all} onClick={() => setAll(!all)}>{all ? t("收起") : t("全部 {n} 条", { n: ideas.length })}</button>
    ) : undefined}>
      <div className={`idea-row${all ? " all" : ""}`}>
        {ideas.map((idea) => (
          <div className={`feed-card${focused === idea.id ? " focus" : ""}`} data-idea-id={idea.id} key={idea.id}>
            <IdeaCard idea={idea} owner={assistants.find((a) => a.id === idea.assistantId)} />
          </div>
        ))}
      </div>
    </HomeSec>
  );
}
