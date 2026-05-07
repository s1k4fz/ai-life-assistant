/**
 * 视图组件窗口操作修复脚本
 * 
 * 本脚本将处理所有视图组件，移除其中的resizeWindow调用，
 * 替换为使用窗口管理器的restoreWindowState方法，解决窗口状态不一致问题。
 */

const fs = require('fs');
const path = require('path');

// 视图文件目录
const VIEWS_DIR = path.resolve(__dirname, '../src/views');

// 需要修复的文件列表
const FILES_TO_FIX = [
  'Settings.vue',
  'Schedule.vue',
  'Profile.vue',
  'Notes.vue',
  'Insights.vue',
  'Contacts.vue',
  'AiChat.vue',
  'SelfProfile.vue'
];

// 导入相关代码，需要添加到文件中
const IMPORT_CODE = "import { restoreWindowState } from '@/utils/windowManager';";

// 辅助函数：检查文件是否已经包含导入语句
function hasImport(content, importStatement) {
  return content.includes(importStatement);
}

// 辅助函数：添加导入语句
function addImport(content, importStatement) {
  // 找到最后一个import语句
  const lastImportIndex = content.lastIndexOf('import');
  if (lastImportIndex === -1) return content;
  
  // 找到这一行的结束位置
  const lineEndIndex = content.indexOf(';', lastImportIndex);
  if (lineEndIndex === -1) return content;
  
  // 在最后一个import后添加新导入
  return content.substring(0, lineEndIndex + 1) + '\n' + importStatement + content.substring(lineEndIndex + 1);
}

// 辅助函数：替换resizeWindow调用为restoreWindowState
function replaceResizeWindow(content) {
  // 查找onMounted钩子
  const onMountedRegex = /onMounted\s*\(\s*\(\s*\)\s*=>\s*\{([^}]*)\}\s*\)/g;
  
  return content.replace(onMountedRegex, (match, hookContent) => {
    // 替换窗口调整相关代码
    const fixedHookContent = hookContent.replace(
      /if\s*\(\s*window\.electronAPI\s*&&\s*window\.electronAPI\.resizeWindow\s*\)\s*\{\s*window\.electronAPI\.resizeWindow\s*\(\s*707\s*,\s*500\s*\)\s*;\s*\}/g,
      '// 确保窗口状态保持一致\n      restoreWindowState();'
    );
    
    return `onMounted(() => {${fixedHookContent}})`;
  });
}

// 主函数：处理所有文件
function fixAllFiles() {
  console.log('开始修复视图组件窗口操作...');
  
  let fixedCount = 0;
  
  FILES_TO_FIX.forEach(filename => {
    const filePath = path.join(VIEWS_DIR, filename);
    
    try {
      if (!fs.existsSync(filePath)) {
        console.log(`跳过不存在的文件: ${filename}`);
        return;
      }
      
      // 读取文件内容
      let content = fs.readFileSync(filePath, 'utf8');
      
      // 检查并添加导入语句
      if (!hasImport(content, "import { restoreWindowState }")) {
        content = addImport(content, IMPORT_CODE);
      }
      
      // 替换resizeWindow调用
      const newContent = replaceResizeWindow(content);
      
      // 如果有变化，写回文件
      if (newContent !== content) {
        fs.writeFileSync(filePath, newContent, 'utf8');
        console.log(`已修复文件: ${filename}`);
        fixedCount++;
      } else {
        console.log(`文件无需修改: ${filename}`);
      }
    } catch (err) {
      console.error(`处理文件 ${filename} 时出错:`, err);
    }
  });
  
  console.log(`修复完成，共修复 ${fixedCount} 个文件。`);
}

// 执行主函数
fixAllFiles(); 