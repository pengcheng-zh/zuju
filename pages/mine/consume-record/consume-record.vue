<template>
	<view class="page">

		<!-- 时间筛选 -->
		<view class="filter-section">
			<view class="filter-row">
				<picker mode="date" :value="startDate" @change="onStartDateChange">
					<view class="date-picker" :class="{ active: startDate }">
						<text class="date-icon">📅</text>
						<text class="date-text">{{ startDate || '开始日期' }}</text>
					</view>
				</picker>
				<text class="date-sep">—</text>
				<picker mode="date" :value="endDate" @change="onEndDateChange">
					<view class="date-picker" :class="{ active: endDate }">
						<text class="date-icon">📅</text>
						<text class="date-text">{{ endDate || '结束日期' }}</text>
					</view>
				</picker>
				<view class="filter-btn" @tap="onQuery">查询</view>
				<view v-if="startDate || endDate" class="clear-btn" @tap="onClear">清除</view>
			</view>
			<!-- 快捷筛选 -->
			<view class="quick-filter">
				<view
					v-for="q in quickOptions"
					:key="q.label"
					class="quick-tag"
					:class="{ active: activeQuick === q.label }"
					@tap="onQuickFilter(q)"
				>{{ q.label }}</view>
			</view>
		</view>

		<!-- 统计栏 -->
		<view v-if="!loading && list.length" class="stat-bar">
			<text class="stat-text">共 {{ total }} 条记录</text>
		</view>

		<!-- 列表 -->
		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!list.length" class="empty">暂无消费记录</view>
		<view v-else class="record-list">
			<view v-for="item in list" :key="item.id" class="record-item">
				<view class="record-left">
					<view class="record-type-tag" :class="getTypeClass(item.assumeType)">{{ item.assumeTypeName }}</view>
					<view class="record-desc">{{ item.balanceType == 'balance' ? '余额' : '门票' }}</view>
					<view class="record-meta">
						<text class="record-store" v-if="item.storeName">{{ item.storeName }}</text>
						<text class="record-time">{{ formatTime(item.createTime) }}</text>
					</view>
				</view>
				<view class="record-right">
					<view class="change-row">
						<text class="change-label">{{ item.balanceType == 'balance' ? '余额' : '门票' }}</text>
						<text class="change-val" :class="item.balanceAfter >= item.balanceBefore ? 'pos' : 'neg'">
							{{ item.balanceAfter >= item.balanceBefore ? '+' : '-' }}{{ item.amount }}
						</text>
					</view>
					<view class="balance-after" v-if="item.balanceAfter !== undefined">
						<text class="after-label">{{ item.balanceType == 'balance' ? '余额' : '门票' }}剩余</text>
						<text class="after-val">{{ item.balanceAfter }}</text>
					</view>
				</view>
			</view>
		</view>

		<!-- 加载更多 -->
		<view v-if="hasMore && !loading" class="load-more" @tap="loadMore">加载更多</view>
		<view v-if="!hasMore && list.length" class="no-more">— 已加载全部 —</view>
	</view>
</template>

<script>
import { getMyConsumeRecord } from '@/utils/api.js'

