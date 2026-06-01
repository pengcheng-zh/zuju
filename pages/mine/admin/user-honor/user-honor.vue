<template>
	<view class="page">
		<!-- 管理员：增加荣誉按钮 -->
		<view class="section-bar">
			<text class="section-title">荣誉列表</text>
			<view v-if="isSuperAdmin" class="add-btn" @tap="openAssignPopup">＋ 增加荣誉</view>
		</view>

		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!list.length" class="empty">暂无荣誉</view>
	<view v-else class="honor-list">
		<view v-for="item in list" :key="item.id" class="honor-item">
			<image class="honor-image" :src="item.imageUrl || item.image || '/static/logo.png'" mode="aspectFill" />
			<view class="honor-footer">
				<view class="honor-meta">
					<view class="honor-name">{{ item.honorName || item.name || '--' }}</view>
					<view class="honor-time">获得时间：{{ formatTime(item.obtainTime || item.createTime) }}</view>
				</view>
				<view class="honor-badges">
					<view v-if="isSuperAdmin" class="delete-btn" @tap.stop="confirmRemove(item)">删除</view>
				</view>
			</view>
		</view>
	</view>

	<!-- 赋予荣誉弹窗（底部弹出） -->
	<uni-popup ref="assignPopup" type="bottom" background-color="#141414">
		<view class="assign-popup">
			<view class="popup-header">
				<text class="popup-title">选择荣誉</text>
				<text class="popup-close" @tap="closeAssignPopup">✕</text>
			</view>

			<view v-if="honorLoading" class="honor-loading">加载中...</view>
			<view v-else-if="!allHonors.length" class="honor-empty">暂无可用荣誉</view>
			<scroll-view v-else scroll-y class="honor-scroll">
				<view
					v-for="honor in allHonors"
					:key="honor.id"
					class="honor-option"
					:class="{ active: selectedHonor.id === honor.id }"
					@tap="selectedHonor = honor"
				>
					<image class="option-img" :src="honor.imageUrl" mode="aspectFill" />
					<view class="option-info">
						<text class="option-name">{{ honor.honorName || '--' }}</text>
					</view>
					<view class="option-check" v-if="selectedHonor.id === honor.id">✓</view>
				</view>
			</scroll-view>

			<view class="popup-btns">
				<view class="popup-btn cancel" @tap="closeAssignPopup">取消</view>
				<view class="popup-btn confirm" @tap="confirmAssign">确认赋予</view>
			</view>
		</view>
	</uni-popup>
	</view>
</template>

<script>
import { getUserHonorList, getHonorList, assignHonorToUser, removeUserHonor } from '@/utils/api.js'

