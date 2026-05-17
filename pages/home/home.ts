import { BANDWIDTH_PLANS, BandwidthPlan, findOnuModel } from "../../data/onuModels";
import { generateReport, ReportResult } from "../../utils/scoring";
import { searchOnuModel } from "../../utils/cloud";
import { getDefaultPlan, getLatestReport, saveLatestReport } from "../../utils/storage";

const defaultModel = findOnuModel("HS8145C");
const defaultReport = defaultModel ? generateReport(defaultModel, "1000M") : undefined;

Page({
  data: {
    model: "HS8145C",
    selectedPlan: "1000M",
    plans: BANDWIDTH_PLANS,
    report: defaultReport,
    issues: defaultReport?.issues || [],
    checks: [
      { icon: "▣", name: "端口检测", desc: "网口速率分析" },
      { icon: "≋", name: "WiFi检测", desc: "无线性能评估" },
      { icon: "▦", name: "性能检测", desc: "CPU/内存/存储" },
      { icon: "↗", name: "适用宽带", desc: "匹配宽带建议" },
      { icon: "⌛", name: "设备寿命", desc: "使用年限评估" }
    ]
  },

  onLoad() {
    const selectedPlan = getDefaultPlan();
    const model = findOnuModel(this.data.model);
    if (model) {
      const report = generateReport(model, selectedPlan);
      this.setData({ selectedPlan, report, issues: report.issues });
    } else {
      this.setData({ selectedPlan });
    }
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
    const latestReport = getLatestReport();
    if (latestReport) {
      this.setData({
        model: latestReport.model.model_name,
        selectedPlan: latestReport.selectedPlan,
        report: latestReport,
        issues: latestReport.issues
      });
    }
  },

  onInput(event: WechatMiniprogram.Input) {
    this.setData({ model: event.detail.value });
  },

  selectPlan(event: WechatMiniprogram.TouchEvent) {
    const selectedPlan = event.currentTarget.dataset.plan as BandwidthPlan;
    const model = findOnuModel(this.data.model);
    const report = model ? generateReport(model, selectedPlan) : this.data.report;
    this.setData({ selectedPlan, report, issues: report?.issues || [] });
  },

  async goReport() {
    const keyword = this.data.model.trim();
    if (!keyword) {
      wx.showToast({ title: "请输入光猫型号", icon: "none" });
      return;
    }
    wx.showLoading({ title: "查询中" });
    const model = await searchOnuModel(keyword);
    wx.hideLoading();
    if (!model) {
      wx.showToast({ title: "暂未收录该型号", icon: "none" });
      return;
    }
    const report = generateReport(model, this.data.selectedPlan as BandwidthPlan);
    saveLatestReport(report);
    this.setData({
      model: report.model.model_name,
      selectedPlan: report.selectedPlan,
      report,
      issues: report.issues
    });
    wx.switchTab({ url: "/pages/report/report" });
  },

  goMine() {
    wx.switchTab({ url: "/pages/mine/mine" });
  }
});
