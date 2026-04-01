<template>
	<view class="loading-container">
		<view class="logo-wrapper">
			<!-- 外层旋转环 -->
			<view class="circle-ring">
			</view>
			<image class="logo" src="/static/logo.png"
				mode="aspectFit"></image>
		</view>
	</view>
</template>

<script>
	import {
		checkLogin, quietLogin
	} from '../../utils/login';

	export default {
		data() {
			return {

			};
		},
		onLoad(options) {
			if (options.scene != null && options.scene !== '') {
				try {
					uni.setStorageSync('scene', decodeURIComponent(options.scene))
				} catch (e) {
					uni.setStorageSync('scene', options.scene)
				}
			}
		},
		async onShow() {
			let isLogin = checkLogin()
			console.log('onshow', isLogin)
			if (!isLogin) {
				/*#ifdef MP-WEIXIN*/
				isLogin = await quietLogin()
				/*#endif*/
				if (isLogin) {
					this.goAfterLogin()
				} else {
					uni.reLaunch({ url: '/pages/tab-index/tab-index' })
				}
				return
			}
			this.goAfterLogin()
		},
		methods: {
			/** 已登录后的跳转：有 targetPath 则去目标页，否则去首页 */
			goAfterLogin() {
				const targetPath = uni.getStorageSync('targetPath')
				uni.removeStorageSync('targetPath')
				const tabBarPaths = ['/pages/square/square', '/pages/rank/rank', '/pages/record/record', '/pages/mine/mine']
				const pathOnly = targetPath ? targetPath.split('?')[0] : ''
				if (targetPath && tabBarPaths.indexOf(pathOnly) !== -1) {
					const tabIndex = tabBarPaths.indexOf(pathOnly)
					uni.reLaunch({ url: `/pages/tab-index/tab-index?tab=${tabIndex}` })
				} else if (targetPath && pathOnly === '/pages/tab-index/tab-index') {
					uni.reLaunch({ url: targetPath })
				} else if (targetPath) {
					uni.reLaunch({ url: targetPath })
				} else {
					uni.reLaunch({ url: '/pages/tab-index/tab-index' })
				}
			}
		}
	}
</script>

<style lang="less">
	.loading-container {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		height: 100vh;
		background-color: #ffd6e8;
	}

	/* 包裹 logo 的容器，用于定位圆环与 logo 居中 */
	.logo-wrapper {
		position: relative;
		width: 120rpx;
		height: 120rpx;
	}

	/* 外圈旋转圆环 */
	.circle-ring {
		position: absolute;
		top: -6rpx;
		left: -6rpx;
		width: 120rpx;
		height: 120rpx;
		border-radius: 50%;
		border: 6rpx solid #e0e0e0;
		/* 灰色底 */
		border-top-color: #876012;
		/* 只有顶部颜色有深色形成旋转效果 */
		animation: rotate 1.2s linear infinite;

		display: flex;
		justify-content: center;
		align-items: center;
	}

	/* 中间 logo */
	.logo {
		width: 120rpx;
		height: 120rpx;
		border-radius: 50%;
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
	}

	/* 旋转动画 */
	@keyframes rotate {
		0% {
			transform: rotate(0deg);
		}

		100% {
			transform: rotate(360deg);
		}
	}
</style>