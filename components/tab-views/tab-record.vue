<template>
	<view class="record-page tab-view-root" v-show="active">
		<!-- 上部分：总对局、获胜、胜率、奖励圈 -->
		<view class="stats-card">
			<view class="stat-item">
				<text class="stat-value">{{ stats?.joinMatchCount || 0 }}</text>
				<text class="stat-label">总对局</text>
			</view>
			<view class="stat-item">
				<text class="stat-value">{{ stats?.winnerCount || 0 }}</text>
				<text class="stat-label">获胜</text>
			</view>
			<view class="stat-item">
				<text class="stat-value">{{ stats?.winnerRate || 0 }}%</text>
				<text class="stat-label">胜率</text>
			</view>
			<view class="stat-item">
				<text class="stat-value">{{ stats?.enterFinalCount || 0 }}</text>
				<text class="stat-label">奖励圈</text>
			</view>
		</view>

		<!-- 下部分：筛选 + 对局记录列表 -->
		<view class="filter-row">
			<view class="filter-item" @tap="openTimePopup">
				<text class="filter-label">时间</text>
				<view class="filter-value-wrap">
					<text class="filter-value">{{ currentTimeLabel }}</text>
					<text class="filter-arrow">▼</text>
				</view>
			</view>
			<view class="filter-item" @tap="openTypePopup">
				<text class="filter-label">对局类型</text>
				<view class="filter-value-wrap">
					<text class="filter-value">{{ currentTypeLabel }}</text>
					<text class="filter-arrow">▼</text>
				</view>
			</view>
		</view>

		<scroll-view class="list-scroll" scroll-y>
			<view v-if="listLoading" class="loading">加载中...</view>
			<view v-else-if="!recordList.length" class="empty">暂无对局记录</view>
			<view v-else class="record-list">
				<view v-for="item in recordList" :key="item.id" class="record-item" @tap="goDetail(item.matchId || item.id)">
					<!-- 顶行：比赛名称 + 名次标签 -->
					<view class="record-top">
						<text class="record-name">{{ item.matchName|| '未命名比赛' }}</text>
						<view class="record-rank-tag" :class="rankTagClass(item)">{{ rankLabel(item) }}</view>
					</view>
					<!-- 中行：店铺名称 -->
					<view class="record-store">
						<text class="store-dot">●</text>
						<text>{{ item.storeName || '--' }}</text>
					</view>
					<!-- 底行：比赛时间 + 最终得分 -->
					<view class="record-bottom">
						<text class="record-time">{{ formatTime(item.matchTime) }}</text>
						<view class="record-score">
							<text class="score-label">得分</text>
							<text class="score-value">{{ item.finalScore?? '--' }}</text>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>

		<!-- 时间选择 popup -->
		<uni-popup ref="timePopup" type="bottom" borderRadius="24rpx 24rpx 0 0" background-color="#1a1a1a">
			<view class="record-popup">
				<view class="record-popup-title">选择时间</view>
				<scroll-view scroll-y class="record-popup-list">
					<view
						v-for="opt in timeOptions"
						:key="opt.value"
						class="record-popup-item"
						:class="{ active: pendingTimeFilter === opt.value }"
						@tap="pendingTimeFilter = opt.value"
					>
						<text>{{ opt.label }}</text>
						<text v-if="pendingTimeFilter === opt.value" class="record-popup-check">✓</text>
					</view>
				</scroll-view>
				<view class="record-popup-actions">
					<view class="record-popup-btn cancel" @tap="closeTimePopup">取消</view>
					<view class="record-popup-btn confirm" @tap="confirmTime">确定</view>
				</view>
			</view>
		</uni-popup>

		<!-- 对局类型选择 popup -->
		<uni-popup ref="typePopup" type="bottom" borderRadius="24rpx 24rpx 0 0" background-color="#1a1a1a">
			<view class="record-popup">
				<view class="record-popup-title">选择对局类型</view>
				<scroll-view scroll-y class="record-popup-list">
					<view
						v-for="opt in typeOptions"
						:key="opt.value"
						class="record-popup-item"
						:class="{ active: pendingTypeFilter === opt.value }"
						@tap="pendingTypeFilter = opt.value"
					>
						<text>{{ opt.label }}</text>
						<text v-if="pendingTypeFilter === opt.value" class="record-popup-check">✓</text>
					</view>
				</scroll-view>
				<view class="record-popup-actions">
					<view class="record-popup-btn cancel" @tap="closeTypePopup">取消</view>
					<view class="record-popup-btn confirm" @tap="confirmType">确定</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { getMatchStats, getMatchRecordList } from '@/utils/api.js'

