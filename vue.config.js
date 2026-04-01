const fs = require('fs')
const path = require('path')

module.exports = {
  chainWebpack: (config) => {
    config.plugin('copy').tap((args) => {
      return args
    })
  },
  configureWebpack: {
    plugins: [
      {
        apply: (compiler) => {
          compiler.hooks.done.tap('AppJsonPlugin', () => {
            const appJsonPath = path.join(
              compiler.options.output.path,
              'app.json'
            )
            if (fs.existsSync(appJsonPath)) {
              try {
                const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf-8'))
                // 添加位置权限
                appJson.permission = appJson.permission || {}
                appJson.permission['scope.userLocation'] = {
                  desc: '你的位置信息将用于选择店铺地址'
                }
                // 添加隐私接口声明
                appJson.requiredPrivateInfos = appJson.requiredPrivateInfos || []
                if (!appJson.requiredPrivateInfos.includes('chooseLocation')) {
                  appJson.requiredPrivateInfos.push('chooseLocation')
                }
                if (!appJson.requiredPrivateInfos.includes('getLocation')) {
                  appJson.requiredPrivateInfos.push('getLocation')
                }
                fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2))
              } catch (e) {
                console.log('AppJsonPlugin error:', e)
              }
            }
          })
        }
      }
    ]
  }
}
