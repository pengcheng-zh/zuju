"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_api = require("../../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      matchId: "",
      loading: true,
      detail: null
    };
  },
  computed: {
    myFinalRankText() {
      const d = this.detail;
      if (!d)
        return "--";
      const r = d.myRanking || "--";
      if (r == null || r === "")
        return "--";
      const n = Number(r);
      if (n === 1)
        return "第 1 名（冠军）";
      if (n === 2)
        return "第 2 名（亚军）";
      if (n === 3)
        return "第 3 名（季军）";
      return `第 ${r} 名`;
    }
  },
  onLoad(options) {
    this.matchId = options.matchId || options.id || "";
    if (this.matchId)
      this.fetch();
    else {
      this.loading = false;
    }
  },
  methods: {
    async fetch() {
      this.loading = true;
      const res = await utils_api.getMatchRecordDetail(this.matchId);
      this.loading = false;
      if ((res == null ? void 0 : res.result) && res.object)
        this.detail = res.object;
      else {
        this.detail = null;
        if (res == null ? void 0 : res.message)
          common_vendor.index.showToast({ title: res.message, icon: "none" });
      }
    },
    formatDateTime(time) {
      if (time == null || time === "")
        return "--";
      const normalized = String(time).replace(" ", "T");
      const date = new Date(normalized);
      if (isNaN(date.getTime()))
        return String(time);
      const y = String(date.getFullYear()).padStart(4, "0");
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      const h = String(date.getHours()).padStart(2, "0");
      const min = String(date.getMinutes()).padStart(2, "0");
      return `${y}-${m}-${d} ${h}:${min}`;
    },
    rowRank(row) {
      return row.ranking ?? row.rank ?? "--";
    },
    rankRowClass(row) {
      const r = Number(this.rowRank(row));
      if (r === 1)
        return "rank-row--gold";
      if (r === 2)
        return "rank-row--silver";
      if (r === 3)
        return "rank-row--bronze";
      return "";
    },
    topRankBadge(row) {
      const r = Number(this.rowRank(row));
      if (r === 1)
        return "冠";
      if (r === 2)
        return "亚";
      if (r === 3)
        return "季";
      return "";
    },
    /** 第四名及以后不展示得分/得票，仅显示「无奖励」 */
    isAfterThird(row) {
      const r = Number(this.rowRank(row));
      if (Number.isNaN(r))
        return false;
      return r > 3;
    },
    prizeTicketText(row) {
      const t = row.prizeTicket;
      return "得票 " + (t != null && t !== "" ? t : "--");
    },
    rowBackgroundUrl(row) {
      if (!row)
        return "";
      return row.userBackgroundUrl || row.honorImageUrl || row.backgroundUrl || "";
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : !$data.detail ? {} : common_vendor.e({
    c: common_vendor.t($data.detail.name),
    d: common_vendor.t($data.detail.storeName),
    e: common_vendor.t($data.detail.storeAddress),
    f: common_vendor.t($data.detail.costTime),
    g: common_vendor.t($data.detail.userReliveCount),
    h: common_vendor.t($data.detail.mushReliveCount),
    i: common_vendor.t($data.detail.startTime),
    j: common_vendor.t($data.detail.endTime),
    k: common_vendor.t($options.myFinalRankText),
    l: !$data.detail.rankingList.length
  }, !$data.detail.rankingList.length ? {} : {
    m: common_vendor.f($data.detail.rankingList, (row, idx, i0) => {
      return common_vendor.e({
        a: $options.rowBackgroundUrl(row)
      }, $options.rowBackgroundUrl(row) ? {
        b: $options.rowBackgroundUrl(row)
      } : {}, {
        c: $options.rowBackgroundUrl(row)
      }, $options.rowBackgroundUrl(row) ? {} : {}, {
        d: $options.topRankBadge(row)
      }, $options.topRankBadge(row) ? {
        e: common_vendor.t($options.topRankBadge(row)),
        f: common_vendor.n("rank-top-badge--" + Number($options.rowRank(row)))
      } : {
        g: common_vendor.t($options.rowRank(row))
      }, {
        h: row.avatar || "/static/logo.png",
        i: common_vendor.t(row.username),
        j: common_vendor.t(row.userNo),
        k: $options.isAfterThird(row)
      }, $options.isAfterThird(row) ? {} : {
        l: common_vendor.t(row.finalScore ?? "--"),
        m: common_vendor.t($options.prizeTicketText(row))
      }, {
        n: row.userId || idx,
        o: common_vendor.n($options.rankRowClass(row)),
        p: common_vendor.n({
          "has-row-bg": !!$options.rowBackgroundUrl(row)
        })
      });
    })
  }), {
    b: !$data.detail
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-c145361c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/record/match-record-detail/match-record-detail.js.map