export default {
	name: 'TabRecord',
	props: { active: { type: Boolean, default: false } },
	data() {
		return {
			timeOptions: [
				{ label: '全部时间', value: 'all' },
				{ label: '最近一周', value: 'week' },
				{ label: '最近一月', value: 'month' },
				{ label: '今年', value: 'year' }
			],
			typeOptions: [
				{ label: '全部对局', value: 'all' },
				{ label: '仅获胜', value: 'win' },
				{ label: '仅奖励圈', value: 'reward' }
			],
			timeFilter: 'all',
			typeFilter: 'all',
			pendingTimeFilter: 'all',
			pendingTypeFilter: 'all',
			stats: { total: 0, wins: 0, winRate: 0, rewardCircle: 0 },
			recordList: [],
			listLoading: false
		}
	},
	computed: {
		currentTimeLabel() {
			return this.timeOptions.find(t => t.value === this.timeFilter)?.label || '全部时间'
		},
		currentTypeLabel() {
			return this.typeOptions.find(t => t.value === this.typeFilter)?.label || '全部对局'
		}
	},
	watch: {
		active(v) {
			if (v) {
				this.loadStats()
				this.loadList()
			}
		}
	},
	mounted() {
		if (this.active) {
			this.loadStats()
			this.loadList()
		}
	},
	methods: {
		async loadStats() {
			const res = await getMatchStats()
			if (res?.result && res.object) this.stats = res.object
		},
		async loadList() {
			this.listLoading = true
			const params = { timeRange: this.timeFilter }
			if (this.typeFilter === 'win') params.matchType = 'win'
			else if (this.typeFilter === 'reward') params.matchType = 'reward'
			const res = await getMatchRecordList(params)
			this.listLoading = false
			if (res?.result && res.object?.list) this.recordList = res.object.list
			else this.recordList = []
		},
		openTimePopup() {
			this.pendingTimeFilter = this.timeFilter
			this.$refs.timePopup?.open()
		},
		closeTimePopup() {
			this.$refs.timePopup?.close()
		},
		confirmTime() {
			this.timeFilter = this.pendingTimeFilter
			this.loadList()
			this.closeTimePopup()
		},
		openTypePopup() {
			this.pendingTypeFilter = this.typeFilter
			this.$refs.typePopup?.open()
		},
		closeTypePopup() {
			this.$refs.typePopup?.close()
		},
		confirmType() {
			this.typeFilter = this.pendingTypeFilter
			this.loadList()
			this.closeTypePopup()
		},
		goDetail(id) {
			if (id) {
				uni.navigateTo({ url: `/pages/record/match-record-detail/match-record-detail?matchId=${id}` })
			}
		},
		rankLabel(item) {
			const ranking = item.ranking ?? item.rank
			if (ranking === 1) return '冠军'
			if (ranking === 2) return '亚军'
			if (ranking === 3) return '季军'
			if (ranking != null) return `第${ranking}名`
			if (item.isWinner) return '获胜'
			if (item.enterFinal) return '进圈'
			return '未进圈'
		},
		rankTagClass(item) {
			const ranking = item.ranking ?? item.rank
			if (ranking === 1) return 'rank-champion'
			if (ranking === 2) return 'rank-second'
			if (ranking === 3) return 'rank-third'
			if (ranking != null && ranking <= 10) return 'rank-top'
			if (item.isWinner || item.enterFinal) return 'rank-circle'
			return 'rank-normal'
		},
		formatTime(time) {
			if (!time) return '--'
			const normalized = String(time).replace(' ', 'T')
			const date = new Date(normalized)
			if (isNaN(date.getTime())) return String(time).split(/[ T]/)[0] || '--'
			const y = String(date.getFullYear()).padStart(4, '0')
			const m = String(date.getMonth() + 1).padStart(2, '0')
			const d = String(date.getDate()).padStart(2, '0')
			const h = String(date.getHours()).padStart(2, '0')
			const min = String(date.getMinutes()).padStart(2, '0')
			return `${y}-${m}-${d} ${h}:${min}`
		}
	}
}
</script>

<style lang="scss" scoped>
.record-page {
	min-height: 100vh;
	background: #0a0a0a;
	color: rgba(255, 255, 255, 0.92);
	padding: 24rpx;
	padding-bottom: 360rpx;
}

