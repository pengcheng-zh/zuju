"use strict";
const common_vendor = require("../../../../common/vendor.js");
const utils_api = require("../../../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      loading: true,
      editingMatch: {
        id: "",
        typeId: 1,
        typeName: "娱乐赛",
        matchName: "娱乐赛",
        storeId: 0,
        storeName: "默认店铺",
        deskCount: 1,
        originChips: 3e4,
        minChips: 1e3,
        maxChips: 1e4,
        preChips: 1e3,
        firstHalfDuration: "20",
        secondHalfDuration: "10",
        userReliveCount: 0,
        mushReliveCount: 0,
        currentLevel: 1,
        currentLevelName: "级别1",
        joinAmount: 0,
        joinTicket: 0,
        rankOneScore: 0,
        rankTwoScore: 0,
        rankThreeScore: 0,
        rankOneTicket: 5,
        rankTwoTicket: 3,
        rankThreeTicket: 1
      },
      typeOptions: [
        {
          id: 1,
          name: "娱乐赛",
          originChips: 3e4,
          joinAmount: 80,
          joinTicket: 1,
          userReliveCount: 3,
          mushReliveCount: 5,
          rankOneScore: 10,
          rankTwoScore: 5,
          rankThreeScore: 2,
          rankOneTicket: 3,
          rankTwoTicket: 2,
          rankThreeTicket: 1
        },
        {
          id: 2,
          name: "一命赛",
          originChips: 5e4,
          joinAmount: 160,
          joinTicket: 2,
          userReliveCount: 0,
          mushReliveCount: 3,
          rankOneScore: 15,
          rankTwoScore: 8,
          rankThreeScore: 4,
          rankOneTicket: 6,
          rankTwoTicket: 4,
          rankThreeTicket: 2
        },
        {
          id: 3,
          name: "大师赛",
          originChips: 5e4,
          joinAmount: 240,
          joinTicket: 3,
          userReliveCount: 0,
          mushReliveCount: 0,
          rankOneScore: 20,
          rankTwoScore: 10,
          rankThreeScore: 5,
          rankOneTicket: 9,
          rankTwoTicket: 6,
          rankThreeTicket: 3
        },
        {
          id: 4,
          name: "私人局",
          originChips: 3e4,
          userReliveCount: 0,
          mushReliveCount: 0,
          rankOneScore: 0,
          rankTwoScore: 0,
          rankThreeScore: 0,
          rankOneTicket: 0,
          rankTwoTicket: 0,
          rankThreeTicket: 0
        }
      ],
      levelOptions: [],
      levelLoading: false,
      pendingTypeId: "",
      pendingTypeName: "",
      pendingLevelId: "",
      pendingLevelName: "",
      storeSearchKeyword: "",
      /** 页面预加载的店铺全量列表（getAdminStores 无 keyword） */
      adminStoresPreload: [],
      adminStoresPreloadReady: false,
      adminStoresPreloadLoading: false,
      _storesPreloadPromise: null,
      /** 弹窗内当前展示的列表：打开时默认为预加载副本，搜索后为接口结果 */
      storePickerResults: [],
      storeSearchLoading: false,
      /** 是否已在本轮弹窗内点击过搜索（用于空态文案） */
      storePickerSearched: false,
      pendingStoreId: "",
      pendingStoreName: ""
    };
  },
  computed: {
    canEditRankRewards() {
      return this.editingMatch.typeId === 4;
    },
    storePickerEmptyHint() {
      if (this.storePickerSearched)
        return "未找到相关店铺";
      if (this.adminStoresPreloadLoading)
        return "店铺列表加载中...";
      return "暂无店铺";
    }
  },
  onLoad() {
    this.fetch();
    this.fetchMatchRules();
    this.fetchAdminStoresPreload();
  },
  onShow() {
    if (this.list.length)
      this.fetch();
  },
  methods: {
    async fetch() {
      var _a;
      this.loading = true;
      const res = await utils_api.getAdminMatchList();
      this.loading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list))
        this.list = res.object.list;
      else if ((res == null ? void 0 : res.result) && Array.isArray(res.object))
        this.list = res.object;
    },
    async fetchMatchRules() {
      var _a;
      if (this.levelOptions.length)
        return;
      this.levelLoading = true;
      const res = await utils_api.getMatchRules();
      this.levelLoading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list)) {
        this.levelOptions = res.object.list;
      } else if ((res == null ? void 0 : res.result) && Array.isArray(res.object)) {
        this.levelOptions = res.object;
      }
    },
    /** 预加载店铺列表；多次调用共用一个进行中的请求；空结果也会标记 ready 避免重复打接口 */
    async fetchAdminStoresPreload() {
      if (this.adminStoresPreloadReady)
        return;
      if (this._storesPreloadPromise) {
        await this._storesPreloadPromise;
        return;
      }
      this.adminStoresPreloadLoading = true;
      this._storesPreloadPromise = utils_api.getAdminStores().then((res) => {
        var _a;
        let list = [];
        if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list))
          list = res.object.list;
        else if ((res == null ? void 0 : res.result) && Array.isArray(res.object))
          list = res.object;
        this.adminStoresPreload = list;
      }).finally(() => {
        this.adminStoresPreloadReady = true;
        this.adminStoresPreloadLoading = false;
        this._storesPreloadPromise = null;
      });
      await this._storesPreloadPromise;
    },
    getStatusText(status) {
      const map = { "A": "进行中", "P": "进行中", "F": "已结束" };
      return map[status] || "未知";
    },
    getStatusClass(status) {
      const map = { "A": "ongoing", "P": "ongoing", "F": "ended" };
      return map[status] || "";
    },
    resetEditingMatch() {
      this.editingMatch = {
        id: "",
        typeId: 0,
        typeName: "",
        matchName: "",
        storeId: 0,
        storeName: "",
        deskCount: 1,
        originChips: 0,
        minChips: 0,
        maxChips: 0,
        preChips: 0,
        firstHalfDuration: "20",
        secondHalfDuration: "10",
        userReliveCount: 0,
        mushReliveCount: 0,
        currentLevel: 1,
        currentLevelName: "级别1",
        joinAmount: 0,
        joinTicket: 0,
        rankOneScore: 0,
        rankTwoScore: 0,
        rankThreeScore: 0,
        rankOneTicket: 0,
        rankTwoTicket: 0,
        rankThreeTicket: 0
      };
    },
    openCreatePopup() {
      this.resetEditingMatch();
      this.openEditPopup(this.editingMatch);
    },
    openEditPopup(item) {
      var _a;
      const levelOption = this.levelOptions.find((t) => t.matchLevel === item.currentLevel);
      const typeOption = this.typeOptions.find((t) => t.id === item.typeId);
      this.editingMatch = {
        id: item.id || "",
        typeId: item.type || 1,
        typeName: item.typeName || (typeOption == null ? void 0 : typeOption.name) || "",
        matchName: item.name || "",
        storeId: item.storeId || 0,
        storeName: item.storeName || "",
        deskCount: item.deskCount || 1,
        originChips: item.originChips || (typeOption == null ? void 0 : typeOption.originChips),
        minChips: item.minChips || (levelOption == null ? void 0 : levelOption.minChips),
        maxChips: item.maxChips || (levelOption == null ? void 0 : levelOption.maxChips),
        preChips: item.preChips || (levelOption == null ? void 0 : levelOption.preChips),
        levelDuration: item.levelDuration || (levelOption == null ? void 0 : levelOption.duration),
        firstHalfDuration: item.firstHalfDuration || 20,
        secondHalfDuration: item.secondHalfDuration || 10,
        userReliveCount: item.userReliveCount || 0,
        mushReliveCount: item.mushReliveCount || 0,
        currentLevel: item.currentLevel || 1,
        currentLevelName: item.currentLevelName || `级别${item.currentLevel ?? 1}`,
        joinAmount: item.joinAmount || (typeOption == null ? void 0 : typeOption.joinAmount) || 0,
        joinTicket: item.joinTicket || (typeOption == null ? void 0 : typeOption.joinTicket) || 0,
        rankOneScore: item.rankOneScore || 0,
        rankTwoScore: item.rankTwoScore || 0,
        rankThreeScore: item.rankThreeScore || 0,
        rankOneTicket: item.rankOneTicket || 0,
        rankTwoTicket: item.rankTwoTicket || 0,
        rankThreeTicket: item.rankThreeTicket || 0
      };
      (_a = this.$refs.matchPopup) == null ? void 0 : _a.open();
    },
    // 比赛类型选择
    openTypePicker() {
      var _a;
      this.pendingTypeId = this.editingMatch.typeId || "";
      this.pendingTypeName = this.editingMatch.typeName || "";
      (_a = this.$refs.typePickerPopup) == null ? void 0 : _a.open();
    },
    onTypeItemTap(item) {
      this.pendingTypeId = item.id;
      this.pendingTypeName = item.name;
    },
    closeTypePicker() {
      var _a;
      (_a = this.$refs.typePickerPopup) == null ? void 0 : _a.close();
    },
    confirmTypePicker() {
      var _a;
      this.editingMatch.typeId = this.pendingTypeId;
      this.editingMatch.typeName = this.pendingTypeName;
      const selectedOption = this.typeOptions.find((item) => item.id === this.pendingTypeId);
      this.editingMatch.originChips = (selectedOption == null ? void 0 : selectedOption.originChips) || 0;
      this.editingMatch.joinAmount = (selectedOption == null ? void 0 : selectedOption.joinAmount) || 0;
      this.editingMatch.joinTicket = (selectedOption == null ? void 0 : selectedOption.joinTicket) || 0;
      this.editingMatch.userReliveCount = (selectedOption == null ? void 0 : selectedOption.userReliveCount) || 0;
      this.editingMatch.mushReliveCount = (selectedOption == null ? void 0 : selectedOption.mushReliveCount) || 0;
      this.editingMatch.rankOneScore = (selectedOption == null ? void 0 : selectedOption.rankOneScore) || 0;
      this.editingMatch.rankTwoScore = (selectedOption == null ? void 0 : selectedOption.rankTwoScore) || 0;
      this.editingMatch.rankThreeScore = (selectedOption == null ? void 0 : selectedOption.rankThreeScore) || 0;
      this.editingMatch.rankOneTicket = (selectedOption == null ? void 0 : selectedOption.rankOneTicket) || 0;
      this.editingMatch.rankTwoTicket = (selectedOption == null ? void 0 : selectedOption.rankTwoTicket) || 0;
      this.editingMatch.rankThreeTicket = (selectedOption == null ? void 0 : selectedOption.rankThreeTicket) || 0;
      (_a = this.$refs.typePickerPopup) == null ? void 0 : _a.close();
    },
    // 比赛级别选择
    openLevelPicker() {
      var _a;
      this.pendingLevelId = this.editingMatch.currentLevel || "";
      this.pendingLevelName = this.editingMatch.currentLevelName || `级别${this.editingMatch.currentLevel}`;
      (_a = this.$refs.levelPickerPopup) == null ? void 0 : _a.open();
      if (!this.levelOptions.length && !this.levelLoading) {
        this.fetchMatchRules();
      }
    },
    onLevelItemTap(item) {
      this.pendingLevelId = item.id;
      this.pendingLevelName = `级别${item.matchLevel}`;
    },
    closeLevelPicker() {
      var _a;
      (_a = this.$refs.levelPickerPopup) == null ? void 0 : _a.close();
    },
    confirmLevelPicker() {
      var _a;
      this.editingMatch.currentLevel = this.pendingLevelId;
      this.editingMatch.currentLevelName = this.pendingLevelName;
      (_a = this.$refs.levelPickerPopup) == null ? void 0 : _a.close();
      const selectedRule = this.levelOptions.find((item) => item.id === this.pendingLevelId);
      if (selectedRule) {
        this.editingMatch.minChips = selectedRule.minChips || 0;
        this.editingMatch.maxChips = selectedRule.maxChips || 0;
        this.editingMatch.preChips = selectedRule.preChips || 0;
        this.editingMatch.levelDuration = selectedRule.levelDuration || 0;
      }
    },
    // 店铺选择：默认展示预加载列表；点击搜索再请求 keyword
    async openStorePicker() {
      var _a;
      this.pendingStoreId = this.editingMatch.storeId ?? "";
      this.pendingStoreName = this.editingMatch.storeName || "";
      this.storeSearchKeyword = "";
      this.storePickerSearched = false;
      await this.fetchAdminStoresPreload();
      this.storePickerResults = this.adminStoresPreload.slice();
      (_a = this.$refs.storePickerPopup) == null ? void 0 : _a.open();
    },
    async onStoreSearch() {
      var _a;
      const kw = (this.storeSearchKeyword || "").trim();
      if (!kw) {
        common_vendor.index.showToast({ title: "请输入搜索关键词", icon: "none" });
        return;
      }
      this.storeSearchLoading = true;
      const res = await utils_api.getAdminStores({ keyword: kw });
      this.storeSearchLoading = false;
      this.storePickerSearched = true;
      let list = [];
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list)) {
        list = res.object.list;
      } else if ((res == null ? void 0 : res.result) && Array.isArray(res.object)) {
        list = res.object;
      }
      this.storePickerResults = list;
    },
    isStoreItemSelected(item) {
      const id = item.id ?? item.storeId;
      return String(this.pendingStoreId ?? "") === String(id ?? "");
    },
    onStoreItemTap(item) {
      this.pendingStoreId = item.id ?? item.storeId;
      this.pendingStoreName = item.name || "";
    },
    closeStorePicker() {
      var _a;
      (_a = this.$refs.storePickerPopup) == null ? void 0 : _a.close();
    },
    confirmStorePicker() {
      var _a;
      this.editingMatch.storeId = this.pendingStoreId;
      this.editingMatch.storeName = this.pendingStoreName;
      (_a = this.$refs.storePickerPopup) == null ? void 0 : _a.close();
    },
    closePopup() {
      var _a;
      (_a = this.$refs.matchPopup) == null ? void 0 : _a.close();
    },
    async saveMatch() {
      if (!this.editingMatch.matchName) {
        common_vendor.index.showToast({ title: "请输入比赛名称", icon: "none" });
        return;
      }
      common_vendor.index.showLoading({ title: "保存中...", mask: true });
      const res = await utils_api.saveMatch(this.editingMatch);
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: "保存成功", icon: "success" });
        this.closePopup();
        this.fetch();
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "保存失败", icon: "none" });
      }
    },
    async endMatch(item) {
      const id = item.id || item.matchId;
      if (!id)
        return;
      common_vendor.index.showModal({
        title: "确认结束",
        content: `确定要结束比赛「${item.matchName || item.name || ""}」吗？`,
        success: async (res) => {
          if (res.confirm) {
            common_vendor.index.showLoading({ title: "处理中...", mask: true });
            const result = await utils_api.endMatch(id);
            common_vendor.index.hideLoading();
            if (result == null ? void 0 : result.result) {
              common_vendor.index.showToast({ title: "已结束", icon: "success" });
              this.fetch();
            } else {
              common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "操作失败", icon: "none" });
            }
          }
        }
      });
    },
    goMatchDetail(item) {
      const id = item.id || item.matchId;
      if (!id)
        return;
      common_vendor.index.navigateTo({ url: `/pages/square/match-detail/match-detail?id=${id}` });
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
    a: common_vendor.o((...args) => $options.openCreatePopup && $options.openCreatePopup(...args), "8c"),
    b: $data.loading
  }, $data.loading ? {} : !$data.list.length ? {} : {
    d: common_vendor.f($data.list, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name || "比赛"),
        b: common_vendor.t($options.getStatusText(item.status)),
        c: common_vendor.n($options.getStatusClass(item.status)),
        d: common_vendor.t(item.storeName || "--"),
        e: common_vendor.t(item.playerCount || 0),
        f: common_vendor.t(item.currentPlayerCount || 0),
        g: common_vendor.t(item.mushReliveCount || 0),
        h: common_vendor.t(item.remainReliveCount || 0),
        i: common_vendor.o(($event) => $options.goMatchDetail(item), item.id),
        j: common_vendor.o(($event) => $options.openEditPopup(item), item.id),
        k: item.status === "P" || item.status === "A"
      }, item.status === "P" || item.status === "A" ? {
        l: common_vendor.o(($event) => $options.endMatch(item), item.id)
      } : {}, {
        m: item.id
      });
    })
  }, {
    c: !$data.list.length,
    e: common_vendor.t($data.editingMatch.id ? "编辑比赛" : "创建比赛"),
    f: $data.editingMatch.matchName,
    g: common_vendor.o(($event) => $data.editingMatch.matchName = $event.detail.value, "6b"),
    h: $data.editingMatch.typeName
  }, $data.editingMatch.typeName ? {
    i: common_vendor.t($data.editingMatch.typeName)
  } : {}, {
    j: common_vendor.o((...args) => $options.openTypePicker && $options.openTypePicker(...args), "af"),
    k: $data.editingMatch.deskCount,
    l: common_vendor.o(($event) => $data.editingMatch.deskCount = $event.detail.value, "65"),
    m: $data.editingMatch.originChips,
    n: common_vendor.o(($event) => $data.editingMatch.originChips = $event.detail.value, "42"),
    o: $data.editingMatch.storeName
  }, $data.editingMatch.storeName ? {
    p: common_vendor.t($data.editingMatch.storeName)
  } : {}, {
    q: common_vendor.o((...args) => $options.openStorePicker && $options.openStorePicker(...args), "89"),
    r: $data.editingMatch.currentLevelName
  }, $data.editingMatch.currentLevelName ? {
    s: common_vendor.t($data.editingMatch.currentLevelName)
  } : {}, {
    t: common_vendor.o((...args) => $options.openLevelPicker && $options.openLevelPicker(...args), "81"),
    v: $data.editingMatch.minChips,
    w: common_vendor.o(($event) => $data.editingMatch.minChips = $event.detail.value, "16"),
    x: $data.editingMatch.maxChips,
    y: common_vendor.o(($event) => $data.editingMatch.maxChips = $event.detail.value, "3b"),
    z: $data.editingMatch.preChips,
    A: common_vendor.o(($event) => $data.editingMatch.preChips = $event.detail.value, "c5"),
    B: $data.editingMatch.firstHalfDuration,
    C: common_vendor.o(($event) => $data.editingMatch.firstHalfDuration = $event.detail.value, "fd"),
    D: $data.editingMatch.secondHalfDuration,
    E: common_vendor.o(($event) => $data.editingMatch.secondHalfDuration = $event.detail.value, "94"),
    F: $data.editingMatch.userReliveCount,
    G: common_vendor.o(($event) => $data.editingMatch.userReliveCount = $event.detail.value, "4e"),
    H: $data.editingMatch.mushReliveCount,
    I: common_vendor.o(($event) => $data.editingMatch.mushReliveCount = $event.detail.value, "26"),
    J: $data.editingMatch.joinAmount,
    K: common_vendor.o(($event) => $data.editingMatch.joinAmount = $event.detail.value, "de"),
    L: $data.editingMatch.joinTicket,
    M: common_vendor.o(($event) => $data.editingMatch.joinTicket = $event.detail.value, "26"),
    N: !$options.canEditRankRewards ? 1 : "",
    O: !$options.canEditRankRewards,
    P: $data.editingMatch.rankOneScore,
    Q: common_vendor.o(($event) => $data.editingMatch.rankOneScore = $event.detail.value, "24"),
    R: !$options.canEditRankRewards ? 1 : "",
    S: !$options.canEditRankRewards,
    T: $data.editingMatch.rankOneTicket,
    U: common_vendor.o(($event) => $data.editingMatch.rankOneTicket = $event.detail.value, "03"),
    V: !$options.canEditRankRewards ? 1 : "",
    W: !$options.canEditRankRewards,
    X: $data.editingMatch.rankTwoScore,
    Y: common_vendor.o(($event) => $data.editingMatch.rankTwoScore = $event.detail.value, "51"),
    Z: !$options.canEditRankRewards ? 1 : "",
    aa: !$options.canEditRankRewards,
    ab: $data.editingMatch.rankTwoTicket,
    ac: common_vendor.o(($event) => $data.editingMatch.rankTwoTicket = $event.detail.value, "60"),
    ad: !$options.canEditRankRewards ? 1 : "",
    ae: !$options.canEditRankRewards,
    af: $data.editingMatch.rankThreeScore,
    ag: common_vendor.o(($event) => $data.editingMatch.rankThreeScore = $event.detail.value, "6e"),
    ah: !$options.canEditRankRewards ? 1 : "",
    ai: !$options.canEditRankRewards,
    aj: $data.editingMatch.rankThreeTicket,
    ak: common_vendor.o(($event) => $data.editingMatch.rankThreeTicket = $event.detail.value, "96"),
    al: common_vendor.o((...args) => $options.closePopup && $options.closePopup(...args), "46"),
    am: common_vendor.o((...args) => $options.saveMatch && $options.saveMatch(...args), "c0"),
    an: common_vendor.sr("matchPopup", "3d4fcdfc-0"),
    ao: common_vendor.p({
      type: "center",
      ["background-color"]: "#141414",
      ["border-radius"]: "16rpx"
    }),
    ap: common_vendor.f($data.typeOptions, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name),
        b: $data.pendingTypeId === item.id
      }, $data.pendingTypeId === item.id ? {} : {}, {
        c: item.id,
        d: $data.pendingTypeId === item.id ? 1 : "",
        e: common_vendor.o(($event) => $options.onTypeItemTap(item), item.id)
      });
    }),
    aq: common_vendor.o((...args) => $options.closeTypePicker && $options.closeTypePicker(...args), "9f"),
    ar: common_vendor.o((...args) => $options.confirmTypePicker && $options.confirmTypePicker(...args), "ed"),
    as: common_vendor.sr("typePickerPopup", "3d4fcdfc-1"),
    at: common_vendor.p({
      type: "bottom",
      ["background-color"]: "#141414",
      ["border-radius"]: "24rpx 24rpx 0 0"
    }),
    av: $data.levelLoading
  }, $data.levelLoading ? {} : {
    aw: common_vendor.f($data.levelOptions, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name || `级别${item.matchLevel}`),
        b: $data.pendingLevelId === item.id
      }, $data.pendingLevelId === item.id ? {} : {}, {
        c: item.id,
        d: $data.pendingLevelId === item.id ? 1 : "",
        e: common_vendor.o(($event) => $options.onLevelItemTap(item), item.id)
      });
    })
  }, {
    ax: common_vendor.o((...args) => $options.closeLevelPicker && $options.closeLevelPicker(...args), "c6"),
    ay: common_vendor.o((...args) => $options.confirmLevelPicker && $options.confirmLevelPicker(...args), "c7"),
    az: common_vendor.sr("levelPickerPopup", "3d4fcdfc-2"),
    aA: common_vendor.p({
      type: "bottom",
      ["background-color"]: "#141414",
      ["border-radius"]: "24rpx 24rpx 0 0"
    }),
    aB: common_vendor.o((...args) => $options.onStoreSearch && $options.onStoreSearch(...args), "ec"),
    aC: $data.storeSearchKeyword,
    aD: common_vendor.o(($event) => $data.storeSearchKeyword = $event.detail.value, "2d"),
    aE: common_vendor.o((...args) => $options.onStoreSearch && $options.onStoreSearch(...args), "09"),
    aF: $data.storeSearchLoading
  }, $data.storeSearchLoading ? {} : common_vendor.e({
    aG: !$data.storePickerResults.length
  }, !$data.storePickerResults.length ? {
    aH: common_vendor.t($options.storePickerEmptyHint)
  } : {}, {
    aI: common_vendor.f($data.storePickerResults, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name),
        b: item.address
      }, item.address ? {
        c: common_vendor.t(item.address)
      } : {}, {
        d: $options.isStoreItemSelected(item)
      }, $options.isStoreItemSelected(item) ? {} : {}, {
        e: item.id || item.storeId,
        f: $options.isStoreItemSelected(item) ? 1 : "",
        g: common_vendor.o(($event) => $options.onStoreItemTap(item), item.id || item.storeId)
      });
    })
  }), {
    aJ: common_vendor.o((...args) => $options.closeStorePicker && $options.closeStorePicker(...args), "b2"),
    aK: common_vendor.o((...args) => $options.confirmStorePicker && $options.confirmStorePicker(...args), "6b"),
    aL: common_vendor.sr("storePickerPopup", "3d4fcdfc-3"),
    aM: common_vendor.p({
      type: "bottom",
      ["background-color"]: "#141414",
      ["border-radius"]: "24rpx 24rpx 0 0"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-3d4fcdfc"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/mine/admin/match-list/match-list.js.map
