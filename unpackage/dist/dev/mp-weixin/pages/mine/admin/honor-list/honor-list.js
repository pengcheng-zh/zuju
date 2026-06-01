"use strict";
const common_vendor = require("../../../../common/vendor.js");
const utils_api = require("../../../../utils/api.js");
const utils_request = require("../../../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      list: [],
      loading: true,
      editingHonor: {
        id: "",
        name: "",
        imageUrl: ""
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
      const res = await utils_api.getHonorList();
      this.loading = false;
      if ((res == null ? void 0 : res.result) && ((_a = res.object) == null ? void 0 : _a.list))
        this.list = res.object.list;
      else if ((res == null ? void 0 : res.result) && Array.isArray(res.object))
        this.list = res.object;
    },
    formatTime(time) {
      if (!time)
        return "--";
      const date = new Date(time);
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    },
    resetEditingHonor() {
      this.editingHonor = { id: "", name: "", imageUrl: "" };
    },
    openCreatePopup() {
      var _a;
      this.resetEditingHonor();
      (_a = this.$refs.honorPopup) == null ? void 0 : _a.open();
    },
    openEditPopup(item) {
      var _a;
      this.editingHonor = {
        id: item.id || "",
        name: item.name || item.honorName || "",
        imageUrl: item.imageUrl || item.image || ""
      };
      (_a = this.$refs.honorPopup) == null ? void 0 : _a.open();
    },
    closePopup() {
      var _a;
      (_a = this.$refs.honorPopup) == null ? void 0 : _a.close();
    },
    chooseImage() {
      common_vendor.index.chooseImage({
        count: 1,
        sizeType: ["compressed"],
        sourceType: ["album", "camera"],
        success: async (res) => {
          var _a;
          const tempPath = res.tempFilePaths[0];
          common_vendor.index.showLoading({ title: "上传中...", mask: true });
          const uploadRes = await utils_request.apiUpload(tempPath);
          common_vendor.index.hideLoading();
          if ((uploadRes == null ? void 0 : uploadRes.result) && ((_a = uploadRes.object) == null ? void 0 : _a.url)) {
            this.editingHonor.imageUrl = uploadRes.object.url;
          } else if ((uploadRes == null ? void 0 : uploadRes.result) && uploadRes.object) {
            this.editingHonor.imageUrl = uploadRes.object;
          } else {
            common_vendor.index.showToast({ title: "上传失败", icon: "none" });
          }
        }
      });
    },
    async saveHonor() {
      if (!this.editingHonor.name) {
        common_vendor.index.showToast({ title: "请输入荣誉名称", icon: "none" });
        return;
      }
      if (!this.editingHonor.imageUrl) {
        common_vendor.index.showToast({ title: "请上传荣誉图片", icon: "none" });
        return;
      }
      common_vendor.index.showLoading({ title: "保存中...", mask: true });
      const res = await utils_api.saveHonor(this.editingHonor);
      common_vendor.index.hideLoading();
      if (res == null ? void 0 : res.result) {
        common_vendor.index.showToast({ title: "保存成功", icon: "success" });
        this.closePopup();
        this.fetch();
      } else {
        common_vendor.index.showToast({ title: (res == null ? void 0 : res.message) || "保存失败", icon: "none" });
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
    a: common_vendor.o((...args) => $options.openCreatePopup && $options.openCreatePopup(...args), "9b"),
    b: $data.loading
  }, $data.loading ? {} : !$data.list.length ? {} : {
    d: common_vendor.f($data.list, (item, k0, i0) => {
      return {
        a: item.imageUrl || item.image || "/static/logo.png",
        b: common_vendor.t(item.name || item.honorName || "--"),
        c: common_vendor.t($options.formatTime(item.createTime)),
        d: common_vendor.o(($event) => $options.openEditPopup(item), item.id),
        e: item.id
      };
    })
  }, {
    c: !$data.list.length,
    e: common_vendor.t($data.editingHonor.id ? "编辑荣誉" : "新建荣誉"),
    f: $data.editingHonor.name,
    g: common_vendor.o(($event) => $data.editingHonor.name = $event.detail.value, "66"),
    h: $data.editingHonor.imageUrl
  }, $data.editingHonor.imageUrl ? {
    i: $data.editingHonor.imageUrl
  } : {}, {
    j: common_vendor.o((...args) => $options.chooseImage && $options.chooseImage(...args), "ea"),
    k: common_vendor.o((...args) => $options.closePopup && $options.closePopup(...args), "ce"),
    l: common_vendor.o((...args) => $options.saveHonor && $options.saveHonor(...args), "c5"),
    m: common_vendor.sr("honorPopup", "cf9d36da-0"),
    n: common_vendor.p({
      type: "center",
      ["background-color"]: "#141414",
      ["border-radius"]: "16rpx"
    })
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-cf9d36da"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/mine/admin/honor-list/honor-list.js.map
