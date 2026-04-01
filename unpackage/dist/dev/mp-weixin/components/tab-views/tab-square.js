"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  name: "TabSquare",
  props: { active: { type: Boolean, default: false } },
  data() {
    return {
      subTabs: ["进行中的对局", "店铺联盟"],
      subTabIndex: 0,
      mapCenter: { latitude: 31.335688, longitude: 120.617585 },
      markers: [],
      storesForMap: [],
      ongoingList: [],
      storeDataPage: 1,
      storeDataPageSize: 10,
      matchDataPage: 1,
      matchDataPageSize: 10,
      ongoingLoading: false,
      storeList: [],
      storesLoading: false,
      announcement: {
        id: "",
        title: "",
        content: ""
      }
    };
  },
  watch: {
    active(v) {
      if (v)
        this.refresh();
    }
  },
  mounted() {
    if (this.active) {
      this.refresh();
      this.checkAnnouncement();
    }
  },
  methods: {
    /** 地图、进行中列表、店铺联盟列表（不含公告弹窗） */
    refresh() {
      this.loadMapStores();
      this.loadOngoing();
      this.storeDataPage = 1;
      this.storeList = [];
      this.loadStores();
    },
    async loadMapStores() {
      var _a;
      const res = await utils_api.getStoresWithMatches();
      if (!(res == null ? void 0 : res.result) || !((_a = res.object) == null ? void 0 : _a.list))
        return;
      const list = res.object.list || [];
      this.storesForMap = list;
      this.markers = list.map((s, i) => {
        const n = Number(s.currentPlayerCount) || 0;
        const m = {
          id: i,
          latitude: s.latitude,
          longitude: s.longitude,
          title: s.name,
          width: 36,
          height: 36
        };
        if (n > 0) {
          m.callout = {
            content: `${n}人`,
            display: "ALWAYS",
            padding: 8,
            borderRadius: 8,
            fontSize: 13,
            color: "#ffffff",
            bgColor: "#ad1457",
            borderColor: "#ffffff"
          };
        }
        return m;
      });
    },
    async loadOngoing() {
      var _a;
      this.ongoingLoading = true;
      const res = await utils_api.getOngoingMatches();
      this.ongoingLoading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list))
        this.ongoingList = res.object.list;
    },
    async loadStores() {
      var _a;
      this.storesLoading = true;
      const res = await utils_api.getStoreAllianceList({ page: this.storeDataPage, limit: this.storeDataPageSize });
      this.storesLoading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list)) {
        this.storeList = [...this.storeList, ...res.object.list];
        this.storeDataPage += 1;
      } else {
        this.storeDataPage = 1;
        this.storeList = [];
      }
    },
    loadMoreOngoing() {
    },
    loadMoreStores() {
      this.loadStores();
    },
    onMarkerTap(e) {
      const store = this.storesForMap[e.detail.markerId];
      if (store == null ? void 0 : store.id)
        this.goStoreDetail(store.id);
    },
    goMatchDetail(id) {
      common_vendor.index.navigateTo({ url: `/pages/square/match-detail/match-detail?id=${id}` });
    },
    goStoreDetail(id) {
      common_vendor.index.navigateTo({ url: `/pages/square/store-detail/store-detail?id=${id}` });
    },
    async checkAnnouncement() {
      var _a;
      const res = await utils_api.getLatestAnnouncement();
      const ann = res == null ? void 0 : res.object;
      if (!ann || !ann.title && !ann.content)
        return;
      this.announcement = {
        id: ann.id || "",
        title: ann.title || "公告",
        content: ann.content || ""
      };
      (_a = this.$refs.announcementPopup) == null ? void 0 : _a.open();
    },
    closeAnnouncementPopup() {
      var _a;
      (_a = this.$refs.announcementPopup) == null ? void 0 : _a.close();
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
    a: $data.mapCenter.latitude,
    b: $data.mapCenter.longitude,
    c: $data.markers,
    d: common_vendor.o((...args) => $options.onMarkerTap && $options.onMarkerTap(...args)),
    e: common_vendor.f($data.subTabs, (t, i, i0) => {
      return {
        a: common_vendor.t(t),
        b: i,
        c: $data.subTabIndex === i ? 1 : "",
        d: common_vendor.o(($event) => $data.subTabIndex = i, i)
      };
    }),
    f: $data.ongoingLoading
  }, $data.ongoingLoading ? {} : !$data.ongoingList.length ? {} : {
    h: common_vendor.f($data.ongoingList, (item, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.name || "未命名比赛"),
        b: item.status
      }, item.status ? {
        c: common_vendor.t(item.status === "P" ? "进行中" : "已结束")
      } : {}, {
        d: common_vendor.t(item.playerCount),
        e: common_vendor.t(item.avgChips || "0"),
        f: common_vendor.t(item.currentLevel || "1"),
        g: common_vendor.t(item.minChips || "0"),
        h: common_vendor.t(item.maxChips || "0"),
        i: item.storeName
      }, item.storeName ? {
        j: common_assets._imports_0$1,
        k: common_vendor.t(item.storeName),
        l: common_vendor.n("match-store-name--" + item.storeId % 5)
      } : {}, {
        m: item.id,
        n: common_vendor.o(($event) => $options.goMatchDetail(item.id), item.id)
      });
    })
  }, {
    g: !$data.ongoingList.length,
    i: $data.subTabIndex === 0,
    j: common_vendor.o((...args) => $options.loadMoreOngoing && $options.loadMoreOngoing(...args)),
    k: $data.storesLoading
  }, $data.storesLoading ? {} : !$data.storeList.length ? {} : {
    m: common_vendor.f($data.storeList, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.name),
        b: common_vendor.t(item.currentMatchCount || 0),
        c: common_vendor.t(item.currentPlayerCount || 0),
        d: common_vendor.t(item.totalMatchCount || 0),
        e: common_vendor.t(item.totalPlayerCount || 0),
        f: item.id,
        g: common_vendor.o(($event) => $options.goStoreDetail(item.id), item.id)
      };
    })
  }, {
    l: !$data.storeList.length,
    n: $data.subTabIndex === 1,
    o: common_vendor.o((...args) => $options.loadMoreStores && $options.loadMoreStores(...args)),
    p: common_vendor.t($data.announcement.title || "最新公告"),
    q: common_vendor.t($data.announcement.content || ""),
    r: common_vendor.o((...args) => $options.closeAnnouncementPopup && $options.closeAnnouncementPopup(...args)),
    s: common_vendor.sr("announcementPopup", "bb63b79c-0"),
    t: common_vendor.p({
      type: "center",
      ["background-color"]: "#f0c4d8",
      ["border-radius"]: "20rpx"
    }),
    v: $props.active
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-bb63b79c"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/tab-views/tab-square.js.map
