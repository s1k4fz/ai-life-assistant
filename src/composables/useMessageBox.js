// 新增文件：提供 Toast / Confirm 功能的轻量级消息框组合式函数
import { reactive } from 'vue';

// 注：此实现不依赖第三方 UI 框架，全部使用原生 DOM，体积小且无阻塞
export function useMessageBox () {
  // 只注入一次全局样式
  if (!document.getElementById('msgbox-style')) {
    const style = document.createElement('style');
    style.id = 'msgbox-style';
    style.textContent = `
    .msgbox-overlay{position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s ease;z-index:12000}
    .msgbox-overlay.show{opacity:1}
    .msgbox-overlay.hide{opacity:0}
    .msgbox-dialog{background:#fff;padding:20px 24px;border-radius:8px;max-width:80%;box-shadow:0 4px 20px rgba(0,0,0,.15);font-size:14px;color:#333;line-height:1.45;word-break:break-all}
    .msgbox-actions{text-align:right;margin-top:18px}
    .msgbox-btn{padding:6px 18px;border:none;border-radius:4px;cursor:pointer;font-size:14px;transition:all .2s ease}
    .msgbox-btn.ok{background:#584ce4;color:#fff;margin-left:8px}
    .msgbox-btn.ok:hover{background:#4239b8}
    .msgbox-btn.cancel{background:#e0e0e0;color:#333}
    .msgbox-btn.cancel:hover{background:#cfcfcf}
    .msgbox-toast{position:fixed;bottom:40px;left:50%;transform:translateX(-50%) translateY(20px);background:rgba(0,0,0,.85);color:#fff;padding:8px 16px;border-radius:20px;opacity:0;transition:all .3s ease;z-index:12000;font-size:13px;pointer-events:none;max-width:80%;white-space:pre-line}
    .msgbox-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
    `;
    document.head.appendChild(style);
  }

  /**
   * Toast
   * @param {string} message
   * @param {number} duration ms
   */
  const toast = (message, duration = 2500) => {
    if (!message) return;
    const toastEl = document.createElement('div');
    toastEl.className = 'msgbox-toast';
    toastEl.textContent = message;
    document.body.appendChild(toastEl);
    // 触发动画
    requestAnimationFrame(() => {
      toastEl.classList.add('show');
    });
    // 销毁
    setTimeout(() => {
      toastEl.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(toastEl);
      }, 300);
    }, duration);
  };

  /**
   * Confirm 对话框
   * @param {string} message
   * @param {object} opts { okText, cancelText }
   * @returns {Promise<boolean>} 用户点击确定返回 true，取消 / 关闭返回 false
   */
  const confirm = (message, opts = {}) => {
    return new Promise((resolve) => {
      const { okText = '确定', cancelText = '取消' } = opts;
      const overlay = document.createElement('div');
      overlay.className = 'msgbox-overlay';
      overlay.innerHTML = `
        <div class="msgbox-dialog">
          <div class="msgbox-content">${message}</div>
          <div class="msgbox-actions">
            ${cancelText !== null ? `<button class="msgbox-btn cancel">${cancelText}</button>` : ''}
            <button class="msgbox-btn ok">${okText}</button>
          </div>
        </div>`;
      document.body.appendChild(overlay);

      const remove = (result) => {
        overlay.classList.remove('show');
        overlay.classList.add('hide');
        setTimeout(() => {
          document.body.removeChild(overlay);
          resolve(result);
        }, 200);
      };

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) remove(false);
      });
      const okBtn = overlay.querySelector('.ok');
      const cancelBtn = overlay.querySelector('.cancel');
      okBtn && okBtn.addEventListener('click', () => remove(true));
      cancelBtn && cancelBtn.addEventListener('click', () => remove(false));

      // 出场动画
      requestAnimationFrame(() => {
        overlay.classList.add('show');
      });
    });
  };

  /**
   * alert 替代（只有一个确定按钮，返回 Promise<void>）
   */
  const alert = (message, opts = {}) => {
    return confirm(message, { okText: opts.okText || '确定', cancelText: null }).then(() => {});
  };

  return { toast, confirm, alert };
} 