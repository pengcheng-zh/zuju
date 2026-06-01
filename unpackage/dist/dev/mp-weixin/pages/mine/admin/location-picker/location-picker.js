"use strict";
const common_vendor = require("../../../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      center: {
        latitude: 39.908823,
        longitude: 116.39747
      },
      markers: [],
      selectedLat: "",
      selectedLng: ""
    };
  },
  computed: {
    canConfirm() {
      return this.selectedLat && this.selectedLng;
    }
  },
  onLoad() {
    this.getCurrentLocation();
  },
  methods: {
    getCurrentLocation() {
      common_vendor.index.getLocation({
        type: "gcj02",
        success: (res) => {
          this.center = { latitude: res.latitude, longitude: res.longitude };
          this.selectedLat = res.latitude;
          this.selectedLng = res.longitude;
          this.updateMarker(res.latitude, res.longitude);
        },
        fail: () => {
        }
      });
    },
    updateMarker(latitude, longitude) {
      this.markers = [{
        id: 1,
        latitude,
        longitude,
        width: 30,
        height: 30
      }];
    },
    onMapTap(e) {
      const { latitude, longitude } = e.detail;
      this.selectedLat = latitude;
      this.selectedLng = longitude;
      this.updateMarker(latitude, longitude);
    },
    onRegionChange(e) {
      if (e.type === "end" && e.causedBy === "drag") {
        const mapCtx = common_vendor.index.createMapContext("locationMap", this);
        mapCtx.getCenterLocation({
          success: (res) => {
            this.selectedLat = res.latitude;
            this.selectedLng = res.longitude;
            this.updateMarker(res.latitude, res.longitude);
          }
        });
      }
    },
    onCancel() {
      common_vendor.index.navigateBack();
    },
    onConfirm() {
      if (!this.selectedLat || !this.selectedLng) {
        common_vendor.index.showToast({ title: "请在地图上选择位置", icon: "none" });
        return;
      }
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      if (prevPage && prevPage.$vm) {
        prevPage.$vm.onLocationSelected({
          latitude: this.selectedLat,
          longitude: this.selectedLng
        });
      }
      common_vendor.index.navigateBack();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.center.latitude,
    b: $data.center.longitude,
    c: $data.markers,
    d: common_vendor.o((...args) => $options.onMapTap && $options.onMapTap(...args), "e7"),
    e: common_vendor.o((...args) => $options.onRegionChange && $options.onRegionChange(...args), "f9"),
    f: $data.selectedLat && $data.selectedLng
  }, $data.selectedLat && $data.selectedLng ? {
    g: common_vendor.t($data.selectedLng.toFixed(6)),
    h: common_vendor.t($data.selectedLat.toFixed(6))
  } : {}, {
    i: common_vendor.o((...args) => $options.onCancel && $options.onCancel(...args), "6d"),
    j: !$options.canConfirm ? 1 : "",
    k: common_vendor.o((...args) => $options.onConfirm && $options.onConfirm(...args), "00")
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-3b07d168"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../../.sourcemap/mp-weixin/pages/mine/admin/location-picker/location-picker.js.map
