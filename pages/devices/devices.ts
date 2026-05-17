import { findOnuModel } from "../../data/onuModels";
import { generateReport, ReportResult } from "../../utils/scoring";
import { getReportHistory, saveLatestReport } from "../../utils/storage";

function fallbackReports(): ReportResult[] {
  const samples = [
    { model: "HS8145C", plan: "1000M" },
    { model: "F673AV9", plan: "300M" },
    { model: "HG8245H", plan: "500M" }
  ] as const;
  return samples
    .map((item) => {
      const model = findOnuModel(item.model);
      return model ? generateReport(model, item.plan) : undefined;
    })
    .filter(Boolean) as ReportResult[];
}

Page({
  data: {
    tabs: ["全部(0)", "使用中(0)", "已更换(0)"],
    currentTab: 0,
    devices: [] as ReportResult[],
    visibleDevices: [] as ReportResult[]
  },

  onShow() {
    const devices = getReportHistory();
    const list = devices.length > 0 ? devices : fallbackReports();
    this.setData({
      devices: list,
      tabs: [`全部(${list.length})`, `使用中(${Math.min(2, list.length)})`, `已更换(${Math.max(0, list.length - 2)})`]
    });
    this.applyFilter(this.data.currentTab, list);
  },

  selectTab(event: WechatMiniprogram.TouchEvent) {
    const currentTab = Number(event.currentTarget.dataset.index);
    this.setData({ currentTab });
    this.applyFilter(currentTab, this.data.devices as ReportResult[]);
  },

  applyFilter(currentTab: number, devices: ReportResult[]) {
    const visibleDevices =
      currentTab === 1 ? devices.slice(0, 2) : currentTab === 2 ? devices.slice(2) : devices;
    this.setData({ visibleDevices });
  },

  openReport(event: WechatMiniprogram.TouchEvent) {
    const index = Number(event.currentTarget.dataset.index);
    const report = (this.data.visibleDevices as ReportResult[])[index];
    if (!report) return;
    saveLatestReport(report);
    wx.switchTab({ url: "/pages/report/report" });
  }
});
