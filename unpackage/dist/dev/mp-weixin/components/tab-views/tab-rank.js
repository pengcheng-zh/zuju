"use strict";
const utils_api = require("../../utils/api.js");
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  name: "TabRank",
  props: { active: { type: Boolean, default: false } },
  data() {
    return {
      rankingInfo: {
        userRanking: {},
        userListRanking: [],
        seasonOptions: [],
        rankingTypeOptions: []
      },
      currentSeasonId: null,
      currentRankingTypeId: null,
      pendingSeasonId: null,
      pendingRankingTypeId: null,
      listLoading: false
    };
  },
  computed: {
    currentTime() {
      const d = /* @__PURE__ */ new Date();
      const pad = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    },
    seasonLocaldata() {
      return (this.rankingInfo.seasonOptions || []).map((s) => ({ text: s.name, value: s.id }));
    },
    rankingTypeLocaldata() {
      return (this.rankingInfo.rankingTypeOptions || []).map((o) => ({ text: o.name, value: o.id }));
    },
    currentSeasonName() {
      const opt = (this.rankingInfo.seasonOptions || []).find((s) => s.id === this.currentSeasonId);
      return (opt == null ? void 0 : opt.name) || "请选择赛季";
    },
    currentRankingTypeName() {
      const opt = (this.rankingInfo.rankingTypeOptions || []).find((o) => o.id === this.currentRankingTypeId);
      return (opt == null ? void 0 : opt.name) || "--";
    },
    myRankValue() {
      const r = this.rankingInfo.userRanking;
      if (!r)
        return null;
      return this.getItemRankingValue(r);
    }
  },
  watch: {
    active(v) {
      if (v)
        this.loadRankingInfo();
    }
  },
  mounted() {
    if (this.active)
      this.loadRankingInfo();
  },
  methods: {
    async loadRankingInfo() {
      this.listLoading = true;
      const params = {};
      if (this.currentSeasonId != null)
        params.seasonId = this.currentSeasonId;
      if (this.currentRankingTypeId)
        params.rankingTypeId = this.currentRankingTypeId;
      const res = await utils_api.getRankingInfo(params);
      this.listLoading = false;
      if ((res == null ? void 0 : res.result) && res.object) {
        this.rankingInfo = res.object;
        if (this.currentSeasonId == null && (this.rankingInfo.seasonOptions || []).length) {
          this.currentSeasonId = this.rankingInfo.seasonOptions[0].id;
        }
        if (this.currentRankingTypeId == null && (this.rankingInfo.rankingTypeOptions || []).length) {
          this.currentRankingTypeId = this.rankingInfo.rankingTypeOptions[0].id;
        }
      }
    },
    openSeasonPopup() {
      var _a;
      this.pendingSeasonId = this.currentSeasonId;
      (_a = this.$refs.seasonPopup) == null ? void 0 : _a.open();
    },
    closeSeasonPopup() {
      var _a;
      (_a = this.$refs.seasonPopup) == null ? void 0 : _a.close();
    },
    confirmSeason() {
      this.currentSeasonId = this.pendingSeasonId;
      this.loadRankingInfo();
      this.closeSeasonPopup();
    },
    openRankingTypePopup() {
      var _a;
      this.pendingRankingTypeId = this.currentRankingTypeId;
      (_a = this.$refs.rankingTypePopup) == null ? void 0 : _a.open();
    },
    closeRankingTypePopup() {
      var _a;
      (_a = this.$refs.rankingTypePopup) == null ? void 0 : _a.close();
    },
    confirmRankingType() {
      this.currentRankingTypeId = this.pendingRankingTypeId;
      this.loadRankingInfo();
      this.closeRankingTypePopup();
    },
    getItemRankingValue(item) {
      if (this.currentRankingTypeId === 1) {
        return item.rankingScore;
      }
      if (this.currentRankingTypeId === 2) {
        const n = Number(item.winnerRate);
        return (n <= 1 ? n * 100 : n).toFixed(1) + "%";
      }
      if (this.currentRankingTypeId === 3) {
        return item.joinMatchCount;
      }
      if (this.currentRankingTypeId === 4) {
        return item.mushReliveCount;
      }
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
  var _a;
  return common_vendor.e({
    a: common_vendor.t($options.currentTime),
    b: common_vendor.t(((_a = $data.rankingInfo.userRanking) == null ? void 0 : _a.ranking) ?? "--"),
    c: common_vendor.t($options.myRankValue ?? "--"),
    d: common_vendor.t($options.currentRankingTypeName),
    e: common_vendor.t($options.currentSeasonName),
    f: common_vendor.o((...args) => $options.openSeasonPopup && $options.openSeasonPopup(...args), "e1"),
    g: common_vendor.t($options.currentRankingTypeName),
    h: common_vendor.o((...args) => $options.openRankingTypePopup && $options.openRankingTypePopup(...args), "13"),
    i: $data.listLoading
  }, $data.listLoading ? {} : !$data.rankingInfo.userListRanking.length ? {} : {
    k: common_vendor.f($data.rankingInfo.userListRanking, (item, index, i0) => {
      return common_vendor.e({
        a: item.honorImageUrl
      }, item.honorImageUrl ? {
        b: item.honorImageUrl
      } : {}, {
        c: item.honorImageUrl
      }, item.honorImageUrl ? {} : {}, {
        d: index < 3
      }, index < 3 ? {
        e: `/static/icons/icon-rank-${index + 1}.png`
      } : {
        f: common_vendor.t(index + 1)
      }, {
        g: index < 3 ? 1 : "",
        h: item.avatar || "/static/logo.png",
        i: common_vendor.t(item.username || item.nickName || "--"),
        j: common_vendor.t(item.joinMatchCount ?? "0"),
        k: common_vendor.t(item.winnerCount ?? "0"),
        l: common_vendor.t(item.enterFinalCount ?? "0"),
        m: common_vendor.t($options.getItemRankingValue(item)),
        n: item.userId || index,
        o: item.honorImageUrl ? 1 : ""
      });
    })
  }, {
    j: !$data.rankingInfo.userListRanking.length,
    l: common_vendor.f($options.seasonLocaldata, (opt, idx, i0) => {
      return common_vendor.e({
        a: common_vendor.t(opt.text),
        b: $data.pendingSeasonId === opt.value
      }, $data.pendingSeasonId === opt.value ? {} : {}, {
        c: opt.value,
        d: $data.pendingSeasonId === opt.value ? 1 : "",
        e: common_vendor.o(($event) => $data.pendingSeasonId = opt.value, opt.value)
      });
    }),
    m: common_vendor.o((...args) => $options.closeSeasonPopup && $options.closeSeasonPopup(...args), "a4"),
    n: common_vendor.o((...args) => $options.confirmSeason && $options.confirmSeason(...args), "18"),
    o: common_vendor.sr("seasonPopup", "cbc110b8-0"),
    p: common_vendor.p({
      type: "bottom",
      borderRadius: "24rpx 24rpx 0 0",
      ["background-color"]: "#1a1a1a"
    }),
    q: common_vendor.f($options.rankingTypeLocaldata, (opt, idx, i0) => {
      return common_vendor.e({
        a: common_vendor.t(opt.text),
        b: $data.pendingRankingTypeId === opt.value
      }, $data.pendingRankingTypeId === opt.value ? {} : {}, {
        c: opt.value,
        d: $data.pendingRankingTypeId === opt.value ? 1 : "",
        e: common_vendor.o(($event) => $data.pendingRankingTypeId = opt.value, opt.value)
      });
    }),
    r: common_vendor.o((...args) => $options.closeRankingTypePopup && $options.closeRankingTypePopup(...args), "c9"),
    s: common_vendor.o((...args) => $options.confirmRankingType && $options.confirmRankingType(...args), "5f"),
    t: common_vendor.sr("rankingTypePopup", "cbc110b8-1"),
    v: common_vendor.p({
      type: "bottom",
      borderRadius: "24rpx 24rpx 0 0",
      ["background-color"]: "#1a1a1a"
    }),
    w: $props.active
  });
}
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-cbc110b8"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/tab-views/tab-rank.js.map