export default {
	data() {
		return {
			userId: '',
			userName: '',
			userNo: '',
			userAvatar: '',
			list: [],
			loading: true,
			isSuperAdmin: (uni.getStorageSync('userInfo')?.roleId ?? uni.getStorageSync('userInfo')?.role_id) == 1,
			allHonors: [],
			honorLoading: false,
			selectedHonor: {},
			dropdownOpen: false
		}
	},
	onLoad(options) {
		this.userId = options.userId || ''
		this.fetchUserHonors()
		this.fetchAllHonors()
	},
	methods: {
		async fetchAllHonors() {
			this.honorLoading = true
			const res = await getHonorList()
			this.honorLoading = false
			if (res?.result) {
				const data = res.object
				this.allHonors = Array.isArray(data) ? data : (data?.list || [])
			}
		},
		async fetchUserHonors() {
			this.loading = true
			const res = await getUserHonorList(this.userId)
			this.loading = false
			if (res?.result) {
				const data = res.object
				this.list = Array.isArray(data) ? data : (data?.list || [])
			}
		},
		openAssignPopup() {
			this.selectedHonor = {}
			this.$refs.assignPopup?.open()
		},
		closeAssignPopup() {
			this.$refs.assignPopup?.close()
		},
		async confirmAssign() {
			if (!this.selectedHonor?.id) {
				uni.showToast({ title: '请选择荣誉', icon: 'none' })
				return
			}
			uni.showLoading({ title: '处理中...', mask: true })
			const res = await assignHonorToUser({ userId: this.userId, honorId: this.selectedHonor.id })
			uni.hideLoading()
			if (res?.result) {
				uni.showToast({ title: '赋予成功', icon: 'success' })
				this.closeAssignPopup()
				this.fetchUserHonors()
			} else {
				uni.showToast({ title: res?.message || '赋予失败', icon: 'none' })
			}
		},
		confirmRemove(item) {
			uni.showModal({
				title: '删除荣誉',
				content: `确定删除「${item.honorName || '该荣誉'}」？`,
				confirmColor: '#ef4444',
				confirmText: '删除',
				success: async ({ confirm }) => {
					if (!confirm) return
					uni.showLoading({ title: '删除中...', mask: true })
					const res = await removeUserHonor({ id: item.id })
					uni.hideLoading()
					if (res?.result) {
						uni.showToast({ title: '删除成功', icon: 'success' })
						this.fetchUserHonors()
					} else {
						uni.showToast({ title: res?.message || '删除失败', icon: 'none' })
					}
				}
			})
		},
		formatTime(time) {
			if (!time) return '--'
			const normalized = String(time).replace(' ', 'T')
			const date = new Date(normalized)
			if (isNaN(date.getTime())) return String(time).split(/[ T]/)[0] || '--'
			const y = date.getFullYear()
			const m = String(date.getMonth() + 1).padStart(2, '0')
			const d = String(date.getDate()).padStart(2, '0')
			return `${y}-${m}-${d}`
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

.user-header {
	display: flex;
	align-items: center;
	background: #141414;
	border-radius: 16rpx;
	padding: 24rpx;
	margin-bottom: 24rpx;
	gap: 20rpx;

	.avatar {
		width: 88rpx;
		height: 88rpx;
		border-radius: 50%;
		flex-shrink: 0;
	}
	.user-meta {
		.username {
			font-size: 32rpx;
			font-weight: 600;
			color: #ffffff;
			margin-bottom: 6rpx;
		}
		.user-id {
			font-size: 24rpx;
			color: rgba(255, 255, 255, 0.5);
		}
	}
}

.section-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;

	.section-title {
		font-size: 28rpx;
		color: rgba(255, 255, 255, 0.5);
		font-weight: 500;
	}
	.add-btn {
		padding: 12rpx 28rpx;
		background: #2e7d32;
		color: #fff;
		font-size: 26rpx;
		border-radius: 10rpx;
		font-weight: 500;
	}
}

.loading, .empty {
	text-align: center;
	padding: 60rpx;
	color: rgba(255, 255, 255, 0.35);
	font-size: 26rpx;
}

.honor-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;

	.honor-item {
		background: #141414;
		border-radius: 16rpx;
		overflow: hidden;
		border: 1rpx solid #333333;

		.honor-image {
			width: 100%;
			height: 160rpx;
			display: block;
			background: #1e1e1e;
		}

		.honor-footer {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 20rpx 24rpx;
			gap: 16rpx;

			.honor-meta {
				flex: 1;
				min-width: 0;
				.honor-name {
					font-size: 28rpx;
					font-weight: 600;
					color: #ffffff;
					margin-bottom: 6rpx;
					overflow: hidden;
					text-overflow: ellipsis;
					white-space: nowrap;
				}
				.honor-time {
					font-size: 22rpx;
					color: rgba(255, 255, 255, 0.35);
				}
			}

			.honor-badges {
				display: flex;
				align-items: center;
				gap: 12rpx;
				flex-shrink: 0;

				.delete-btn {
					padding: 6rpx 16rpx;
					background: rgba(239, 68, 68, 0.12);
					color: #ef4444;
					border: 1rpx solid #ef4444;
					border-radius: 20rpx;
					font-size: 22rpx;
				}
			}
		}
	}
}

.assign-popup {
	width: 100%;
	box-sizing: border-box;
	padding: 32rpx 32rpx calc(env(safe-area-inset-bottom) + 32rpx);
	background: #141414;
	border-radius: 24rpx 24rpx 0 0;

	.popup-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 24rpx;

		.popup-title {
			font-size: 32rpx;
			font-weight: 600;
			color: #ffffff;
		}
		.popup-close {
			font-size: 32rpx;
			color: rgba(255, 255, 255, 0.35);
			padding: 8rpx;
		}
	}

	.honor-loading, .honor-empty {
		text-align: center;
		padding: 40rpx;
		color: rgba(255, 255, 255, 0.35);
		font-size: 26rpx;
	}

	.honor-scroll {
		max-height: 600rpx;
		margin-bottom: 24rpx;

		.honor-option {
			display: flex;
			align-items: center;
			gap: 20rpx;
			padding: 16rpx 0;
			border-bottom: 1rpx solid #333333;
			&:last-child { border-bottom: none; }

			&.active {
				.option-name { color: #81c784; }
			}

			.option-img {
				width: 120rpx;
				height: 56rpx;
				border-radius: 8rpx;
				background: #1e1e1e;
				flex-shrink: 0;
				border: 1rpx solid #333333;
			}

			.option-info {
				flex: 1;
				.option-name {
					font-size: 28rpx;
					color: #4a1030;
					font-weight: 500;
				}
			}

			.option-check {
				font-size: 32rpx;
				color: #81c784;
				font-weight: 700;
				flex-shrink: 0;
			}
		}
	}

	.popup-btns {
		display: flex;
		gap: 24rpx;

		.popup-btn {
			flex: 1;
			height: 88rpx;
			line-height: 88rpx;
			text-align: center;
			font-size: 30rpx;
			border-radius: 16rpx;
			&.cancel { background: #1e1e1e; color: rgba(255, 255, 255, 0.45); }
			&.confirm { background: #2e7d32; color: #fff; font-weight: 600; }
		}
	}
}
</style>
