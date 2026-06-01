<template>
	<view class="page">
		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!detail" class="empty">暂无数据</view>
		<view v-else class="detail-body">
			<view class="section intro">
				<view class="match-name">{{ detail.name }}</view>
				<view class="info-block">
					<view class="info-row">
						<text class="label">店名</text>
						<text class="value">{{ detail.storeName }}</text>
					</view>
					<view class="info-row">
						<text class="label">地址</text>
						<text class="value">{{ detail.storeAddress }}</text>
					</view>
					<view class="info-row">
						<text class="label">持续时间</text>
						<text class="value">{{ detail.costTime }}</text>
					</view>
					<view class="info-row">
						<text class="label">复活次数</text>
						<text class="value">{{ detail.userReliveCount }}</text>
					</view>
					<view class="info-row">
						<text class="label">使用蘑菇数</text>
						<text class="value">{{ detail.mushReliveCount }}</text>
					</view>
				</view>
			</view>

			<view class="section">
				<view class="block-title">比赛时间</view>
				<view class="time-row">
					<view class="time-item">
						<text class="time-label">开始</text>
						<text class="time-value">{{ detail.startTime }}</text>
					</view>
					<view class="time-item">
						<text class="time-label">结束</text>
						<text class="time-value">{{ detail.endTime }}</text>
					</view>
				</view>
			</view>

			<view class="section my-result">
				<view class="block-title">我的成绩</view>
				<view class="my-rank-card">
					<text class="my-rank-label">最终排名</text>
					<text class="my-rank-value">{{ myFinalRankText }}</text>
				</view>
			</view>

			<view class="section">
				<view class="block-title">所有玩家排名</view>
				<view v-if="!detail.rankingList.length" class="players-empty">暂无排名数据</view>
				<view v-else class="rank-list">
					<view
						v-for="(row, idx) in detail.rankingList"
						:key="row.userId || idx"
						class="rank-row"
						:class="[rankRowClass(row), { 'has-row-bg': !!rowBackgroundUrl(row) }]"
					>
						<image
							v-if="rowBackgroundUrl(row)"
							class="rank-row-bgimg"
							:src="rowBackgroundUrl(row)"
							mode="aspectFill"
						/>
						<view v-if="rowBackgroundUrl(row)" class="rank-row-bg-scrim" />
						<view class="rank-pos">
							<text
								v-if="topRankBadge(row)"
								class="rank-top-badge"
								:class="'rank-top-badge--' + Number(rowRank(row))"
							>{{ topRankBadge(row) }}</text>
							<text v-else class="rank-num">{{ rowRank(row) }}</text>
						</view>
						<image class="rank-avatar" :src="row.avatar || '/static/logo.png'" mode="aspectFill" />
						<view class="rank-main">
							<text class="rank-name">{{ row.username }}</text>
							<text class="rank-no">编号 {{ row.userNo }}</text>
						</view>
						<view class="rank-scores">
							<block v-if="isAfterThird(row)">
								<text class="rank-reward-none">无奖励</text>
							</block>
							<block v-else>
								<text class="rank-score">得分 {{ row.finalScore ?? '--' }}</text>
								<text class="rank-ticket">{{ prizeTicketText(row) }}</text>
							</block>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
import { getMatchRecordDetail } from '@/utils/api.js'

