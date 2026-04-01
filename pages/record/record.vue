<template>
	<view class="redirect-wrap" />
</template>

<script>
export default {
	onLoad() {
		uni.reLaunch({ url: '/pages/tab-index/tab-index?tab=2' })
	}
}
</script>

<style lang="scss" scoped>
.redirect-wrap {
	width: 100%;
	height: 100vh;
	background: #ffd6e8;
}
</style>
