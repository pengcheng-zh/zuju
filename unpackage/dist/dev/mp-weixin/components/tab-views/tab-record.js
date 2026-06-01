"use strict";
const common_vendor = require("../../common/vendor.js");
const utils_api = require("../../utils/api.js");
const _sfc_main = {
  name: "TabRecord",
  props: { active: { type: Boolean, default: false } },
  data() {
    return {
      timeOptions: [
        { label: "全部时间", value: "all" },
        { label: "最近一周", value: "week" },
        { label: "最近一月", value: "month" },
        { label: "今年", value: "year" }
      ],
      typeOptions: [
        { label: "全部对局", value: "all" },
        { label: "仅获胜", value: "win" },
        { label: "仅奖励圈", value: "reward" }
      ],
      timeFilter: "all",
      typeFilter: "all",
      pendingTimeFilter: "all",
      pendingTypeFilter: "all",
      stats: { total: 0, wins: 0, winRate: 0, rewardCircle: 0 },
      recordList: [],
      listLoading: false
    };
  },
  computed: {
    currentTimeLabel() {
      var _a;
      return ((_a = this.timeOptions.find((t) => t.value === this.timeFilter)) == null ? void 0 : _a.label) || "全部时间";
    },
    currentTypeLabel() {
      var _a;
      return ((_a = this.typeOptions.find((t) => t.value === this.typeFilter)) == null ? void 0 : _a.label) || "全部对局";
    }
  },
  watch: {
    active(v) {
      if (v) {
        this.loadStats();
        this.loadList();
      }
    }
  },
  mounted() {
    if (this.active) {
      this.loadStats();
      this.loadList();
    }
  },
  methods: {
    async loadStats() {
      const res = await utils_api.getMatchStats();
      if ((res == null ? void 0 : res.result) && res.object)
        this.stats = res.object;
    },
    async loadList() {
      var _a;
      this.listLoading = true;
      const params = { timeRange: this.timeFilter };
      if (this.typeFilter === "win")
        params.matchType = "win";
      else if (this.typeFilter === "reward")
        params.matchType = "reward";
      const res = await utils_api.getMatchRecordList(params);
      this.listLoading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list))
        this.recordList = res.object.list;
      else
        this.recordList = [];
    },
    openTimePopup() {
      var _a;
      this.pendingTimeFilter = this.timeFilter;
      (_a = this.$refs.timePopup) == null ? void 0 : _a.open();
    },
    closeTimePopup() {
      var _a;
      (_a = this.$refs.timePopup) == null ? void 0 : _a.close();
    },
    confirmTime() {
      this.timeFilter = this.pendingTimeFilter;
      this.loadList();
      this.closeTimePopup();
    },
    openTypePopup() {
      var _a;
      this.pendingTypeFilter = this.typeFilter;
      (_a = this.$refs.typePopup) == null ? void 0 : _a.open();
    },
    closeTypePopup() {
      var _a;
      (_a = this.$refs.typePopup) == null ? void 0 : _a.close();
    },
    confirmType() {
      this.typeFilter = this.pendingTypeFilter;
      this.loadList();
      this.closeTypePopup();
    },
    goDetail(id) {
      if (id) {
        common_vendor.index.navigateTo({ url: `/pages/record/match-record-detail/match-record-detail?matchId=${id}` });
      }
    },
    rankLabel(item) {
      const ranking = item.ranking ?? item.rank;
      if (ranking === 1)
        return "冠军";
      if (ranking === 2)
        return "亚军";
      if (ranking === 3)
        return "季军";
      if (ranking != null)
        return `第${ranking}名`;
      if (item.isWinner)
        return "获胜";
      if (item.enterFinal)
        return "进圈";
      return "未进圈";
    },
    rankTagClass(item) {
      const ranking = item.ranking ?? item.rank;
      if (ranking === 1)
        return "rank-champion";
      if (ranking === 2)
        return "rank-second";
      if (ranking === 3)
        return "rank-third";
      if (ranking != null && ranking <= 10)
        return "rank-top";
      if (item.isWinner || item.enterFinal)
        return "rank-circle";
      return "rank-normal";
    },
    formatTime(time) {
      if (!time)
        return "--";
      const normalized = String(time).replace(" ", "T");
      const date = new Date(normalized);
      if (isNaN(date.getTime()))
        return String(time).split(/[ T]/)[0] || "--";
      const y = String(date.getFullYear()).padStart(4, "0");
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      const h = String(date.getHours()).padStart(2, "0");
      const min = String(date.getMinutes()).padStart(2, "0");
      return `${y}-${m}-${d} ${h}:${min}`;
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
  var _a, _b, _c, _d;
  return common_vendor.e({
    a: common_vendor.t(((_a = $data.stats) == null ? void 0 : _a.joinMatchCount) || 0),
    b: common_vendor.t(((_b = $data.stats) == null ? void 0 : _b.winnerCount) || 0),
    c: common_vendor.t(((_c = $data.stats) == null ? void 0 : _c.winnerRate) || 0),
    d: common_vendor.t(((_d = $data.stats) == null ? void 0 : _d.enterFinalCount) || 0),
    e: common_vendor.t($options.currentTimeLabel),
    f: common_vendor.o((...args) => $options.openTimePopup && $options.openTimePopup(...args), "c0"),
    g: common_vendor.t($options.currentTypeLabel),
    h: common_vendor.o((...args) => $options.openTypePopup && $options.openTypePopup(...args), "96"),
    i: $data.listLoading
  }, $data.listLoading ? {} : !$data.recordList.length ? {} : {
    k: common_vendor.f($data.recordList, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.matchName || "未命名比赛"),
        b: common_vendor.t($options.rankLabel(item)),
        c: common_vendor.n($options.rankTagClass(item)),
        d: common_vendor.t(item.storeName || "--"),
        e: common_vendor.t($options.formatTime(item.matchTime)),
        f: common_vendor.t(item.finalScore ?? "--"),
        g: item.id,
        h: common_vendor.o(($event) => $options.goDetail(item.matchId || item.id), item.id)
      };
    })
  }, {
    j: !$data.recordList.length,
    l: common_vendor.f($data.timeOptions, (opt, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(opt.label),
        b: $data.pendingTimeFilter === opt.value
      }, $data.pendingTimeFilter === opt.value ? {} : {}, {
        c: opt.value,
        d: $data.pendingTimeFilter === opt.value ? 1 : "",
        e: common_vendor.o(($event) => $data.pendingTimeFilter = opt.value, opt.value)
      });
    }),
    m: common_vendor.o((...args) => $options.closeTimePopup && $options.closeTimePopup(...args), "38"),
    n: common_vendor.o((...args) => $options.confirmTime && $options.confirmTime(...args), "29"),
    o: common_vendor.sr("timePopup", "8a672a1c-0"),
    p: common_vendor.p({
      type: "bottom",
      borderRadius: "24rpx 24rpx 0 0",
      ["background-color"]: "#1a1a1a"
    }),
    q: common_vendor.f($data.typeOptions, (opt, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(opt.label),
        b: $data.pendingTypeFilter === opt.value
      }, $data.pendingTypeFilter === opt.value ? {} : {}, {
        c: opt.value,
        d: $data.pendingTypeFilter === opt.value ? 1 : "",
        e: common_vendor.o(($event) => $data.pendingTypeFilter = opt.value, opt.value)
      });
    }),
    r: common_vendor.o((...args) => $options.closeTypePopup && $options.closeTypePopup(...args), "04"),
    s: common_vendor.o((...args) => $options.confirmType && $options.confirmType(...args), "24"),
    t: common_vendor.sr("typePopup", "8a672a1c-1"),
    v: common_vendor.p({
      type: "bottom",
      borderRadius: "24rpx 24rpx 0 0",
      ["background-color"]: "#1a1a1a"
    }),
    w: $props.active
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-8a672a1c"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/tab-views/tab-record.js.map
