App<IAppOption>({
  globalData: {
    selectedPlan: "1000M",
    currentModel: "HS8145C"
  },
  onLaunch() {
    try {
      if (wx.cloud) {
        wx.cloud.init({
          traceUser: true
        });
      }
    } catch (_error) {
      // 未开通云开发时继续使用本地样例库。
    }
  }
});
