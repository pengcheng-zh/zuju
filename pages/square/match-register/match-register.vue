<template>
	<view class="page">
		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!detail" class="empty">对局不存在</view>
		<view v-else class="content">
			<!-- 比赛信息 -->
			<view class="section match-info">
				<view class="intro-status-row">
					<text class="intro-status" :class="statusClass">{{ detail.status === 'P' ? '进行中' : '已结束' }}</text>
				</view>
				<view v-if="detail.storeName" class="intro-store">店铺：{{ detail.storeName }}</view>
				<view class="intro-name-row">
					<text class="intro-name">{{ detail.name || '未命名比赛' }}</text>
				</view>
				<view class="intro-mode-row">
					<text class="intro-mode">{{ detail.typeName || '-' }}</text>
				</view>
				<view class="intro-stats-row">
					<view class="stat-item">
						<text class="stat-value">{{ detail.originChips ?? '-' }}</text>
						<text class="stat-label">起始筹码</text>
					</view>
					<view class="stat-item">
						<text class="stat-value">{{ detail.totalPlayerCount ?? 0 }}人</text>
						<text class="stat-label">参赛人数</text>
					</view>
					<view class="stat-item">
						<text class="stat-value">{{ detail.currentPlayerCount ?? 0 }}人</text>
						<text class="stat-label">存活人数</text>
					</view>
				</view>
				<view class="block-title">比赛信息</view>
				<view class="info-list">
					<view class="info-row">
						<text class="info-label">参赛费用</text>
						<text class="info-value">{{ detail.joinAmount || '1张门票（80元）' }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">起始筹码</text>
						<text class="info-value">{{ detail.originChips ?? '30000' }}</text>
					</view>
					<view class="info-row">
						<text class="info-label">个人复活</text>
						<text class="info-value">{{ detail.userReliveCount ?? 2 }}次</text>
					</view>
					<view class="info-row">
						<text class="info-label">共用蘑菇</text>
						<text class="info-value">{{ detail.mushReliveCount ?? 2 }}个</text>
					</view>
					<view class="info-row">
						<text class="info-label">剩余蘑菇</text>
						<text class="info-value">{{ detail.remainReliveCount ?? 5 }}个</text>
					</view>
				</view>
				<view class="block-title">当前级别与筹码</view>
				<view class="level-block">
					<view class="level-level-row">级别{{ detail.currentLevel ?? '-' }}</view>
					<view class="level-blinds-row">
						<view class="level-big-item">
							<text class="level-big-value">{{ detail.minChips ?? '-' }}</text>
							<text class="level-big-label">小盲注</text>
						</view>
						<view class="level-big-item">
							<text class="level-big-value">{{ detail.maxChips ?? '-' }}</text>
							<text class="level-big-label">大盲注</text>
						</view>
					</view>
				</view>
			</view>
			<!-- 我的资产 -->
			<view class="section assets-block">
				<view class="assets-title">我的资产</view>
				<view class="assets-row">
					<view class="asset-item">
						<text class="asset-value">{{ detail.userTicket ?? 0 }}</text>
						<text class="asset-label">剩余门票</text>
					</view>
					<view class="asset-item">
						<text class="asset-value">{{ detail.userBalance ?? 0 }}</text>
						<text class="asset-label">余额</text>
					</view>
				</view>
			</view>
			<!-- 座位选择：扑克桌（多桌） -->
			<view class="section seat-block">
				<view class="seat-title">选择座位</view>
				<view v-for="deskNum in visibleDesks" :key="deskNum" class="desk-wrap">
					<view class="desk-label">第 {{ deskNum }} 桌</view>
					<view class="poker-table-wrap">
						<view class="dealer-seat">荷官</view>
						<view class="poker-table" />
						<view
							v-for="seat in 10"
							:key="seat"
							class="seat-node"
							:class="{
								selected: selectedDesk === deskNum && selectedSeat === seat,
								occupied: isSeatOccupied(deskNum, seat)
							}"
							:style="seatStyle(seat)"
							@tap="onSelectSeat(deskNum, seat)"
						>
							<text class="seat-num">{{ isSeatOccupied(deskNum, seat) ? '已占' : seat }}</text>
						</view>
					</view>
				</view>
				<view v-if="selectedSeat" class="seat-tip">已选第 {{ selectedDesk }} 桌 座位 {{ selectedSeat }}</view>
			</view>
			<!-- 支付方式 -->
			<view class="section pay-block">
				<view class="pay-title">支付方式</view>
				<view class="pay-options">
					<view
						class="pay-option"
						:class="{ active: payType === 'ticket', disabled: ticketInsufficient }"
						@tap="payType = 'ticket'"
					>
						<view class="pay-option-head">
							<text class="pay-option-label">门票支付</text>
							<text v-if="ticketInsufficient" class="pay-option-tag error">门票不足(剩余{{ detail.userTicket ?? 0 }}张)</text>
						</view>
						<text class="pay-option-desc">使用剩余门票报名（需 {{ detail.joinTicket ?? 1 }} 张）</text>
					</view>
					<view
						class="pay-option"
						:class="{ active: payType === 'balance', disabled: balanceInsufficient }"
						@tap="payType = 'balance'"
					>
						<view class="pay-option-head">
							<text class="pay-option-label">余额支付</text>
							<text v-if="balanceInsufficient" class="pay-option-tag error">余额不足(剩余{{ detail.userBalance ?? 0 }}元)</text>
						</view>
						<text class="pay-option-desc">使用账户余额报名（需 {{ detail.joinAmount ?? 0 }} 元）</text>
						<view v-if="balanceInsufficient" class="pay-recharge-wrap">
							<text class="pay-recharge-link" @tap.stop="goRecharge">请先充值</text>
						</view>
					</view>
				</view>
			</view>
			<button
				class="btn-submit"
				type="primary"
				:loading="submitLoading"
				@click="onSubmit"
				:disabled="submitDisabled"
			>确认报名</button>
		</view>
	</view>
