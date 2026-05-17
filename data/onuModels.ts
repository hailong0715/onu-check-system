export type BandwidthPlan = "100M" | "300M" | "500M" | "1000M" | "2000M及以上";

export type WifiType = "无WiFi" | "单频" | "双频" | "WiFi6";

export type DeviceLevel = "淘汰" | "老旧" | "入门" | "主流" | "高配";

export type OnuModel = {
  model_name: string;
  brand: string;
  carrier: string;
  pon_type: string;
  gigabit_ports: number;
  fast_ports: number;
  has_2_5g: boolean;
  wifi_type: WifiType;
  recommend_bandwidth: BandwidthPlan;
  device_level: DeviceLevel;
  replace_advice: string;
  summary: string;
  weaknesses: string[];
  suitable_users: string[];
  release_year: number;
};

export const BANDWIDTH_PLANS: Array<{ name: BandwidthPlan; speed: string; value: number }> = [
  { name: "100M", speed: "下行100Mbps", value: 100 },
  { name: "300M", speed: "下行300Mbps", value: 300 },
  { name: "500M", speed: "下行500Mbps", value: 500 },
  { name: "1000M", speed: "下行1000Mbps", value: 1000 },
  { name: "2000M及以上", speed: "下行2000Mbps+", value: 2000 }
];

export const ONU_MODELS: OnuModel[] = [
  {
    model_name: "HS8145C",
    brand: "华为",
    carrier: "中国移动",
    pon_type: "GPON",
    gigabit_ports: 1,
    fast_ports: 3,
    has_2_5g: false,
    wifi_type: "单频",
    recommend_bandwidth: "300M",
    device_level: "入门",
    replace_advice: "建议升级全千兆双频光猫，以充分发挥千兆宽带性能，提升WiFi体验和网络稳定性。",
    summary: "这款光猫适合100M-300M宽带，普通家庭使用没有明显瓶颈，500M以上宽带不太推荐。",
    weaknesses: ["存在百兆网口", "WiFi性能较弱", "设备发布时间较早"],
    suitable_users: ["普通上网", "轻量视频", "100M-300M宽带"],
    release_year: 2016
  },
  {
    model_name: "HG8245H",
    brand: "华为",
    carrier: "中国联通",
    pon_type: "GPON",
    gigabit_ports: 4,
    fast_ports: 0,
    has_2_5g: false,
    wifi_type: "双频",
    recommend_bandwidth: "500M",
    device_level: "主流",
    replace_advice: "500M以内宽带可继续使用，升级千兆套餐时建议更换支持WiFi6的新设备。",
    summary: "这款光猫端口能力较完整，适合300M-500M家庭宽带，千兆套餐下无线能力略显不足。",
    weaknesses: ["不支持2.5G网口", "无线规格偏旧"],
    suitable_users: ["多人家庭", "高清视频", "300M-500M宽带"],
    release_year: 2018
  },
  {
    model_name: "F673AV9",
    brand: "中兴",
    carrier: "中国电信",
    pon_type: "GPON",
    gigabit_ports: 4,
    fast_ports: 0,
    has_2_5g: false,
    wifi_type: "双频",
    recommend_bandwidth: "500M",
    device_level: "主流",
    replace_advice: "当前设备可满足中高速宽带，若家中设备较多，可考虑升级WiFi6光猫或路由器。",
    summary: "这款光猫整体表现均衡，适合300M-500M宽带，日常使用稳定性较好。",
    weaknesses: ["不支持2.5G网口", "千兆极限场景余量一般"],
    suitable_users: ["普通家庭", "视频会议", "300M-500M宽带"],
    release_year: 2020
  },
  {
    model_name: "HN8145XR",
    brand: "华为",
    carrier: "中国移动",
    pon_type: "XG-PON",
    gigabit_ports: 4,
    fast_ports: 0,
    has_2_5g: true,
    wifi_type: "WiFi6",
    recommend_bandwidth: "2000M及以上",
    device_level: "高配",
    replace_advice: "设备能力充足，建议保持现有设备并优先检查路由器、网线和终端网卡能力。",
    summary: "这款光猫适合千兆及以上宽带，端口和无线规格都比较充足。",
    weaknesses: [],
    suitable_users: ["千兆宽带", "多设备家庭", "游戏和NAS"],
    release_year: 2023
  }
];

export function findOnuModel(keyword: string): OnuModel | undefined {
  const normalized = keyword.trim().toUpperCase();
  if (!normalized) return undefined;
  return ONU_MODELS.find((item) => item.model_name.toUpperCase().includes(normalized));
}

export function getPlanValue(plan: BandwidthPlan): number {
  return BANDWIDTH_PLANS.find((item) => item.name === plan)?.value ?? 100;
}
