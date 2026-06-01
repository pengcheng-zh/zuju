<template>
	<view class="splash">
		<view class="splash-main">
			<view class="logo-block">
				<view class="circle-ring" />
				<image class="logo" src="/static/logo.png" mode="aspectFit" />
			</view>
			<text class="title">组局</text>
			<text class="subtitle">棋牌组局 · 预约订房 · 排行榜</text>
		</view>
		<view class="splash-footer">
			<text class="slogan">棋牌组局新风尚</text>
			<text class="copyright">本小程序版权归乐森桌球俱乐部所有</text>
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
				const pathToTab = {
					'/pages/square/square': 0,
					'/pages/rank/rank': 1,
					'/pages/record/record': 3,
					'/pages/mine/mine': 4
				}
				const pathOnly = targetPath ? targetPath.split('?')[0] : ''
				if (targetPath && pathToTab[pathOnly] !== undefined) {
					const tabIndex = pathToTab[pathOnly]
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

<style lang="scss" scoped>
	.splash {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		min-height: 100vh;
		padding: 0 48rpx;
		box-sizing: border-box;
		background: #0a0a0a;
	}

	.splash-main {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 100%;
		animation: fade-in 0.5s ease-out;
	}

	.logo-block {
		position: relative;
		width: 160rpx;
		height: 160rpx;
		margin-bottom: 48rpx;
	}

	.circle-ring {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		border: 4rpx solid rgba(129, 199, 132, 0.2);
		border-top-color: #81c784;
		animation: spin 1s linear infinite;
	}

	.logo {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 128rpx;
		height: 128rpx;
		border-radius: 50%;
		transform: translate(-50%, -50%);
		box-shadow: 0 8rpx 32rpx rgba(27, 94, 32, 0.35);
	}

	.title {
		font-size: 56rpx;
		font-weight: 600;
		color: #ffffff;
		letter-spacing: 8rpx;
		margin-bottom: 16rpx;
	}

	.subtitle {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.55);
		letter-spacing: 2rpx;
		text-align: center;
		line-height: 1.6;
	}

	.splash-footer {
		width: 100%;
		padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12rpx;
		animation: fade-in 0.6s ease-out 0.15s both;
	}

	.slogan {
		font-size: 28rpx;
		color: #81c784;
		letter-spacing: 4rpx;
	}

	.copyright {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.35);
		text-align: center;
		line-height: 1.5;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@keyframes fade-in {
		from {
			opacity: 0;
			transform: translateY(16rpx);
		}

		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
