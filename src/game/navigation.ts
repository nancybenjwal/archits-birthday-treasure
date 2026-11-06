import { tease } from "./content";
import type { Progress } from "./useProgress";

const rewardViews = ["memory", "drawer", "phrase", "tease", "response", "complete"] as const;
export type RewardView = typeof rewardViews[number];
export type AdventureView = "prologue" | "intro" | "room" | "lock" | RewardView;

export function isRewardView(view: unknown): view is RewardView {
  return rewardViews.some((stage) => stage === view);
}

export function isAdventureView(view: unknown): view is AdventureView {
  return view === "prologue" || view === "intro" || view === "room" || view === "lock" || isRewardView(view);
}
export function isEarnedRewardView(p: Progress, view: unknown): view is RewardView {
  return p.solved && isRewardView(view) && rewardViews.indexOf(view) <= rewardViews.indexOf(earnedRewardView(p));
}

export function hasSavedAnswer(p: Progress) {
  return tease.options.some((option) => option.id === p.teaseAnswer);
}

export function hasPhraseProgress(p: Progress) {
  return p.phraseAccepted || hasSavedAnswer(p) || p.chapterComplete;
}

/** Furthest earned stage, independent of whichever screen is being reread. */
export function earnedRewardView(p: Progress): RewardView {
  if (p.chapterComplete) return "complete";
  if (hasSavedAnswer(p)) return "response";
  if (p.phraseAccepted) return "tease";
  return p.rewardStage === "drawer" || p.rewardStage === "phrase" ? p.rewardStage : "memory";
}

export function rewardViewToReopen(p: Progress): RewardView {
  const last = p.lastRewardScreen;
  return isRewardView(last) && rewardViews.indexOf(last) <= rewardViews.indexOf(earnedRewardView(p)) ? last : earnedRewardView(p);
}

/** Never restore a requested view that has not been reached. Legacy saves use their old position. */
export function viewedScreen(p: Progress): AdventureView {
  const requested = p.viewedScreen;
  if (requested === "prologue") return "prologue";
  if (requested === "intro" && (p.prologueComplete || p.started)) return "intro";
  if (p.started) {
    if (requested === "room") return "room";
    if (requested === "lock") return p.solved ? earnedRewardView(p) : "lock";
    if (p.solved && isRewardView(requested) && rewardViews.indexOf(requested) <= rewardViews.indexOf(earnedRewardView(p))) return requested;
    return "room";
  }
  return p.prologueComplete ? "intro" : "prologue";
}
