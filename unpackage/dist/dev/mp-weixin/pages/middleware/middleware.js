"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_login = require("../../utils/login.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  data() {
    return {};
  },
  onLoad(options) {
    if (options.scene != null && options.scene !== "") {
      try {
        common_vendor.index.setStorageSync("scene", decodeURIComponent(options.scene));
      } catch (e) {
        common_vendor.index.setStorageSync("scene", options.scene);
      }
    }
  },
  async onShow() {
    let isLogin = utils_login.checkLogin();
    common_vendor.index.__f__("log", "at pages/middleware/middleware.vue:40", "onshow", isLogin);
    if (!isLogin) {
      isLogin = await utils_login.quietLogin();
      if (isLogin) {
        this.goAfterLogin();
      } else {
        common_vendor.index.reLaunch({ url: "/pages/tab-index/tab-index" });
      }
      return;
    }
    this.goAfterLogin();
  },
  methods: {
    /** 已登录后的跳转：有 targetPath 则去目标页，否则去首页 */
    goAfterLogin() {
      const targetPath = common_vendor.index.getStorageSync("targetPath");
      common_vendor.index.removeStorageSync("targetPath");
      const pathToTab = {
        "/pages/square/square": 0,
        "/pages/rank/rank": 1,
        "/pages/record/record": 3,
        "/pages/mine/mine": 4
      };
      const pathOnly = targetPath ? targetPath.split("?")[0] : "";
      if (targetPath && pathToTab[pathOnly] !== void 0) {
        const tabIndex = pathToTab[pathOnly];
        common_vendor.index.reLaunch({ url: `/pages/tab-index/tab-index?tab=${tabIndex}` });
      } else if (targetPath && pathOnly === "/pages/tab-index/tab-index") {
        common_vendor.index.reLaunch({ url: targetPath });
      } else if (targetPath) {
        common_vendor.index.reLaunch({ url: targetPath });
      } else {
        common_vendor.index.reLaunch({ url: "/pages/tab-index/tab-index" });
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: common_assets._imports_0
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-275fe1b8"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/middleware/middleware.js.map
