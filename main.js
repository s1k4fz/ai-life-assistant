const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Store = require('electron-store');
const fs = require('fs');

// 初始化本地存储
const store = new Store();

// 设置开发环境标识
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow;

function createWindow() {
  // 创建一个完全透明的窗口，没有任何边框和背景
  mainWindow = new BrowserWindow({
    width: 707,
    height: 500,
    minWidth: 707,
    minHeight: 500,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    },
    // 窗口配置 - 透明无边框
    frame: false,
    transparent: true,
    backgroundColor: '#00FFFFFF', // 完全透明
    show: false,
    // 禁用所有默认装饰
    titleBarStyle: 'hidden',
    vibrancy: 'under-window',
    visualEffectState: 'active',
    hasShadow: false,
    // 功能配置
    resizable: true,
    fullscreenable: true,
    // 优化窗口边框
    thickFrame: false,
    roundedCorners: false, // 禁用系统圆角，使用CSS控制圆角大小
    autoHideMenuBar: true,
  });

  // 修改窗口大小调整限制，只限制最小宽度，不阻止高度调整
  mainWindow.on('will-resize', (event, newBounds) => {
    const minWidth = mainWindow.getMinimumSize()[0];
    // 只关注宽度限制，完全不干扰高度调整
    if (newBounds.width < minWidth) {
      // 只修正宽度，保持用户调整的高度
      mainWindow.setSize(minWidth, newBounds.height);
      // 阻止默认行为以便应用我们的尺寸设置
      event.preventDefault();
    }
  });

  // 加载应用
  let startUrl;
  
  if (isDev) {
    // 开发环境: 使用本地开发服务器
    startUrl = 'http://localhost:8080';
    console.log('开发环境: 加载URL:', startUrl);
  } else {
    // 生产环境: 加载本地文件
    const indexPath = path.join(__dirname, './dist/index.html');
    if (fs.existsSync(indexPath)) {
      startUrl = `file://${indexPath}`;
      console.log('生产环境: 加载文件:', startUrl);
    } else {
      console.error('错误: 找不到文件:', indexPath);
      // 尝试加载开发服务器
      startUrl = 'http://localhost:8080';
      console.log('尝试加载开发服务器:', startUrl);
    }
  }
  
  mainWindow.loadURL(startUrl);

  // 在加载完成后显示窗口
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // 当窗口关闭时发出
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 在开发环境下不自动打开开发者工具
  // 如果需要开发调试，请手动打开或取消下面的注释
  // if (isDev) {
  //   mainWindow.webContents.openDevTools();
  // }

  // 监听窗口最大化和恢复事件
  mainWindow.on('maximize', () => {
    mainWindow.webContents.send('window-state-change', true);
  });

  mainWindow.on('unmaximize', () => {
    mainWindow.webContents.send('window-state-change', false);
  });

  mainWindow.on('restore', () => {
    mainWindow.webContents.send('window-state-change', false);
  });
}

// 当Electron完成初始化并准备创建浏览器窗口时被调用
app.whenReady().then(createWindow);

// 在所有窗口关闭时退出应用
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// 处理来自渲染进程的IPC消息
ipcMain.handle('get-store-value', (event, key) => {
  return store.get(key);
});

ipcMain.handle('set-store-value', (event, key, value) => {
  store.set(key, value);
  return true;
});

ipcMain.handle('delete-store-value', (event, key) => {
  store.delete(key);
  return true;
});

// JSON文件读写操作
ipcMain.handle('read-json-file', async (event, filePath) => {
  try {
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      // 如果文件不存在，返回空对象
      return {};
    }
    
    // 读取文件内容
    const data = fs.readFileSync(filePath, 'utf8');
    // 解析JSON
    return JSON.parse(data);
  } catch (error) {
    console.error('读取JSON文件失败:', error);
    // 如果出错，返回空对象
    return {};
  }
});

ipcMain.handle('write-json-file', async (event, filePath, data) => {
  try {
    console.log('接收到写文件请求:', filePath);
    console.log('写入数据类型:', typeof data, '是否为数组:', Array.isArray(data));
    
    // 确保目录存在
    const directory = path.dirname(filePath);
    console.log('目标目录:', directory);
    
    if (!fs.existsSync(directory)) {
      console.log('目录不存在，正在创建...');
      fs.mkdirSync(directory, { recursive: true });
      console.log('目录创建成功');
    } else {
      console.log('目录已存在');
    }
    
    // 检查文件是否已存在
    const fileExists = fs.existsSync(filePath);
    console.log('文件是否存在:', fileExists);
    
    // 文件权限检查
    if (fileExists) {
      try {
        fs.accessSync(filePath, fs.constants.W_OK);
        console.log('文件具有写入权限');
      } catch (accessError) {
        console.error('文件没有写入权限:', accessError);
        // 尝试修改文件权限
        try {
          fs.chmodSync(filePath, 0o666);
          console.log('已尝试修改文件权限');
        } catch (chmodError) {
          console.error('修改文件权限失败:', chmodError);
        }
      }
    }
    
    // 强制措施：如果文件存在但无法写入，先删除
    try {
      if (fileExists) {
        const tempPath = `${filePath}.tmp`;
        // 将数据转换为JSON字符串
        const jsonString = JSON.stringify(data, null, 2);
        
        // 先写入临时文件
        fs.writeFileSync(tempPath, jsonString, 'utf8');
        
        // 检查临时文件是否写入成功
        if (fs.existsSync(tempPath)) {
          // 删除原文件
          fs.unlinkSync(filePath);
          // 重命名临时文件
          fs.renameSync(tempPath, filePath);
        }
      } else {
        // 直接写入
        const jsonString = JSON.stringify(data, null, 2);
        fs.writeFileSync(filePath, jsonString, 'utf8');
      }
    } catch (forceError) {
      console.error('强制写入失败:', forceError);
      // 最后尝试直接写入
      const jsonString = JSON.stringify(data, null, 2);
      fs.writeFileSync(filePath, jsonString, 'utf8');
    }
    
    // 验证文件写入结果
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      console.log('写入后文件大小:', stats.size, '字节');
      
      // 读取文件验证内容
      const content = fs.readFileSync(filePath, 'utf8');
      console.log('文件内容验证 (前100字符):', content.substring(0, 100) + (content.length > 100 ? '...' : ''));
      
      // 尝试解析JSON，确保内容有效
      try {
        JSON.parse(content);
        console.log('文件内容验证: JSON有效');
        return true;
      } catch (jsonError) {
        console.error('文件内容无效的JSON:', jsonError);
        return false;
      }
    }
    
    return true;
  } catch (error) {
    console.error('写入JSON文件失败:', error);
    console.error('错误堆栈:', error.stack);
    return false;
  }
});

