<template>
	<view class="page">
		<view v-if="loading" class="loading">加载中...</view>
		<template v-else>
			<!-- 上：店铺名称、ID -->
			<view class="store-header">
				<view class="store-name">{{ rechargeInfo.storeName || '--' }}</view>
				<view class="store-id">ID: {{ rechargeInfo.storeId || '--' }}</view>
			</view>

			<!-- 中：当前店铺余额、门票 -->
			<view class="balance-block">
				<view class="balance-row">
					<text class="balance-label">余额</text>
					<text class="balance-value">{{ rechargeInfo.balance }}元</text>
				</view>
				<view class="balance-row balance-row-ticket">
					<view class="balance-ticket-left">
						<text class="balance-label">门票（{{ ticketPrice }}元）</text>
						<text class="balance-value">{{ rechargeInfo.ticket || 0 }}张</text>
					</view>
					<view class="btn-buy-ticket" @tap="openBuyTicketPopup">购买</view>
				</view>
			</view>

			<!-- 购买门票弹窗 -->
			<uni-popup ref="buyTicketPopup" type="center" background-color="#141414" border-radius="16rpx">
				<view class="buy-ticket-popup">
					<view class="popup-title">购买门票</view>
					<view class="popup-row">
						<text class="popup-label">购买数量</text>
						<view class="stepper">
							<view class="stepper-btn" @tap="buyTicketCount > 1 && (buyTicketCount--)">－</view>
							<text class="stepper-num">{{ buyTicketCount }}</text>
							<view class="stepper-btn" @tap="buyTicketCount++">＋</view>
						</view>
					</view>
					<view class="popup-row">
						<text class="popup-label">合计</text>
						<text class="popup-value">¥{{ buyTicketTotal }}</text>
					</view>
					<view class="popup-tip" v-if="buyNeedRecharge > 0">还需充值 <text class="tip-money">¥{{ buyNeedRecharge }}</text> 方可购买</view>
					<view class="popup-tip popup-tip-ok" v-else>余额充足，可直接购买</view>
					<view class="popup-btns">
						<view class="popup-btn cancel" @tap="closeBuyTicketPopup">取消</view>
						<view class="popup-btn confirm" @tap="confirmBuyTicket">确认</view>
					</view>
				</view>
			</uni-popup>

			<!-- 下：充值金额列表 -->
			<view class="recharge-section">
				<view class="recharge-title">选择充值</view>
				<view
					v-if="rechargeInfo && rechargeInfo.rechargeList && rechargeInfo.rechargeList.length > 0"
					v-for="(item, index) in rechargeInfo.rechargeList"
					:key="index"
					class="recharge-item"
					:class="{ active: selectedIndex === index }"
					@tap="selectedIndex = index"
				>
					<view class="recharge-left">
						<text class="recharge-line recharge-amount">充值 ¥{{ item.amount }}</text>
						<text class="recharge-line recharge-gift" v-if="(item.giftAmount || 0) > 0">赠送 ¥{{ item.giftAmount }}</text>
						<text class="recharge-line recharge-actual">实到 ¥{{ (item.amount || 0) + (item.giftAmount || 0) }}</text>
					</view>
					<view class="recharge-right">
						<text class="recharge-pay">¥{{ item.amount }}</text>
					</view>
				</view>
			</view>

			<!-- 底部：确认充值 -->
			<view class="footer">
				<view
					class="btn-confirm"
					:class="{ disabled: selectedIndex === null }"
					@tap="selectedIndex !== null && onConfirm()"
				>确认充值</view>
			</view>
		</template>
	</view>
</template>

<script>
import { getStoreInfoForRecharge, rechargeToStore } from '@/utils/api.js'
import { apiRequest } from '@/utils/request.js'

