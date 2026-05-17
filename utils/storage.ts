import { BandwidthPlan } from "../data/onuModels";
import { ReportResult } from "./scoring";

const LATEST_REPORT_KEY = "latestReport";
const REPORT_HISTORY_KEY = "reportHistory";
const FAVORITE_MODELS_KEY = "favoriteModels";
const DEFAULT_PLAN_KEY = "defaultPlan";

export function saveLatestReport(report: ReportResult) {
  wx.setStorageSync(LATEST_REPORT_KEY, report);
  const history = getReportHistory().filter((item) => item.model.model_name !== report.model.model_name);
  wx.setStorageSync(REPORT_HISTORY_KEY, [report, ...history].slice(0, 10));
}

export function getLatestReport(): ReportResult | undefined {
  return wx.getStorageSync(LATEST_REPORT_KEY) || undefined;
}

export function getReportHistory(): ReportResult[] {
  return wx.getStorageSync(REPORT_HISTORY_KEY) || [];
}

export function getFavoriteModels(): string[] {
  return wx.getStorageSync(FAVORITE_MODELS_KEY) || [];
}

export function toggleFavoriteModel(modelName: string): string[] {
  const list = getFavoriteModels();
  const next = list.includes(modelName) ? list.filter((item) => item !== modelName) : [modelName, ...list];
  wx.setStorageSync(FAVORITE_MODELS_KEY, next);
  return next;
}

export function getDefaultPlan(): BandwidthPlan {
  return wx.getStorageSync(DEFAULT_PLAN_KEY) || "1000M";
}

export function setDefaultPlan(plan: BandwidthPlan) {
  wx.setStorageSync(DEFAULT_PLAN_KEY, plan);
}
