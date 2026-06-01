<template>
	<view class="page">
		<!-- 顶部新建按钮 -->
		<view class="header-bar">
			<view class="btn-add" @tap="openCreatePopup">＋ 新赛季</view>
		</view>

		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!list.length" class="empty">暂无赛季</view>
		<view v-else class="season-list">
			<view v-for="item in list" :key="item.id" class="season-item">
				<view class="season-info">
					<view class="info-row">
						<text class="label">赛季：</text>
						<text class="value">{{ item.name || item.seasonName || '--' }}</text>
					</view>
					<view class="info-row">
						<text class="label">开始时间：</text>
						<text class="value">{{ formatTime(item.startTime) }}</text>
					</view>
					<view class="info-row">
						<text class="label">结束时间：</text>
						<text class="value">{{ formatTime(item.endTime) }}</text>
					</view>
				</view>
				<view class="season-actions">
					<view class="action-btn edit" @tap.stop="openEditPopup(item)">编辑</view>
					<view class="action-btn delete" @tap.stop="confirmDeleteSeason(item)">删除</view>
				</view>
			</view>
		</view>

		<!-- 创建/编辑赛季弹窗 -->
		<uni-popup ref="seasonPopup" type="center" background-color="#141414" border-radius="16rpx">
			<view class="season-popup">
				<view class="popup-title">{{ editingSeason.id ? '编辑赛季' : '新建赛季' }}</view>
				<view class="popup-form">
					<view class="form-item">
						<text class="form-label">赛季名称</text>
						<input class="form-input" v-model="editingSeason.name" placeholder="请输入赛季名称" />
					</view>
					<view class="form-item">
						<text class="form-label">开始时间</text>
						<picker mode="date" :value="editingSeason.startTime" @change="onStartTimeChange">
							<view class="form-picker">
								<text v-if="editingSeason.startTime">{{ editingSeason.startTime }}</text>
								<text v-else class="placeholder">请选择开始时间</text>
								<text class="arrow">▼</text>
							</view>
						</picker>
					</view>
					<view class="form-item">
						<text class="form-label">结束时间</text>
						<picker mode="date" :value="editingSeason.endTime" @change="onEndTimeChange">
							<view class="form-picker">
								<text v-if="editingSeason.endTime">{{ editingSeason.endTime }}</text>
								<text v-else class="placeholder">请选择结束时间</text>
								<text class="arrow">▼</text>
							</view>
						</picker>
					</view>
				</view>
				<view class="popup-btns">
					<view class="popup-btn cancel" @tap="closePopup">取消</view>
					<view class="popup-btn confirm" @tap="saveSeason">保存</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { getSeasonList, saveSeason, deleteSeason } from '@/utils/api.js'