// 向渲染进程提供用户数据目录路径（可写）
ipcMain.handle('get-user-data-path', () => {
  // 使用 Electron 的 app.getPath('userData') 作为跨平台可写目录
  return app.getPath('userData');
});

// 窗口控制
ipcMain.on('minimize-window', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('maximize-window', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
    // 发送窗口状态更新
    mainWindow.webContents.send('window-state-change', mainWindow.isMaximized());
  }
});

// 新增：恢复窗口大小
ipcMain.on('restore-window', () => {
  if (mainWindow && mainWindow.isMaximized()) {
    mainWindow.unmaximize();
    // 发送窗口状态更新
    mainWindow.webContents.send('window-state-change', false);
  }
});

// 新增：检查窗口是否最大化
ipcMain.handle('is-maximized', () => {
  return mainWindow ? mainWindow.isMaximized() : false;
});

ipcMain.on('close-window', () => {
  if (mainWindow) mainWindow.close();
});

// 调整窗口大小 - 新增
ipcMain.on('resize-window', (event, width, height) => {
  if (mainWindow) {
    // 如果窗口当前是最大化状态，则不做任何操作
    if (mainWindow.isMaximized()) {
      // 保持最大化状态，不做任何改变
      return;
    }
    
    // 下面的代码只在窗口非最大化时执行
    // 获取当前窗口大小
    const currentSize = mainWindow.getSize();
    const currentWidth = currentSize[0];
    const currentHeight = currentSize[1];
    
    // 动画平滑过渡 - 动画持续时间（毫秒）
    const duration = 300;  
    // 每帧变化率
    const fps = 60;
    // 总帧数
    const frames = Math.floor(duration / 1000 * fps);
    
    // 记录开始时间
    const startTime = Date.now();
    
    // 如果是仪表盘尺寸，更新最小尺寸约束
    if (width > 1000) {
      // 设置一个更合理的最小尺寸，避免限制太大
      mainWindow.setMinimumSize(800, 500);
    } else {
      // 登录页面尺寸
      mainWindow.setMinimumSize(707, 500);
    }
    
    // 动画过渡
    const animate = () => {
      // 检查窗口是否在动画过程中被最大化了
      if (mainWindow.isMaximized()) {
        return; // 如果最大化了，则停止动画
      }
      
      // 计算已过去的时间
      const elapsed = Date.now() - startTime;
      // 计算进度（0到1之间）
      const progress = Math.min(elapsed / duration, 1);
      // 缓动函数：ease-in-out
      const easeProgress = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      
      // 计算当前帧的宽高
      const frameWidth = Math.round(currentWidth + (width - currentWidth) * easeProgress);
      const frameHeight = Math.round(currentHeight + (height - currentHeight) * easeProgress);
      
      // 应用当前帧大小
      mainWindow.setSize(frameWidth, frameHeight, false);
      mainWindow.center();
      
      // 如果动画未完成，则请求下一帧
      if (progress < 1) {
        setTimeout(animate, 1000 / fps);
      } else {
        // 动画完成后确保窗口可以正常调整
        mainWindow.setResizable(true);
      }
    };
    
    // 开始动画
    animate();
  }
});

// 确保窗口可调整大小，同时保持当前状态
ipcMain.on('ensure-resizable', () => {
  if (mainWindow) {
    // 保存当前是否最大化状态
    const wasMaximized = mainWindow.isMaximized();
    
    // 只做最基本的设置，不改变窗口大小
    mainWindow.setResizable(true);
    mainWindow.setMaximizable(true);
    
    // 恢复最大化状态（如果需要）
    if (wasMaximized) {
      mainWindow.maximize();
      // 发送窗口状态更新
      mainWindow.webContents.send('window-state-change', true);
    }
  }
});

// 获取应用路径
ipcMain.handle('get-app-path', () => {
  const appPath = app.getAppPath();
  console.log('应用路径:', appPath);
  return appPath;
}); 