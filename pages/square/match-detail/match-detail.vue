<template>
	<view class="page">
		<view v-if="loading" class="loading">加载中...</view>
		<view v-else-if="!detail" class="empty">对局不存在</view>
		<view v-else class="detail">
			<!-- 上：比赛介绍 -->
			<view class="section intro">
				<view v-if="detail.storeName" class="intro-store">{{ detail.storeName }}</view>
				<!-- 比赛状态：单独放大一行 -->
				<view class="intro-status-row">
					<text class="intro-status" :class="statusClass">{{ detail.status === 'P' ? '进行中' : '已结束' }}</text>
				</view>
				<!-- 比赛名称：单独一行 -->
				<view class="intro-name-row">
					<text class="intro-name">{{ detail.name || '未命名比赛' }}</text>
				</view>
				<!-- 模式：单独一行 -->
				<view class="intro-mode-row">
					<text class="intro-mode">{{ detail.typeName || '-' }}</text>
				</view>
				<!-- 起始筹码、参赛人数、存活人数 一行 -->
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
				<!-- 我的状态：单独一块 -->
				<view class="my-status-block">
					<view class="my-status-row">
						<text class="my-status-label">我的状态</text>
						<text class="my-status-value" :class="myStatusClass">{{ myStatusText }}</text>
					</view>
					<!-- 未加入：显示加入按钮 -->
					<button v-if="detail.joinValid === true && !detail.joined" class="btn-join" type="primary" @click="goRegister">加入比赛</button>
					<!-- 已加入 + 进行中 + 已淘汰：显示复活按钮 -->
					<button v-else-if="canRevive && detail.joined" class="btn-revive" @tap="onRevive" :disabled="reviveLoading">
						{{ reviveLoading ? '复活中...' : '复活' }}
					</button>
				</view>
				<!-- 管理员操作区 -->
				<view v-if="(detail.userRole == 'admin' || detail.userRole == 'owner') && detail.status === 'P'" class="admin-actions">
					<button class="btn-cast" @tap="copyCastLink">投屏链接</button>
					<button class="btn-reset" @tap="onResetMatch">重新开始</button>
					<button class="btn-end" @tap="onEndMatch">结束比赛</button>
				</view>
				<!-- 当前级别：显著提示 -->
				<view class="level-block">
					<view class="level-level-row">级别{{ detail.currentLevel ?? '-' }}</view>
					<view class="level-blinds-row">
						<view class="level-big-item">
							<text class="level-big-value">{{ detail.minChips ?? '-' }}</text>
							<text class="level-big-label">小盲注</text>
						</view>
						<view class="level-big-item">
							<text class="level-big-value">{{ detail.maxChips ?? '-' }}({{ detail.preChips ?? '-' }})</text>
							<text class="level-big-label">大盲注</text>
						</view>
					</view>
				</view>
				<!-- 平均筹码：显著提示 -->
				<view class="avg-chip-block">
					<view class="avg-chip-main">
						<text class="avg-chip-label">平均筹码</text>
						<text class="avg-chip-value">{{ detail.avgChips ?? '-' }}</text>
					</view>
					<view class="avg-chip-extra">
						<view class="avg-extra-item">
							<text class="avg-extra-label">总筹码</text>
							<text class="avg-extra-value">{{ detail.totalChips ?? '-' }}</text>
						</view>
						<view class="avg-extra-item">
							<text class="avg-extra-label">存活人数</text>
							<text class="avg-extra-value">{{ detail.currentPlayerCount ?? 0 }}人</text>
						</view>
					</view>
				</view>
			</view>
			<!-- 下：玩家列表 -->
			<view class="section players">
				<view class="players-title">参赛玩家（{{ detail.totalPlayerCount ?? 0 }}人）</view>
				<view v-if="!matchUserList.length" class="players-empty">暂无玩家数据</view>
				<view v-else class="player-list">
					<view
						v-for="(p, index) in playerList"
						:key="p.id || index"
						class="player-item"
						:class="{ 'is-out': p.status !== 'A' && p.status !== 'L', 'has-user-bg': !!p.userBackgroundUrl }"
					>
						<image
							v-if="p.userBackgroundUrl"
							class="player-item-bgimg"
							:src="p.userBackgroundUrl"
							mode="aspectFill"
						/>
						<view v-if="p.userBackgroundUrl" class="player-item-bg-scrim" />
						<image v-if="p.avatar" class="player-avatar" :src="p.avatar" mode="aspectFill" />
						<view v-else class="player-avatar placeholder" />
						<view class="player-info">
							<text class="player-name">{{ p.username || '未知' }}</text>
							<view class="player-meta-row">
								<text class="player-chips">筹码 {{ p.currentChips || '0' }}</text>
								<text class="player-chips">座位 {{ p.position || '1' }}</text>
							</view>
						</view>
						<view class="player-actions">
							<view class="player-survive">
								<text v-if="(p.status === 'A' || p.status === 'L')" class="survive-tag alive">存活</text>
								<text v-else class="survive-tag out">{{ p.status == 'D' ? '已离桌' : '已淘汰' }}</text>
							</view>
						</view>
					<!-- 管理员操作：出局(仅存活) / 出桌(存活或 K) / 拉回(非存活) — 同一行按需显示 -->
					<view
						v-if="(detail.userRole == 'admin' || detail.userRole == 'owner') && detail.status === 'P'"
						class="admin-btns-row"
					>
						<view
							v-if="p.status === 'A' || p.status === 'L'"
							class="admin-btn kick-btn"
							@tap.stop="kickPlayer(p)"
						>出局</view>
						<view
							v-if="p.status === 'A' || p.status === 'L' || p.status === 'K'"
							class="admin-btn out-desk-btn"
							@tap.stop="leaveDeskPlayer(p)"
						>出桌</view>
						<view
							v-if="p.status == 'K'"
							class="admin-btn recall-btn"
							@tap.stop="recallPlayer(p)"
						>拉回</view>
					</view>
					</view>
				</view>
			</view>
		</view>
		
		<!-- 复活弹窗：自动优先个人命；5～6 级可选单/双命；再选支付方式 -->
		<uni-popup ref="revivePopup" type="center" background-color="#f0c4d8" border-radius="16rpx">
			<view class="revive-popup">
				<view class="popup-title">
					确认复活
					<text v-if="isDoubleReviveSelected" class="double-revive-tag">双倍</text>
				</view>
				<text class="revive-popup-hint">第 {{ currentLevel }} 级 · 先扣个人命，不足再扣蘑菇</text>
				
				<scroll-view scroll-y class="revive-popup-scroll" :show-scrollbar="false">
					<!-- 5～6 级：单命 / 双命（横排） -->
					<view v-if="showReviveModeChoice" class="revive-mode-row">
						<view
							class="revive-mode-chip"
							:class="{ active: reviveCountMode === 'single' }"
							@tap="selectReviveCountMode('single')"
						>单命 ×1</view>
						<view
							class="revive-mode-chip"
							:class="{ active: reviveCountMode === 'double' }"
							@tap="selectReviveCountMode('double')"
						>双命 ×2</view>
					</view>
					
					<view class="revive-stats-compact">
						<view class="revive-stat-cell">
							<text class="revive-stat-val">{{ requiredReviveCount }}</text>
							<text class="revive-stat-lbl">本次消耗</text>
						</view>
						<view class="revive-stat-cell">
							<text
								class="revive-stat-val"
								:class="{ insufficient: currentLevel >= 1 && currentLevel <= 6 && (detail?.userRemainReliveCount ?? 0) < requiredReviveCount }"
							>{{ detail?.userRemainReliveCount ?? 0 }}</text>
							<text class="revive-stat-lbl">个人命</text>
						</view>
						<view class="revive-stat-cell">
							<text
								class="revive-stat-val"
								:class="{ insufficient: currentLevel >= 1 && currentLevel <= 6 && (detail?.remainReliveCount ?? 0) < requiredReviveCount && (detail?.userRemainReliveCount ?? 0) < requiredReviveCount }"
							>{{ detail?.remainReliveCount ?? 0 }}</text>
							<text class="revive-stat-lbl">蘑菇</text>
						</view>
					</view>
					<view v-if="autoReviveReliveType === 'life'" class="revive-inline-hint">将使用：个人命</view>
					<view v-else-if="autoReviveReliveType === 'mush'" class="revive-inline-hint">将使用：蘑菇</view>
					<view v-else-if="currentLevel >= 1 && currentLevel <= 6" class="revive-inline-hint error">个人命与蘑菇均不足</view>
					
					<view class="revive-section revive-section--pay">
						<view class="section-label section-label--tight">
							支付
							<text class="cost-tip">{{ reviveCostLabel }}</text>
						</view>
						<view class="revive-option revive-option--compact" :class="{ active: revivePayType === 'balance', disabled: !canReviveByBalance }" @tap="selectRevivePayType('balance')">
							<view class="option-left">
								<view class="option-radio" :class="{ checked: revivePayType === 'balance' }"></view>
								<view class="option-info option-info--inline">
									<text class="option-title">余额</text>
									<text class="option-desc">¥{{ reviveCost.balance }}</text>
								</view>
							</view>
							<view class="option-right">
								<text class="balance-text" :class="{ insufficient: !canReviveByBalance }">余 ¥{{ detail?.userBalance ?? 0 }}</text>
								<text v-if="!canReviveByBalance" class="insufficient-tip">不足</text>
							</view>
						</view>
						<view class="revive-option revive-option--compact" :class="{ active: revivePayType === 'ticket', disabled: !canReviveByTicket }" @tap="selectRevivePayType('ticket')">
							<view class="option-left">
								<view class="option-radio" :class="{ checked: revivePayType === 'ticket' }"></view>
								<view class="option-info option-info--inline">
									<text class="option-title">门票</text>
									<text class="option-desc">{{ reviveCost.ticket }} 张</text>
								</view>
							</view>
							<view class="option-right">
								<text class="balance-text" :class="{ insufficient: !canReviveByTicket }">有 {{ detail?.userTicket ?? 0 }} 张</text>
								<text v-if="!canReviveByTicket" class="insufficient-tip">不足</text>
							</view>
						</view>
					</view>
					
					<view class="recharge-tip recharge-tip--compact">
						<text>{{ cannotReviveTip }}</text>
						<text v-if="!hasPayMethod" class="recharge-link" @tap="goRecharge">去充值</text>
					</view>
				</scroll-view>
				
				<view class="popup-btns">
					<view class="popup-btn cancel" @tap="closeRevivePopup">取消</view>
					<view 
						class="popup-btn confirm" 
						:class="{ disabled: !canConfirmRevive }"
						@tap="confirmRevive"
					>确认复活</view>
				</view>
			</view>
		</uni-popup>

		<!-- 更新筹码弹窗 -->
	</view>
