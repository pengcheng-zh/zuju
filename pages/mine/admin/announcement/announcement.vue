<template>
	<view class="page">
		<!-- 顶部发布按钮 -->
		<view class="header-bar">
			<view class="btn-add" @tap="openPublishPopup">＋ 发布公告</view>
		</view>

		<!-- 列表 -->
		<view v-if="loading" class="tip">加载中...</view>
		<view v-else-if="!list.length" class="tip">暂无公告</view>
		<view v-else class="announce-list">
			<view v-for="item in list" :key="item.id" class="announce-item">
				<view class="item-header">
					<view class="item-title">{{ item.title }}</view>
					<view class="item-status" :class="item.status === 'A' ? 'status-active' : 'status-stopped'">
						{{ item.status === 'A' ? '生效中' : '已停止' }}
					</view>
				</view>
				<view class="item-content">{{ item.content }}</view>
				<view class="item-meta">
					<text class="item-time">{{ formatTime(item.createTime) }}</text>
				</view>
				<view class="item-actions">
					<view class="action-btn edit-btn" @tap="openEditPopup(item)">编辑</view>
					<view
						v-if="item.status === 'A'"
						class="action-btn stop-btn"
						@tap="stopItem(item)"
					>停止</view>
					<view v-else class="action-btn disabled-btn">已停止</view>
				</view>
			</view>
		</view>

		<!-- 发布 / 编辑弹窗 -->
		<uni-popup ref="popup" type="center" background-color="#141414" border-radius="16rpx">
			<view class="popup-wrap">
				<view class="popup-title">{{ editingItem.id ? '编辑公告' : '发布公告' }}</view>
				<view class="form-item">
					<text class="form-label">标题</text>
					<input
						class="form-input"
						v-model="editingItem.title"
						placeholder="请输入公告标题"
						placeholder-class="form-placeholder"
						maxlength="50"
					/>
				</view>
				<view class="form-item">
					<text class="form-label">内容</text>
					<textarea
						class="form-textarea"
						v-model="editingItem.content"
						placeholder="请输入公告内容"
						placeholder-class="form-placeholder"
						maxlength="500"
					></textarea>
					<text class="word-count">{{ (editingItem.content || '').length }}/500</text>
				</view>
				<view class="popup-btns">
					<view class="popup-btn cancel" @tap="closePopup">取消</view>
					<view class="popup-btn confirm" @tap="saveItem">{{ editingItem.id ? '保存' : '发布' }}</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { getAnnouncementList, saveAnnouncement, stopAnnouncement } from '@/utils/api.js'

