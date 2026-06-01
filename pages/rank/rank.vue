<template>
	<view class="redirect-wrap" />
</template>

<script>
export default {
	onLoad() {
		uni.reLaunch({ url: '/pages/tab-index/tab-index?tab=1' })
	}
}
</script>

<style lang="scss" scoped>
.redirect-wrap {
	width: 100%;
	height: 100vh;
	background: #0a0a0a;
}
</style>
