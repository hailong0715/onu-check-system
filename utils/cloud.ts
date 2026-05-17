import { findOnuModel, OnuModel } from "../data/onuModels";

export async function searchOnuModel(keyword: string): Promise<OnuModel | undefined> {
  if (!wx.cloud) {
    return findOnuModel(keyword);
  }
  try {
    const result = await wx.cloud.callFunction({
      name: "searchOnuModel",
      data: { keyword }
    });
    return ((result.result as { data?: OnuModel })?.data || findOnuModel(keyword)) as OnuModel | undefined;
  } catch (_error) {
    return findOnuModel(keyword);
  }
}