export default {
	data() {
		return {
			list: [],
			loading: true,
			editingItem: { id: '', title: '', content: '' }
		}
	},
	onLoad() {
		this.fetchList()
	},
	onShow() {
		this.fetchList()
	},
	methods: {
		async fetchList() {
			this.loading = true
			const res = await getAnnouncementList()
			this.loading = false
			if (res?.result) {
				this.list = res.object?.list ?? res.object ?? []
			}
		},
		openPublishPopup() {
			this.editingItem = { id: '', title: '', content: '' }
			this.$refs.popup?.open()
		},
		openEditPopup(item) {
			this.editingItem = { id: item.id, title: item.title, content: item.content }
			this.$refs.popup?.open()
		},
		closePopup() {
			this.$refs.popup?.close()
		},
		async saveItem() {
			const { title, content } = this.editingItem
			if (!title?.trim()) {
				uni.showToast({ title: '请输入标题', icon: 'none' })
				return
			}
			if (!content?.trim()) {
				uni.showToast({ title: '请输入内容', icon: 'none' })
				return
			}
			uni.showLoading({ title: '保存中...', mask: true })
			const res = await saveAnnouncement({
				id: this.editingItem.id || undefined,
				title: title.trim(),
				content: content.trim()
			})
			uni.hideLoading()
			if (res?.result) {
				uni.showToast({ title: this.editingItem.id ? '已更新' : '已发布', icon: 'success' })
				this.closePopup()
				this.fetchList()
			} else {
				uni.showToast({ title: res?.message || '操作失败', icon: 'none' })
			}
		},
		stopItem(item) {
			uni.showModal({
				title: '停止公告',
				content: `确定停止公告「${item.title}」？停止后该公告将不再展示。`,
				success: async (res) => {
					if (!res.confirm) return
					uni.showLoading({ title: '处理中...', mask: true })
					const result = await stopAnnouncement(item.id)
					uni.hideLoading()
					if (result?.result) {
						uni.showToast({ title: '已停止', icon: 'success' })
						this.fetchList()
					} else {
						uni.showToast({ title: result?.message || '操作失败', icon: 'none' })
					}
				}
			})
		},
		formatTime(t) {
			if (!t) return '--'
			return String(t).replace('T', ' ').slice(0, 16)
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

.tip {
	text-align: center;
	padding: 80rpx 0;
	color: rgba(255, 255, 255, 0.5);
	font-size: 28rpx;
}

.announce-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.announce-item {
	background: #141414;
	border-radius: 16rpx;
	padding: 28rpx 28rpx 20rpx;

	.item-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 16rpx;
		gap: 16rpx;
	}

	.item-title {
		font-size: 32rpx;
		font-weight: 600;
		color: #ffffff;
		flex: 1;
	}

	.item-status {
		font-size: 22rpx;
		padding: 4rpx 16rpx;
		border-radius: 20rpx;
		flex-shrink: 0;
		&.status-active {
			background: rgba(34, 197, 94, 0.15);
			color: #22c55e;
			border: 1rpx solid rgba(34, 197, 94, 0.4);
		}
		&.status-stopped {
			background: rgba(156, 163, 175, 0.15);
			color: #9ca3af;
			border: 1rpx solid rgba(156, 163, 175, 0.3);
		}
	}

	.item-content {
		font-size: 28rpx;
		color: #5a2040;
		line-height: 1.7;
		margin-bottom: 16rpx;
		white-space: pre-wrap;
	}

	.item-meta {
		margin-bottom: 20rpx;
		.item-time {
			font-size: 22rpx;
			color: #b06080;
		}
	}

	.item-actions {
		display: flex;
		gap: 16rpx;
		border-top: 1rpx solid rgba(76, 175, 80, 0.1);
		padding-top: 20rpx;
	}

	.action-btn {
		flex: 1;
		text-align: center;
		padding: 14rpx 0;
		border-radius: 10rpx;
		font-size: 26rpx;
		font-weight: 500;
		&.edit-btn {
			background: #333333;
			color: #ffffff;
		}
		&.stop-btn {
			background: #ef4444;
			color: #fff;
		}
		&.disabled-btn {
			background: #1e1e1e;
			color: #b06080;
		}
	}
}

/* 弹窗 */
.popup-wrap {
	width: 620rpx;
	padding: 40rpx 32rpx;

	.popup-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #ffffff;
		text-align: center;
		margin-bottom: 32rpx;
	}

	.form-item {
		margin-bottom: 24rpx;
		position: relative;
	}

	.form-label {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
		display: block;
		margin-bottom: 10rpx;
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

	.form-textarea {
		width: 100%;
		height: 220rpx;
		padding: 20rpx 24rpx;
		background: #1e1e1e;
		border-radius: 12rpx;
		color: #ffffff;
		font-size: 28rpx;
		box-sizing: border-box;
		line-height: 1.6;
	}

	.form-placeholder { color: #b06080; }

	.word-count {
		position: absolute;
		right: 12rpx;
		bottom: 10rpx;
		font-size: 20rpx;
		color: #b06080;
	}

	.popup-btns {
		display: flex;
		gap: 24rpx;
		margin-top: 8rpx;
		.popup-btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			font-size: 30rpx;
			border-radius: 12rpx;
			&.cancel  { background: #333333; color: rgba(255, 255, 255, 0.35); }
			&.confirm { background: #2e7d32; color: #fff; font-weight: 600; }
		}
	}
}
</style>
