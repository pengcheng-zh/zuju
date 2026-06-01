<template>
	<view class="page">
		<view v-if="loading" class="page-state">加载中...</view>
		<view v-else-if="!detail" class="page-state">对局不存在</view>
		<view v-else class="detail">
			<!-- 房间头图：左图右文 -->
			<view class="hero-card">
				<image class="room-cover" :src="roomCover" mode="aspectFill" />
				<view class="hero-body">
					<text class="room-name">{{ roomName }}</text>
					<view class="status-tag" :class="statusTagClass">{{ matchStatusText }}</view>
					<text v-if="detail.storeName" class="store-name">{{ detail.storeName }}</text>
				</view>
			</view>

			<!-- 级别 / 对局功能 -->
			<view class="card">
				<view class="card-row">
					<text class="label">级别</text>
					<text class="value accent">{{ levelLabel }}</text>
				</view>
				<view class="card-row card-row--column">
					<text class="label">对局功能</text>
					<view v-if="!matchRuleList.length" class="value">--</view>
					<view v-else class="rule-chips">
						<text
							v-for="(rule, idx) in matchRuleList"
							:key="rule.id ?? idx"
							class="rule-chip"
						>{{ rule.name }}</text>
					</view>
				</view>
			</view>

			<!-- 四项数据 -->
			<view class="stats-grid">
				<view class="stat-cell">
					<text class="stat-value">{{ inGameCount }}人</text>
					<text class="stat-label">在局人数</text>
				</view>
				<view class="stat-cell">
					<view class="star-row">
						<text
							v-for="n in 5"
							:key="n"
							class="star"
							:class="{ on: n <= levelStarCount }"
						>★</text>
					</view>
					<text class="stat-label">游戏级别</text>
				</view>
				<view class="stat-cell">
					<text class="stat-value">{{ detail.costTime }}</text>
					<text class="stat-label">对局时长</text>
				</view>
				<view class="stat-cell">
					<text class="stat-value stat-value--sm">{{ detail.startTime }}</text>
					<text class="stat-label">开局时间</text>
				</view>
			</view>

			<!-- 操作按钮 -->
			<view class="action-bar">
				<button
					v-if="showJoinBtn"
					class="btn btn-primary"
					:disabled="joinLoading"
					@tap="onJoinRoom"
				>{{ joinLoading ? '加入中...' : '加入房间' }}</button>
				<button
					v-if="showLeaveBtn"
					class="btn btn-outline"
					:disabled="leaveLoading"
					@tap="onLeaveRoom"
				>{{ leaveLoading ? '退出中...' : '退出房间' }}</button>
			</view>
			<view
				v-if="isMatchOwner && detail.status === 'P'"
				class="admin-bar"
			>
				<view class="admin-chip danger" @tap="onEndMatch">结束</view>
			</view>

			<!-- 玩家列表 -->
			<view class="card players-card">
				<view class="players-head">
					<view class="card-title">玩家列表（{{ playerList.length }}人）</view>
					<text v-if="canKickPlayers" class="kick-hint">点击选择要踢出的玩家</text>
				</view>
				<view v-if="!playerList.length" class="players-empty">暂无玩家</view>
				<view v-else class="player-list">
					<view
						v-for="(p, index) in playerList"
						:key="playerUserId(p) || index"
						class="player-item"
						:class="{
							'is-out': !isPlayerAlive(p),
							'is-selected': isKickSelected(p),
							'is-kickable': p.userId !== detail.creatorId
						}"
						@tap="onPlayerRowTap(p)"
					>
						<view
							v-if="canKickPlayers"
							class="kick-check"
							:class="{ checked: isKickSelected(p) }"
						/>
						<image class="player-avatar" :src="p.avatar || '/static/logo.png'" mode="aspectFill" />
						<view class="player-body">
							<text class="player-no">编号 {{ playerNo(p) }}</text>
						</view>
						<view class="player-tag" :class="playerTagClass(p)">{{ playerStatusText(p) }}</view>
					</view>
				</view>
				<button
					v-if="canKickPlayers && selectedKickIds.length"
					class="btn-kick"
					:disabled="kickLoading"
					@tap="onKickSelected"
				>{{ kickLoading ? '踢出中...' : `踢出选中（${selectedKickIds.length}）` }}</button>
			</view>
		</view>
	</view>
</template>

<script>
import {
	getMatchDetail,
	getMatchUserList,
	endMatch,
	leaveMatch,
	joinMatch,
	kickPlayerFromMatch
} from '@/utils/api.js'