export default {
	data() {
		return {
			list: [],
			loading: true,
			editingSeason: {
				id: '',
				name: '',
				startTime: '',
				endTime: ''
			}
		}
	},
	onLoad() {
		this.fetch()
	},
	methods: {
		async fetch() {
			this.loading = true
			const res = await getSeasonList()
			this.loading = false
			if (res?.result && res.object?.list) this.list = res.object.list
			else if (res?.result && Array.isArray(res.object)) this.list = res.object
		},
		formatTime(time) {
			if (!time) return '--'
			if (typeof time === 'string' && time.includes('-')) return time.split(' ')[0]
			const date = new Date(time)
			const y = date.getFullYear()
			const m = String(date.getMonth() + 1).padStart(2, '0')
			const d = String(date.getDate()).padStart(2, '0')
			return `${y}-${m}-${d}`
		},
		resetEditingSeason() {
			this.editingSeason = { id: '', name: '', startTime: '', endTime: '' }
		},
		openCreatePopup() {
			this.resetEditingSeason()
			this.$refs.seasonPopup?.open()
		},
		openEditPopup(item) {
			this.editingSeason = {
				id: item.id || '',
				name: item.name || item.seasonName || '',
				startTime: this.formatTime(item.startTime),
				endTime: this.formatTime(item.endTime)
			}
			this.$refs.seasonPopup?.open()
		},
		closePopup() {
			this.$refs.seasonPopup?.close()
		},
		onStartTimeChange(e) {
			this.editingSeason.startTime = e.detail.value
		},
		onEndTimeChange(e) {
			this.editingSeason.endTime = e.detail.value
		},
		async saveSeason() {
			if (!this.editingSeason.name) {
				uni.showToast({ title: '请输入赛季名称', icon: 'none' })
				return
			}
			if (!this.editingSeason.startTime) {
				uni.showToast({ title: '请选择开始时间', icon: 'none' })
				return
			}
			if (!this.editingSeason.endTime) {
				uni.showToast({ title: '请选择结束时间', icon: 'none' })
				return
			}
			uni.showLoading({ title: '保存中...', mask: true })
			const res = await saveSeason(this.editingSeason)
			uni.hideLoading()
			if (res?.result) {
				uni.showToast({ title: '保存成功', icon: 'success' })
				this.closePopup()
				this.fetch()
			} else {
				uni.showToast({ title: res?.message || '保存失败', icon: 'none' })
			}
		},
		confirmDeleteSeason(item) {
			const name = item.name || item.seasonName || '该赛季'
			const id = item.id
			if (!id) return
			uni.showModal({
				title: '确认删除',
				content: `确定删除「${name}」吗？`,
				confirmColor: '#43a047',
				success: async (res) => {
					if (!res.confirm) return
					uni.showLoading({ title: '删除中...', mask: true })
					const r = await deleteSeason(id)
					uni.hideLoading()
					if (r?.result) {
						uni.showToast({ title: '已删除', icon: 'success' })
						this.fetch()
					} else {
						uni.showToast({ title: r?.message || '删除失败', icon: 'none' })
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

.header-bar {
	display: flex;
	justify-content: flex-end;
	margin-bottom: 24rpx;
	.btn-add {
		padding: 16rpx 32rpx;
		background: #2e7d32;
		color: #fff;
		font-size: 28rpx;
		font-weight: 500;
		border-radius: 12rpx;
	}
}

.loading, .empty { text-align: center; padding: 48rpx; color: rgba(255, 255, 255, 0.35); }

.season-list .season-item {
	display: flex;
	flex-direction: column;
	background: #141414;
	border-radius: 12rpx;
	padding: 24rpx;
	margin-bottom: 16rpx;

	.season-info {
		width: 100%;
		.info-row {
			display: flex;
			margin-bottom: 12rpx;
			&:last-child { margin-bottom: 0; }
			.label {
				font-size: 26rpx;
				color: rgba(255, 255, 255, 0.5);
				width: 160rpx;
			}
			.value {
				font-size: 26rpx;
				color: #ffffff;
			}
		}
	}

	.season-actions {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: 24rpx;
		margin-top: 20rpx;
		padding-top: 20rpx;
		border-top: 1rpx solid rgba(76, 175, 80, 0.15);
		.action-btn {
			flex: 1;
			text-align: center;
			padding: 22rpx 24rpx;
			font-size: 28rpx;
			font-weight: 500;
			border-radius: 12rpx;
			&.edit {
				background: rgba(76, 175, 80, 0.12);
				color: #81c784;
			}
			&.delete {
				background: rgba(239, 68, 68, 0.12);
				color: #c62828;
			}
		}
	}
}

.season-popup {
	padding: 40rpx 32rpx;
	width: 560rpx;

	.popup-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #ffffff;
		text-align: center;
		margin-bottom: 32rpx;
	}

	.popup-form {
		.form-item {
			margin-bottom: 24rpx;
		}
		.form-label {
			font-size: 26rpx;
			color: rgba(255, 255, 255, 0.5);
			margin-bottom: 12rpx;
			display: block;
		}
		.form-input {
			width: 100%;
			height: 80rpx;
			padding: 0 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			color: #ffffff;
			font-size: 28rpx;
			box-sizing: border-box;
		}
		.form-picker {
			display: flex;
			align-items: center;
			justify-content: space-between;
			height: 80rpx;
			padding: 0 24rpx;
			background: #1e1e1e;
			border-radius: 12rpx;
			color: #ffffff;
			font-size: 28rpx;
			.placeholder { color: rgba(255, 255, 255, 0.35); }
			.arrow { color: rgba(255, 255, 255, 0.5); font-size: 24rpx; }
		}
	}

	.popup-btns {
		display: flex;
		gap: 24rpx;
		margin-top: 32rpx;
		.popup-btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			font-size: 30rpx;
			border-radius: 12rpx;
			&.cancel { background: #333333; color: rgba(255, 255, 255, 0.45); }
			&.confirm { background: #2e7d32; color: #fff; font-weight: 600; }
		}
	}
}
</style>
