import { apiRequest } from "./request";

function checkLogin(){
	const userInfo = uni.getStorageSync('userInfo')
	const authToken = uni.getStorageSync('authToken')
	const expireTime = uni.getStorageSync('expireTime')

	// 检查 token 是否存在以及是否过期
	if (!authToken || !expireTime || new Date(expireTime) < new Date()) {
		return false;
	}
	// 检查用户信息是否存在，以及是否绑定了手机号（根据业务需求）
	if (userInfo) {
		return true;
	}
	return false;
}

function checkToken() {
	const userInfo = uni.getStorageSync('userInfo')
	const authToken = uni.getStorageSync('authToken')
	const expireTime = uni.getStorageSync('expireTime')
	
	// 检查 token 是否存在以及是否过期
	if (!authToken || !expireTime || new Date(expireTime) <= new Date()) {
		return false;
	}
	return true;
}

/**
 * 静默登录（微信 code 换 token），返回 Promise<boolean>：true 表示已登录，false 表示未登录
 */
function quietLogin() {
	return new Promise((resolve) => {
		/*#ifdef MP-WEIXIN*/
		wx.login({
			success(res) {
				if (!res.code) {
					resolve(false)
					return
				}
				apiRequest('/mia/login', 'POST', { code: res.code })
					.then((response) => {
						if (response && response.result && response.object) {
							const responseUserInfo = {
								id: response.object.id,
								username: response.object.username,
								avatar: response.object.avatar,
								phone: response.object.phone
							}
							uni.setStorageSync('authToken', response.object.authToken)
							uni.setStorageSync('userInfo', responseUserInfo)
							uni.setStorageSync('expireTime', response.object.expireTime)
							resolve(true)
						} else {
							resolve(false)
						}
					})
					.catch(() => resolve(false))
			},
			fail() {
				resolve(false)
			}
		})
		/*#endif*/
		/*#ifndef MP-WEIXIN*/
		resolve(false)
		/*#endif*/
	})
}

export {checkLogin, checkToken, quietLogin}