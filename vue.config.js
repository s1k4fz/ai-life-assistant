module.exports = {
  publicPath: './',
  outputDir: 'dist',
  configureWebpack: {
    resolve: {
      extensions: ['.js', '.vue', '.json'],
      alias: {
        '@': require('path').resolve(__dirname, 'src'),
      },
    },
  },
  css: {
    loaderOptions: {
      scss: {
        additionalData: `@import "@/assets/styles/variables.scss";`,
      },
    },
  },
  pluginOptions: {
    electronBuilder: {
      nodeIntegration: false,
      preload: 'preload.js',
      builderOptions: {
        appId: 'com.aischedule.app',
        productName: 'AI日程助理',
        copyright: 'Copyright © 2023',
        win: {
          target: 'nsis',
          icon: 'build/icon.ico',
        },
      },
    },
  },
  lintOnSave: false,
  devServer: {
    client: {
      overlay: false
    }
  }
}; 