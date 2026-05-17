import { BandwidthPlan, getPlanValue, OnuModel } from "../data/onuModels";

export type Issue = {
  icon: string;
  title: string;
  desc: string;
  level: "轻微" | "中等" | "严重";
  tone: "green" | "orange" | "red" | "yellow";
};

export type ReportResult = {
  id: string;
  model: OnuModel;
  selectedPlan: BandwidthPlan;
  score: number;
  scoreLevel: string;
  scoreTone: "green" | "orange" | "red";
  matchResult: string;
  matchTone: "green" | "orange" | "red";
  percentile: number;
  maxRecommendPlan: BandwidthPlan;
  summary: string;
  issues: Issue[];
  params: Array<{ label: string; value: string }>;
  createdAt: string;
};

const PLAN_ORDER: BandwidthPlan[] = ["100M", "300M", "500M", "1000M", "2000M及以上"];

function buildId(modelName: string): string {
  return `${modelName}-${Date.now()}`;
}

function formatTime(date = new Date()): string {
  const pad = (value: number) => `${value}`.padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function scoreLevel(score: number): string {
  if (score >= 90) return "高配设备";
  if (score >= 75) return "主流可用";
  if (score >= 60) return "中等设备";
  if (score >= 40) return "老旧设备";
  return "淘汰设备";
}

function scoreTone(score: number): "green" | "orange" | "red" {
  if (score >= 75) return "green";
  if (score >= 60) return "orange";
  return "red";
}

function bandwidthScore(model: OnuModel, selectedPlan: BandwidthPlan): number {
  const selected = getPlanValue(selectedPlan);
  const recommend = getPlanValue(model.recommend_bandwidth);
  if (recommend >= selected) return 25;
  if (recommend >= selected * 0.5) return 16;
  if (recommend >= 300) return 10;
  return 5;
}

function portScore(model: OnuModel): number {
  let score = 0;
  if (model.gigabit_ports >= 4) score += 25;
  else if (model.gigabit_ports >= 1) score += 18;
  else score += 5;
  if (model.fast_ports === 0) score += 6;
  if (model.has_2_5g) score += 4;
  return Math.min(score, 35);
}

function wifiScore(model: OnuModel): number {
  if (model.wifi_type === "WiFi6") return 30;
  if (model.wifi_type === "双频") return 22;
  if (model.wifi_type === "单频") return 12;
  return 6;
}

function ageScore(model: OnuModel): number {
  const age = new Date().getFullYear() - model.release_year;
  if (age <= 3) return 10;
  if (age <= 6) return 7;
  if (age <= 9) return 4;
  return 2;
}

function buildIssues(model: OnuModel, selectedPlan: BandwidthPlan): Issue[] {
  const issues: Issue[] = [];
  if (model.fast_ports > 0) {
    issues.push({
      icon: "▣",
      title: "存在百兆网口",
      desc: "如果接错网口，网速可能被限制在100M。",
      level: "中等",
      tone: "orange"
    });
  }
  if (model.wifi_type === "单频" || model.wifi_type === "无WiFi") {
    issues.push({
      icon: "≋",
      title: "WiFi性能较弱",
      desc: "无线规格偏旧，多设备或隔墙场景容易卡顿。",
      level: "中等",
      tone: "orange"
    });
  }
  if (getPlanValue(selectedPlan) > getPlanValue(model.recommend_bandwidth)) {
    issues.push({
      icon: "!",
      title: "套餐与设备不匹配",
      desc: `当前${selectedPlan}套餐高于设备推荐上限${model.recommend_bandwidth}。`,
      level: "严重",
      tone: "red"
    });
  }
  if (new Date().getFullYear() - model.release_year >= 8) {
    issues.push({
      icon: "↯",
      title: "设备发布时间较早",
      desc: "老旧设备可能存在发热、掉线或长期稳定性问题。",
      level: "轻微",
      tone: "green"
    });
  }
  return issues.slice(0, 3);
}

function buildMatchResult(model: OnuModel, selectedPlan: BandwidthPlan): Pick<ReportResult, "matchResult" | "matchTone"> {
  const selectedIndex = PLAN_ORDER.indexOf(selectedPlan);
  const recommendIndex = PLAN_ORDER.indexOf(model.recommend_bandwidth);
  if (recommendIndex >= selectedIndex) {
    return { matchResult: "匹配", matchTone: "green" };
  }
  if (selectedIndex - recommendIndex === 1) {
    return { matchResult: "勉强可用", matchTone: "orange" };
  }
  return { matchResult: "不匹配", matchTone: "red" };
}

export function generateReport(model: OnuModel, selectedPlan: BandwidthPlan): ReportResult {
  const score = Math.max(
    0,
    Math.min(100, portScore(model) + wifiScore(model) + bandwidthScore(model, selectedPlan) + ageScore(model))
  );
  const match = buildMatchResult(model, selectedPlan);
  return {
    id: buildId(model.model_name),
    model,
    selectedPlan,
    score,
    scoreLevel: scoreLevel(score),
    scoreTone: scoreTone(score),
    matchResult: match.matchResult,
    matchTone: match.matchTone,
    percentile: Math.min(96, Math.max(18, Math.round(score * 0.72 - 6))),
    maxRecommendPlan: model.recommend_bandwidth,
    summary: model.summary,
    issues: buildIssues(model, selectedPlan),
    params: [
      { label: "千兆口数量", value: `${model.gigabit_ports}个` },
      { label: "百兆口数量", value: `${model.fast_ports}个` },
      { label: "WiFi类型", value: model.wifi_type },
      { label: "是否2.5G口", value: model.has_2_5g ? "是" : "否" },
      { label: "PON类型", value: model.pon_type },
      { label: "发布时间", value: `${model.release_year}年` }
    ],
    createdAt: formatTime()
  };
}
