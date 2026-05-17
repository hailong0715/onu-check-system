import { findOnuModel } from "../../data/onuModels";
import { generateReport, ReportResult } from "../../utils/scoring";
import { getLatestReport, saveLatestReport, toggleFavoriteModel } from "../../utils/storage";

const fallbackModel = findOnuModel("HS8145C");
const fallbackReport = fallbackModel ? generateReport(fallbackModel, "1000M") : undefined;

Page({
  data: {
    expanded: true,
    report: fallbackReport,
    issues: fallbackReport?.issues || [],
    params: fallbackReport?.params || []
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
    const report = getLatestReport() || fallbackReport;
    if (!report) return;
    saveLatestReport(report);
    this.setData({
      report,
      issues: report.issues,
      params: report.params
    });
  },

  toggleParams() {
    this.setData({ expanded: !this.data.expanded });
  },

  saveFavorite() {
    const report = this.data.report as ReportResult | undefined;
    if (!report) return;
    toggleFavoriteModel(report.model.model_name);
    wx.showToast({ title: "已更新收藏", icon: "success" });
  }
});
