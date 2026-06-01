<template>
	<view class="page">
		<view v-if="!storeId" class="empty">缺少店铺信息</view>
		<template v-else>
			<!-- 汇总 -->
			<view class="summary-section">
				<view class="summary-title">数据汇总</view>
				<view v-if="summaryLoading" class="summary-loading">汇总加载中...</view>
				<view v-else class="summary-rows">
					<view class="summary-row">
						<view class="summary-cell">
							<text class="summary-label">总充值</text>
							<text class="summary-val">{{ formatMoney(summary.totalRecharge) }}</text>
						</view>
						<view class="summary-cell">
							<text class="summary-label">本月充值</text>
							<text class="summary-val">{{ formatMoney(summary.monthRecharge) }}</text>
						</view>
						<view class="summary-cell">
							<text class="summary-label">当天充值</text>
							<text class="summary-val">{{ formatMoney(summary.todayRecharge) }}</text>
						</view>
					</view>
					<view class="summary-row">
						<view class="summary-cell">
							<text class="summary-label">当天赠金</text>
							<text class="summary-val">{{ formatMoney(summary.todayGiftBalance) }}</text>
						</view>
						<view class="summary-cell">
							<text class="summary-label">当天赠票</text>
							<text class="summary-val">{{ formatTicket(summary.todayGiftTicket) }}</text>
						</view>
					</view>
				</view>
			</view>

			<view class="section-title">充值记录</view>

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

			<view v-if="listLoading" class="loading">加载中...</view>
			<view v-else-if="!list.length" class="empty">暂无记录</view>
			<view v-else class="record-list">
				<view v-for="item in list" :key="item.id || item.recordId" class="record-item">
					<image
						class="record-avatar"
						:src="item.avatar"
						mode="aspectFill"
					/>
					<view class="record-left">
						<view class="record-user">
							<text class="record-name">{{ item.username || '--' }}</text>
							<text class="record-no">编号 {{ item.userNo != null ? item.userNo : '--' }}</text>
						</view>
						<text class="record-time">{{ formatTime(item.createTime) }}</text>
					</view>
					<view class="record-right">
						<text class="amount">{{ formatRecordAmount(item) }}</text>
						<text v-if="item.remark" class="remark">{{ item.remark }}</text>
					</view>
				</view>
			</view>

			<view v-if="hasMore && !listLoading" class="load-more" @tap="loadMore">加载更多</view>
			<view v-if="!hasMore && list.length" class="no-more">— 已加载全部 —</view>
		</template>
	</view>
</template>

<script>
import { getStoreBillingSummary, getStoreRechargeRecords } from '@/utils/api.js'

