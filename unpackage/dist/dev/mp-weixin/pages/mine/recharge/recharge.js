"use strict";
const common_vendor = require("../../../common/vendor.js");
const utils_api = require("../../../utils/api.js");
const utils_request = require("../../../utils/request.js");
const _sfc_main = {
  data() {
    return {
      rechargeInfo: {},
      loading: true,
      selectedIndex: null,
      ticketPrice: 80,
      buyTicketCount: 1
    };
  },
  computed: {
    buyTicketTotal() {
      return (this.buyTicketCount || 1) * (this.ticketPrice || 80);
    },
    buyNeedRecharge() {
      const balance = Number(this.rechargeInfo.balance) || 0;
      return Math.max(0, this.buyTicketTotal - balance);
    }
  },
  onLoad(options) {
    this.storeId = options.storeId || "";
    this.fetchStoreAndBalance();
  },
  methods: {
    async fetchStoreAndBalance() {
      this.loading = true;
      const storeRes = await utils_api.getStoreInfoForRecharge(this.storeId);
      if ((storeRes == null ? void 0 : storeRes.result) && storeRes.object) {
        this.rechargeInfo = storeRes.object;
      }
      this.loading = false;
    },
    onConfirm() {
      if (this.selectedIndex == null) {
        common_vendor.index.showToast({ title: "请选择充值金额", icon: "none" });
        return;
      }
      const item = this.rechargeInfo.rechargeList[this.selectedIndex];
      if (item.amount <= 0) {
        common_vendor.index.showToast({ title: "充值金额不能为0", icon: "none" });
        return;
      }
      this.recharge(Number(item.amount));
    },
    openBuyTicketPopup() {
      var _a;
      this.buyTicketCount = 1;
      (_a = this.$refs.buyTicketPopup) == null ? void 0 : _a.open();
    },
    closeBuyTicketPopup() {
      var _a;
      (_a = this.$refs.buyTicketPopup) == null ? void 0 : _a.close();
    },
    async confirmBuyTicket() {
      var _a;
      (_a = this.$refs.buyTicketPopup) == null ? void 0 : _a.close();
      const need = this.buyNeedRecharge;
      if (need > 0 && this.rechargeInfo.rechargeList && this.rechargeInfo.rechargeList.length > 0) {
        this.recharge(Number(need));
      } else if (need <= 0) {
        this.buyTicket();
      }
    },
    async buyTicket() {
      common_vendor.index.showToast({ title: "购买门票功能需对接接口", icon: "none" });
      await this.fetchStoreAndBalance();
    },
    async recharge(amount) {
      common_vendor.index.showLoading({ title: "充值中...", mask: true });
      const response = await utils_api.rechargeToStore(this.storeId, amount);
      if ((response == null ? void 0 : response.result) && response.object) {
        const orderNo = response.object.orderNo;
        const payArgs = {
          provider: "wxpay",
          timeStamp: response.object.timeStamp,
          nonceStr: response.object.nonceStr,
          package: response.object.packageValue,
          signType: response.object.signType || "MD5",
          paySign: response.object.paySign
        };
        common_vendor.index.requestPayment({
          ...payArgs,
          success: async () => {
            common_vendor.index.hideLoading();
            common_vendor.index.showLoading({ title: "支付成功，处理中...", mask: true });
            try {
              const notifyRes = await utils_request.apiRequest("/pay/mia/pay_success", "POST", {
                orderNo,
                paySign: response.object.nonceStr
              });
              common_vendor.index.hideLoading();
              if (notifyRes == null ? void 0 : notifyRes.result) {
                common_vendor.index.showToast({ icon: "success", title: "支付成功" });
              } else {
                common_vendor.index.showToast({ icon: "none", title: (notifyRes == null ? void 0 : notifyRes.message) || "支付结果确认失败" });
              }
              await this.fetchStoreAndBalance();
            } catch (err) {
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({ icon: "none", title: "支付结果确认失败" });
            }
          },
          fail: (err) => {
            common_vendor.index.hideLoading();
            common_vendor.index.showToast({ icon: "none", title: err.errMsg && err.errMsg.indexOf("cancel") !== -1 ? "已取消支付" : "支付失败" });
          }
        });
      } else {
        common_vendor.index.hideLoading();
        common_vendor.index.showToast({ icon: "none", title: (response == null ? void 0 : response.message) || "充值失败" });
      }
    }
  }
};
if (!Array) {
  const _easycom_uni_popup2 = common_vendor.resolveComponent("uni-popup");
  _easycom_uni_popup2();
}
const _easycom_uni_popup = () => "../../../uni_modules/uni-popup/components/uni-popup/uni-popup.js";
if (!Math) {
  _easycom_uni_popup();
}
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.loading
  }, $data.loading ? {} : common_vendor.e({
    b: common_vendor.t($data.rechargeInfo.storeName || "--"),
    c: common_vendor.t($data.rechargeInfo.storeId || "--"),
    d: common_vendor.t($data.rechargeInfo.balance),
    e: common_vendor.t($data.ticketPrice),
    f: common_vendor.t($data.rechargeInfo.ticket || 0),
    g: common_vendor.o((...args) => $options.openBuyTicketPopup && $options.openBuyTicketPopup(...args), "ba"),
    h: common_vendor.o(($event) => $data.buyTicketCount > 1 && $data.buyTicketCount--, "22"),
    i: common_vendor.t($data.buyTicketCount),
    j: common_vendor.o(($event) => $data.buyTicketCount++, "4c"),
    k: common_vendor.t($options.buyTicketTotal),
    l: $options.buyNeedRecharge > 0
  }, $options.buyNeedRecharge > 0 ? {
    m: common_vendor.t($options.buyNeedRecharge)
  } : {}, {
    n: common_vendor.o((...args) => $options.closeBuyTicketPopup && $options.closeBuyTicketPopup(...args), "2b"),
    o: common_vendor.o((...args) => $options.confirmBuyTicket && $options.confirmBuyTicket(...args), "04"),
    p: common_vendor.sr("buyTicketPopup", "bcfcef8c-0"),
    q: common_vendor.p({
      type: "center",
      ["background-color"]: "#141414",
      ["border-radius"]: "16rpx"
    }),
    r: $data.rechargeInfo && $data.rechargeInfo.rechargeList && $data.rechargeInfo.rechargeList.length > 0
  }, $data.rechargeInfo && $data.rechargeInfo.rechargeList && $data.rechargeInfo.rechargeList.length > 0 ? {
    s: common_vendor.f($data.rechargeInfo.rechargeList, (item, index, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.amount),
        b: (item.giftAmount || 0) > 0
      }, (item.giftAmount || 0) > 0 ? {
        c: common_vendor.t(item.giftAmount)
      } : {}, {
        d: common_vendor.t((item.amount || 0) + (item.giftAmount || 0)),
        e: common_vendor.t(item.amount),
        f: index,
        g: $data.selectedIndex === index ? 1 : "",
        h: common_vendor.o(($event) => $data.selectedIndex = index, index)
      });
    })
  } : {}, {
    t: $data.selectedIndex === null ? 1 : "",
    v: common_vendor.o(($event) => $data.selectedIndex !== null && $options.onConfirm(), "51")
  }));
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-bcfcef8c"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../../.sourcemap/mp-weixin/pages/mine/recharge/recharge.js.map
