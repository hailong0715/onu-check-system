declare function Page(options: Record<string, any> & ThisType<any>): void;

declare function Component(options: Record<string, any> & ThisType<any>): void;

declare function App<T>(options: T & Record<string, any>): void;

declare const wx: WechatMiniprogram.Wx;

interface IAppOption {
  globalData: {
    selectedPlan: string;
    currentModel: string;
  };
}

declare namespace WechatMiniprogram {
  interface TouchEvent {
    currentTarget: {
      dataset: Record<string, unknown>;
    };
  }

  interface Input {
    detail: {
      value: string;
    };
  }

  interface Wx {
    setStorageSync(key: string, data: unknown): void;
    getStorageSync<T = unknown>(key: string): T;
    showToast(options: { title: string; icon?: "success" | "error" | "loading" | "none" }): void;
    showLoading(options: { title: string }): void;
    hideLoading(): void;
    switchTab(options: { url: string }): void;
    navigateTo(options: { url: string }): void;
    showActionSheet(options: {
      itemList: string[];
      success?: (result: { tapIndex: number }) => void;
      fail?: () => void;
    }): void;
    cloud?: {
      init(options: { env?: string; traceUser?: boolean }): void;
      callFunction(options: { name: string; data?: Record<string, unknown> }): Promise<{ result?: unknown }>;
    };
  }
}
