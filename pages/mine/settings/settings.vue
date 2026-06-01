<template>
	<view class="page">
		<!-- 用户信息区域 -->
		<view class="user-section">
			<view class="avatar-row">
				<text class="label">头像</text>
				<button class="avatar-btn" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">
					<image class="avatar" :src="userInfo.avatar || '/static/logo.png'" mode="aspectFill" />
				</button>
			</view>
			<view class="info-row">
				<text class="label">昵称</text>
				<view class="nickname-wrap">
					<input 
						class="nickname-input-inline" 
						type="nickname" 
						:value="userInfo.username" 
						placeholder="点击输入昵称"
						placeholder-class="nickname-placeholder"
						@blur="onNicknameBlur"
						@input="onNicknameInput"
					/>
				</view>
			</view>
			<view class="info-row">
				<text class="label">用户ID</text>
				<text class="value">{{ userInfo.userNo || '--' }}</text>
			</view>
		<view class="info-row" @tap="goMyHonors">
			<text class="label">玩家背景卡</text>
			<view class="value-wrap">
				<image v-if="userInfo.honorImage" class="bg-card" :src="userInfo.honorImage" mode="aspectFit" />
				<text v-else class="value">未设置</text>
			</view>
		</view>
		<view class="info-row" @tap="goConsumeRecord">
			<text class="label">消费记录</text>
			<text class="arrow">›</text>
		</view>
		<view class="info-row">
				<text class="label">段位分</text>
				<text class="value highlight">{{ userInfo.tierScore || 0 }}</text>
			</view>
		</view>

		<!-- 菜单列表 -->
		<view class="menu-list">
			<view class="menu-item" @tap="goAbout">
				<text>关于我们</text>
			</view>
			<view class="menu-item" @tap="goUserAgreement">
				<text>用户协议</text>
			</view>
			<view class="menu-item" @tap="goPrivacyPolicy">
				<text>隐私政策</text>
			</view>
			<view class="menu-item logout" @tap="onLogout">
				<text>退出登录</text>
			</view>
		</view>

	</view>
</template>

<script>
import { getUserInfo, updateUserInfo } from '@/utils/api.js'
import { apiUpload } from '../../../utils/request';

export default {
	data() {
		return {
			userInfo: {},
			pendingNickname: ''
		}
	},
	onLoad() {
		this.fetchUserInfo()
	},
	onShow() {
		this.fetchUserInfo()
	},
	methods: {
		async fetchUserInfo() {
			const res = await getUserInfo()
			if (res?.result && res.object) {
				this.userInfo = res.object
				uni.setStorageSync('userInfo', res.object)
			} else {
				this.userInfo = uni.getStorageSync('userInfo') || {}
			}
		},
		// 使用 button open-type="chooseAvatar" 获取头像
		async onChooseAvatar(e) {
			const avatarUrl = e.detail.avatarUrl
			if (!avatarUrl) return
			
			// 上传头像到服务器
			uni.showLoading({ title: '上传中...', mask: true })
			const uploadRes = await apiUpload(avatarUrl)
			uni.hideLoading()
			
			let finalUrl = avatarUrl
			if (uploadRes?.result && (uploadRes.object?.url || uploadRes.object)) {
				finalUrl = uploadRes.object?.url || uploadRes.object
			}
			
			// 保存到服务器
			uni.showLoading({ title: '保存中...', mask: true })
			const res = await updateUserInfo({ avatar: finalUrl })
			uni.hideLoading()
			if (res?.result) {
				this.userInfo.avatar = finalUrl
				uni.setStorageSync('userInfo', this.userInfo)
				uni.showToast({ title: '头像已更新', icon: 'success' })
			} else {
				uni.showToast({ title: res?.message || '保存失败', icon: 'none' })
			}
		},
		// 使用 input type="nickname" 获取昵称（支持微信昵称或自定义输入）
		onNicknameInput(e) {
			// 记录输入的值，等 blur 时保存
			this.pendingNickname = e.detail.value
		},
		async onNicknameBlur(e) {
			const nickName = this.pendingNickname || e.detail.value
			if (!nickName || nickName === this.userInfo.username) return
			this.saveNickname(nickName)
		},
		async saveNickname(nickName) {
			if (!nickName.trim()) return
			
			uni.showLoading({ title: '保存中...', mask: true })
			const res = await updateUserInfo({ username: nickName.trim() })
			uni.hideLoading()
			if (res?.result) {
				this.userInfo.username = nickName.trim()
				uni.setStorageSync('userInfo', this.userInfo)
				uni.showToast({ title: '昵称已更新', icon: 'success' })
			} else {
				uni.showToast({ title: res?.message || '保存失败', icon: 'none' })
			}
		},
		goMyHonors() {
			uni.navigateTo({ url: '/pages/mine/my-honors/my-honors' })
		},
		goConsumeRecord() {
			uni.navigateTo({ url: '/pages/mine/consume-record/consume-record' })
		},
		goAbout() {
			uni.navigateTo({ url: '/pages/mine/about/about' })
		},
		goUserAgreement() {
			uni.navigateTo({ url: '/pages/mine/user-agreement/user-agreement' })
		},
		goPrivacyPolicy() {
			uni.navigateTo({ url: '/pages/mine/privacy-policy/privacy-policy' })
		},
		onLogout() {
			uni.showModal({
				title: '提示',
				content: '确定退出登录？',
				success: (res) => {
					if (res.confirm) {
						uni.removeStorageSync('userInfo')
						uni.removeStorageSync('token')
						uni.reLaunch({ url: '/pages/login/login' })
					}
				}
			})
		}
	}
}
</script>

<style lang="scss" scoped>
.page {
	min-height: 100vh;
	background: #0a0a0a;
	color: #ffffff;
	padding: 24rpx;
}

.user-section {
	background: #141414;
	border-radius: 16rpx;
	padding: 8rpx 0;
	margin-bottom: 24rpx;

	.avatar-row, .info-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 24rpx 28rpx;
		border-bottom: 1rpx solid #333333;
		&:last-child { border-bottom: none; }
	}

	.label {
		font-size: 28rpx;
		color: #ffffff;
	}

	.avatar-btn {
		display: flex;
		align-items: center;
		gap: 16rpx;
		background: transparent;
		border: none;
		padding: 0;
		margin: 0;
		line-height: normal;
		&::after { border: none; }
	}

	.avatar {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
	}

	.nickname-wrap, .value-wrap {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.nickname-input-inline {
		text-align: right;
		font-size: 28rpx;
		color: #ffffff;
		background: transparent;
		border: none;
		width: 300rpx;
	}

	.nickname-placeholder {
		color: rgba(255, 255, 255, 0.35);
	}

	.bg-card {
		width: 120rpx;
		height: 60rpx;
		border-radius: 8rpx;
	}

	.value {
		font-size: 28rpx;
		color: rgba(255, 255, 255, 0.5);
		&.highlight {
			color: #81c784;
			font-weight: 600;
		}
	}

	.arrow {
		color: rgba(255, 255, 255, 0.35);
		font-size: 24rpx;
	}
}

.menu-list .menu-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	background: #141414;
	border-radius: 12rpx;
	padding: 28rpx;
	margin-bottom: 16rpx;
	font-size: 28rpx;
	.arrow { color: rgba(255, 255, 255, 0.5); }
	&.logout {
		justify-content: center;
		color: #ef4444;
		margin-top: 48rpx;
	}
}

</style>
