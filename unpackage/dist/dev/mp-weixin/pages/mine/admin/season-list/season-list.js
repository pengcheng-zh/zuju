"use strict";
const common_vendor = require("../../../../common/vendor.js");
const utils_api = require("../../../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      loading: true,
      editingSeason: {
        id: "",
        name: "",
        startTime: "",
        endTime: ""
      }
    };
  },
  onLoad() {
    this.fetch();
  },
  methods: {
    async fetch() {
      var _a;
      this.loading = true;
      const res = await utils_api.getSeasonList();
      this.loading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list))
        this.list = res.object.list;
      else if ((res == null ? void 0 : res.result) && Array.isArray(res.object))
        this.list = res.object;
    },
    formatTime(time) {
      if (!time)
        return "--";
      if (typeof time === "string" && time.includes("-"))
        return time.split(" ")[0];
      const date = new Date(time);
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    },
    resetEditingSeason() {
      this.editingSeason = { id: "", name: "", startTime: "", endTime: "" };
    },
    openCreatePopup() {
      var _a;
      this.resetEditingSeason();
      (_a = this.$refs.seasonPopup) == null ? void 0 : _a.open();
    },
    openEditPopup(item) {
      var _a;
      this.editingSeason = {
        id: item.id || "",
        name: item.name || item.seasonName || "",
        startTime: this.formatTime(item.startTime),
        endTime: this.formatTime(item.endTime)
      };
      (_a = this.$refs.seasonPopup) == null ? void 0 : _a.open();
    },
    closePopup() {
      var _a;
      (_a = this.$refs.seasonPopup) == null ? void 0 : _a.close();
    },
    onStartTimeChange(e) {
      this.editingSeason.startTime = e.detail.value;
    },
    onEndTimeChange(e) {
      this.editingSeason.endTime = e.detail.value;
    },
    async saveSeason() {
      if (!this.editingSeason.name) {
        common_vendor.index.showToast({ title: "请输入赛季名称", icon: "none" });
        return;
      }
      if (!this.editingSeason.startTime) {
        common_vendor.index.showToast({ title: "请选择开始时间", icon: "none" });
        return;
      }
      if (!this.editingSeason.endTime) {
        common_vendor.index.showToast({ title: "请选择结束时间", icon: "none" });
        return;
      }
      common_vendor.index.showLoading({ title: "保存中...", mask: true });
      const res = await utils_api.saveSeason(this.editingSeason);
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: "保存成功", icon: "success" });
        this.closePopup();
        this.fetch();
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "保存失败", icon: "none" });
      }
    },
    confirmDeleteSeason(item) {
      const name = item.name || item.seasonName || "该赛季";
      const id = item.id;
      if (!id)
        return;
      common_vendor.index.showModal({
        title: "确认删除",
        content: `确定删除「${name}」吗？`,
        confirmColor: "#43a047",
        success: async (res) => {
          if (!res.confirm)
            return;
          common_vendor.index.showLoading({ title: "删除中...", mask: true });
          const r = await utils_api.deleteSeason(id);
          common_vendor.index.hideLoading();
          if (r == null ? void 0 : r.result) {
            common_vendor.index.showToast({ title: "已删除", icon: "success" });
            this.fetch();
          } else {
            common_vendor.index.showToast({ title: (r == null ? void 0 : r.message) || "删除失败", icon: "none" });
          }
        }
      });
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
    a: common_vendor.o((...args) => $options.openCreatePopup && $options.openCreatePopup(...args), "9b"),
    b: $data.loading
  }, $data.loading ? {} : !$data.list.length ? {} : {
    d: common_vendor.f($data.list, (item, k0, i0) => {
      return {
        a: common_vendor.t(item.name || item.seasonName || "--"),
        b: common_vendor.t($options.formatTime(item.startTime)),
        c: common_vendor.t($options.formatTime(item.endTime)),
        d: common_vendor.o(($event) => $options.openEditPopup(item), item.id),
        e: common_vendor.o(($event) => $options.confirmDeleteSeason(item), item.id),
        f: item.id
      };
    })
  }, {
    c: !$data.list.length,
    e: common_vendor.t($data.editingSeason.id ? "编辑赛季" : "新建赛季"),
    f: $data.editingSeason.name,
    g: common_vendor.o(($event) => $data.editingSeason.name = $event.detail.value, "cd"),
    h: $data.editingSeason.startTime
  }, $data.editingSeason.startTime ? {
    i: common_vendor.t($data.editingSeason.startTime)
  } : {}, {
    j: $data.editingSeason.startTime,
    k: common_vendor.o((...args) => $options.onStartTimeChange && $options.onStartTimeChange(...args), "70"),
    l: $data.editingSeason.endTime
  }, $data.editingSeason.endTime ? {
    m: common_vendor.t($data.editingSeason.endTime)
  } : {}, {
    n: $data.editingSeason.endTime,
    o: common_vendor.o((...args) => $options.onEndTimeChange && $options.onEndTimeChange(...args), "28"),
    p: common_vendor.o((...args) => $options.closePopup && $options.closePopup(...args), "b2"),
    q: common_vendor.o((...args) => $options.saveSeason && $options.saveSeason(...args), "e6"),
    r: common_vendor.sr("seasonPopup", "15546df9-0"),
    s: common_vendor.p({
      type: "center",
      ["background-color"]: "#141414",
      ["border-radius"]: "16rpx"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-15546df9"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/mine/admin/season-list/season-list.js.map
