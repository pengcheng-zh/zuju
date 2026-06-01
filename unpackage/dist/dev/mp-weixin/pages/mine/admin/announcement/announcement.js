"use strict";
const common_vendor = require("../../../../common/vendor.js");
const utils_api = require("../../../../utils/api.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      loading: true,
      editingItem: { id: "", title: "", content: "" }
    };
  },
  onLoad() {
    this.fetchList();
  },
  onShow() {
    this.fetchList();
  },
  methods: {
    async fetchList() {
      var _a;
      this.loading = true;
      const res = await utils_api.getAnnouncementList();
      this.loading = false;
      if (res == null ? void 0 : res.result) {
        this.list = ((_a = res.object) == null ? void 0 : _a.list) ?? res.object ?? [];
      }
    },
    openPublishPopup() {
      var _a;
      this.editingItem = { id: "", title: "", content: "" };
      (_a = this.$refs.popup) == null ? void 0 : _a.open();
    },
    openEditPopup(item) {
      var _a;
      this.editingItem = { id: item.id, title: item.title, content: item.content };
      (_a = this.$refs.popup) == null ? void 0 : _a.open();
    },
    closePopup() {
      var _a;
      (_a = this.$refs.popup) == null ? void 0 : _a.close();
    },
    async saveItem() {
      const { title, content } = this.editingItem;
      if (!(title == null ? void 0 : title.trim())) {
        common_vendor.index.showToast({ title: "请输入标题", icon: "none" });
        return;
      }
      if (!(content == null ? void 0 : content.trim())) {
        common_vendor.index.showToast({ title: "请输入内容", icon: "none" });
        return;
      }
      common_vendor.index.showLoading({ title: "保存中...", mask: true });
      const res = await utils_api.saveAnnouncement({
        id: this.editingItem.id || void 0,
        title: title.trim(),
        content: content.trim()
      });
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: this.editingItem.id ? "已更新" : "已发布", icon: "success" });
        this.closePopup();
        this.fetchList();
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "操作失败", icon: "none" });
      }
    },
    stopItem(item) {
      common_vendor.index.showModal({
        title: "停止公告",
        content: `确定停止公告「${item.title}」？停止后该公告将不再展示。`,
        success: async (res) => {
          if (!res.confirm)
            return;
          common_vendor.index.showLoading({ title: "处理中...", mask: true });
          const result = await utils_api.stopAnnouncement(item.id);
          common_vendor.index.hideLoading();
          if (result == null ? void 0 : result.result) {
            common_vendor.index.showToast({ title: "已停止", icon: "success" });
            this.fetchList();
          } else {
            common_vendor.index.showToast({ title: (result == null ? void 0 : result.message) || "操作失败", icon: "none" });
          }
        }
      });
    },
    formatTime(t) {
      if (!t)
        return "--";
      return String(t).replace("T", " ").slice(0, 16);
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
    a: common_vendor.o((...args) => $options.openPublishPopup && $options.openPublishPopup(...args), "c7"),
    b: $data.loading
  }, $data.loading ? {} : !$data.list.length ? {} : {
    d: common_vendor.f($data.list, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.title),
        b: common_vendor.t(item.status === "A" ? "生效中" : "已停止"),
        c: common_vendor.n(item.status === "A" ? "status-active" : "status-stopped"),
        d: common_vendor.t(item.content),
        e: common_vendor.t($options.formatTime(item.createTime)),
        f: common_vendor.o(($event) => $options.openEditPopup(item), item.id),
        g: item.status === "A"
      }, item.status === "A" ? {
        h: common_vendor.o(($event) => $options.stopItem(item), item.id)
      } : {}, {
        i: item.id
      });
    })
  }, {
    c: !$data.list.length,
    e: common_vendor.t($data.editingItem.id ? "编辑公告" : "发布公告"),
    f: $data.editingItem.title,
    g: common_vendor.o(($event) => $data.editingItem.title = $event.detail.value, "99"),
    h: $data.editingItem.content,
    i: common_vendor.o(($event) => $data.editingItem.content = $event.detail.value, "20"),
    j: common_vendor.t(($data.editingItem.content || "").length),
    k: common_vendor.o((...args) => $options.closePopup && $options.closePopup(...args), "82"),
    l: common_vendor.t($data.editingItem.id ? "保存" : "发布"),
    m: common_vendor.o((...args) => $options.saveItem && $options.saveItem(...args), "ae"),
    n: common_vendor.sr("popup", "5b2e15ac-0"),
    o: common_vendor.p({
      type: "center",
      ["background-color"]: "#141414",
      ["border-radius"]: "16rpx"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-5b2e15ac"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/mine/admin/announcement/announcement.js.map