export default {
	data() {
		return {
			matchId: '',
			loading: true,
			detail: null
		}
	},
	computed: {
		myFinalRankText() {
			const d = this.detail
			if (!d) return '--'
			const r = d.myRanking || '--'
			if (r == null || r === '') return '--'
			const n = Number(r)
			if (n === 1) return '第 1 名（冠军）'
			if (n === 2) return '第 2 名（亚军）'
			if (n === 3) return '第 3 名（季军）'
			return `第 ${r} 名`
		},
	},
	onLoad(options) {
		this.matchId = options.matchId || options.id || ''
		if (this.matchId) this.fetch()
		else {
			this.loading = false
		}
	},
	methods: {
		async fetch() {
			this.loading = true
			const res = await getMatchRecordDetail(this.matchId)
			this.loading = false
			if (res?.result && res.object) this.detail = res.object
			else {
				this.detail = null
				if (res?.message) uni.showToast({ title: res.message, icon: 'none' })
			}
		},
		formatDateTime(time) {
			if (time == null || time === '') return '--'
			const normalized = String(time).replace(' ', 'T')
			const date = new Date(normalized)
			if (isNaN(date.getTime())) return String(time)
			const y = String(date.getFullYear()).padStart(4, '0')
			const m = String(date.getMonth() + 1).padStart(2, '0')
			const d = String(date.getDate()).padStart(2, '0')
			const h = String(date.getHours()).padStart(2, '0')
			const min = String(date.getMinutes()).padStart(2, '0')
			return `${y}-${m}-${d} ${h}:${min}`
		},
		rowRank(row) {
			return row.ranking ?? row.rank ?? '--'
		},
		rankRowClass(row) {
			const r = Number(this.rowRank(row))
			if (r === 1) return 'rank-row--gold'
			if (r === 2) return 'rank-row--silver'
			if (r === 3) return 'rank-row--bronze'
			return ''
		},
		topRankBadge(row) {
			const r = Number(this.rowRank(row))
			if (r === 1) return '冠'
			if (r === 2) return '亚'
			if (r === 3) return '季'
			return ''
		},
		/** 第四名及以后不展示得分/得票，仅显示「无奖励」 */
		isAfterThird(row) {
			const r = Number(this.rowRank(row))
			if (Number.isNaN(r)) return false
			return r > 3
		},
		prizeTicketText(row) {
			const t = row.prizeTicket
			return '得票 ' + (t != null && t !== '' ? t : '--')
		},
		rowBackgroundUrl(row) {
			if (!row) return ''
			return row.userBackgroundUrl || row.honorImageUrl || row.backgroundUrl || ''
		}
	}
}
</script>

