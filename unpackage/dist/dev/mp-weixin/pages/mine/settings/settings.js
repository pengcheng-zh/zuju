"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_api = require("../../../utils/api.js");
const utils_request = require("../../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      userInfo: {},
      pendingNickname: ""
    };
  },
  onLoad() {
    this.fetchUserInfo();
  },
  onShow() {
    this.fetchUserInfo();
  },
  methods: {
    async fetchUserInfo() {
      const res = await utils_api.getUserInfo();
      if ((res == null ? void 0 : res.result) && res.object) {
        this.userInfo = res.object;
        common_vendor.index.setStorageSync("userInfo", res.object);
      } else {
        this.userInfo = common_vendor.index.getStorageSync("userInfo") || {};
      }
    },
    // 使用 button open-type="chooseAvatar" 获取头像
    async onChooseAvatar(e) {
      var _a, _b;
      const avatarUrl = e.detail.avatarUrl;
      if (!avatarUrl)
        return;
      common_vendor.index.showLoading({ title: "上传中...", mask: true });
      const uploadRes = await utils_request.apiUpload(avatarUrl);
      common_vendor.index.hideLoading();
      let finalUrl = avatarUrl;
      if ((uploadRes == null ? void 0 : uploadRes.result) && (((_a = uploadRes.object) == null ? void 0 : _a.url) || uploadRes.object)) {
        finalUrl = ((_b = uploadRes.object) == null ? void 0 : _b.url) || uploadRes.object;
      }
      common_vendor.index.showLoading({ title: "保存中...", mask: true });
      const res = await utils_api.updateUserInfo({ avatar: finalUrl });
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        this.userInfo.avatar = finalUrl;
        common_vendor.index.setStorageSync("userInfo", this.userInfo);
        common_vendor.index.showToast({ title: "头像已更新", icon: "success" });
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "保存失败", icon: "none" });
      }
    },
    // 使用 input type="nickname" 获取昵称（支持微信昵称或自定义输入）
    onNicknameInput(e) {
      this.pendingNickname = e.detail.value;
    },
    async onNicknameBlur(e) {
      const nickName = this.pendingNickname || e.detail.value;
      if (!nickName || nickName === this.userInfo.username)
        return;
      this.saveNickname(nickName);
    },
    async saveNickname(nickName) {
      if (!nickName.trim())
        return;
      common_vendor.index.showLoading({ title: "保存中...", mask: true });
      const res = await utils_api.updateUserInfo({ username: nickName.trim() });
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        this.userInfo.username = nickName.trim();
        common_vendor.index.setStorageSync("userInfo", this.userInfo);
        common_vendor.index.showToast({ title: "昵称已更新", icon: "success" });
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "保存失败", icon: "none" });
      }
    },
    goMyHonors() {
      common_vendor.index.navigateTo({ url: "/pages/mine/my-honors/my-honors" });
    },
    goConsumeRecord() {
      common_vendor.index.navigateTo({ url: "/pages/mine/consume-record/consume-record" });
    },
    goAbout() {
      common_vendor.index.navigateTo({ url: "/pages/mine/about/about" });
    },
    goUserAgreement() {
      common_vendor.index.navigateTo({ url: "/pages/mine/user-agreement/user-agreement" });
    },
    goPrivacyPolicy() {
      common_vendor.index.navigateTo({ url: "/pages/mine/privacy-policy/privacy-policy" });
    },
    onLogout() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定退出登录？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.removeStorageSync("userInfo");
            common_vendor.index.removeStorageSync("token");
            common_vendor.index.reLaunch({ url: "/pages/login/login" });
          }
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.userInfo.avatar || "/static/logo.png",
    b: common_vendor.o((...args) => $options.onChooseAvatar && $options.onChooseAvatar(...args), "e8"),
    c: $data.userInfo.username,
    d: common_vendor.o((...args) => $options.onNicknameBlur && $options.onNicknameBlur(...args), "60"),
    e: common_vendor.o((...args) => $options.onNicknameInput && $options.onNicknameInput(...args), "98"),
    f: common_vendor.t($data.userInfo.userNo || "--"),
    g: $data.userInfo.honorImage
  }, $data.userInfo.honorImage ? {
    h: $data.userInfo.honorImage
  } : {}, {
    i: common_vendor.o((...args) => $options.goMyHonors && $options.goMyHonors(...args), "2e"),
    j: common_vendor.o((...args) => $options.goConsumeRecord && $options.goConsumeRecord(...args), "76"),
    k: common_vendor.t($data.userInfo.tierScore || 0),
    l: common_vendor.o((...args) => $options.goAbout && $options.goAbout(...args), "2d"),
    m: common_vendor.o((...args) => $options.goUserAgreement && $options.goUserAgreement(...args), "a2"),
    n: common_vendor.o((...args) => $options.goPrivacyPolicy && $options.goPrivacyPolicy(...args), "52"),
    o: common_vendor.o((...args) => $options.onLogout && $options.onLogout(...args), "8a")
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-8f402690"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/settings/settings.js.map
