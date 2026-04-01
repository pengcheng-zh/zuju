"use strict";
const common_vendor = require("../common/vendor.js");
const utils_request = require("./request.js");
function checkLogin() {
  const userInfo = common_vendor.index.getStorageSync("userInfo");
  const authToken = common_vendor.index.getStorageSync("authToken");
  const expireTime = common_vendor.index.getStorageSync("expireTime");
  if (!authToken || !expireTime || new Date(expireTime) < /* @__PURE__ */ new Date()) {
    return false;
  }
  if (userInfo) {
    return true;
  }
  return false;
}
function quietLogin() {
  return new Promise((resolve) => {
    common_vendor.wx$1.login({
      success(res) {
        if (!res.code) {
          resolve(false);
          return;
        }
        utils_request.apiRequest("/mia/login", "POST", { code: res.code }).then((response) => {
          if (response && response.result && response.object) {
            const responseUserInfo = {
              id: response.object.id,
              username: response.object.username,
              avatar: response.object.avatar,
              phone: response.object.phone
            };
            common_vendor.index.setStorageSync("authToken", response.object.authToken);
            common_vendor.index.setStorageSync("userInfo", responseUserInfo);
            common_vendor.index.setStorageSync("expireTime", response.object.expireTime);
            resolve(true);
          } else {
            resolve(false);
          }
        }).catch(() => resolve(false));
      },
      fail() {
        resolve(false);
      }
    });
  });
}
exports.checkLogin = checkLogin;
exports.quietLogin = quietLogin;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/login.js.map
