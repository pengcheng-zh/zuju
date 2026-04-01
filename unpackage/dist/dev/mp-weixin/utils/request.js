"use strict";
const common_vendor = require("../common/vendor.js");
const apiHost = "https://api.silentstack.cn";
const getHeaderAuth = () => {
  const authToken = common_vendor.index.getStorageSync("authToken");
  if (authToken && typeof authToken === "string" && authToken.trim().length > 0) {
    return authToken.trim();
  }
  return null;
};
function apiRequest(url, method = "GET", data = {}) {
  const header = {
    "content-type": "application/json"
  };
  const authToken = getHeaderAuth();
  if (authToken) {
    header.Authorization = authToken;
  }
  const handleUnauthorized = () => {
    common_vendor.index.removeStorageSync("authToken");
    common_vendor.index.removeStorageSync("userInfo");
    common_vendor.index.removeStorageSync("expireTime");
    common_vendor.index.reLaunch({ url: "/pages/middleware/middleware" });
  };
  return new Promise((resolve, reject) => {
    common_vendor.index.request({
      url: apiHost + url,
      method,
      data,
      dataType: "json",
      header,
      success(res) {
        if (res.statusCode === 200) {
          const data2 = res.data;
          if (data2 && data2.message_id === 10005) {
            handleUnauthorized();
            reject({ result: false, message: data2.message || "请先登录" });
            return;
          }
          resolve(data2);
        } else {
          resolve({
            result: false,
            message: res.errMsg
          });
        }
      },
      fail(err) {
        resolve({
          result: false,
          message: err.errMsg
        });
      }
    });
  });
}
function apiUpload(filePath, url = "/upload/image") {
  const header = {};
  const authToken = getHeaderAuth();
  if (authToken) {
    header.Authorization = authToken;
  }
  header["content-type"] = "multipart/form-data";
  common_vendor.index.__f__("log", "at utils/request.js:70", "filePath", filePath);
  return new Promise((resolve) => {
    common_vendor.index.uploadFile({
      url: apiHost + url,
      filePath,
      name: "file",
      header,
      success(res) {
        if (res.statusCode === 200) {
          try {
            resolve(JSON.parse(res.data));
          } catch {
            resolve({ result: false, message: "响应解析失败" });
          }
        } else {
          resolve({ result: false, message: `上传失败 HTTP ${res.statusCode}` });
        }
      },
      fail(err) {
        resolve({ result: false, message: err.errMsg });
      }
    });
  });
}
exports.apiRequest = apiRequest;
exports.apiUpload = apiUpload;
//# sourceMappingURL=../../.sourcemap/mp-weixin/utils/request.js.map