</template>

<script>
import { getMatchDetail, joinMatch, getMatchUserList, reviveInMatch, kickPlayerFromMatch, endMatch, resetMatch, recallPlayerToMatch, leaveDeskFromMatch } from '@/utils/api.js'

export default {
	data() {
		return {
			id: '',
			detail: null,
			loading: true,
			joinLoading: false,
			reviveLoading: false,
			matchUserList: [],
			// 复活相关：仅选支付方式（个人命/蘑菇由系统自动优先）；5～6 级可选单命/双命
			revivePayType: '',   // 'balance' | 'ticket'
			reviveCountMode: 'single' // 'single' | 'double'，仅 5～6 级有效
		}
	},
	computed: {
		playerList() {
			if (this.matchUserList.length) return this.matchUserList
			const list = this.detail?.playerList ?? this.detail?.players ?? []
			return Array.isArray(list) ? list : []
		},
		statusClass() {
			const s = (this.detail?.status || '').toLowerCase()
			if (s.includes('结束') || s === 'ended') return 'status-end'
			if (s.includes('进行') || s === 'ongoing' || s === 'p') return 'status-ongoing'
			return ''
		},
		// 我的状态文本
		myStatusText() {
			if (!this.detail?.joined) return '未加入'
			const myStatus = this.detail.joinedStatus
			if (myStatus === 'A') return '存活中'
			if (myStatus === 'D') return '已出局'
			if (myStatus === 'K') return '已淘汰'
			if (myStatus === 'L') return '已复活'
			return this.detail.joinedStatus || '已加入'
		},
		// 我的状态样式
		myStatusClass() {
			if (!this.detail?.joined) return 'status-not-joined'
			const myStatus = this.detail.joinedStatus
			if (myStatus === 'A' || myStatus === 'L') return 'status-alive'
			if (myStatus === 'D' || myStatus === 'K') return 'status-out'
			return 'status-joined'
		},
		// 当前比赛级别
		currentLevel() {
			return this.detail?.currentLevel ?? 0
		},
		// 5～6 级可出现「单命 / 双命」选择
		showReviveModeChoice() {
			return this.currentLevel >= 5 && this.currentLevel <= 6
		},
		// 当前为双命（仅 5～6 且选双命）
		isDoubleReviveSelected() {
			return this.showReviveModeChoice && this.reviveCountMode === 'double'
		},
		// 1～6 级：1～4 与 5～6 选单命为 1 次；5～6 选双命为 2 次
		requiredReviveCount() {
			const lv = this.currentLevel
			if (lv >= 1 && lv <= 4) return 1
			if (lv >= 5 && lv <= 6) return this.reviveCountMode === 'double' ? 2 : 1
			return 1
		},
		reviveCostLabel() {
			return `×${this.requiredReviveCount}`
		},
		// 个人命是否够本次消耗
		canReviveByLife() {
			return (this.detail?.userRemainReliveCount ?? 0) >= this.requiredReviveCount
				&& this.currentLevel >= 1
				&& this.currentLevel <= 6
		},
		// 系统自动选择的复活次数来源：优先 life，否则 mush
		autoReviveReliveType() {
			if (this.currentLevel < 1 || this.currentLevel > 6) return ''
			if (this.canReviveByLife) return 'life'
			if ((this.detail?.remainReliveCount ?? 0) >= this.requiredReviveCount) return 'mush'
			return ''
		},
		// 复活次数是否满足（个人命或蘑菇其一足够）
		hasReviveCount() {
			return !!this.autoReviveReliveType
		},
		// 支付方式：余额或门票至少有一项足够
		hasPayMethod() {
			return this.canReviveByBalance || this.canReviveByTicket
		},
		// 复活费用：按本次所需命数（单命 ×1、双命 ×2）
		reviveCost() {
			const joinAmount = this.detail?.joinAmount || 0
			const joinTicket = this.detail?.joinTicket || 1
			const multiplier = this.requiredReviveCount
			return {
				balance: joinAmount * multiplier,
				ticket: joinTicket * multiplier,
				multiplier
			}
		},
		// 是否可以用余额支付
		canReviveByBalance() {
			return this.reviveCost.balance > 0 && this.detail?.userBalance >= this.reviveCost.balance
		},
		// 是否可以用门票支付
		canReviveByTicket() {
			return this.reviveCost.ticket > 0 && this.detail?.userTicket >= this.reviveCost.ticket
		},
		// 是否可以复活：复活次数 AND 支付方式 两个条件都满足
		canRevive() {
			if (this.detail?.joinValid !== true) return false
			return this.hasReviveCount
		},
		// 无法复活时的提示
		cannotReviveTip() {
			const level = this.currentLevel
			if (level < 1 || level > 6) return `当前为第 ${level} 级，不可复活`
			if (!this.hasReviveCount && !this.hasPayMethod) return '复活次数已用完，余额和门票均不足'
			if (!this.hasReviveCount) return '个人命和蘑菇均不足'
			if (!this.hasPayMethod) return '余额和门票均不足'
			return ''
		},
		// 确认按钮：次数来源可用 + 已选支付方式且余额/门票足够
		canConfirmRevive() {
			if (!this.autoReviveReliveType || !this.revivePayType) return false
			const payOk = (this.revivePayType === 'balance' && this.canReviveByBalance) ||
				(this.revivePayType === 'ticket' && this.canReviveByTicket)
			return payOk
		}
	},
	onLoad(options) {
		this.id = options.id || ''
		if (this.id) this.fetch()
		else this.loading = false
	},
	methods: {
		async fetch() {
			const res = await getMatchDetail(this.id)
			this.loading = false
			if (res?.result && res.object) {
				this.detail = res.object
				this.loadMatchUserList()
			}
		},
		async loadMatchUserList() {
			if (!this.id) return
			const res = await getMatchUserList(this.id)
			if (res?.result && res.object) {
				const list = res.object.list ?? res.object.players ?? res.object ?? []
				this.matchUserList = Array.isArray(list) ? list : []
			}
		},
		goRegister() {
			if (!this.id) return
			uni.navigateTo({ url: `/pages/square/match-register/match-register?id=${this.id}` })
		},
		async onJoin() {
			if (this.joinLoading || !this.id) return
			this.joinLoading = true
			try {
				const res = await joinMatch(this.id)
				if (res?.result) {
					this.detail = { ...this.detail, joined: true }
					uni.showToast({ title: '加入成功', icon: 'success' })
				} else {
					uni.showToast({ title: res?.message || '加入失败', icon: 'none' })
				}
			} finally {
				this.joinLoading = false
			}
		},
		copyCastLink() {
			if (!this.id) return
			const token = uni.getStorageSync('authToken') || ''
			const base = 'https://silentstack.cn'
			const url = `${base}/cast.html?matchId=${this.id}&token=${encodeURIComponent(token)}`
			uni.setClipboardData({
				data: url,
				success: () => uni.showToast({ title: '投屏链接已复制', icon: 'success' })
			})
		},
		async onRevive() {
			if (this.reviveLoading || !this.id) return
			this.reviveCountMode = 'single'
			this.revivePayType = ''
			if (this.canReviveByBalance) this.revivePayType = 'balance'
			else if (this.canReviveByTicket) this.revivePayType = 'ticket'
			this.$refs.revivePopup?.open()
		},
		selectReviveCountMode(mode) {
			if (!this.showReviveModeChoice) return
			if (mode !== 'single' && mode !== 'double') return
			this.reviveCountMode = mode
			this.revivePayType = ''
			if (this.canReviveByBalance) this.revivePayType = 'balance'
			else if (this.canReviveByTicket) this.revivePayType = 'ticket'
		},
		selectRevivePayType(type) {
			if (type === 'balance' && !this.canReviveByBalance) return
			if (type === 'ticket' && !this.canReviveByTicket) return
			this.revivePayType = type
		},
		closeRevivePopup() {
			this.$refs.revivePopup?.close()
		},
		goRecharge() {
			this.closeRevivePopup()
			const storeId = this.detail?.storeId
			if (storeId) {
				uni.navigateTo({ url: `/pages/mine/recharge/recharge?storeId=${storeId}` })
			} else {
				uni.showToast({ title: '无法获取店铺信息', icon: 'none' })
			}
		},
		async confirmRevive() {
			if (!this.canConfirmRevive || this.reviveLoading) return
			if (!this.autoReviveReliveType) {
				uni.showToast({ title: '复活次数不足', icon: 'none' })
				return
			}
			
			this.reviveLoading = true
			this.closeRevivePopup()
			
			try {
				const result = await reviveInMatch(this.id, {
					reliveType: this.autoReviveReliveType,
					payType: this.revivePayType,
					reviveCount: this.requiredReviveCount
				})
				if (result?.result) {
					uni.showToast({ title: '复活成功', icon: 'success' })
					this.fetch()
				} else {
					uni.showToast({ title: result?.message || '复活失败', icon: 'none' })
				}
			} finally {
				this.reviveLoading = false
			}
		},
		recallPlayer(player) {
			if (!this.id || !player) return
			uni.showModal({
				title: '拉回玩家',
				content: `确定将 ${player.username || '该玩家'} 拉回比赛？该玩家将以当前筹码重新加入。`,
				success: async (res) => {
					if (!res.confirm) return
					uni.showLoading({ title: '处理中...', mask: true })
					try {
						const result = await recallPlayerToMatch(this.id, player.userId)
						uni.hideLoading()
						if (result?.result) {
							uni.showToast({ title: '已拉回', icon: 'success' })
							this.fetch()
							this.loadMatchUserList()
						} else {
							uni.showToast({ title: result?.message || '操作失败', icon: 'none' })
						}
					} catch (e) {
						uni.hideLoading()
						uni.showToast({ title: '操作失败', icon: 'none' })
					}
				}
			})
		},
		kickPlayer(player) {
			if (!this.id || !player) return
			
			uni.showModal({
				title: '踢出玩家',
				content: `确定要将 ${player.username || '该玩家'} 踢出比赛吗？`,
				success: async (res) => {
					if (!res.confirm) return
					
					uni.showLoading({ title: '处理中...', mask: true })
					try {
						const result = await kickPlayerFromMatch(this.id, player.userId)
						uni.hideLoading()
						if (result?.result) {
							uni.showToast({ title: '已踢出', icon: 'success' })
							this.fetch()
							this.loadMatchUserList()
						} else {
							uni.showToast({ title: result?.message || '操作失败', icon: 'none' })
						}
					} catch (e) {
						uni.hideLoading()
						uni.showToast({ title: '操作失败', icon: 'none' })
					}
				}
			})
		},
		leaveDeskPlayer(player) {
			if (!this.id || !player) return
			uni.showModal({
				title: '玩家出桌',
				content: `出桌后不可复活，确定让 ${player.username || '该玩家'} 出桌吗？`,
				success: async (res) => {
					if (!res.confirm) return
					uni.showLoading({ title: '处理中...', mask: true })
					try {
						const result = await leaveDeskFromMatch(this.id, player.userId)
						uni.hideLoading()
						if (result?.result) {
							uni.showToast({ title: '已出桌', icon: 'success' })
							this.fetch()
							this.loadMatchUserList()
						} else {
							uni.showToast({ title: result?.message || '操作失败', icon: 'none' })
						}
					} catch (e) {
						uni.hideLoading()
						uni.showToast({ title: '操作失败', icon: 'none' })
					}
				}
			})
		},
		onResetMatch() {
			if (!this.id) return
			uni.showModal({
				title: '重新开始',
				content: '确定要重新开始当前比赛吗？',
				confirmColor: '#e91e63',
				success: async (res) => {
					if (!res.confirm) return
					uni.showLoading({ title: '处理中...', mask: true })
					try {
						const result = await resetMatch(this.id)
						uni.hideLoading()
						if (result?.result) {
							uni.showToast({ title: '已重新开始', icon: 'success' })
							this.fetch()
							this.loadMatchUserList()
						} else {
							uni.showToast({ title: result?.message || '操作失败', icon: 'none' })
						}
					} catch (e) {
						uni.hideLoading()
						uni.showToast({ title: '操作失败', icon: 'none' })
					}
				}
			})
		},
		onEndMatch() {
			if (!this.id) return
			
			uni.showModal({
				title: '结束比赛',
				content: '确定要结束当前比赛吗？结束后无法恢复',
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
	background: #ffd6e8;
	color: #2a1218;
	padding: 24rpx 32rpx 48rpx;
}
.loading, .empty {
	text-align: center;
	padding: 48rpx;
	color: #854058;
	font-size: 30rpx;
}
.detail {
	.section {
		background: rgba(255, 255, 255, 0.04);
		border-radius: 16rpx;
		padding: 28rpx 32rpx;
		margin-bottom: 24rpx;
	}
}
.intro {
	padding: 40rpx 36rpx 44rpx;
	.intro-status-row {
		margin-bottom: 28rpx;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	.intro-status {
		display: inline-block;
		font-size: 36rpx;
		font-weight: 700;
		letter-spacing: 2rpx;
		padding: 16rpx 80rpx;
		min-width: 240rpx;
		text-align: center;
		border-radius: 12rpx;
		box-sizing: border-box;
		&.status-ongoing { background: #c9a227; color: #ffffff; border: 2rpx solid #8f7318; }
		&.status-end { background: #6b7280; color: #ffffff; border: 2rpx solid #4b5563; }
	}
	.intro-name-row {
		margin-bottom: 24rpx;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	.intro-name {
		font-size: 44rpx;
		font-weight: 700;
		color: #2a1218;
		line-height: 1.3;
		letter-spacing: 1rpx;
		text-align: center;
	}
	.intro-mode-row {
		margin-bottom: 32rpx;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	.intro-mode {
		font-size: 32rpx;
		color: #e91e63;
		text-align: center;
		padding: 12rpx 24rpx;
		border: 2rpx solid #e91e63;
		border-radius: 10rpx;
		box-sizing: border-box;
	}
	.intro-stats-row {
		display: flex;
		justify-content: space-between;
		gap: 24rpx;
		margin-bottom: 36rpx;
		padding: 28rpx 0;
		border-top: 1rpx solid rgba(233, 30, 99, 0.10);
		border-bottom: 1rpx solid rgba(233, 30, 99, 0.10);
	}
	.stat-item {
		flex: 1;
		text-align: center;
		.stat-value { font-size: 34rpx; font-weight: 600; color: #2a1218; display: block; margin-bottom: 8rpx; }
		.stat-label { font-size: 24rpx; color: #854058; }
	}
	.my-status-block {
		background: rgba(233, 30, 99, 0.08);
		border-radius: 16rpx;
		padding: 28rpx 32rpx;
		margin-bottom: 32rpx;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
		.my-status-row {
			display: flex;
			align-items: center;
			gap: 20rpx;
		}
		.my-status-label { font-size: 28rpx; color: #854560; }
		.my-status-value {
			font-size: 32rpx;
			font-weight: 600;
			&.status-alive { color: #e91e63; }
			&.status-out { color: #ff6b6b; }
			&.status-joined { color: #c9a227; }
			&.status-not-joined { color: #854058; }
		}
		.btn-join {
			display: block;
			width: 100%;
			font-size: 30rpx;
			font-weight: 600;
			background: #c9a227;
			color: #2a1218;
			border: none;
			border-radius: 14rpx;
			padding: 20rpx 48rpx;
			line-height: 1.2;
		}
		.btn-revive {
			display: block;
			width: 100%;
			font-size: 30rpx;
			font-weight: 600;
			background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
			color: #2a1218;
			border: none;
			border-radius: 14rpx;
			padding: 20rpx 48rpx;
			line-height: 1.2;
			&[disabled] {
				opacity: 0.6;
			}
		}
	}
	.block-title {
		font-size: 26rpx;
		color: #c9a227;
		margin-bottom: 16rpx;
		letter-spacing: 1rpx;
	}
	.level-block {
		background: linear-gradient(135deg, rgba(201, 162, 39, 0.2) 0%, rgba(201, 162, 39, 0.08) 100%);
		border: 1rpx solid rgba(201, 162, 39, 0.35);
		border-radius: 16rpx;
		padding: 28rpx 32rpx;
		margin-bottom: 24rpx;
		.level-level-row {
			font-size: 26rpx;
			color: #8a4060;
			margin-bottom: 20rpx;
			text-align: center;
		}
		.level-blinds-row {
			display: flex;
			justify-content: space-between;
			align-items: flex-start;
			gap: 24rpx;
		}
		.level-big-item {
			flex: 1;
			min-width: 0;
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
			.level-big-value { font-size: 48rpx; font-weight: 700; color: #e8c84a; display: block; margin-bottom: 8rpx; text-align: center; }
			.level-big-label { font-size: 26rpx; color: #854560; text-align: center; }
		}
	}
	.avg-chip-block {
		background: rgba(76, 175, 80, 0.08);
		border: 2rpx solid #e91e63;
		border-radius: 12rpx;
		padding: 28rpx 32rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 20rpx;
		.avg-chip-main {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 8rpx;
		}
		.avg-chip-label { font-size: 28rpx; color: #e91e63; text-align: center; }
		.avg-chip-value { font-size: 42rpx; font-weight: 700; color: #e91e63; text-align: center; }
		.avg-chip-extra {
			width: 100%;
			display: flex;
			justify-content: space-between;
			align-items: flex-start;
		}
		.avg-extra-item {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 6rpx;
			.avg-extra-label { font-size: 24rpx; color: #2a1218; }
			.avg-extra-value { font-size: 24rpx; color: #2a1218; }
		}
	}
	.intro-store {
		margin-top: 28rpx;
		font-size: 24rpx;
		color: #683040;
	}
	.admin-actions {
		margin-top: 24rpx;
		margin-bottom: 24rpx;
		display: flex;
		flex-wrap: nowrap;
		align-items: stretch;
		justify-content: space-between;
		gap: 12rpx;
		width: 100%;
		box-sizing: border-box;
		.btn-cast,
		.btn-reset,
		.btn-end {
			flex: 1;
			min-width: 0;
			margin: 0;
			padding: 18rpx 8rpx;
			font-size: 24rpx;
			font-weight: 600;
			line-height: 1.25;
			border-radius: 12rpx;
			border: none;
			letter-spacing: 0;
			box-sizing: border-box;
		}
		.btn-cast {
			background: linear-gradient(135deg, #c9a227 0%, #e8c84a 100%);
			color: #2a1218;
		}
		.btn-reset {
			background: linear-gradient(135deg, #5c6bc0 0%, #3949ab 100%);
			color: #fff;
		}
		.btn-end {
			background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
			color: #2a1218;
		}
	}
}
.players {
	.players-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #2a1218;
		margin-bottom: 20rpx;
	}
	.players-empty {
		text-align: center;
		color: #683040;
		font-size: 28rpx;
		padding: 32rpx;
	}
	.player-list {
		display: flex;
		flex-direction: column;
		gap: 16rpx;
	}
	.player-item {
		position: relative;
		overflow: hidden;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 20rpx;
		padding: 20rpx;
		background: rgba(255, 255, 255, 0.03);
		border-radius: 12rpx;
		&.is-out { opacity: 0.6; }
		&.has-user-bg {
			background: transparent;
			border: 1rpx solid rgba(233, 30, 99, 0.12);
		}
		> .player-item-bgimg {
			position: absolute;
			left: 0;
			top: 0;
			width: 100%;
			height: 100%;
			z-index: 0;
			pointer-events: none;
		}
		> .player-item-bg-scrim {
			position: absolute;
			left: 0;
			top: 0;
			width: 100%;
			height: 100%;
			z-index: 1;
			background: linear-gradient(135deg, rgba(255, 240, 243, 0.9) 0%, rgba(255, 248, 250, 0.88) 50%, rgba(255, 236, 242, 0.92) 100%);
			pointer-events: none;
		}
		> .player-avatar,
		> .player-info,
		> .player-actions,
		> .admin-btns-row {
			position: relative;
			z-index: 2;
		}
	}
	.player-avatar {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
		background: rgba(233, 30, 99, 0.10);
		&.placeholder { background: rgba(201, 162, 39, 0.2); }
	}
	.player-info {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 6rpx;
		.player-name { font-size: 30rpx; color: #2a1218; font-weight: 500; }
		.player-meta-row {
			display: flex;
			flex-direction: row;
			align-items: center;
			flex-wrap: wrap;
			gap: 20rpx 28rpx;
		}
		.player-chips { font-size: 24rpx; color: #854058; }
	}
	.player-actions {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}
	.player-survive {
		.survive-tag {
			font-size: 24rpx;
			padding: 8rpx 16rpx;
			border-radius: 8rpx;
			&.alive { background: rgba(76, 175, 80, 0.25); color: #81c784; }
			&.out { background: rgba(128, 128, 128, 0.25); color: #8f4a62; }
		}
	}
	.admin-btns-row {
		width: 100%;
		flex-basis: 100%;
		margin-top: 16rpx;
		padding-top: 16rpx;
		border-top: 1rpx solid rgba(233, 30, 99, 0.08);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16rpx 24rpx;
	}
	.admin-btn {
		font-size: 24rpx;
		padding: 8rpx 20rpx;
		border-radius: 8rpx;
		&.kick-btn {
			background: rgba(255, 107, 107, 0.2);
			color: #ff6b6b;
			border: 1rpx solid rgba(255, 107, 107, 0.4);
		}
		&.recall-btn {
			background: rgba(201, 162, 39, 0.15);
			color: #c9a227;
			border: 1rpx solid rgba(201, 162, 39, 0.4);
		}
		&.out-desk-btn {
			background: rgba(52, 152, 219, 0.15);
			color: #3498db;
			border: 1rpx solid rgba(52, 152, 219, 0.45);
		}
	}
}

// 复活弹窗样式（紧凑 + 中间区域可滚动，避免撑满屏）
.revive-popup {
	width: 600rpx;
	max-width: 86vw;
	padding: 28rpx 24rpx 20rpx;
	box-sizing: border-box;
	
	.popup-title {
		font-size: 32rpx;
		font-weight: 600;
		color: #2a1218;
		text-align: center;
		margin-bottom: 12rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12rpx;
		.double-revive-tag {
			font-size: 20rpx;
			font-weight: 500;
			background: rgba(201, 162, 39, 0.2);
			color: #c9a227;
			border: 1rpx solid rgba(201, 162, 39, 0.5);
			border-radius: 20rpx;
			padding: 2rpx 12rpx;
		}
	}
	
	.revive-popup-hint {
		display: block;
		text-align: center;
		font-size: 22rpx;
		color: #854058;
		line-height: 1.35;
		margin-bottom: 16rpx;
	}
	
	.revive-popup-scroll {
		/* 限制中间区高度，小屏用 rpx 封顶，避免整块弹窗高于视口 */
		max-height: min(46vh, 520rpx);
		min-height: 0;
		margin-bottom: 8rpx;
	}
	
	.revive-mode-row {
		display: flex;
		gap: 16rpx;
		margin-bottom: 16rpx;
	}
	.revive-mode-chip {
		flex: 1;
		text-align: center;
		padding: 18rpx 12rpx;
		font-size: 26rpx;
		color: #854058;
		background: #e8a4bc;
		border: 2rpx solid #e098b0;
		border-radius: 12rpx;
		box-sizing: border-box;
		&.active {
			color: #2a1218;
			border-color: #e91e63;
			background: rgba(34, 197, 94, 0.1);
			font-weight: 500;
		}
	}
	
	.revive-stats-compact {
		display: flex;
		gap: 12rpx;
		padding: 16rpx 12rpx;
		background: #e8a4bc;
		border: 2rpx solid #e098b0;
		border-radius: 12rpx;
		box-sizing: border-box;
		margin-bottom: 8rpx;
	}
	.revive-stat-cell {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6rpx;
		min-width: 0;
	}
	.revive-stat-val {
		font-size: 30rpx;
		font-weight: 600;
		color: #2a1218;
		&.insufficient { color: #e53935; }
	}
	.revive-stat-lbl {
		font-size: 20rpx;
		color: #854058;
	}
	.revive-inline-hint {
		font-size: 22rpx;
		color: #c9a227;
		text-align: center;
		margin-bottom: 14rpx;
		line-height: 1.3;
		&.error { color: #e53935; }
	}
	
	.revive-section {
		margin-bottom: 20rpx;
		&.revive-section--pay { margin-bottom: 0; }
		.section-label {
			font-size: 26rpx;
			color: #854560;
			margin-bottom: 12rpx;
			display: flex;
			align-items: center;
			gap: 10rpx;
			&.section-label--tight { margin-bottom: 10rpx; }
			.cost-tip {
				font-size: 20rpx;
				font-weight: normal;
				color: #c9a227;
				background: rgba(201, 162, 39, 0.12);
				border-radius: 20rpx;
				padding: 2rpx 10rpx;
			}
		}
	}
	
	.revive-option {
		display: flex;
		justify-content: space-between;
		align-items: center;
		background: #e8a4bc;
		border: 2rpx solid #e098b0;
		border-radius: 16rpx;
		padding: 28rpx 24rpx;
		margin-bottom: 20rpx;
		transition: all 0.2s;
		
		&.active {
			border-color: #e91e63;
			background: rgba(34, 197, 94, 0.1);
		}
		
		&.disabled {
			opacity: 0.5;
		}
		
		&.revive-option--compact {
			padding: 16rpx 18rpx;
			margin-bottom: 12rpx;
			border-radius: 12rpx;
			&:last-child { margin-bottom: 0; }
			.option-left { gap: 12rpx; }
			.option-radio {
				width: 32rpx;
				height: 32rpx;
				&.checked::after {
					width: 18rpx;
					height: 18rpx;
				}
			}
			.option-info--inline {
				flex-direction: row;
				align-items: baseline;
				gap: 10rpx;
				.option-title { font-size: 28rpx; }
				.option-desc { font-size: 24rpx; }
			}
			.option-right .balance-text { font-size: 24rpx; }
		}
		
		.option-left {
			display: flex;
			align-items: center;
			gap: 20rpx;
		}
		
		.option-radio {
			width: 40rpx;
			height: 40rpx;
			border: 2rpx solid #666;
			border-radius: 50%;
			position: relative;
			
			&.checked {
				border-color: #e91e63;
				&::after {
					content: '';
					position: absolute;
					top: 50%;
					left: 50%;
					transform: translate(-50%, -50%);
					width: 24rpx;
					height: 24rpx;
					background: #e91e63;
					border-radius: 50%;
				}
			}
		}
		
		.option-info {
			display: flex;
			flex-direction: column;
			gap: 8rpx;
			
			.option-title {
				font-size: 30rpx;
				color: #2a1218;
				font-weight: 500;
			}
			
			.option-desc {
				font-size: 24rpx;
				color: #854058;
			}
		}
		
		.option-right {
			display: flex;
			flex-direction: column;
			align-items: flex-end;
			gap: 6rpx;
			
			.balance-text {
				font-size: 26rpx;
				color: #e91e63;
				
				&.insufficient {
					color: #ff6b6b;
				}
			}
			
			.insufficient-tip {
				font-size: 22rpx;
				color: #ff6b6b;
			}
		}
	}
	
	.recharge-tip {
		text-align: center;
		font-size: 26rpx;
		color: #854058;
		margin: 16rpx 0 24rpx;
		
		.recharge-link {
			color: #e91e63;
			text-decoration: underline;
		}
		&.recharge-tip--compact {
			margin: 10rpx 0 4rpx;
			font-size: 24rpx;
			line-height: 1.4;
		}
	}
	
	.popup-btns {
		display: flex;
		gap: 24rpx;
		margin-top: 16rpx;
		
		.popup-btn {
			flex: 1;
			height: 80rpx;
			line-height: 80rpx;
			text-align: center;
			font-size: 30rpx;
			border-radius: 12rpx;
			
			&.cancel {
				background: #e098b0;
				color: #8f4a62;
			}
			
			&.confirm {
				background: #e91e63;
				color: #fff;
				font-weight: 600;
				
				&.disabled {
					opacity: 0.5;
				}
			}
		}
	}
}

</style>
