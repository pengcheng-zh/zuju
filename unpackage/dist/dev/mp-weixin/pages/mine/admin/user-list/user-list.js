"use strict";
const common_vendor = require("../../../../common/vendor.js");
const utils_api = require("../../../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      loading: true,
      listPage: 1,
      pageSize: 15,
      listHasMore: true,
      loadingMore: false,
      keyword: "",
      storeList: [],
      popupMode: "gift",
      giftType: "money",
      giftUser: {},
      giftStore: {},
      /** 底部店铺弹窗内待确认的选项 */
      pendingGiftStore: { storeId: "", storeName: "" },
      storePickerKeyword: "",
      giftAmount: "",
      scoreUser: {},
      scoreCurrent: null,
      scoreInput: "",
      currentUserInfo: {},
      /** 小程序 scroll-view 须明确高度，flex:1 在真机易只显示一半 */
      scrollViewHeightPx: 500
    };
  },
  computed: {
    /** 与「我的」页一致：roleId === 1 为平台管理员 */
    isPlatformAdmin() {
      var _a;
      return Number((_a = this.currentUserInfo) == null ? void 0 : _a.roleId) === 1;
    },
    scoreDisplayCurrent() {
      const v = this.scoreCurrent;
      if (v === null || v === void 0 || v === "")
        return "--";
      return String(v);
    },
    /** 店铺弹窗内本地过滤（数据来自 fetchStores / getAdminSimpleStores） */
    filteredStoresForPicker() {
      const kw = (this.storePickerKeyword || "").trim().toLowerCase();
      const list = this.storeList || [];
      if (!kw)
        return list;
      return list.filter((s) => {
        const name = (s.name || "").toLowerCase();
        const addr = (s.address || "").toLowerCase();
        const idStr = String(s.id ?? "");
        return name.includes(kw) || addr.includes(kw) || idStr.includes(kw);
      });
    }
  },
  onLoad() {
    this.currentUserInfo = common_vendor.index.getStorageSync("userInfo") || {};
    this.refreshCurrentUserRole();
    this.fetch("", false);
    this.fetchStores();
  },
  onReady() {
    this.calcScrollHeight();
  },
  methods: {
    calcScrollHeight() {
      var _a;
      try {
        const sys = common_vendor.index.getSystemInfoSync();
        const winH = sys.windowHeight || sys.screenHeight || 667;
        const winW = sys.windowWidth || 375;
        const rpx2px = (r) => r / 750 * winW;
        const header = rpx2px(24 + 72 + 24 + 24);
        const bottom = rpx2px(24) + (Number((_a = sys.safeAreaInsets) == null ? void 0 : _a.bottom) || 0);
        this.scrollViewHeightPx = Math.max(220, Math.floor(winH - header - bottom));
      } catch (e) {
        this.scrollViewHeightPx = 500;
      }
    },
    async refreshCurrentUserRole() {
      const res = await utils_api.getUserInfo();
      if ((res == null ? void 0 : res.result) && res.object) {
        this.currentUserInfo = res.object;
        common_vendor.index.setStorageSync("userInfo", res.object);
      }
    },
    onSearch() {
      this.fetch(this.keyword.trim(), false);
    },
    loadMore() {
      if (!this.listHasMore || this.loadingMore || this.loading)
        return;
      this.fetch(this.keyword.trim(), true);
    },
    async fetch(keyword = "", append = false) {
      const kw = keyword !== void 0 && keyword !== null ? String(keyword) : this.keyword;
      if (append) {
        if (!this.listHasMore || this.loadingMore)
          return;
        this.loadingMore = true;
      } else {
        this.loading = true;
        this.listPage = 1;
        this.listHasMore = true;
      }
      const page = append ? this.listPage : 1;
      const res = await utils_api.getAdminUserList({ keyword: kw, page, limit: this.pageSize });
      if (append)
        this.loadingMore = false;
      else
        this.loading = false;
      if (!(res == null ? void 0 : res.result)) {
        if (!append) {
          this.list = [];
          this.listHasMore = false;
        }
        return;
      }
      const obj = res.object;
      let rows = [];
      if (obj && Array.isArray(obj.list))
        rows = obj.list;
      else if (Array.isArray(obj))
        rows = obj;
      if (append) {
        this.list = [...this.list, ...rows];
        this.listPage += 1;
      } else {
        this.list = rows;
        this.listPage = 2;
      }
      this.listHasMore = rows.length >= this.pageSize;
    },
    async fetchStores() {
      const res = await utils_api.getAdminSimpleStores();
      if (res == null ? void 0 : res.result) {
        const data = res.object;
        this.storeList = Array.isArray(data) ? data : (data == null ? void 0 : data.list) || [];
      }
    },
    goUserHonor(user) {
      if (!this.isPlatformAdmin)
        return;
      const avatar = encodeURIComponent(user.avatar || "");
      const name = encodeURIComponent(user.username || "");
      common_vendor.index.navigateTo({
        url: `/pages/mine/admin/user-honor/user-honor?userId=${user.id}&userName=${name}&userNo=${user.userNo || ""}&userAvatar=${avatar}`
      });
    },
    openGiftPopup(user, mode = "gift") {
      var _a;
      this.giftUser = user;
      this.popupMode = mode;
      this.giftStore = {};
      this.giftType = "money";
      this.giftAmount = "";
      (_a = this.$refs.giftPopup) == null ? void 0 : _a.open();
    },
    openStorePicker() {
      var _a;
      this.storePickerKeyword = "";
      this.pendingGiftStore = {
        storeId: this.giftStore.storeId || "",
        storeName: this.giftStore.storeName || ""
      };
      (_a = this.$refs.storePickerPopup) == null ? void 0 : _a.open();
    },
    onStorePickerItemTap(store) {
      this.pendingGiftStore = {
        storeId: store.id,
        storeName: store.name || ""
      };
    },
    isPendingGiftStore(store) {
      return String(this.pendingGiftStore.storeId || "") === String(store.id || "");
    },
    closeStorePicker() {
      var _a;
      (_a = this.$refs.storePickerPopup) == null ? void 0 : _a.close();
    },
    confirmStorePicker() {
      if (!this.pendingGiftStore.storeId) {
        common_vendor.index.showToast({ title: "请选择店铺", icon: "none" });
        return;
      }
      this.giftStore = {
        storeId: this.pendingGiftStore.storeId,
        storeName: this.pendingGiftStore.storeName
      };
      this.closeStorePicker();
    },
    closeGiftPopup() {
      var _a;
      (_a = this.$refs.giftPopup) == null ? void 0 : _a.close();
    },
    openScorePopup(user) {
      var _a;
      if (!this.isPlatformAdmin)
        return;
      this.scoreUser = user || {};
      const v = user == null ? void 0 : user.originScore;
      this.scoreCurrent = v !== void 0 && v !== null ? v : null;
      this.scoreInput = this.scoreCurrent !== null && this.scoreCurrent !== "" ? String(this.scoreCurrent) : "";
      (_a = this.$refs.scorePopup) == null ? void 0 : _a.open();
    },
    closeScorePopup() {
      var _a;
      (_a = this.$refs.scorePopup) == null ? void 0 : _a.close();
    },
    async confirmScore() {
      var _a;
      if (!((_a = this.scoreUser) == null ? void 0 : _a.id))
        return;
      const raw = String(this.scoreInput ?? "").trim();
      if (raw === "") {
        common_vendor.index.showToast({ title: "请输入基础分", icon: "none" });
        return;
      }
      const num = Number(raw);
      if (Number.isNaN(num)) {
        common_vendor.index.showToast({ title: "请输入有效数字", icon: "none" });
        return;
      }
      common_vendor.index.showLoading({ title: "保存中...", mask: true });
      const res = await utils_api.setAdminUserBaseScore({ userId: this.scoreUser.id, score: num });
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: "已保存", icon: "success" });
        this.closeScorePopup();
        this.fetch(this.keyword.trim(), false);
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "保存失败", icon: "none" });
      }
    },
    async confirmGift() {
      var _a;
      if (!((_a = this.giftStore) == null ? void 0 : _a.storeId)) {
        common_vendor.index.showToast({ title: "请选择店铺", icon: "none" });
        return;
      }
      const amount = Number(this.giftAmount);
      if (!amount || amount <= 0) {
        common_vendor.index.showToast({ title: "请输入有效数量", icon: "none" });
        return;
      }
      const isDeduct = this.popupMode === "deduct";
      common_vendor.index.showLoading({ title: "处理中...", mask: true });
      let res;
      const payload = { userId: this.giftUser.id, storeId: this.giftStore.storeId };
      if (this.giftType === "money") {
        res = isDeduct ? await utils_api.deductBalance({ ...payload, amount }) : await utils_api.giftBalance({ ...payload, amount });
      } else {
        res = isDeduct ? await utils_api.deductTicket({ ...payload, ticket: amount }) : await utils_api.giftTicket({ ...payload, ticket: amount });
      }
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: isDeduct ? "扣除成功" : "赠送成功", icon: "success" });
        this.closeGiftPopup();
        this.fetch(this.keyword.trim(), false);
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "赠送失败", icon: "none" });
      }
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
    a: common_vendor.o((...args) => $options.onSearch && $options.onSearch(...args), "81"),
    b: $data.keyword,
    c: common_vendor.o(($event) => $data.keyword = $event.detail.value, "7f"),
    d: common_vendor.o((...args) => $options.onSearch && $options.onSearch(...args), "c8"),
    e: $data.loading && !$data.list.length
  }, $data.loading && !$data.list.length ? {} : common_vendor.e({
    f: !$data.list.length
  }, !$data.list.length ? {
    g: common_vendor.t($data.keyword ? "未找到匹配用户" : "暂无用户")
  } : {
    h: common_vendor.f($data.list, (item, k0, i0) => {
      return common_vendor.e({
        a: item.avatar || "/static/logo.png",
        b: common_vendor.t(item.username || "--"),
        c: common_vendor.t(item.userNo || "--"),
        d: common_vendor.t(item.originScore != null ? item.originScore : "--"),
        e: common_vendor.o(($event) => $options.openGiftPopup(item, "gift"), item.id),
        f: common_vendor.o(($event) => $options.openGiftPopup(item, "deduct"), item.id)
      }, $options.isPlatformAdmin ? {
        g: common_vendor.o(($event) => $options.openScorePopup(item), item.id)
      } : {}, $options.isPlatformAdmin ? {
        h: common_vendor.o(($event) => $options.goUserHonor(item), item.id)
      } : {}, {
        i: item.balanceList && item.balanceList.length
      }, item.balanceList && item.balanceList.length ? {
        j: common_vendor.f(item.balanceList, (store, k1, i1) => {
          return {
            a: common_vendor.t(store.storeName || "--"),
            b: common_vendor.t(store.balance || 0),
            c: common_vendor.t(store.ticket || 0),
            d: store.storeId
          };
        })
      } : {}, {
        k: item.id
      });
    }),
    i: $options.isPlatformAdmin,
    j: $options.isPlatformAdmin
  }, {
    k: $data.list.length && $data.loadingMore
  }, $data.list.length && $data.loadingMore ? {} : $data.list.length && !$data.listHasMore ? {} : {}, {
    l: $data.list.length && !$data.listHasMore,
    m: $data.scrollViewHeightPx + "px",
    n: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args), "a7")
  }), {
    o: common_vendor.t($data.popupMode === "deduct" ? "扣除" : "赠送"),
    p: common_vendor.n($data.popupMode === "deduct" ? "deduct-title" : ""),
    q: common_vendor.t($data.giftUser.username || "--"),
    r: common_vendor.t($data.giftStore.storeName || "请选择店铺"),
    s: common_vendor.o((...args) => $options.openStorePicker && $options.openStorePicker(...args), "5b"),
    t: common_vendor.t($data.popupMode === "deduct" ? "扣除类型" : "赠送类型"),
    v: common_vendor.t($data.popupMode === "deduct" ? "扣余额" : "赠金额"),
    w: $data.giftType === "money" ? 1 : "",
    x: common_vendor.o(($event) => $data.giftType = "money", "c5"),
    y: common_vendor.t($data.popupMode === "deduct" ? "扣门票" : "赠门票"),
    z: $data.giftType === "ticket" ? 1 : "",
    A: common_vendor.o(($event) => $data.giftType = "ticket", "fd"),
    B: common_vendor.t($data.giftType === "money" ? "金额（元）" : "票数（张）"),
    C: $data.giftType === "money" ? $data.popupMode === "deduct" ? "请输入扣除金额" : "请输入赠送金额" : $data.popupMode === "deduct" ? "请输入扣除票数" : "请输入赠送票数",
    D: $data.giftAmount,
    E: common_vendor.o(($event) => $data.giftAmount = $event.detail.value, "f4"),
    F: common_vendor.o((...args) => $options.closeGiftPopup && $options.closeGiftPopup(...args), "6b"),
    G: common_vendor.t($data.popupMode === "deduct" ? "确认扣除" : "确认赠送"),
    H: common_vendor.n($data.popupMode === "deduct" ? "deduct" : ""),
    I: common_vendor.o((...args) => $options.confirmGift && $options.confirmGift(...args), "08"),
    J: common_vendor.sr("giftPopup", "e17e2e4a-0"),
    K: common_vendor.p({
      type: "center",
      ["background-color"]: "#141414",
      ["border-radius"]: "16rpx"
    }),
    L: common_vendor.t($data.scoreUser.username || "--"),
    M: common_vendor.t($options.scoreDisplayCurrent),
    N: $data.scoreInput,
    O: common_vendor.o(($event) => $data.scoreInput = $event.detail.value, "d4"),
    P: common_vendor.o((...args) => $options.closeScorePopup && $options.closeScorePopup(...args), "ba"),
    Q: common_vendor.o((...args) => $options.confirmScore && $options.confirmScore(...args), "f9"),
    R: common_vendor.sr("scorePopup", "e17e2e4a-1"),
    S: common_vendor.p({
      type: "center",
      ["background-color"]: "#141414",
      ["border-radius"]: "16rpx"
    }),
    T: $data.storePickerKeyword,
    U: common_vendor.o(($event) => $data.storePickerKeyword = $event.detail.value, "03"),
    V: !$options.filteredStoresForPicker.length
  }, !$options.filteredStoresForPicker.length ? {
    W: common_vendor.t($data.storeList.length ? "无匹配店铺" : "暂无店铺")
  } : {}, {
    X: common_vendor.f($options.filteredStoresForPicker, (store, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(store.name || "--"),
        b: store.address
      }, store.address ? {
        c: common_vendor.t(store.address)
      } : {}, {
        d: $options.isPendingGiftStore(store)
      }, $options.isPendingGiftStore(store) ? {} : {}, {
        e: store.id,
        f: $options.isPendingGiftStore(store) ? 1 : "",
        g: common_vendor.o(($event) => $options.onStorePickerItemTap(store), store.id)
      });
    }),
    Y: common_vendor.o((...args) => $options.closeStorePicker && $options.closeStorePicker(...args), "94"),
    Z: common_vendor.o((...args) => $options.confirmStorePicker && $options.confirmStorePicker(...args), "50"),
    aa: common_vendor.sr("storePickerPopup", "e17e2e4a-2"),
    ab: common_vendor.p({
      type: "bottom",
      ["background-color"]: "#141414",
      ["border-radius"]: "24rpx 24rpx 0 0"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-e17e2e4a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/mine/admin/user-list/user-list.js.map
