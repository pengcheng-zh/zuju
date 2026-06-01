"use strict";
const common_vendor = require("../../../../common/vendor.js");
const utils_api = require("../../../../utils/api.js");
const _sfc_main = {
  data() {
    const userInfo = common_vendor.index.getStorageSync("userInfo") || {};
    return {
      roleId: userInfo.roleId || 0,
      list: [],
      loading: true,
      editingStore: {
        id: "",
        name: "",
        address: "",
        latitude: "",
        longitude: ""
      },
      userList: [],
      userListLoading: false,
      adminSearchKeyword: "",
      /** 弹窗内维护的管理员列表 */
      editingStoreAdmins: []
    };
  },
  onLoad() {
    this.fetch();
  },
  methods: {
    goStoreBilling(item) {
      const id = item.id || item.storeId;
      if (!id) {
        common_vendor.index.showToast({ title: "店铺信息无效", icon: "none" });
        return;
      }
      const name = encodeURIComponent(item.name || "");
      common_vendor.index.navigateTo({
        url: `/pages/mine/admin/store-billing/store-billing?storeId=${id}&storeName=${name}`
      });
    },
    isUserInAdminList(user) {
      const id = (user == null ? void 0 : user.id) || 0;
      if (!id)
        return false;
      return this.editingStoreAdmins.some((a) => a.userId === id);
    },
    addAdminFromSearch(user) {
      const id = (user == null ? void 0 : user.id) || 0;
      if (!id)
        return;
      if (this.editingStoreAdmins.some((a) => a.userId === id)) {
        common_vendor.index.showToast({ title: "已在管理员列表中", icon: "none" });
        return;
      }
      this.editingStoreAdmins.push({
        userId: id,
        username: user.username || "",
        userNo: user.userNo != null ? String(user.userNo) : ""
      });
    },
    removeStoreAdmin(adminId) {
      const id = adminId || 0;
      const idx = this.editingStoreAdmins.findIndex((a) => a.userId === id);
      if (idx >= 0)
        this.editingStoreAdmins.splice(idx, 1);
    },
    async fetch() {
      var _a;
      this.loading = true;
      const res = await utils_api.getAdminStores();
      this.loading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list))
        this.list = res.object.list;
    },
    resetEditingStore() {
      this.editingStore = {
        id: "",
        name: "",
        address: "",
        latitude: "",
        longitude: ""
      };
      this.editingStoreAdmins = [];
    },
    async fetchUserList(keyword) {
      var _a;
      const kw = keyword !== void 0 && keyword !== null ? String(keyword).trim() : (this.adminSearchKeyword || "").trim();
      this.userListLoading = true;
      const res = await utils_api.getAdminUserList({ keyword: kw, page: 1, limit: 50 });
      this.userListLoading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list)) {
        this.userList = res.object.list;
      } else if ((res == null ? void 0 : res.result) && Array.isArray(res.object)) {
        this.userList = res.object;
      } else {
        this.userList = [];
      }
    },
    onAdminSearch() {
      this.fetchUserList(this.adminSearchKeyword);
    },
    async openAdminOnlyForStore(item) {
      var _a;
      if (this.roleId != 1) {
        common_vendor.index.showToast({ title: "仅超级管理员可指定店铺管理员", icon: "none" });
        return;
      }
      this.editingStore = item;
      this.editingStoreAdmins = item.ownerList || [];
      this.adminSearchKeyword = "";
      (_a = this.$refs.adminPickerPopup) == null ? void 0 : _a.open();
      this.fetchUserList("");
    },
    cancelAdminPicker() {
      var _a;
      (_a = this.$refs.adminPickerPopup) == null ? void 0 : _a.close();
    },
    async confirmAdminPicker() {
      var _a;
      if (this.roleId != 1) {
        common_vendor.index.showToast({ title: "仅超级管理员可指定店铺管理员", icon: "none" });
        return;
      }
      (_a = this.$refs.adminPickerPopup) == null ? void 0 : _a.close();
      common_vendor.index.showLoading({ title: "保存中...", mask: true });
      const data = {
        ownerIds: this.editingStoreAdmins.map((a) => a.userId)
      };
      const res = await utils_api.saveStoreOwner(this.editingStore.id, data);
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: "管理员已更新", icon: "success" });
        this.fetch();
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "保存失败", icon: "none" });
      }
    },
    openAddPopup() {
      var _a;
      this.resetEditingStore();
      (_a = this.$refs.storePopup) == null ? void 0 : _a.open();
    },
    async openEditPopup(store) {
      var _a;
      this.editingStore = {
        id: store.id || store.storeId || "",
        name: store.name || "",
        address: store.address || "",
        latitude: store.latitude || "",
        longitude: store.longitude || ""
      };
      this.editingStoreAdmins = store.ownerList || [];
      (_a = this.$refs.storePopup) == null ? void 0 : _a.open();
    },
    chooseLocation() {
      common_vendor.index.chooseLocation({
        success: (res) => {
          var _a;
          common_vendor.index.__f__("log", "at pages/mine/admin/store-manage/store-manage.vue:257", "chooseLocation success:", res);
          this.editingStore.address = res.address || res.name || "";
          this.editingStore.latitude = res.latitude || "";
          this.editingStore.longitude = res.longitude || "";
          (_a = this.$refs.storePopup) == null ? void 0 : _a.open();
        },
        fail: (err) => {
          common_vendor.index.__f__("log", "at pages/mine/admin/store-manage/store-manage.vue:265", "chooseLocation fail:", err);
        }
      });
    },
    closePopup() {
      var _a;
      (_a = this.$refs.storePopup) == null ? void 0 : _a.close();
    },
    async saveStore() {
      if (!this.editingStore.name) {
        common_vendor.index.showToast({
          title: "请输入店铺名称",
          icon: "none"
        });
        return;
      }
      if (!this.editingStore.address) {
        common_vendor.index.showToast({
          title: "请输入店铺地址",
          icon: "none"
        });
        return;
      }
      common_vendor.index.showLoading({
        title: "保存中...",
        mask: true
      });
      const res = await utils_api.saveStore(this.editingStore);
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({
          title: "保存成功",
          icon: "success"
        });
        this.closePopup();
        this.fetch();
      } else {
        common_vendor.index.showToast({
          title: (res == null ? void 0 : res.message) || "保存失败",
          icon: "none"
        });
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
    a: $data.roleId == 1
  }, $data.roleId == 1 ? {
    b: common_vendor.o((...args) => $options.openAddPopup && $options.openAddPopup(...args), "e7")
  } : {}, {
    c: $data.loading
  }, $data.loading ? {} : !$data.list.length ? {} : {
    e: common_vendor.f($data.list, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.name),
        b: common_vendor.t(item.address || "暂无地址"),
        c: common_vendor.t(item.ongoingCount ?? 0),
        d: common_vendor.t(item.playerCount ?? 0),
        e: common_vendor.o(($event) => $options.openEditPopup(item), item.id),
        f: common_vendor.o(($event) => $options.openEditPopup(item), item.id),
        g: common_vendor.o(($event) => $options.goStoreBilling(item), item.id),
        h: common_vendor.o(($event) => $options.openAdminOnlyForStore(item), item.id),
        i: item.id
      };
    })
  }, {
    d: !$data.list.length,
    f: common_vendor.t($data.editingStore.id ? "编辑店铺" : "新增店铺"),
    g: $data.editingStore.name,
    h: common_vendor.o(($event) => $data.editingStore.name = $event.detail.value, "e0"),
    i: $data.editingStore.address
  }, $data.editingStore.address ? {
    j: common_vendor.t($data.editingStore.address)
  } : {}, {
    k: common_vendor.o((...args) => $options.chooseLocation && $options.chooseLocation(...args), "1f"),
    l: $data.editingStore.latitude && $data.editingStore.longitude
  }, $data.editingStore.latitude && $data.editingStore.longitude ? {
    m: common_vendor.t($data.editingStore.longitude),
    n: common_vendor.t($data.editingStore.latitude)
  } : {}, {
    o: common_vendor.o((...args) => $options.closePopup && $options.closePopup(...args), "f3"),
    p: common_vendor.o((...args) => $options.saveStore && $options.saveStore(...args), "81"),
    q: common_vendor.sr("storePopup", "90cbaa43-0"),
    r: common_vendor.p({
      type: "center",
      ["background-color"]: "#141414",
      ["border-radius"]: "16rpx"
    }),
    s: !$data.editingStoreAdmins.length
  }, !$data.editingStoreAdmins.length ? {} : {
    t: common_vendor.f($data.editingStoreAdmins, (a, k0, i0) => {
      return {
        a: common_vendor.t(a.username),
        b: common_vendor.t(a.userNo),
        c: common_vendor.o(($event) => $options.removeStoreAdmin(a.userId), a.id),
        d: a.id
      };
    })
  }, {
    v: common_vendor.o((...args) => $options.onAdminSearch && $options.onAdminSearch(...args), "7b"),
    w: $data.adminSearchKeyword,
    x: common_vendor.o(($event) => $data.adminSearchKeyword = $event.detail.value, "06"),
    y: common_vendor.o((...args) => $options.onAdminSearch && $options.onAdminSearch(...args), "b9"),
    z: $data.userListLoading
  }, $data.userListLoading ? {} : common_vendor.e({
    A: !$data.userList.length
  }, !$data.userList.length ? {} : {}, {
    B: common_vendor.f($data.userList, (user, k0, i0) => {
      return common_vendor.e({
        a: user.avatar || "/static/logo.png",
        b: common_vendor.t(user.username || "--"),
        c: common_vendor.t(user.userNo || "--"),
        d: $options.isUserInAdminList(user)
      }, $options.isUserInAdminList(user) ? {} : {}, {
        e: user.id,
        f: $options.isUserInAdminList(user) ? 1 : "",
        g: common_vendor.o(($event) => $options.addAdminFromSearch(user), user.id)
      });
    })
  }), {
    C: common_vendor.o((...args) => $options.cancelAdminPicker && $options.cancelAdminPicker(...args), "a3"),
    D: common_vendor.o((...args) => $options.confirmAdminPicker && $options.confirmAdminPicker(...args), "80"),
    E: common_vendor.sr("adminPickerPopup", "90cbaa43-1"),
    F: common_vendor.p({
      type: "bottom",
      ["background-color"]: "#141414",
      ["border-radius"]: "24rpx 24rpx 0 0"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-90cbaa43"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/mine/admin/store-manage/store-manage.js.map