</template>

<script>
import { getMatchDetailToJoin, joinMatch } from '@/utils/api.js'

export default {
	data() {
		return {
			id: '',
			detail: null,
			loading: true,
			payType: 'ticket', // ticket | balance
			submitLoading: false,
			selectedSeat: null,   // 1-10，未选为 null
			selectedDesk: null    // 桌号，未选为 null
		}
	},
	computed: {
		statusClass() {
			const s = (this.detail?.status || '').toLowerCase()
			if (s.includes('结束') || s === 'ended') return 'status-end'
			if (s.includes('进行') || s === 'ongoing' || s === 'p') return 'status-ongoing'
			return ''
		},
		ticketInsufficient() {
			if (!this.detail) return false
			return (this.detail.userTicket ?? 0) < (this.detail.joinTicket ?? 1)
		},
		balanceInsufficient() {
			if (!this.detail) return false
			return (this.detail.userBalance ?? 0) < (this.detail.joinAmount ?? 0)
		},
		submitDisabled() {
			return this.submitLoading || !this.detail || this.detail.joined || !this.selectedSeat || !this.selectedDesk ||
				(this.payType === 'ticket' && this.ticketInsufficient) ||
				(this.payType === 'balance' && this.balanceInsufficient)
		},
		// 已占用的座位：按桌号分组
		occupiedByDesk() {
			const list = this.detail?.deskPositionList || []
			const map = {}
			list.forEach(item => {
				const desk = item.deskNum
				if (!map[desk]) map[desk] = new Set()
				map[desk].add(Number(item.position))
			})
			return map
		},
		// 配置的桌数全部展示，可同时选任意一桌的空位
		visibleDesks() {
			const total = Math.max(1, Number(this.detail?.deskCount) || 1)
			return Array.from({ length: total }, (_, i) => i + 1)
		}
	},
	onLoad(options) {
		this.id = options.id || ''
		if (this.id) {
			this.fetchDetail()
		} else {
			this.loading = false
		}
	},
		methods: {
		onSelectSeat(deskNum, n) {
			if (this.isSeatOccupied(deskNum, n)) return
			if (this.selectedDesk === deskNum && this.selectedSeat === n) {
				// 再次点击取消选中
				this.selectedSeat = null
				this.selectedDesk = null
			} else {
				this.selectedDesk = deskNum
				this.selectedSeat = n
			}
		},
		isSeatOccupied(deskNum, n) {
			return this.occupiedByDesk[deskNum]?.has(Number(n)) ?? false
		},
		seatStyle(seat) {
			const pos = this.getSeatPosition(seat)
			return {
				left: pos.x + '%',
				top: pos.y + '%',
				transform: 'translate(-50%, -50%)'
			}
		},
		getSeatPosition(seat) {
			// 业务座位号 1～10：荷官右侧为 1，沿逆时针递增；10 为荷官左侧（从右往左编号）
			const posMap = {
				1: { x: 70, y: 11 },
				2: { x: 91, y: 34 },
				3: { x: 91, y: 56 },
				4: { x: 78, y: 84 },
				5: { x: 62, y: 88 },
				6: { x: 38, y: 88 },
				7: { x: 22, y: 84 },
				8: { x: 9, y: 56 },
				9: { x: 9, y: 34 },
				10: { x: 30, y: 11 }
			}
			return posMap[seat] || { x: 50, y: 50 }
		},
		goRecharge() {
			const url = this.detail?.storeId
				? `/pages/mine/recharge/recharge?storeId=${this.detail.storeId}`
				: '/pages/mine/recharge/recharge'
			uni.navigateTo({ url })
		},
		async fetchDetail() {
			const res = await getMatchDetailToJoin(this.id)
			this.loading = false
			if (res?.result && res.object) this.detail = res.object
		},
		async fetchAssets() {
			if (!this.id) return
			const res = await getMyMatchAssets(this.id)
			if (res?.result && res.object) {
				this.assets = {
					ticketCount: res.object.ticketCount ?? res.object.ticket ?? 0,
					balance: res.object.balance ?? 0
				}
			}
		},
		async onSubmit() {
			if (this.submitLoading || !this.id) return
			if (this.payType === 'ticket' && (this.detail.userTicket || 0) < this.detail.joinTicket) {
				uni.showToast({ title: '门票不足', icon: 'none' })
				return
			}
			if (this.payType === 'balance' && (this.detail.userBalance || 0) < this.detail.joinAmount) {
				uni.showToast({ title: '余额不足', icon: 'none' })
				return
			}
			this.submitLoading = true
			try {
				const res = await joinMatch(this.id, { payType: this.payType, position: this.selectedSeat, deskNum: this.selectedDesk })
				if (res?.result) {
					uni.showToast({ title: '报名成功', icon: 'success' })
					setTimeout(() => {
						uni.redirectTo({ url: `/pages/square/match-detail/match-detail?id=${this.id}` })
					}, 1500)
				} else {
					uni.showToast({ title: res?.message || '报名失败', icon: 'none' })
				}
			} finally {
				this.submitLoading = false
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
	padding: 24rpx 32rpx 48rpx;
}
.loading, .empty {
	text-align: center;
	padding: 48rpx;
	color: rgba(255, 255, 255, 0.5);
	font-size: 30rpx;
}
.content .section {
	background: rgba(255, 255, 255, 0.04);
	border-radius: 16rpx;
	padding: 28rpx 32rpx;
	margin-bottom: 24rpx;
}
.match-info {
	.intro-status-row { margin-bottom: 16rpx; display: flex; justify-content: center; }
	.intro-status {
		display: inline-block;
		font-size: 32rpx;
		font-weight: 700;
		padding: 12rpx 48rpx;
		border-radius: 12rpx;
		&.status-ongoing { background: rgba(201, 162, 39, 0.35); color: #e8c84a; }
		&.status-end { background: rgba(128, 128, 128, 0.35); color: rgba(255, 255, 255, 0.5); }
	}
	.intro-store { font-size: 24rpx; color: rgba(255, 255, 255, 0.35); margin-bottom: 12rpx; }
	.intro-name-row { margin-bottom: 16rpx; display: flex; justify-content: center; }
	.intro-name { font-size: 40rpx; font-weight: 700; color: #ffffff; text-align: center; }
	.intro-mode-row { margin-bottom: 24rpx; }
	.intro-mode { font-size: 28rpx; color: #8a4060; }
	.intro-stats-row {
		display: flex;
		justify-content: space-between;
		gap: 24rpx;
		padding: 24rpx 0;
		border-top: 1rpx solid rgba(76, 175, 80, 0.15);
		border-bottom: 1rpx solid rgba(76, 175, 80, 0.15);
		margin-bottom: 24rpx;
	}
	.stat-item { flex: 1; text-align: center; }
	.stat-value { font-size: 32rpx; font-weight: 600; color: #ffffff; display: block; margin-bottom: 8rpx; }
	.stat-label { font-size: 24rpx; color: rgba(255, 255, 255, 0.5); }
	.block-title { font-size: 26rpx; color: #81c784; margin-bottom: 16rpx; letter-spacing: 1rpx; }
	.info-list {
		background: rgba(255,255,255,0.03);
		border-radius: 12rpx;
		padding: 20rpx 24rpx;
		margin-bottom: 24rpx;
	}
	.info-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16rpx 0;
		border-bottom: 1rpx solid rgba(76, 175, 80, 0.08);
		&:last-child { border-bottom: none; padding-bottom: 0; }
		&:first-child { padding-top: 0; }
	}
	.info-label { font-size: 28rpx; color: rgba(255, 255, 255, 0.5); }
	.info-value { font-size: 30rpx; color: #ffffff; font-weight: 500; }
	.level-block {
		background: linear-gradient(135deg, rgba(201, 162, 39, 0.2) 0%, rgba(76, 175, 80, 0.08) 100%);
		border: 1rpx solid rgba(201, 162, 39, 0.35);
		border-radius: 16rpx;
		padding: 24rpx;
		.level-level-row { font-size: 26rpx; color: #8a4060; margin-bottom: 16rpx; text-align: center; }
		.level-blinds-row { display: flex; justify-content: space-between; }
		.level-big-item {
			.level-big-value { font-size: 40rpx; font-weight: 700; color: #e8c84a; display: block; margin-bottom: 6rpx; }
			.level-big-label { font-size: 24rpx; color: rgba(255, 255, 255, 0.5); }
		}
	}
}
.assets-block {
	.assets-title { font-size: 30rpx; font-weight: 600; color: #ffffff; margin-bottom: 20rpx; }
	.assets-row { display: flex; gap: 32rpx; }
	.asset-item {
		flex: 1;
		text-align: center;
		padding: 24rpx;
		background: rgba(76, 175, 80, 0.08);
		border-radius: 12rpx;
		.asset-value { font-size: 40rpx; font-weight: 700; color: #81c784; display: block; margin-bottom: 8rpx; }
		.asset-label { font-size: 26rpx; color: rgba(255, 255, 255, 0.5); }
	}
}
.seat-block {
	.seat-title { font-size: 30rpx; font-weight: 600; color: #ffffff; margin-bottom: 24rpx; }
	.desk-wrap {
		margin-bottom: 32rpx;
		&:last-child { margin-bottom: 0; }
	}
	.desk-label {
		font-size: 26rpx;
		color: #81c784;
		margin-bottom: 16rpx;
		font-weight: 500;
	}
	.poker-table-wrap {
		position: relative;
		width: 100%;
		height: 480rpx;
		margin-bottom: 16rpx;
	}
	.dealer-seat {
		position: absolute;
		left: 50%;
		top: 2%;
		transform: translate(-50%, 0);
		width: 76rpx;
		height: 52rpx;
		line-height: 56rpx;
		text-align: center;
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.5);
		background: rgba(0,0,0,0.5);
		border: 2rpx solid rgba(76, 175, 80, 0.16);
		border-radius: 12rpx;
		z-index: 2;
	}
	.poker-table {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		width: 76%;
		height: 78%;
		background: linear-gradient(180deg, #1a4d2e 0%, #0d2818 100%);
		border: 8rpx solid #8b4513;
		border-radius: 50% 50% 50% 50% / 20% 20% 60% 60%;
		box-shadow: inset 0 0 40rpx rgba(0,0,0,0.4);
		z-index: 1;
	}
	.seat-node {
		position: absolute;
		width: 64rpx;
		height: 64rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		background: #1e1e1e;
		border: 3rpx solid #333333;
		border-radius: 50%;
		z-index: 3;
		.seat-num { font-size: 24rpx; font-weight: 700; color: #ffffff; }
		.seat-tag { font-size: 20rpx; color: rgba(255, 255, 255, 0.5); margin-top: 2rpx; }
		&.selected {
			background: #2e7d32;
			border-color: #2e7d32;
			box-shadow: 0 0 20rpx rgba(201, 162, 39, 0.4);
			.seat-num { color: #2a1400; }
		}
		&.occupied {
			background: #6b7280;
			border-color: #4b5563;
			opacity: 0.92;
			.seat-num { color: #ffffff; }
		}
	}
	.seat-tip {
		text-align: center;
		font-size: 26rpx;
		color: #81c784;
	}
}
.pay-block {
	.pay-title { font-size: 30rpx; font-weight: 600; color: #ffffff; margin-bottom: 20rpx; }
	.pay-options { display: flex; flex-direction: column; gap: 20rpx; }
	.pay-option {
		display: flex;
		flex-direction: column;
		gap: 12rpx;
		padding: 28rpx 32rpx;
		background: rgba(255,255,255,0.04);
		border: 2rpx solid rgba(76, 175, 80, 0.12);
		border-radius: 14rpx;
		&.active {
			background: rgba(76, 175, 80, 0.15);
			border-color: #81c784;
		}
		&.disabled .pay-option-desc { color: rgba(255, 255, 255, 0.35); }
		.pay-option-head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 16rpx;
		}
		.pay-option-label { font-size: 30rpx; font-weight: 600; color: #ffffff; }
		.pay-option-tag {
			font-size: 24rpx;
			padding: 6rpx 14rpx;
			border-radius: 8rpx;
			&.error { background: rgba(244, 67, 54, 0.2); color: #f44336; }
		}
		.pay-option-desc { font-size: 26rpx; color: rgba(255, 255, 255, 0.5); }
		.pay-recharge-wrap { margin-top: 8rpx; }
		.pay-recharge-link {
			font-size: 28rpx;
			color: #81c784;
			text-decoration: underline;
		}
	}
}
.btn-submit {
	margin-top: 24rpx;
	width: 100%;
	font-size: 32rpx;
	font-weight: 600;
	background: #2e7d32;
	color: #ffffff;
	border: none;
	border-radius: 14rpx;
	padding: 28rpx;
	line-height: 1.2;
	&[disabled] {
		background: #e898b0;
		color: rgba(255, 255, 255, 0.45);
	}
}
</style>
