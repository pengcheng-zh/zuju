<template>
	<view class="rank-page tab-view-root rank-tab-layer" v-show="active">
		<view class="my-rank-card">
			<view class="card-head">
				<view class="title">我的排名</view>
				<text class="update-time">更新时间 {{ currentTime }}</text>
			</view>
			<view class="card-row">
				<view class="card-item">
					<text class="value">{{ rankingInfo.userRanking?.ranking ?? '--' }}</text>
					<text class="label">排名</text>
				</view>
				<view class="card-item">
					<text class="value">{{ myRankValue ?? '--' }}</text>
					<text class="label">{{ currentRankingTypeName }}</text>
				</view>
			</view>
		</view>
		<view class="filter-row">
			<view class="filter-item" @tap="openSeasonPopup">
				<text class="filter-label">赛季</text>
				<view class="filter-value-wrap">
					<text class="filter-value">{{ currentSeasonName }}</text>
					<text class="filter-arrow">▼</text>
				</view>
			</view>
			<view class="filter-item" @tap="openRankingTypePopup">
				<text class="filter-label">数据项目</text>
				<view class="filter-value-wrap">
					<text class="filter-value">{{ currentRankingTypeName }}</text>
					<text class="filter-arrow">▼</text>
				</view>
			</view>
		</view>
		<scroll-view class="list-scroll" scroll-y>
			<view v-if="listLoading" class="loading">加载中...</view>
			<view v-else-if="!rankingInfo.userListRanking.length" class="empty">暂无排行数据</view>
			<view v-else class="rank-list">
				<view
					v-for="(item, index) in rankingInfo.userListRanking"
					:key="item.userId || index"
					class="rank-item"
					:class="{ 'rank-item--honor': item.honorImageUrl }"
				>
					<image
						v-if="item.honorImageUrl"
						class="rank-item-bgimg"
						:src="item.honorImageUrl"
						mode="aspectFill"
					/>
					<view v-if="item.honorImageUrl" class="rank-item-bg-scrim" />
					<view class="rank-num" :class="{ top3: index < 3 }">
						<image v-if="index < 3" class="rank-icon" :src="`/static/icons/icon-rank-${index + 1}.png`" mode="aspectFit" />
						<text v-else>{{ index + 1 }}</text>
					</view>
					<view class="rank-avatar">
						<image :src="item.avatar || '/static/logo.png'" mode="aspectFill" />
					</view>
					<view class="rank-info">
						<view class="rank-name-row">
							<text class="name">{{ item.username || item.nickName || '--' }}</text>
							<text class="rank-extra">对局：{{ item.joinMatchCount ?? '0' }} | 获胜：{{ item.winnerCount ?? '0' }} | 进圈：{{ item.enterFinalCount ?? '0' }}</text>
						</view>
					</view>
					<view class="rank-tier">{{ getItemRankingValue(item) }}</view>
				</view>
			</view>
		</scroll-view>

		<uni-popup ref="seasonPopup" type="bottom" borderRadius="24rpx 24rpx 0 0" background-color="#1a1a1a">
			<view class="rank-popup">
				<view class="rank-popup-title">选择赛季</view>
				<scroll-view scroll-y class="rank-popup-list">
					<view
						v-for="(opt, idx) in seasonLocaldata"
						:key="opt.value"
						class="rank-popup-item"
						:class="{ active: pendingSeasonId === opt.value }"
						@tap="pendingSeasonId = opt.value"
					>
						<text>{{ opt.text }}</text>
						<text v-if="pendingSeasonId === opt.value" class="rank-popup-check">✓</text>
					</view>
				</scroll-view>
				<view class="rank-popup-actions">
					<view class="rank-popup-btn cancel" @tap="closeSeasonPopup">取消</view>
					<view class="rank-popup-btn confirm" @tap="confirmSeason">确定</view>
				</view>
			</view>
		</uni-popup>
		<uni-popup ref="rankingTypePopup" type="bottom" borderRadius="24rpx 24rpx 0 0" background-color="#1a1a1a">
			<view class="rank-popup">
				<view class="rank-popup-title">选择数据项目</view>
				<scroll-view scroll-y class="rank-popup-list">
					<view
						v-for="(opt, idx) in rankingTypeLocaldata"
						:key="opt.value"
						class="rank-popup-item"
						:class="{ active: pendingRankingTypeId === opt.value }"
						@tap="pendingRankingTypeId = opt.value"
					>
						<text>{{ opt.text }}</text>
						<text v-if="pendingRankingTypeId === opt.value" class="rank-popup-check">✓</text>
					</view>
				</scroll-view>
				<view class="rank-popup-actions">
					<view class="rank-popup-btn cancel" @tap="closeRankingTypePopup">取消</view>
					<view class="rank-popup-btn confirm" @tap="confirmRankingType">确定</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<script>
import { getRankingInfo } from '@/utils/api.js'