export default {
	data() {
		return {
			list: [],
			loading: true,
			startDate: '',
			endDate: '',
			activeQuick: '',
			page: 1,
			pageSize: 20,
			total: 0,
			hasMore: false,
			quickOptions: [
				{ label: '今天', days: 0 },
				{ label: '近7天', days: 7 },
				{ label: '近30天', days: 30 },
				{ label: '近3个月', days: 90 },
			]
		}
	},
	onLoad() {
		this.fetchList(true)
	},
	methods: {
		async fetchList(reset = false) {
			if (reset) {
				this.page = 1
				this.list = []
			}
			this.loading = true
			const params = {
				page: this.page,
				limit: this.pageSize,
				startDate: this.startDate || '',
				endDate: this.endDate || '',
			}
			const res = await getMyConsumeRecord(params)
			this.loading = false
			if (res?.result) {
				const data = res.object || {}
				const newList = data.list || []
				this.total = data.total ?? newList.length
				this.list = reset ? newList : [...this.list, ...newList]
				this.hasMore = this.list.length < this.total
			}
		},
		loadMore() {
			if (!this.hasMore || this.loading) return
			this.page++
			this.fetchList(false)
		},
		onStartDateChange(e) {
			this.startDate = e.detail.value
			this.activeQuick = ''
		},
		onEndDateChange(e) {
			this.endDate = e.detail.value
			this.activeQuick = ''
		},
		onQuery() {
			this.fetchList(true)
		},
		onClear() {
			this.startDate = ''
			this.endDate = ''
			this.activeQuick = ''
			this.fetchList(true)
		},
		onQuickFilter(q) {
			this.activeQuick = q.label
			const now = new Date()
			const end = this.formatDate(now)
			if (q.days === 0) {
				this.startDate = end
			} else {
				const start = new Date(now)
				start.setDate(now.getDate() - q.days)
				this.startDate = this.formatDate(start)
			}
			this.endDate = end
			this.fetchList(true)
		},
		formatDate(d) {
			const y = d.getFullYear()
			const m = String(d.getMonth() + 1).padStart(2, '0')
			const day = String(d.getDate()).padStart(2, '0')
			return `${y}-${m}-${day}`
		},
		formatTime(t) {
			if (!t) return '--'
			return String(t).replace('T', ' ').slice(0, 16)
		},
		getTypeClass(type) {
			if ([1, 3, 4, 6].includes(type)) return 'type-in'
			if ([2, 5, 7].includes(type)) return 'type-out'
			return 'type-default'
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

/* 时间筛选 */
.filter-section {
	background: #141414;
	border-radius: 16rpx;
	padding: 20rpx 24rpx;
	margin-bottom: 20rpx;
}
.filter-row {
	display: flex;
	align-items: center;
	gap: 12rpx;
	flex-wrap: wrap;
	margin-bottom: 16rpx;
}
.date-picker {
	display: flex;
	align-items: center;
	gap: 8rpx;
	background: #0a0a0a;
	border-radius: 10rpx;
	padding: 14rpx 18rpx;
	border: 1rpx solid #333333;
	&.active { border-color: #81c784; }
	.date-icon { font-size: 24rpx; }
	.date-text { font-size: 24rpx; color: #ffffff; }
}
.date-sep { font-size: 26rpx; color: rgba(255, 255, 255, 0.5); }
.filter-btn {
	padding: 14rpx 28rpx;
	background: #2e7d32;
	color: #fff;
	font-size: 26rpx;
	border-radius: 10rpx;
	font-weight: 500;
}
.clear-btn {
	padding: 14rpx 20rpx;
	background: #333333;
	color: #ffffff;
	font-size: 26rpx;
	border-radius: 10rpx;
}
.quick-filter {
	display: flex;
	gap: 12rpx;
	flex-wrap: wrap;
}
.quick-tag {
	padding: 10rpx 22rpx;
	background: #0a0a0a;
	border-radius: 32rpx;
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.5);
	border: 1rpx solid #333333;
	&.active {
		background: #2e7d32;
		color: #fff;
		border-color: #81c784;
	}
}

/* 统计栏 */
.stat-bar {
	display: flex;
	gap: 24rpx;
	padding: 16rpx 4rpx;
	margin-bottom: 12rpx;
	flex-wrap: wrap;
	.stat-text {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.5);
		.pos { color: #22c55e; font-weight: 600; }
		.neg { color: #ef4444; font-weight: 600; }
	}
}

/* 记录列表 */
.loading, .empty {
	text-align: center;
	padding: 80rpx 0;
	color: rgba(255, 255, 255, 0.5);
	font-size: 28rpx;
}
.record-list { display: flex; flex-direction: column; gap: 16rpx; }
.record-item {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	background: #141414;
	border-radius: 14rpx;
	padding: 24rpx;
	gap: 16rpx;
}
.record-left {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 8rpx;
	.record-type-tag {
		display: inline-block;
		align-self: flex-start;
		font-size: 20rpx;
		padding: 4rpx 14rpx;
		border-radius: 20rpx;
		font-weight: 500;
		&.type-in { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
		&.type-out { background: rgba(76, 175, 80, 0.12); color: #81c784; }
		&.type-default { background: rgba(76, 175, 80, 0.15); color: #81c784; }
	}
	.record-desc {
		font-size: 28rpx;
		color: #ffffff;
		font-weight: 500;
	}
	.record-meta {
		display: flex;
		flex-direction: column;
		gap: 4rpx;
		.record-store { font-size: 22rpx; color: rgba(255, 255, 255, 0.5); }
		.record-time { font-size: 22rpx; color: #b06080; }
	}
}
.record-right {
	display: flex;
	flex-direction: column;
	align-items: flex-end;
	gap: 8rpx;
	.change-row {
		display: flex;
		align-items: center;
		gap: 8rpx;
		.change-label { font-size: 22rpx; color: rgba(255, 255, 255, 0.5); }
		.change-val {
			font-size: 30rpx;
			font-weight: 600;
			&.pos { color: #22c55e; }
			&.neg { color: #ef4444; }
		}
	}
	.balance-after {
		display: flex;
		align-items: center;
		gap: 6rpx;
		margin-top: 4rpx;
		.after-label { font-size: 20rpx; color: #b06080; }
		.after-val { font-size: 22rpx; color: #81c784; }
	}
}

/* 加载更多 */
.load-more {
	text-align: center;
	padding: 32rpx;
	color: #81c784;
	font-size: 28rpx;
}
.no-more {
	text-align: center;
	padding: 32rpx;
	color: #b06080;
	font-size: 24rpx;
}
</style>