<style lang="scss" scoped>
/* 不用 scroll-view：小程序里 flex+height:0 易导致可视高度为 0，整页用系统滚动 */
.page {
	min-height: 100vh;
	background: #0a0a0a;
	color: #ffffff;
	box-sizing: border-box;
}
.loading,
.empty {
	text-align: center;
	padding: 48rpx;
	color: rgba(255, 255, 255, 0.35);
	font-size: 28rpx;
}
.detail-body {
	padding: 24rpx 24rpx 48rpx;
	box-sizing: border-box;
}
.section {
	background: rgba(255, 255, 255, 0.04);
	border-radius: 16rpx;
	padding: 28rpx 32rpx;
	margin-bottom: 24rpx;
}
.intro .match-name {
	display: block;
	width: 100%;
	box-sizing: border-box;
	font-size: 34rpx;
	font-weight: 700;
	color: #ffffff;
	text-align: center;
	line-height: 1.45;
	margin: 0 0 28rpx;
	padding: 10rpx 0 12rpx;
}
.info-block {
	background: rgba(252, 228, 236, 0.5);
	border-radius: 12rpx;
	padding: 8rpx 20rpx;
}
.info-row {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 24rpx;
	padding: 18rpx 0;
	border-bottom: 1rpx solid rgba(76, 175, 80, 0.1);
	&:last-child {
		border-bottom: none;
	}
	.label {
		flex-shrink: 0;
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
		width: 200rpx;
	}
	.value {
		flex: 1;
		font-size: 28rpx;
		color: #ffffff;
		text-align: right;
		word-break: break-all;
	}
}
.block-title {
	font-size: 28rpx;
	font-weight: 600;
	color: #81c784;
	margin-bottom: 20rpx;
	letter-spacing: 1rpx;
}
.time-row {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}
.time-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 16rpx 20rpx;
	background: #141414;
	border-radius: 12rpx;
	.time-label {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
	}
	.time-value {
		font-size: 28rpx;
		color: #ffffff;
		font-weight: 500;
	}
}
.my-result .my-rank-card {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 12rpx;
	padding: 32rpx;
	background: linear-gradient(135deg, rgba(201, 162, 39, 0.2) 0%, rgba(76, 175, 80, 0.08) 100%);
	border-radius: 16rpx;
	border: 1rpx solid rgba(201, 162, 39, 0.35);
	.my-rank-label {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
	}
	.my-rank-value {
		font-size: 40rpx;
		font-weight: 700;
		color: #b8860b;
	}
}
.players-empty {
	text-align: center;
	padding: 32rpx;
	color: rgba(255, 255, 255, 0.5);
	font-size: 26rpx;
}
.rank-list {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}
.rank-row {
	position: relative;
	overflow: hidden;
	display: flex;
	align-items: center;
	gap: 16rpx;
	padding: 20rpx;
	background: #141414;
	border-radius: 14rpx;
	border-left: 6rpx solid #333333;
	&.rank-row--gold {
		border-left-color: #ffd700;
		background: linear-gradient(90deg, rgba(255, 215, 0, 0.18), #141414);
	}
	&.rank-row--silver {
		border-left-color: #c0c0c0;
		background: linear-gradient(90deg, rgba(192, 192, 192, 0.2), #141414);
	}
	&.rank-row--bronze {
		border-left-color: #cd7f32;
		background: linear-gradient(90deg, rgba(205, 127, 50, 0.18), #141414);
	}
	&.has-row-bg {
		background: transparent;
		border: 1rpx solid rgba(76, 175, 80, 0.12);
		border-left-width: 6rpx;
		&.rank-row--gold {
			background: transparent;
			border-left-color: #ffd700;
		}
		&.rank-row--silver {
			background: transparent;
			border-left-color: #c0c0c0;
		}
		&.rank-row--bronze {
			background: transparent;
			border-left-color: #cd7f32;
		}
	}
	> .rank-row-bgimg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
		pointer-events: none;
	}
	> .rank-row-bg-scrim {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		z-index: 1;
		background: linear-gradient(
			105deg,
			rgba(255, 252, 253, 0.88) 0%,
			rgba(255, 245, 248, 0.78) 45%,
			rgba(255, 236, 242, 0.85) 100%
		);
		pointer-events: none;
	}
	> .rank-pos,
	> .rank-avatar,
	> .rank-main,
	> .rank-scores {
		position: relative;
		z-index: 2;
	}
}
.rank-pos {
	width: 56rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	.rank-top-badge {
		width: 48rpx;
		height: 48rpx;
		line-height: 48rpx;
		text-align: center;
		font-size: 22rpx;
		font-weight: 800;
		border-radius: 50%;
		color: #ffffff;
		&.rank-top-badge--1 {
			background: linear-gradient(145deg, #ffe566, #ffc107);
			box-shadow: 0 2rpx 8rpx rgba(255, 193, 7, 0.45);
		}
		&.rank-top-badge--2 {
			background: linear-gradient(145deg, #f5f5f5, #bdbdbd);
			box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.12);
		}
		&.rank-top-badge--3 {
			background: linear-gradient(145deg, #e8c4a0, #cd7f32);
			box-shadow: 0 2rpx 8rpx rgba(205, 127, 50, 0.35);
		}
	}
	.rank-num {
		font-size: 28rpx;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.5);
	}
}
.rank-avatar {
	width: 72rpx;
	height: 72rpx;
	border-radius: 50%;
	flex-shrink: 0;
	background: #1e1e1e;
	box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}
.rank-main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 6rpx;
	.rank-name {
		font-size: 28rpx;
		font-weight: 500;
		color: #ffffff;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rank-no {
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.5);
	}
}
.rank-scores {
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: flex-end;
	gap: 6rpx;
	.rank-score {
		font-size: 26rpx;
		color: #ffffff;
		font-weight: 600;
	}
	.rank-ticket {
		font-size: 22rpx;
		color: #81c784;
	}
	.rank-reward-none {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
		font-weight: 600;
	}
}
</style>