export default {
	data() {
		return {
			storeId: '',
			summary: {
				totalRecharge: 0,
				monthRecharge: 0,
				todayRecharge: 0,
				todayGiftBalance: 0,
				todayGiftTicket: 0
			},
			summaryLoading: true,
			list: [],
			listLoading: true,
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
				{ label: '近3个月', days: 90 }
			]
		}
	},
	onLoad(options) {
		this.storeId = options.storeId || ''
		const name = options.storeName ? decodeURIComponent(options.storeName) : ''
		if (name) {
			uni.setNavigationBarTitle({ title: `${name} · 账单` })
		}
		if (this.storeId) {
			this.fetchSummary()
			this.fetchList(true)
		} else {
			this.summaryLoading = false
			this.listLoading = false
		}
	},
	methods: {
		async fetchSummary() {
			this.summaryLoading = true
			const res = await getStoreBillingSummary(this.storeId)
			this.summaryLoading = false
			if (res?.result && res.object) {
				const o = res.object
				this.summary = {
					totalRecharge: o.totalRecharge ?? 0,
					monthRecharge: o.monthRecharge ?? 0,
					todayRecharge: o.todayRecharge ?? 0,
					todayGiftBalance: o.todayGiftBalance ?? o.todayGiftAmount ?? 0,
					todayGiftTicket: o.todayGiftTicket ?? 0
				}
			}
		},
		async fetchList(reset = false) {
			if (!this.storeId) return
			if (reset) {
				this.page = 1
				this.list = []
			}
			this.listLoading = true
			const params = {
				page: this.page,
				limit: this.pageSize,
				startDate: this.startDate || '',
				endDate: this.endDate || ''
			}
			const res = await getStoreRechargeRecords(this.storeId, params)
			this.listLoading = false
			if (res?.result) {
				const data = res.object || {}
				const newList = data.list || []
				this.list = reset ? newList : [...this.list, ...newList]
				this.hasMore = newList.length < this.pageSize
			}
		},
		loadMore() {
			if (!this.hasMore || this.listLoading) return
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
			return String(t).replace('T', ' ').slice(0, 19)
		},
		formatMoney(n) {
			if (n === null || n === undefined || n === '') return '0'
			const num = Number(n)
			if (Number.isNaN(num)) return String(n)
			return num.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
		},
		formatTicket(n) {
			if (n === null || n === undefined || n === '') return '0'
			const num = Number(n)
			if (Number.isNaN(num)) return String(n)
			return String(Math.round(num))
		},
		formatRecordAmount(item) {
			const t = item.recordType
			const isTicket = t === 'gift_ticket' || t === 'giftTicket' || item.balanceType === 'ticket'
			const n = item.amount
			if (isTicket) return `${this.formatTicket(n)} 张`
			return `¥${this.formatMoney(n)}`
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
	padding-bottom: 48rpx;
}

.summary-section {
	background: linear-gradient(135deg, #141414 0%, #0a0a0a 100%);
	border-radius: 16rpx;
	padding: 28rpx 24rpx;
	margin-bottom: 28rpx;
	border: 1rpx solid rgba(76, 175, 80, 0.12);
}
.summary-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #ffffff;
	margin-bottom: 20rpx;
}
.summary-loading {
	font-size: 26rpx;
	color: rgba(255, 255, 255, 0.5);
	text-align: center;
	padding: 24rpx;
}
.summary-rows {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}
.summary-row {
	display: flex;
	gap: 12rpx;
	.summary-cell {
		flex: 1;
		min-width: 0;
	}
}
.summary-cell {
	box-sizing: border-box;
	background: rgba(255, 255, 255, 0.55);
	border-radius: 12rpx;
	padding: 20rpx 12rpx;
	display: flex;
	flex-direction: column;
	gap: 10rpx;
	align-items: center;
	text-align: center;
}
.summary-label {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.5);
}
.summary-val {
	font-size: 32rpx;
	font-weight: 700;
	color: #81c784;
	word-break: break-all;
}

.section-title {
	font-size: 30rpx;
	font-weight: 600;
	color: #ffffff;
	margin-bottom: 16rpx;
	padding-left: 4rpx;
}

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
	&.active {
		border-color: #81c784;
	}
	.date-icon {
		font-size: 24rpx;
	}
	.date-text {
		font-size: 24rpx;
		color: #ffffff;
	}
}
.date-sep {
	font-size: 26rpx;
	color: rgba(255, 255, 255, 0.5);
}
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

.loading,
.empty {
	text-align: center;
	padding: 48rpx 0;
	color: rgba(255, 255, 255, 0.5);
	font-size: 28rpx;
}

.record-list {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}
.record-item {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	background: #141414;
	border-radius: 14rpx;
	padding: 24rpx;
	gap: 20rpx;
}
.record-avatar {
	width: 88rpx;
	height: 88rpx;
	border-radius: 50%;
	flex-shrink: 0;
	background: #0a0a0a;
	border: 2rpx solid rgba(76, 175, 80, 0.12);
}
.record-left {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 10rpx;
}
.record-user {
	display: flex;
	flex-direction: column;
	gap: 4rpx;
	.record-name {
		font-size: 28rpx;
		color: #ffffff;
		font-weight: 500;
	}
	.record-no {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.5);
	}
}
.record-time {
	font-size: 22rpx;
	color: #b06080;
}
.record-right {
	display: flex;
	flex-direction: column;
	align-items: flex-end;
	gap: 8rpx;
	flex-shrink: 0;
	.amount {
		font-size: 30rpx;
		font-weight: 700;
		color: #81c784;
	}
	.remark {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.5);
		max-width: 240rpx;
		text-align: right;
		word-break: break-all;
	}
}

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
