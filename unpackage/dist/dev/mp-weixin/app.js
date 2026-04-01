"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
const utils_login = require("./utils/login.js");
if (!Math) {
  "./pages/middleware/middleware.js";
  "./pages/tab-index/tab-index.js";
  "./pages/square/square.js";
  "./pages/rank/rank.js";
  "./pages/record/record.js";
  "./pages/record/match-record-detail/match-record-detail.js";
  "./pages/mine/mine.js";
  "./pages/privacy/privacy.js";
  "./pages/agreement/agreement.js";
  "./pages/square/match-detail/match-detail.js";
  "./pages/square/match-register/match-register.js";
  "./pages/square/store-detail/store-detail.js";
  "./pages/mine/recharge/recharge.js";
  "./pages/mine/consume-record/consume-record.js";
  "./pages/mine/settings/settings.js";
  "./pages/mine/admin/admin.js";
  "./pages/mine/admin/store-manage/store-manage.js";
  "./pages/mine/admin/store-billing/store-billing.js";
  "./pages/mine/admin/user-list/user-list.js";
  "./pages/mine/admin/match-list/match-list.js";
  "./pages/mine/admin/season-list/season-list.js";
  "./pages/mine/admin/location-picker/location-picker.js";
  "./pages/mine/admin/honor-list/honor-list.js";
  "./pages/mine/about/about.js";
  "./pages/mine/user-agreement/user-agreement.js";
  "./pages/mine/privacy-policy/privacy-policy.js";
  "./pages/mine/my-honors/my-honors.js";
  "./pages/mine/admin/announcement/announcement.js";
  "./pages/mine/admin/user-honor/user-honor.js";
}
const _sfc_main = {
  onLaunch: function(options) {
    common_vendor.index.__f__("log", "at App.vue:6", "App Launch", options);
    this.checkAndRedirect(options);
  },
  onShow: function(options) {
    common_vendor.index.__f__("log", "at App.vue:12", "App Show", options);
    this.updateApp();
    this.checkAndRedirect(options);
  },
  onHide: function() {
    common_vendor.index.__f__("log", "at App.vue:23", "App Hide");
  },
  methods: {
    checkAndRedirect: function(options) {
      let currentRoute = "";
      let queryParams = {};
      if (options && options.path) {
        currentRoute = options.path.startsWith("/") ? options.path.substring(1) : options.path;
        queryParams = options.query || {};
      } else {
        const pages = getCurrentPages();
        if (pages && pages.length > 0) {
          const currentPage = pages[pages.length - 1];
          if (currentPage) {
            currentRoute = currentPage.route || "";
            queryParams = currentPage.options || {};
          }
        }
      }
      common_vendor.index.__f__("log", "at App.vue:48", "currentRoute", currentRoute);
      if (!currentRoute) {
        return;
      }
      const publicPages = [
        "pages/middleware/middleware"
      ];
      if (publicPages.some((page) => currentRoute.includes(page))) {
        return;
      }
      const isLogin = utils_login.checkLogin();
      if (!isLogin) {
        let targetPath = "/" + currentRoute;
        if (queryParams && Object.keys(queryParams).length > 0) {
          const query = Object.keys(queryParams).map((key) => `${key}=${encodeURIComponent(queryParams[key])}`).join("&");
          if (query) {
            targetPath += "?" + query;
          }
        }
        common_vendor.index.__f__("log", "at App.vue:78", "未登录，保存目标路径:", targetPath);
        common_vendor.index.setStorageSync("targetPath", targetPath);
        common_vendor.index.reLaunch({
          url: "/pages/middleware/middleware"
        });
      }
    },
    updateApp: function() {
      common_vendor.index.__f__("log", "at App.vue:90", "wechat update");
      const updateManager = common_vendor.index.getUpdateManager();
      updateManager.onCheckForUpdate(function(res) {
        common_vendor.index.__f__("log", "at App.vue:93", "是否有最新版本", res.hasUpdate);
      });
      updateManager.onUpdateReady(function(res) {
        common_vendor.index.showModal({
          title: "更新提示",
          content: "新版本已准备好，是否重启应用？",
          success(res2) {
            if (res2.confirm) {
              updateManager.applyUpdate();
            }
          }
        });
      });
      updateManager.onUpdateFailed(function(res) {
        common_vendor.index.showToast({
          title: "更新失败",
          icon: "error"
        });
      });
    }
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