export default {
	data() {
		return {
			rechargeInfo: {},
			loading: true,
			selectedIndex: null,
			ticketPrice: 80,
			buyTicketCount: 1
		}
	},
	computed: {
		buyTicketTotal() {
			return (this.buyTicketCount || 1) * (this.ticketPrice || 80)
		},
		buyNeedRecharge() {
			const balance = Number(this.rechargeInfo.balance) || 0
			return Math.max(0, this.buyTicketTotal - balance)
		}
	},
	onLoad(options) {
		this.storeId = options.storeId || ''
		this.fetchStoreAndBalance()
	},
	methods: {
		async fetchStoreAndBalance() {
			this.loading = true
			// 获取店铺名称
			const storeRes = await getStoreInfoForRecharge(this.storeId)
			if (storeRes?.result && storeRes.object) {
				this.rechargeInfo = storeRes.object
			}
			this.loading = false
		},
		onConfirm() {
			if (this.selectedIndex == null) {
				uni.showToast({ title: '请选择充值金额', icon: 'none' })
				return
			}
			const item = this.rechargeInfo.rechargeList[this.selectedIndex]
			if (item.amount <= 0) {
				uni.showToast({ title: '充值金额不能为0', icon: 'none' })
				return
			}
			this.recharge(Number(item.amount))
		},
		openBuyTicketPopup() {
			this.buyTicketCount = 1
			this.$refs.buyTicketPopup?.open()
		},
		closeBuyTicketPopup() {
			this.$refs.buyTicketPopup?.close()
		},
		async confirmBuyTicket() {
			this.$refs.buyTicketPopup?.close()
			const need = this.buyNeedRecharge
			if (need > 0 && this.rechargeInfo.rechargeList && this.rechargeInfo.rechargeList.length > 0) {
				// 先充值，成功后再购买门票
				this.recharge(Number(need))
			} else if (need <= 0) {
				// 余额充足，直接购买门票
				this.buyTicket()
			}
		},
		async buyTicket() {
			// TODO: 对接购买门票接口，传入 storeId、buyTicketCount
			uni.showToast({ title: '购买门票功能需对接接口', icon: 'none' })
			await this.fetchStoreAndBalance()
		},
		async recharge(amount) {
			uni.showLoading({ title: '充值中...', mask: true })
			const response = await rechargeToStore(this.storeId, amount)
			if (response?.result && response.object) {
				const orderNo = response.object.orderNo
				const payArgs = {
					provider: 'wxpay',
					timeStamp: response.object.timeStamp,
					nonceStr: response.object.nonceStr,
					package: response.object.packageValue,
					signType: response.object.signType || 'MD5',
					paySign: response.object.paySign
				}
				uni.requestPayment({
					...payArgs,
					success: async () => {
						uni.hideLoading()
						uni.showLoading({ title: '支付成功，处理中...', mask: true })
						try {
							const notifyRes = await apiRequest('/pay/mia/pay_success', 'POST', {
								orderNo: orderNo,
								paySign: response.object.nonceStr
							})
							uni.hideLoading()
							if (notifyRes?.result) {
								uni.showToast({ icon: 'success', title: '支付成功' })
							} else {
								uni.showToast({ icon: 'none', title: notifyRes?.message || '支付结果确认失败' })
							}
							await this.fetchStoreAndBalance()
						} catch (err) {
							uni.hideLoading()
							uni.showToast({ icon: 'none', title: '支付结果确认失败' })
						}
					},
					fail: (err) => {
						uni.hideLoading()
						uni.showToast({ icon: 'none', title: err.errMsg && err.errMsg.indexOf('cancel') !== -1 ? '已取消支付' : '支付失败' })
					}
				})
			} else {
				uni.hideLoading()
				uni.showToast({ icon: 'none', title: response?.message || '充值失败' })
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
	padding: 24rpx;
	padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}
.loading { text-align: center; padding: 80rpx; color: rgba(255, 255, 255, 0.35); font-size: 28rpx; }

.store-header {
	background: #141414;
	border-radius: 16rpx;
	padding: 32rpx;
	margin-bottom: 24rpx;
	.store-name { font-size: 40rpx; font-weight: bold; color: #ffffff; margin-bottom: 8rpx; }
	.store-id { font-size: 26rpx; color: rgba(255, 255, 255, 0.5); }
}

.balance-block {
	display: flex;
	gap: 24rpx;
	margin-bottom: 32rpx;
	.balance-row {
		flex: 1;
		background: #141414;
		border-radius: 12rpx;
		padding: 24rpx;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
		.balance-label { font-size: 26rpx; color: rgba(255, 255, 255, 0.5); }
		.balance-value { font-size: 32rpx; font-weight: 600; color: #81c784; }
	}
	.balance-row-ticket {
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		.balance-ticket-left { display: flex; flex-direction: column; gap: 8rpx; }
		.btn-buy-ticket {
			padding: 12rpx 28rpx;
			background: #2e7d32;
			color: #fff;
			font-size: 28rpx;
			font-weight: 600;
			border-radius: 8rpx;
		}
	}
}

.buy-ticket-popup {
	padding: 40rpx 32rpx;
	min-width: 520rpx;
	.popup-title { font-size: 34rpx; font-weight: 600; color: #ffffff; margin-bottom: 28rpx; text-align: center; }
	.popup-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 20rpx;
		.popup-label { font-size: 28rpx; color: rgba(255, 255, 255, 0.5); }
		.popup-value { font-size: 32rpx; font-weight: 600; color: #81c784; }
	}
	.stepper {
		display: flex;
		align-items: center;
		gap: 24rpx;
		.stepper-btn {
			width: 56rpx;
			height: 56rpx;
			line-height: 56rpx;
			text-align: center;
			background: #333333;
			color: #ffffff;
			font-size: 36rpx;
			border-radius: 8rpx;
		}
		.stepper-num { font-size: 32rpx; font-weight: 600; color: #ffffff; min-width: 48rpx; text-align: center; }
	}
	.popup-tip {
		font-size: 26rpx;
		color: rgba(255, 255, 255, 0.5);
		margin-bottom: 28rpx;
		.tip-money { color: #81c784; font-weight: 600; font-size: 28rpx; }
	}
	.popup-tip-ok { color: #81c784; }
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
			&.cancel { background: #333333; color: rgba(255, 255, 255, 0.45); }
			&.confirm { background: #2e7d32; color: #fff; font-weight: 600; }
		}
	}
}

.recharge-section {
	margin-bottom: 32rpx;
	.recharge-title { font-size: 30rpx; color: #ffffff; margin-bottom: 20rpx; }
	.recharge-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		background: #141414;
		border-radius: 12rpx;
		padding: 28rpx 32rpx;
		margin-bottom: 16rpx;
		border: 2rpx solid transparent;
		&.active { border-color: #81c784; background: rgba(76, 175, 80, 0.08); }
		.recharge-left {
			display: flex;
			flex-direction: column;
			gap: 8rpx;
			.recharge-line { font-size: 26rpx; color: #ffffff; }
			.recharge-amount { font-size: 28rpx; color: #ffffff; }
			.recharge-gift { font-size: 26rpx; color: #81c784; }
			.recharge-actual { font-size: 30rpx; font-weight: 600; color: #ffffff; }
		}
		.recharge-right .recharge-pay { font-size: 34rpx; font-weight: 700; color: #81c784; }
	}
}

.footer {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	padding: 24rpx 32rpx;
	padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
	background: #0a0a0a;
	.btn-confirm {
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: #2e7d32;
		color: #ffffff;
		font-size: 32rpx;
		font-weight: 600;
		border-radius: 12rpx;
		&.disabled {
			background: #eba3b8;
			color: rgba(255, 255, 255, 0.5);
			pointer-events: none;
		}
	}
}
</style>
