import { getFavoriteModels, getReportHistory } from "../../utils/storage";

Page({
  data: {
    stats: {
      reports: 0,
      favorites: 0,
      advices: 0
    },
    tools: [
      { icon: "▱", name: "我的设备", url: "/pages/devices/devices" },
      { icon: "▤", name: "历史报告", url: "/pages/report/report" },
      { icon: "☆", name: "收藏设备" },
      { icon: "♧", name: "宽带套餐管理" },
      { icon: "⚙", name: "对比工具" },
      { icon: "◇", name: "推荐光猫" },
      { icon: "▣", name: "网络小知识" },
      { icon: "?", name: "常见问题" },
      { icon: "☑", name: "意见反馈" }
    ],
    services: [
      { icon: "☏", name: "联系客服" },
      { icon: "ⓘ", name: "关于我们", url: "/pages/settings/settings" },
      { icon: "↗", name: "分享给好友" },
      { icon: "☆", name: "给个好评" }
    ]
  },

  onShow() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
    const history = getReportHistory();
    const favorites = getFavoriteModels();
    const advices = history.filter((item) => item.matchTone !== "green").length;
    this.setData({
      stats: {
        reports: history.length,
        favorites: favorites.length,
        advices
      }
    });
  },

  openItem(event: WechatMiniprogram.TouchEvent) {
    const url = event.currentTarget.dataset.url as string | undefined;
    if (!url) return;
    if (url === "/pages/report/report") {
      wx.switchTab({ url });
      return;
    }
    wx.navigateTo({ url });
  }
});
