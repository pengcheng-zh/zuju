"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const _sfc_main = {
  name: "TabMine",
  props: { active: { type: Boolean, default: false } },
  data() {
    return {
      userInfo: {},
      rechargeStoreList: [],
      rechargeListLoading: false,
      selectedStoreId: null
    };
  },
  watch: {
    active(v) {
      if (v) {
        this.syncUserInfo();
      }
    }
  },
  mounted() {
    this.syncUserInfo();
  },
  methods: {
    async syncUserInfo() {
      const res = await utils_api.getUserInfo();
      if ((res == null ? void 0 : res.result) && res.object) {
        this.userInfo = res.object;
        common_vendor.index.setStorageSync("userInfo", res.object);
      }
      this.checkAdmin();
    },
    goSettings() {
      common_vendor.index.navigateTo({ url: "/pages/mine/settings/settings" });
    },
    async toggleStealth() {
      const res = await utils_api.toggleStealth();
      if (res == null ? void 0 : res.result) {
        await this.syncUserInfo();
        const isHidden = this.userInfo.stealth === "A";
        common_vendor.index.showToast({ title: isHidden ? "已隐身" : "已显示在线", icon: "none" });
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "操作失败", icon: "none" });
      }
    },
    checkAdmin() {
      this.isAdmin = !!(this.userInfo.roleId == 1);
    },
    openRechargePopup() {
      var _a;
      this.selectedStoreId = null;
      (_a = this.$refs.rechargePopup) == null ? void 0 : _a.open();
      this.fetchRechargeStoreList();
    },
    closeRechargePopup() {
      var _a;
      (_a = this.$refs.rechargePopup) == null ? void 0 : _a.close();
    },
    async fetchRechargeStoreList() {
      var _a;
      this.rechargeListLoading = true;
      const res = await utils_api.getStoreListForRecharge();
      this.rechargeListLoading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list))
        this.rechargeStoreList = res.object.list;
      else
        this.rechargeStoreList = [];
    },
    confirmRecharge() {
      if (!this.selectedStoreId) {
        common_vendor.index.showToast({ title: "请选择店铺", icon: "none" });
        return;
      }
      this.closeRechargePopup();
      const url = "/pages/mine/recharge/recharge?storeId=" + encodeURIComponent(this.selectedStoreId);
      common_vendor.index.navigateTo({ url });
    },
    goConsumeRecord(item) {
      const storeId = (item == null ? void 0 : item.id) || "";
      const storeName = (item == null ? void 0 : item.name) || "";
      let url = "/pages/mine/consume-record/consume-record";
      if (storeId)
        url += "?storeId=" + encodeURIComponent(storeId);
      if (storeName)
        url += (storeId ? "&" : "?") + "storeName=" + encodeURIComponent(storeName);
      common_vendor.index.navigateTo({ url });
    },
    goAdmin() {
      common_vendor.index.navigateTo({ url: "/pages/mine/admin/admin" });
    }
  }
};
if (!Array) {
  const _easycom_uni_popup2 = common_vendor.resolveComponent("uni-popup");
  _easycom_uni_popup2();
}
const _easycom_uni_popup = () => "../../uni_modules/uni-popup/components/uni-popup/uni-popup.js";
if (!Math) {
  _easycom_uni_popup();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goSettings && $options.goSettings(...args), "26"),
    b: $data.userInfo && ($data.userInfo.roleId == 1 || $data.userInfo.roleId == 2)
  }, $data.userInfo && ($data.userInfo.roleId == 1 || $data.userInfo.roleId == 2) ? {
    c: common_vendor.o((...args) => $options.goAdmin && $options.goAdmin(...args), "bb")
  } : {}, {
    d: $data.userInfo && $data.userInfo.stealth == "A"
  }, $data.userInfo && $data.userInfo.stealth == "A" ? {} : {}, {
    e: $data.userInfo && $data.userInfo.stealth == "A" ? 1 : "",
    f: common_vendor.o((...args) => $options.toggleStealth && $options.toggleStealth(...args), "90"),
    g: $data.userInfo && $data.userInfo.isStealth ? "显示在线" : "隐身",
    h: $data.userInfo.avatar || "/static/logo.png",
    i: common_vendor.t($data.userInfo.username || "--"),
    j: common_vendor.t($data.userInfo.userNo || "--"),
    k: common_vendor.t($data.userInfo.joinMatchCount),
    l: common_vendor.t($data.userInfo.winnerCount),
    m: common_vendor.t($data.userInfo.winnerRate),
    n: common_vendor.t($data.userInfo.enterFinalCount),
    o: common_vendor.o((...args) => $options.openRechargePopup && $options.openRechargePopup(...args), "f8"),
    p: $data.userInfo && $data.userInfo.balanceList && $data.userInfo.balanceList.length
  }, $data.userInfo && $data.userInfo.balanceList && $data.userInfo.balanceList.length ? {
    q: common_vendor.f($data.userInfo.balanceList, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.storeName),
        b: common_vendor.t(item.balance ?? 0),
        c: common_vendor.t(item.ticket ?? 0),
        d: item.storeId,
        e: common_vendor.o(($event) => $options.goConsumeRecord(item), item.storeId)
      };
    })
  } : {}, {
    r: common_vendor.f($data.rechargeStoreList, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name),
        b: common_vendor.t(item.address),
        c: $data.selectedStoreId === item.id
      }, $data.selectedStoreId === item.id ? {} : {}, {
        d: item.id,
        e: $data.selectedStoreId === item.id ? 1 : "",
        f: common_vendor.o(($event) => $data.selectedStoreId = item.id, item.id)
      });
    }),
    s: !$data.rechargeStoreList.length && !$data.rechargeListLoading
  }, !$data.rechargeStoreList.length && !$data.rechargeListLoading ? {} : {}, {
    t: $data.rechargeListLoading
  }, $data.rechargeListLoading ? {} : {}, {
    v: common_vendor.o((...args) => $options.closeRechargePopup && $options.closeRechargePopup(...args), "f5"),
    w: common_vendor.o((...args) => $options.confirmRecharge && $options.confirmRecharge(...args), "57"),
    x: common_vendor.sr("rechargePopup", "897c80b5-0"),
    y: common_vendor.p({
      type: "bottom",
      borderRadius: "24rpx 24rpx 0 0",
      ["background-color"]: "#1a1a1a"
    }),
    z: $props.active
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-897c80b5"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/tab-views/tab-mine.js.map