export default {
	name: 'TabRank',
	props: { active: { type: Boolean, default: false } },
	data() {
		return {
			rankingInfo: {
				userRanking: {},
				userListRanking: [],
				seasonOptions: [],
				rankingTypeOptions: []
			},
			currentSeasonId: null,
			currentRankingTypeId: null,
			pendingSeasonId: null,
			pendingRankingTypeId: null,
			listLoading: false
		}
	},
	computed: {
		currentTime() {
			const d = new Date()
			const pad = n => String(n).padStart(2, '0')
			return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
		},
		seasonLocaldata() {
			return (this.rankingInfo.seasonOptions || []).map(s => ({ text: s.name, value: s.id }))
		},
		rankingTypeLocaldata() {
			return (this.rankingInfo.rankingTypeOptions || []).map(o => ({ text: o.name, value: o.id }))
		},
		currentSeasonName() {
			const opt = (this.rankingInfo.seasonOptions || []).find(s => s.id === this.currentSeasonId)
			return opt?.name || '请选择赛季'
		},
		currentRankingTypeName() {
			const opt = (this.rankingInfo.rankingTypeOptions || []).find(o => o.id === this.currentRankingTypeId)
			return opt?.name || '--'
		},
		myRankValue() {
			const r = this.rankingInfo.userRanking
			if (!r) return null
			return this.getItemRankingValue(r)
		}
	},
	watch: {
		active(v) {
			if (v) this.loadRankingInfo()
		}
	},
	mounted() {
		if (this.active) this.loadRankingInfo()
	},
	methods: {
		async loadRankingInfo() {
			this.listLoading = true
			const params = {}
			if (this.currentSeasonId != null) params.seasonId = this.currentSeasonId
			if (this.currentRankingTypeId) params.rankingTypeId = this.currentRankingTypeId
			const res = await getRankingInfo(params)
			this.listLoading = false
			if (res?.result && res.object) {
				this.rankingInfo = res.object
				if (this.currentSeasonId == null && (this.rankingInfo.seasonOptions || []).length) {
					this.currentSeasonId = this.rankingInfo.seasonOptions[0].id
				}
				if (this.currentRankingTypeId == null && (this.rankingInfo.rankingTypeOptions || []).length) {
					this.currentRankingTypeId = this.rankingInfo.rankingTypeOptions[0].id
				}
			}
		},
		openSeasonPopup() {
			this.pendingSeasonId = this.currentSeasonId
			this.$refs.seasonPopup?.open()
		},
		closeSeasonPopup() {
			this.$refs.seasonPopup?.close()
		},
		confirmSeason() {
			this.currentSeasonId = this.pendingSeasonId
			this.loadRankingInfo()
			this.closeSeasonPopup()
		},
		openRankingTypePopup() {
			this.pendingRankingTypeId = this.currentRankingTypeId
			this.$refs.rankingTypePopup?.open()
		},
		closeRankingTypePopup() {
			this.$refs.rankingTypePopup?.close()
		},
		confirmRankingType() {
			this.currentRankingTypeId = this.pendingRankingTypeId
			this.loadRankingInfo()
			this.closeRankingTypePopup()
		},
		getItemRankingValue(item) {
			// 不要改动，1: 积分, 2: 胜率, 3: 参赛数, 4: 复活数
			if (this.currentRankingTypeId === 1) {
                return item.rankingScore
            }
            if (this.currentRankingTypeId === 2) {
                const n = Number(item.winnerRate)
                return (n <= 1 ? n * 100 : n).toFixed(1) + '%'
            }
            if (this.currentRankingTypeId === 3) {
                return item.joinMatchCount
            }
            if (this.currentRankingTypeId === 4) {
                return item.mushReliveCount
            }
		}
	}
}
</script>

