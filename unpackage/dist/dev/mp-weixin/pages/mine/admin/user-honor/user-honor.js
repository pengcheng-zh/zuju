"use strict";
const common_vendor = require("../../../../common/vendor.js");
const utils_api = require("../../../../utils/api.js");
const _sfc_main = {
  data() {
    var _a, _b;
    return {
      userId: "",
      userName: "",
      userNo: "",
      userAvatar: "",
      list: [],
      loading: true,
      isSuperAdmin: (((_a = common_vendor.index.getStorageSync("userInfo")) == null ? void 0 : _a.roleId) ?? ((_b = common_vendor.index.getStorageSync("userInfo")) == null ? void 0 : _b.role_id)) == 1,
      allHonors: [],
      honorLoading: false,
      selectedHonor: {},
      dropdownOpen: false
    };
  },
  onLoad(options) {
    this.userId = options.userId || "";
    this.fetchUserHonors();
    this.fetchAllHonors();
  },
  methods: {
    async fetchAllHonors() {
      this.honorLoading = true;
      const res = await utils_api.getHonorList();
      this.honorLoading = false;
      if (res == null ? void 0 : res.result) {
        const data = res.object;
        this.allHonors = Array.isArray(data) ? data : (data == null ? void 0 : data.list) || [];
      }
    },
    async fetchUserHonors() {
      this.loading = true;
      const res = await utils_api.getUserHonorList(this.userId);
      this.loading = false;
      if (res == null ? void 0 : res.result) {
        const data = res.object;
        this.list = Array.isArray(data) ? data : (data == null ? void 0 : data.list) || [];
      }
    },
    openAssignPopup() {
      var _a;
      this.selectedHonor = {};
      (_a = this.$refs.assignPopup) == null ? void 0 : _a.open();
    },
    closeAssignPopup() {
      var _a;
      (_a = this.$refs.assignPopup) == null ? void 0 : _a.close();
    },
    async confirmAssign() {
      var _a;
      if (!((_a = this.selectedHonor) == null ? void 0 : _a.id)) {
        common_vendor.index.showToast({ title: "请选择荣誉", icon: "none" });
        return;
      }
      common_vendor.index.showLoading({ title: "处理中...", mask: true });
      const res = await utils_api.assignHonorToUser({ userId: this.userId, honorId: this.selectedHonor.id });
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: "赋予成功", icon: "success" });
        this.closeAssignPopup();
        this.fetchUserHonors();
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "赋予失败", icon: "none" });
      }
    },
    confirmRemove(item) {
      common_vendor.index.showModal({
        title: "删除荣誉",
        content: `确定删除「${item.honorName || "该荣誉"}」？`,
        confirmColor: "#ef4444",
        confirmText: "删除",
        success: async ({ confirm }) => {
          if (!confirm)
            return;
          common_vendor.index.showLoading({ title: "删除中...", mask: true });
          const res = await utils_api.removeUserHonor({ id: item.id });
          common_vendor.index.hideLoading();
          if (res == null ? void 0 : res.result) {
            common_vendor.index.showToast({ title: "删除成功", icon: "success" });
            this.fetchUserHonors();
          } else {
            common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "删除失败", icon: "none" });
          }
        }
      });
    },
    formatTime(time) {
      if (!time)
        return "--";
      const normalized = String(time).replace(" ", "T");
      const date = new Date(normalized);
      if (isNaN(date.getTime()))
        return String(time).split(/[ T]/)[0] || "--";
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
  }
};
if (!Array) {
  const _easycom_uni_popup2 = common_vendor.resolveComponent("uni-popup");
  _easycom_uni_popup2();
}
const _easycom_uni_popup = () => "../../../../uni_modules/uni-popup/components/uni-popup/uni-popup.js";
if (!Math) {
  _easycom_uni_popup();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.isSuperAdmin
  }, $data.isSuperAdmin ? {
    b: common_vendor.o((...args) => $options.openAssignPopup && $options.openAssignPopup(...args), "ee")
  } : {}, {
    c: $data.loading
  }, $data.loading ? {} : !$data.list.length ? {} : {
    e: common_vendor.f($data.list, (item, k0, i0) => {
      return common_vendor.e({
        a: item.imageUrl || item.image || "/static/logo.png",
        b: common_vendor.t(item.honorName || item.name || "--"),
        c: common_vendor.t($options.formatTime(item.obtainTime || item.createTime))
      }, $data.isSuperAdmin ? {
        d: common_vendor.o(($event) => $options.confirmRemove(item), item.id)
      } : {}, {
        e: item.id
      });
    }),
    f: $data.isSuperAdmin
  }, {
    d: !$data.list.length,
    g: common_vendor.o((...args) => $options.closeAssignPopup && $options.closeAssignPopup(...args), "a7"),
    h: $data.honorLoading
  }, $data.honorLoading ? {} : !$data.allHonors.length ? {} : {
    j: common_vendor.f($data.allHonors, (honor, k0, i0) => {
      return common_vendor.e({
        a: honor.imageUrl,
        b: common_vendor.t(honor.honorName || "--"),
        c: $data.selectedHonor.id === honor.id
      }, $data.selectedHonor.id === honor.id ? {} : {}, {
        d: honor.id,
        e: $data.selectedHonor.id === honor.id ? 1 : "",
        f: common_vendor.o(($event) => $data.selectedHonor = honor, honor.id)
      });
    })
  }, {
    i: !$data.allHonors.length,
    k: common_vendor.o((...args) => $options.closeAssignPopup && $options.closeAssignPopup(...args), "4e"),
    l: common_vendor.o((...args) => $options.confirmAssign && $options.confirmAssign(...args), "f4"),
    m: common_vendor.sr("assignPopup", "cfc29d44-0"),
    n: common_vendor.p({
      type: "bottom",
      ["background-color"]: "#141414"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-cfc29d44"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/mine/admin/user-honor/user-honor.js.map