.stats-card {
	display: flex;
	justify-content: space-between;
	background: #141414;
	border: 1rpx solid rgba(76, 175, 80, 0.25);
	border-radius: 16rpx;
	padding: 32rpx;
	margin-bottom: 24rpx;
	.stat-item {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8rpx;
		.stat-value { font-size: 36rpx; font-weight: bold; color: #fff; }
		.stat-label { font-size: 24rpx; color: rgba(255, 255, 255, 0.5); }
	}
}

.filter-row {
	display: flex;
	gap: 24rpx;
	margin-bottom: 24rpx;
	.filter-item {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20rpx 24rpx;
		background: #141414;
		border-radius: 12rpx;
		border: 1rpx solid rgba(76, 175, 80, 0.2);
		.filter-label { font-size: 28rpx; color: rgba(255, 255, 255, 0.5); }
		.filter-value-wrap {
			display: flex;
			align-items: center;
			gap: 8rpx;
			.filter-value { font-size: 28rpx; color: #fff; }
			.filter-arrow { font-size: 20rpx; color: rgba(255, 255, 255, 0.4); }
		}
	}
}

.list-scroll { height: 60vh; box-sizing: border-box; padding-bottom: 40rpx; }
.loading, .empty { text-align: center; padding: 48rpx; color: rgba(255, 255, 255, 0.45); }

.record-list .record-item {
	background: #141414;
	border-radius: 14rpx;
	padding: 28rpx 28rpx 24rpx;
	margin-bottom: 16rpx;
	border-left: 6rpx solid #43a047;
	
	&:active { opacity: 0.8; }

	.record-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 16rpx;
		
		.record-name {
			flex: 1;
			font-size: 30rpx;
			font-weight: 600;
			color: #fff;
			margin-right: 16rpx;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
		
		.record-rank-tag {
			flex-shrink: 0;
			font-size: 24rpx;
			font-weight: 600;
			padding: 8rpx 20rpx;
			border-radius: 20rpx;
			
			&.rank-champion {
				background: linear-gradient(135deg, #ffd700, #ffaa00);
				color: #ffffff;
			}
			&.rank-second {
				background: linear-gradient(135deg, #c0c0c0, #a0a0a0);
				color: #ffffff;
			}
			&.rank-third {
				background: linear-gradient(135deg, #cd7f32, #a0522d);
				color: #ffffff;
			}
			&.rank-top {
				background: rgba(76, 175, 80, 0.15);
				color: #81c784;
				border: 1rpx solid rgba(129, 199, 132, 0.45);
			}
			&.rank-circle {
				background: rgba(76, 175, 80, 0.12);
				color: #a5d6a7;
				border: 1rpx solid rgba(129, 199, 132, 0.35);
			}
			&.rank-normal {
				background: rgba(255, 255, 255, 0.08);
				color: rgba(255, 255, 255, 0.55);
			}
		}
	}

	.record-store {
		display: flex;
		align-items: center;
		gap: 8rpx;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
		margin-bottom: 16rpx;
		
		.store-dot {
			font-size: 18rpx;
			color: #66bb6a;
		}
	}

	.record-bottom {
		display: flex;
		align-items: center;
		justify-content: space-between;
		
		.record-time {
			font-size: 24rpx;
			color: rgba(255, 255, 255, 0.45);
		}
		
		.record-score {
			display: flex;
			align-items: baseline;
			gap: 8rpx;
			
			.score-label {
				font-size: 22rpx;
				color: rgba(255, 255, 255, 0.45);
			}
			
			.score-value {
				font-size: 34rpx;
				font-weight: 700;
				color: #81c784;
			}
		}
	}
}

/* popup 样式，参考 tab-rank */
.record-popup {
	padding: 0 0 env(safe-area-inset-bottom);
	.record-popup-title {
		padding: 32rpx;
		font-size: 32rpx;
		color: #fff;
		text-align: center;
		border-bottom: 1rpx solid rgba(255, 255, 255, 0.08);
	}
	.record-popup-list { max-height: 50vh; padding: 16rpx 0; }
	.record-popup-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 28rpx 32rpx;
		font-size: 30rpx;
		color: rgba(255, 255, 255, 0.85);
		&.active { color: #81c784; }
		.record-popup-check { color: #66bb6a; font-size: 32rpx; }
	}
	.record-popup-actions {
		display: flex;
		border-top: 1rpx solid rgba(255, 255, 255, 0.08);
		padding-bottom: calc(100rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
		.record-popup-btn {
			flex: 1;
			padding: 28rpx;
			font-size: 30rpx;
			text-align: center;
			&.cancel { color: rgba(255, 255, 255, 0.45); }
			&.confirm { color: #81c784; font-weight: 500; }
		}
	}
}
</style>