<style lang="scss" scoped>
.rank-page {
	min-height: 100vh;
	background: #0a0a0a;
	color: rgba(255, 255, 255, 0.92);
	padding: 24rpx;
	padding-bottom: 360rpx;
}
.my-rank-card {
	background: #141414;
	border: 1rpx solid rgba(76, 175, 80, 0.25);
	border-radius: 16rpx;
	padding: 32rpx;
	margin-bottom: 32rpx;
	.card-head {
		display: flex; align-items: center; justify-content: space-between; margin-bottom: 24rpx;
		.title { font-size: 32rpx; color: #81c784; }
		.update-time { font-size: 22rpx; color: rgba(255, 255, 255, 0.45); }
	}
	.card-row { display: flex; justify-content: space-between; gap: 24rpx; }
	.card-item {
		flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8rpx;
		.value { font-size: 36rpx; font-weight: bold; color: #fff; }
		.label { font-size: 24rpx; color: rgba(255, 255, 255, 0.5); }
	}
}
.filter-row {
	display: flex; gap: 24rpx; margin-bottom: 24rpx;
	.filter-item {
		flex: 1; display: flex; align-items: center; justify-content: space-between;
		padding: 20rpx 24rpx; background: #141414; border-radius: 12rpx;
		border: 1rpx solid rgba(76, 175, 80, 0.2);
		.filter-label { font-size: 28rpx; color: rgba(255, 255, 255, 0.5); }
		.filter-value-wrap {
			display: flex; align-items: center; gap: 8rpx;
			.filter-value { font-size: 28rpx; color: #fff; }
			.filter-arrow { font-size: 20rpx; color: rgba(255, 255, 255, 0.4); }
		}
	}
}
.rank-popup {
	padding: 0;
	.rank-popup-title {
		padding: 32rpx; font-size: 32rpx; color: #fff; text-align: center; border-bottom: 1rpx solid rgba(255, 255, 255, 0.08);
	}
	.rank-popup-list { max-height: 50vh; padding: 16rpx 0; }
	.rank-popup-item {
		display: flex; align-items: center; justify-content: space-between;
		padding: 28rpx 32rpx; font-size: 30rpx; color: rgba(255, 255, 255, 0.85);
		&.active { color: #81c784; }
		.rank-popup-check { color: #66bb6a; font-size: 32rpx; }
	}
	.rank-popup-actions {
		display: flex;
		border-top: 1rpx solid rgba(255, 255, 255, 0.08);
		padding-bottom: calc(100rpx + env(safe-area-inset-bottom));
		box-sizing: border-box;
		.rank-popup-btn {
			flex: 1; padding: 28rpx; font-size: 30rpx; text-align: center;
			&.cancel { color: rgba(255, 255, 255, 0.45); }
			&.confirm { color: #81c784; font-weight: 500; }
		}
	}
}
.list-scroll { height: 60vh; box-sizing: border-box; padding-bottom: 40rpx; }
.loading, .empty { text-align: center; padding: 48rpx; color: rgba(255, 255, 255, 0.45); }
.rank-list .rank-item {
	position: relative;
	overflow: hidden;
	display: flex; align-items: center; padding: 24rpx; background: #141414; border-radius: 12rpx; margin-bottom: 16rpx;
	border: 2rpx solid rgba(76, 175, 80, 0.35);
	&.rank-item--honor {
		background: transparent;
	}
	> .rank-item-bgimg {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
		pointer-events: none;
	}
	> .rank-item-bg-scrim {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 100%;
		z-index: 1;
		/* 遮罩变淡，底图更醒目；两侧略提亮保证左右文字区可读 */
		background: linear-gradient(
			90deg,
			rgba(255, 252, 253, 0.52) 0%,
			rgba(255, 245, 248, 0.22) 38%,
			rgba(255, 240, 246, 0.28) 62%,
			rgba(255, 248, 252, 0.48) 100%
		);
		pointer-events: none;
	}
	> .rank-num,
	> .rank-avatar,
	> .rank-info,
	> .rank-tier {
		position: relative;
		z-index: 2;
	}
	&.rank-item--honor {
		.rank-num {
			color: #fff;
			text-shadow: 0 0 8rpx rgba(0, 0, 0, 0.6), 0 1rpx 3rpx rgba(0, 0, 0, 0.5);
		}
		.rank-name-row .name {
			color: #fff;
			text-shadow: 0 0 12rpx rgba(0, 0, 0, 0.75), 0 1rpx 4rpx rgba(0, 0, 0, 0.6);
		}
		.rank-name-row .rank-extra {
			color: rgba(255, 255, 255, 0.92);
			text-shadow: 0 0 8rpx rgba(0, 0, 0, 0.55);
		}
		.rank-tier {
			color: #a5d6a7;
			text-shadow: 0 0 8rpx rgba(0, 0, 0, 0.55);
		}
	}
	.rank-num {
		width: 56rpx; flex-shrink: 0; text-align: center; font-size: 28rpx; color: rgba(255, 255, 255, 0.55);
		&.top3 .rank-icon { width: 48rpx; height: 48rpx; }
	}
	.rank-avatar {
		width: 72rpx; height: 72rpx; flex-shrink: 0; margin-left: 16rpx; margin-right: 20rpx;
		border-radius: 50%; overflow: hidden; background: #2e2e2e;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.35);
		image { width: 100%; height: 100%; }
	}
	.rank-info { flex: 1; min-width: 0; }
	.rank-name-row {
		display: flex; flex-direction: column; gap: 6rpx;
		.name { color: #fff; font-size: 28rpx; }
		.rank-extra { color: rgba(255, 255, 255, 0.5); font-size: 22rpx; }
	}
	.rank-tier { flex-shrink: 0; margin-left: 16rpx; font-size: 34rpx; font-weight: bold; color: #81c784; }
}
</style>

<!-- 与 custom-tabbar（z-index:999）同页时抬高弹层；Android 部分机型需更高层级 -->
<style lang="scss">
.rank-tab-layer .uni-popup {
	z-index: 10050 !important;
}
</style>
