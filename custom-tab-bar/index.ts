Component({
  data: {
    selected: 0,
    list: [
      { pagePath: "/pages/home/home", text: "首页", icon: "home" },
      { pagePath: "/pages/report/report", text: "报告", icon: "report" },
      { pagePath: "/pages/mine/mine", text: "我的", icon: "mine" }
    ]
  },

  methods: {
    switchTab(event: WechatMiniprogram.TouchEvent) {
      const index = Number(event.currentTarget.dataset.index);
      const url = this.data.list[index].pagePath;
      wx.switchTab({ url });
    }
  }
});
