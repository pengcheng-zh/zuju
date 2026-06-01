"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = {
  name: "TabSquare",
  props: { active: { type: Boolean, default: false } },
  data() {
    return {
      subTabs: ["进行中的对局", "组局中的房间"],
      subTabIndex: 0,
      hallLevelTabs: ["全部对局", "A级别", "B级别", "C级别"],
      hallLevelIndex: 0,
      ongoingList: [],
      ongoingLoading: false,
      ongoingPage: 1,
      ongoingPageSize: 20,
      ongoingHasMore: true,
      lobbyList: [],
      lobbyLoading: false,
      lobbyPage: 1,
      lobbyPageSize: 20,
      lobbyHasMore: true,
      announcement: {
        id: "",
        title: "",
        content: ""
      }
    };
  },
  computed: {
    currentList() {
      return this.subTabIndex === 0 ? this.ongoingList : this.lobbyList;
    },
    currentLoading() {
      return this.subTabIndex === 0 ? this.ongoingLoading : this.lobbyLoading;
    },
    currentHasMore() {
      return this.subTabIndex === 0 ? this.ongoingHasMore : this.lobbyHasMore;
    },
    hallEmptyText() {
      const label = this.getHallLevelLabel();
      if (this.subTabIndex === 0) {
        if (!label)
          return "暂无进行中的对局";
        return `暂无${label}级别进行中的对局`;
      }
      if (!label)
        return "暂无组局中的房间";
      return `暂无${label}级别组局中的房间`;
    }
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
    }
  },
  methods: {
    refresh() {
      this.loadOngoing(true);
      this.loadPreparing(true);
    },
    onHallLevelChange(index) {
      if (this.hallLevelIndex === index)
        return;
      this.hallLevelIndex = index;
      this.loadOngoing(true);
      this.loadPreparing(true);
    },
    /** A/B/C 级别对应 currentLevel 1/2/3，index 0 为全部 */
    getHallCurrentLevel() {
      if (this.hallLevelIndex <= 0)
        return null;
      return this.hallLevelIndex;
    },
    getHallLevelLabel() {
      const labels = [null, "A", "B", "C"];
      return labels[this.hallLevelIndex] || null;
    },
    filterByLevel(list) {
      const level = this.getHallCurrentLevel();
      if (level == null)
        return list;
      return list.filter((item) => Number(item.currentLevel) === level);
    },
    async loadOngoing(reset = false) {
      var _a;
      if (this.ongoingLoading)
        return;
      if (!reset && !this.ongoingHasMore)
        return;
      if (reset) {
        this.ongoingPage = 1;
        this.ongoingList = [];
        this.ongoingHasMore = true;
      }
      this.ongoingLoading = true;
      const params = {
        page: this.ongoingPage,
        limit: this.ongoingPageSize
      };
      const level = this.getHallCurrentLevel();
      if (level != null)
        params.level = level;
      const res = await utils_api.getOngoingMatches(params);
      this.ongoingLoading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list)) {
        const list = res.object.list;
        this.ongoingList = reset ? list : [...this.ongoingList, ...list];
        const rawLen = res.object.list.length;
        if (this.hallLevelIndex > 0) {
          this.ongoingHasMore = rawLen >= this.ongoingPageSize;
        } else {
          const total = res.object.total;
          if (total != null) {
            this.ongoingHasMore = this.ongoingList.length < total;
          } else {
            this.ongoingHasMore = rawLen >= this.ongoingPageSize;
          }
        }
      } else if (reset) {
        this.ongoingList = [];
        this.ongoingHasMore = false;
      }
    },
    async loadPreparing(reset = false) {
      var _a, _b, _c, _d, _e;
      if (this.lobbyLoading)
        return;
      if (!reset && !this.lobbyHasMore)
        return;
      if (reset) {
        this.lobbyPage = 1;
        this.lobbyList = [];
        this.lobbyHasMore = true;
      }
      this.lobbyLoading = true;
      const params = {
        page: this.lobbyPage,
        limit: this.lobbyPageSize
      };
      const level = this.getHallCurrentLevel();
      if (level != null)
        params.level = level;
      const res = await utils_api.getPreparingMatches(params);
      this.lobbyLoading = false;
      let list = [];
      if ((res == null ? void 0 : res.result) && ((_b = (_a = res.object) == null ? void 0 : _a.list) == null ? void 0 : _b.length)) {
        list = res.object.list;
      }
      if (list.length) {
        this.lobbyList = reset ? list : [...this.lobbyList, ...list];
        const rawLen = ((_d = (_c = res == null ? void 0 : res.object) == null ? void 0 : _c.list) == null ? void 0 : _d.length) ?? list.length;
        if (this.hallLevelIndex > 0) {
          this.lobbyHasMore = rawLen >= this.lobbyPageSize;
        } else {
          const total = (_e = res == null ? void 0 : res.object) == null ? void 0 : _e.total;
          if (total != null) {
            this.lobbyHasMore = this.lobbyList.length < total;
          } else {
            this.lobbyHasMore = rawLen >= this.lobbyPageSize;
          }
        }
      } else if (reset && !this.lobbyList.length) {
        this.lobbyHasMore = false;
      }
    },
    loadMoreCurrent() {
      if (this.subTabIndex === 0) {
        if (!this.ongoingHasMore || this.ongoingLoading)
          return;
        this.ongoingPage++;
        this.loadOngoing(false);
      } else {
        if (!this.lobbyHasMore || this.lobbyLoading)
          return;
        this.lobbyPage++;
        this.loadPreparing(false);
      }
    },
    displayRoomName(item) {
      return item.roomName || item.name || item.matchName || "未命名房间";
    },
    formatLevel(item) {
      if (item.levelLabel)
        return item.levelLabel;
      const levelMap = { 1: "A级别", 2: "B级别", 3: "C级别" };
      const lv = Number(item.currentLevel);
      if (levelMap[lv])
        return levelMap[lv];
      if (item.currentLevel != null && item.currentLevel !== "")
        return `级别 ${item.currentLevel}`;
      return "--";
    },
    formatDuration(item) {
      if (item.status === "A") {
        const raw2 = item.matchTime || item.startTime || item.createTime;
        if (!raw2)
          return "待开始";
        const start2 = new Date(String(raw2).replace(" ", "T"));
        if (isNaN(start2.getTime()))
          return "待开始";
        if (Date.now() < start2.getTime())
          return "待开始";
      }
      if (item.status && item.status !== "P") {
        return item.durationText || "--";
      }
      const raw = item.matchTime || item.startTime || item.createTime;
      if (!raw)
        return "--";
      const start = new Date(String(raw).replace(" ", "T"));
      if (isNaN(start.getTime()))
        return "--";
      const diff = Date.now() - start.getTime();
      if (diff < 0)
        return "待开始";
      const h = Math.floor(diff / 36e5);
      const m = Math.floor(diff % 36e5 / 6e4);
      if (h > 0)
        return `${h}小时${m}分`;
      return `${Math.max(1, m)}分钟`;
    },
    itemStatusText(item) {
      const s = item.status;
      if (s === "P")
        return "进行中";
      if (s === "F")
        return "已结束";
      if (s === "A")
        return "等待中";
      return item.statusText || "组局中";
    },
    itemStatusTagClass(item) {
      const s = item.status;
      if (s === "P")
        return "tag--ongoing";
      if (s === "F")
        return "tag--ended";
      if (s === "A")
        return "tag--waiting";
      return "tag--waiting";
    },
    goMatchDetail(id) {
      if (!id)
        return;
      common_vendor.index.navigateTo({ url: `/pages/square/match-detail/match-detail?id=${id}` });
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
    a: common_vendor.f($data.subTabs, (t, i, i0) => {
      return {
        a: common_vendor.t(t),
        b: i,
        c: $data.subTabIndex === i ? 1 : "",
        d: common_vendor.o(($event) => $data.subTabIndex = i, i)
      };
    }),
    b: common_vendor.f($data.hallLevelTabs, (t, i, i0) => {
      return {
        a: common_vendor.t(t),
        b: i,
        c: $data.hallLevelIndex === i ? 1 : "",
        d: common_vendor.o(($event) => $options.onHallLevelChange(i), i)
      };
    }),
    c: $options.currentLoading && !$options.currentList.length
  }, $options.currentLoading && !$options.currentList.length ? {} : {}, {
    d: !$options.currentLoading && !$options.currentList.length
  }, !$options.currentLoading && !$options.currentList.length ? {
    e: common_vendor.t($options.hallEmptyText)
  } : {}, {
    f: common_vendor.f($options.currentList, (item, k0, i0) => {
      return {
        a: common_vendor.t($options.displayRoomName(item)),
        b: common_vendor.t($options.itemStatusText(item)),
        c: common_vendor.n($options.itemStatusTagClass(item)),
        d: common_vendor.t($options.formatLevel(item)),
        e: common_vendor.t(item.startTime),
        f: common_vendor.t($options.formatDuration(item)),
        g: item.id,
        h: common_vendor.o(($event) => $options.goMatchDetail(item.id), item.id)
      };
    }),
    g: common_assets._imports_0$1,
    h: common_assets._imports_1,
    i: common_assets._imports_2,
    j: $options.currentLoading && $options.currentList.length
  }, $options.currentLoading && $options.currentList.length ? {} : $options.currentList.length && !$options.currentHasMore ? {} : {}, {
    k: $options.currentList.length && !$options.currentHasMore,
    l: common_vendor.o((...args) => $options.loadMoreCurrent && $options.loadMoreCurrent(...args), "d2"),
    m: common_vendor.t($data.announcement.title || "最新公告"),
    n: common_vendor.t($data.announcement.content || ""),
    o: common_vendor.o((...args) => $options.closeAnnouncementPopup && $options.closeAnnouncementPopup(...args), "31"),
    p: common_vendor.sr("announcementPopup", "bb63b79c-0"),
    q: common_vendor.p({
      type: "center",
      ["background-color"]: "#1a1a1a",
      ["border-radius"]: "20rpx"
    }),
    r: $props.active
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-bb63b79c"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/tab-views/tab-square.js.map
