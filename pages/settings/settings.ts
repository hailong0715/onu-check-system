import { BANDWIDTH_PLANS, BandwidthPlan } from "../../data/onuModels";
import { getDefaultPlan, setDefaultPlan } from "../../utils/storage";

Page({
  data: {
    defaultPlan: "1000M",
    smart: true,
    notify: true,
    personalized: false
  },

  onLoad() {
    this.setData({ defaultPlan: getDefaultPlan() });
  },

  toggle(event: WechatMiniprogram.TouchEvent) {
    const key = event.currentTarget.dataset.key as "smart" | "notify" | "personalized";
    const data = this.data as Record<typeof key, boolean>;
    this.setData({ [key]: !data[key] });
  },

  chooseDefaultPlan() {
    wx.showActionSheet({
      itemList: BANDWIDTH_PLANS.map((item) => item.name),
      success: (res) => {
        const plan = BANDWIDTH_PLANS[res.tapIndex].name as BandwidthPlan;
        setDefaultPlan(plan);
        this.setData({ defaultPlan: plan });
      }
    });
  }
});