export default {
	data() {
		return {
			id: '',
			detail: null,
			loading: true,
			joinLoading: false,
			leaveLoading: false,
			kickLoading: false,
			selectedKickIds: [],
			matchUserList: []
		}
	},
	computed: {
		playerList() {
			return this.matchUserList
		},
		roomCover() {
			const d = this.detail || {}
			return d.roomImage || '/static/logo.png'
		},
		roomName() {
			return this.detail?.name || '未命名房间'
		},
		matchStatusText() {
			const s = this.detail?.status
			if (s === 'P') return '进行中'
			if (s === 'A') return '组局中'
			if (s === 'E' || s === 'F') return '已结束'
			return '进行中'
		},
		statusTagClass() {
			const s = this.detail?.status
			if (s === 'P') return 'tag--ongoing'
			if (s === 'A') return 'tag--waiting'
			return 'tag--ended'
		},
		levelLabel() {
			const map = { 1: 'A级别', 2: 'B级别', 3: 'C级别' }
			const lv = Number(this.detail?.currentLevel)
			if (map[lv]) return map[lv]
			if (this.detail?.currentLevel != null && this.detail?.currentLevel !== '') {
				return `级别 ${this.detail.currentLevel}`
			}
			return '--'
		},
		levelStarCount() {
			const lv = Number(this.detail?.currentLevel) || 0
			return Math.min(5, Math.max(0, lv))
		},
		matchRuleList() {
			const rules = this.detail?.matchRules
			if (!Array.isArray(rules)) return []
			return rules
				.filter(r => r && (r.name || r.ruleName))
				.map(r => ({
					id: r.id,
					name: String(r.name || r.ruleName).trim()
				}))
		},
		inGameCount() {
			return this.detail?.currentPlayerCount
		},
		showJoinBtn() {
			if (this.detail?.joined) return false
			return true
		},
		showLeaveBtn() {
			return !!this.detail?.joined && (this.detail?.status === 'P' || this.detail?.status === 'A')
		},
		isMatchOwner() {
			return this.detail?.owner === true
		},
		canKickPlayers() {
			return this.detail?.status === 'A' && this.isMatchOwner
		},
	},
	onLoad(options) {
		this.id = options.id || ''
		if (this.id) this.fetch()
		else this.loading = false
	},
	methods: {
		async fetch(showLoading = true) {
			if (showLoading) this.loading = true
			const res = await getMatchDetail(this.id)
			if (showLoading) this.loading = false
			if (res?.result && res.object) {
				this.detail = res.object
				this.selectedKickIds = []
				this.loadMatchUserList()
			}
		},
		async loadMatchUserList() {
			if (!this.id) return
			const res = await getMatchUserList(this.id)
			if (res?.result && res.object) {
				const list = res.object ?? []
				this.matchUserList = Array.isArray(list) ? list : []
			}
		},
		playerUserId(p) {
			return p.userId
		},
		isPlayerAlive(p) {
			return p.status === 'A'
		},
		isKickSelected(p) {
			const uid = this.playerUserId(p)
			return uid != null && this.selectedKickIds.includes(String(uid))
		},
		onPlayerRowTap(p) {
			if (!this.canKickPlayers) return
			const uid = String(this.playerUserId(p))
			const idx = this.selectedKickIds.indexOf(uid)
			if (idx >= 0) {
				this.selectedKickIds.splice(idx, 1)
			} else {
				this.selectedKickIds.push(uid)
			}
		},
		playerNo(p) {
			return p.userNo || '--'
		},
		playerStatusText(p) {
			if (p.status === 'A') return '在局'
			if (p.status === 'C') return '已离开'
			if (p.status === 'K') return '已踢出'
			return '离局'
		},
		playerTagClass(p) {
			if (p.status === 'K') return 'tag--kicked'
			if (this.isPlayerAlive(p)) return 'tag--alive'
			return 'tag--out'
		},
		async onJoinRoom() {
			if (this.joinLoading || !this.id) return
			this.joinLoading = true
			try {
				const res = await joinMatch(this.id, {})
				if (res?.result) {
					uni.showToast({ title: '加入成功', icon: 'success' })
					await this.fetch(false)
				} else {
					uni.showToast({ title: res?.message || '加入失败', icon: 'none' })
				}
			} catch (e) {
				uni.showToast({ title: '加入失败', icon: 'none' })
			} finally {
				this.joinLoading = false
			}
		},
		onKickSelected() {
			if (this.kickLoading || !this.id || !this.selectedKickIds.length) return
			const count = this.selectedKickIds.length
			uni.showModal({
				title: '踢出玩家',
				content: `确定踢出选中的 ${count} 名玩家？被踢出的玩家将无法再次加入本组局。`,
				confirmColor: '#ef4444',
				success: async (res) => {
					if (!res.confirm) return
					this.kickLoading = true
					uni.showLoading({ title: '处理中...', mask: true })
					try {
						const result = await kickPlayerFromMatch(this.id, this.selectedKickIds)
						uni.hideLoading()
						if (result?.result) {
							uni.showToast({ title: '已踢出', icon: 'success' })
							this.selectedKickIds = []
							await this.fetch(false)
						} else {
							uni.showToast({ title: result?.message || '踢出失败', icon: 'none' })
						}
					} catch (e) {
						uni.hideLoading()
						uni.showToast({ title: '踢出失败', icon: 'none' })
					} finally {
						this.kickLoading = false
					}
				}
			})
		},
		async onLeaveRoom() {
			if (this.leaveLoading || !this.id) return
			uni.showModal({
				title: '退出房间',
				content: '确定退出当前房间吗？',
				success: async (res) => {
					if (!res.confirm) return
					this.leaveLoading = true
					try {
						const result = await leaveMatch(this.id)
						if (result?.result) {
							uni.showToast({ title: '已退出', icon: 'success' })
							this.fetch()
						} else {
							uni.showToast({ title: result?.message || '退出失败', icon: 'none' })
						}
					} finally {
						this.leaveLoading = false
					}
				}
			})
		},
		onEndMatch() {
			if (!this.id) return
			uni.showModal({
				title: '结束比赛',
				content: '确定要结束当前比赛吗？',
				success: async (res) => {
					if (!res.confirm) return
					uni.showLoading({ title: '处理中...', mask: true })
					try {
						const result = await endMatch(this.id)
						uni.hideLoading()
						if (result?.result) {
							uni.showToast({ title: '比赛已结束', icon: 'success' })
							this.fetch()
						} else {
							uni.showToast({ title: result?.message || '操作失败', icon: 'none' })
						}
					} catch (e) {
						uni.hideLoading()
						uni.showToast({ title: '操作失败', icon: 'none' })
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
	color: #fff;
	padding: 24rpx;
	padding-bottom: 48rpx;
	box-sizing: border-box;
}
.page-state {
	text-align: center;
	padding: 80rpx 0;
	color: rgba(255, 255, 255, 0.45);
	font-size: 28rpx;
}
.hero-card {
	display: flex;
	gap: 24rpx;
	background: #141414;
	border-radius: 16rpx;
	padding: 24rpx;
	margin-bottom: 20rpx;
	border: 1rpx solid rgba(76, 175, 80, 0.2);
}
.room-cover {
	width: 160rpx;
	height: 160rpx;
	border-radius: 12rpx;
	flex-shrink: 0;
	background: #1e1e1e;
}
.hero-body {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 12rpx;
}
.room-name {
	font-size: 36rpx;
	font-weight: 600;
	color: #fff;
	line-height: 1.35;
}
.store-name {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.45);
}
.status-tag {
	align-self: flex-start;
	font-size: 24rpx;
	padding: 8rpx 20rpx;
	border-radius: 8rpx;
	&.tag--ongoing {
		color: #81c784;
		background: rgba(76, 175, 80, 0.15);
		border: 1rpx solid rgba(129, 199, 132, 0.35);
	}
	&.tag--waiting {
		color: #ffc107;
		background: rgba(255, 193, 7, 0.15);
		border: 1rpx solid rgba(255, 193, 7, 0.35);
	}
	&.tag--ended {
		color: rgba(255, 255, 255, 0.55);
		background: rgba(255, 255, 255, 0.08);
	}
}
.card {
	background: #141414;
	border-radius: 16rpx;
	padding: 8rpx 28rpx;
	margin-bottom: 20rpx;
	border: 1rpx solid rgba(76, 175, 80, 0.2);
}
.card-row {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 24rpx;
	padding: 22rpx 0;
	border-bottom: 1rpx solid rgba(255, 255, 255, 0.06);
	&:last-child {
		border-bottom: none;
	}
	&--column {
		flex-direction: column;
		align-items: stretch;
		gap: 16rpx;
	}
}
.rule-chips {
	display: flex;
	flex-wrap: wrap;
	gap: 12rpx;
}
.rule-chip {
	font-size: 26rpx;
	color: #81c784;
	padding: 10rpx 20rpx;
	background: rgba(76, 175, 80, 0.12);
	border-radius: 8rpx;
	border: 1rpx solid rgba(129, 199, 132, 0.3);
}
.label {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.5);
	flex-shrink: 0;
}
.value {
	font-size: 28rpx;
	color: rgba(255, 255, 255, 0.9);
	text-align: right;
	flex: 1;
	&.accent {
		color: #81c784;
		font-weight: 500;
	}
}
.stats-grid {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 16rpx;
	margin-bottom: 20rpx;
}
.stat-cell {
	background: #141414;
	border-radius: 16rpx;
	padding: 24rpx 20rpx;
	border: 1rpx solid rgba(76, 175, 80, 0.2);
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10rpx;
}
.stat-value {
	font-size: 32rpx;
	font-weight: 600;
	color: #fff;
	text-align: center;
	&--sm {
		font-size: 24rpx;
		font-weight: 500;
	}
}
.stat-label {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.45);
}
.star-row {
	display: flex;
	gap: 4rpx;
}
.star {
	font-size: 32rpx;
	color: rgba(255, 255, 255, 0.2);
	&.on {
		color: #ffc107;
	}
}
.action-bar {
	display: flex;
	flex-wrap: wrap;
	gap: 16rpx;
	margin-bottom: 16rpx;
}
.btn {
	flex: 1;
	min-width: 200rpx;
	height: 88rpx;
	line-height: 88rpx;
	font-size: 30rpx;
	border-radius: 12rpx;
	border: none;
	margin: 0;
	padding: 0;
	&::after {
		border: none;
	}
}
.btn-primary {
	background: linear-gradient(180deg, #2e7d32 0%, #1b5e20 100%);
	color: #fff;
}
.btn-outline {
	background: transparent;
	color: #81c784;
	border: 2rpx solid rgba(129, 199, 132, 0.5) !important;
}
.admin-bar {
	display: flex;
	gap: 16rpx;
	margin-bottom: 20rpx;
}
.admin-chip {
	flex: 1;
	text-align: center;
	padding: 16rpx 0;
	font-size: 26rpx;
	color: #81c784;
	background: #141414;
	border-radius: 10rpx;
	border: 1rpx solid rgba(76, 175, 80, 0.25);
	&.danger {
		color: #ef4444;
		border-color: rgba(239, 68, 68, 0.35);
	}
}
.players-card {
	padding: 24rpx 28rpx 16rpx;
}
.players-head {
	margin-bottom: 20rpx;
}
.card-title {
	font-size: 30rpx;
	font-weight: 600;
}
.kick-hint {
	display: block;
	margin-top: 8rpx;
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.45);
}
.btn-kick {
	width: 100%;
	margin-top: 20rpx;
	padding: 22rpx 0;
	font-size: 28rpx;
	color: #ef4444;
	background: rgba(239, 68, 68, 0.12);
	border: 1rpx solid rgba(239, 68, 68, 0.35);
	border-radius: 10rpx;
	line-height: 1.4;
	&[disabled] {
		opacity: 0.5;
	}
}
.players-empty {
	text-align: center;
	padding: 40rpx 0;
	color: rgba(255, 255, 255, 0.4);
	font-size: 26rpx;
}
.player-list {
	display: flex;
	flex-direction: column;
	gap: 16rpx;
}
.player-item {
	display: flex;
	align-items: center;
	gap: 20rpx;
	padding: 20rpx;
	background: #1e1e1e;
	border-radius: 12rpx;
	border: 1rpx solid transparent;
	&.is-out {
		opacity: 0.55;
	}
	&.is-kickable:active {
		opacity: 0.85;
	}
	&.is-selected {
		border-color: rgba(239, 68, 68, 0.45);
		background: rgba(239, 68, 68, 0.08);
	}
}
.kick-check {
	width: 36rpx;
	height: 36rpx;
	border-radius: 50%;
	border: 2rpx solid rgba(255, 255, 255, 0.35);
	flex-shrink: 0;
	&.checked {
		border-color: #ef4444;
		background: #ef4444;
	}
}
.player-avatar {
	width: 88rpx;
	height: 88rpx;
	border-radius: 50%;
	flex-shrink: 0;
	background: #2e2e2e;
}
.player-body {
	flex: 1;
	min-width: 0;
}
.player-no {
	font-size: 24rpx;
	color: rgba(255, 255, 255, 0.45);
}
.player-tag {
	flex-shrink: 0;
	font-size: 22rpx;
	padding: 6rpx 14rpx;
	border-radius: 6rpx;
	&.tag--alive {
		color: #81c784;
		background: rgba(76, 175, 80, 0.12);
	}
	&.tag--out {
		color: rgba(255, 255, 255, 0.45);
		background: rgba(255, 255, 255, 0.08);
	}
	&.tag--kicked {
		color: #ef4444;
		background: rgba(239, 68, 68, 0.12);
	}
}
</style>
