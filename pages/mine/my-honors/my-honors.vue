<template>
	<view class="page">
		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!list.length" class="empty">暂无荣誉</view>
		<view v-else class="honor-list">
			<view 
				v-for="item in list" 
				:key="item.id" 
				class="honor-item"
				:class="{ active: item.defaultActive === 'A' }"
				@tap="selectHonor(item)"
			>
				<view class="honor-badge" v-if="item.defaultActive === 'A'">使用中</view>
				<image class="honor-image" :src="item.imageUrl || '/static/logo.png'" mode="aspectFit" />
				<view class="honor-info">
					<view class="honor-name">{{ item.honorName || '--' }}</view>
					<view class="honor-time">获得时间: {{ formatTime(item.createTime) }}</view>
				</view>
				<view class="honor-action">
					<view v-if="item.defaultActive === 'A'" class="btn-using">当前使用</view>
					<view v-else class="btn-use" @tap.stop="useHonor(item)">使用</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import { getMyHonors, useHonor as useHonorApi } from '@/utils/api.js'

export default {
	data() {
		return {
			list: [],
			loading: true,
			currentHonorId: ''
		}
	},
	onLoad() {
		this.fetch()
	},
	onShow() {
		// 从设置页返回时刷新
		if (this.list.length) this.fetch()
	},
	methods: {
		async fetch() {
			this.loading = true
			const res = await getMyHonors()
			this.loading = false
			if (res?.result && res.object) {
				this.list = res.object.list || res.object || []
			}
		},
		formatTime(time) {
			if (!time) return '--'
			const date = new Date(time)
			const y = date.getFullYear()
			const m = String(date.getMonth() + 1).padStart(2, '0')
			const d = String(date.getDate()).padStart(2, '0')
			return `${y}-${m}-${d}`
		},
		selectHonor(item) {
			// 点击整个 item 可以预览或其他操作
		},
		async useHonor(item) {
			if (item.defaultActive === 'A') return
			
			uni.showLoading({ title: '设置中...', mask: true })
			const res = await useHonorApi(item.id)
			uni.hideLoading()
			
			if (res?.result) {
				uni.showToast({ title: '已设置为当前背景卡', icon: 'success' })
				this.fetch()
			} else {
				uni.showToast({ title: res?.message || '设置失败', icon: 'none' })
			}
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

.loading, .empty { text-align: center; padding: 48rpx; color: rgba(255, 255, 255, 0.35); }

.honor-list {
	.honor-item {
		display: flex;
		align-items: center;
		background: #141414;
		border-radius: 16rpx;
		padding: 24rpx;
		margin-bottom: 20rpx;
		position: relative;
		border: 2rpx solid transparent;
		transition: all 0.2s;

		&.active {
			border-color: #81c784;
			background: rgba(34, 197, 94, 0.1);
		}

		.honor-badge {
			position: absolute;
			top: 0;
			right: 0;
			background: #2e7d32;
			color: #fff;
			font-size: 20rpx;
			padding: 6rpx 16rpx;
			border-radius: 0 16rpx 0 12rpx;
		}

		.honor-image {
			width: 120rpx;
			height: 120rpx;
			border-radius: 12rpx;
			background: #1e1e1e;
			margin-right: 24rpx;
			flex-shrink: 0;
		}

		.honor-info {
			flex: 1;
			.honor-name {
				font-size: 30rpx;
				font-weight: 500;
				color: #ffffff;
				margin-bottom: 12rpx;
			}
			.honor-time {
				font-size: 24rpx;
				color: rgba(255, 255, 255, 0.5);
			}
		}

		.honor-action {
			margin-left: 20rpx;
			.btn-use {
				padding: 16rpx 32rpx;
				background: #2e7d32;
				color: #fff;
				font-size: 26rpx;
				border-radius: 10rpx;
			}
			.btn-using {
				padding: 16rpx 32rpx;
				background: #333333;
				color: rgba(255, 255, 255, 0.5);
				font-size: 26rpx;
				border-radius: 10rpx;
			}
		}
	}
}
</style>
