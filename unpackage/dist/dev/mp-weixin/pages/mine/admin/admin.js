"use strict";
const common_vendor = require("../../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      isSuperAdmin: false
    };
  },
  onLoad() {
    const userInfo = common_vendor.index.getStorageSync("userInfo") || {};
    this.isSuperAdmin = (userInfo.roleId ?? userInfo.role_id) == 1;
  },
  methods: {
    goStoreManage() {
      common_vendor.index.navigateTo({ url: "/pages/mine/admin/store-manage/store-manage" });
    },
    goUserList() {
      common_vendor.index.navigateTo({ url: "/pages/mine/admin/user-list/user-list" });
    },
    goMatchList() {
      common_vendor.index.navigateTo({ url: "/pages/mine/admin/match-list/match-list" });
    },
    goSeasonList() {
      common_vendor.index.navigateTo({ url: "/pages/mine/admin/season-list/season-list" });
    },
    goHonorList() {
      common_vendor.index.navigateTo({ url: "/pages/mine/admin/honor-list/honor-list" });
    },
    goAnnouncementList() {
      common_vendor.index.navigateTo({ url: "/pages/mine/admin/announcement/announcement" });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.isSuperAdmin
  }, $data.isSuperAdmin ? {} : {}, {
    b: common_vendor.o((...args) => $options.goStoreManage && $options.goStoreManage(...args)),
    c: common_vendor.o((...args) => $options.goUserList && $options.goUserList(...args)),
    d: $data.isSuperAdmin
  }, $data.isSuperAdmin ? {
    e: common_vendor.o((...args) => $options.goHonorList && $options.goHonorList(...args))
  } : {}, {
    f: common_vendor.o((...args) => $options.goMatchList && $options.goMatchList(...args)),
    g: $data.isSuperAdmin
  }, $data.isSuperAdmin ? {
    h: common_vendor.o((...args) => $options.goSeasonList && $options.goSeasonList(...args))
  } : {}, {
    i: $data.isSuperAdmin
  }, $data.isSuperAdmin ? {
    j: common_vendor.o((...args) => $options.goAnnouncementList && $options.goAnnouncementList(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-6e99151e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/admin/admin.js.map
