<template>
  <div class="app-container">
    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="logo-container">
        <div class="logo-icon">
          <i class="material-icons-round" style="font-size: 18px;">home</i>
        </div>
        <div class="logo-text">AI日程助理</div>
      </div>
      
      <div class="user-profile">
        <div class="user-avatar">
          <img src="@/assets/images/default-avatar.png" alt="用户头像" data-is-user-avatar="true" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">
        </div>
        <div class="user-info">
          <div class="user-name">{{ sidebarUserName }}</div>
          <div class="user-email">{{ sidebarUserEmail }}</div>
        </div>
      </div>
      
      <div class="nav-container">
        <router-link to="/dashboard" class="nav-item" :class="{ 'active': $route.path === '/dashboard' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">dashboard</i>
          </div>
          <div class="nav-text">仪表盘</div>
        </router-link>
        <router-link to="/schedule" class="nav-item" :class="{ 'active': $route.path === '/schedule' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">calendar_today</i>
          </div>
          <div class="nav-text">日程规划</div>
        </router-link>
        <router-link to="/notes" class="nav-item" :class="{ 'active': $route.path === '/notes' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">note</i>
          </div>
          <div class="nav-text">备忘录</div>
        </router-link>
        <router-link to="/contacts" class="nav-item" :class="{ 'active': $route.path === '/contacts' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">people</i>
          </div>
          <div class="nav-text">联系人</div>
        </router-link>
        <router-link to="/ai-chat" class="nav-item" :class="{ 'active': $route.path === '/ai-chat' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">psychology</i>
          </div>
          <div class="nav-text">AI辅助决策</div>
        </router-link>
        <router-link to="/self-profile" class="nav-item" :class="{ 'active': $route.path === '/self-profile' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">person</i>
          </div>
          <div class="nav-text">个人主页</div>
        </router-link>
      </div>
      
      <div class="bottom-nav">
        <router-link to="/settings" class="nav-item" :class="{ 'active': $route.path === '/settings' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">settings</i>
          </div>
          <div class="nav-text">设置</div>
        </router-link>
        <div class="nav-item" @click="logout">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">logout</i>
          </div>
          <div class="nav-text">退出</div>
        </div>
      </div>
    </div>
    
    <!-- 主内容区 -->
    <div class="main-container">
      <div class="header">
        <div class="page-title">AI辅助决策</div>
        <div style="display: flex; gap: 12px; align-items: center; margin-right: 130px;">
          <div class="search-container">
            <input type="text" placeholder="搜索">
          </div>
          <ThemeSwitch v-model="darkMode" />
        </div>
      </div>
      
      <div class="welcome-section">
        <div class="welcome-title">智能决策中心</div>
        <div class="welcome-subtitle">AI分析助您做出更明智的决策，提升工作和生活效率</div>
      </div>
      
      <div class="dashboard-grid">
        <!-- AI对话卡片 -->
        <div 
          class="card card-large" 
          :class="{ 'card-expanded': isCardExpanded }" 
          style="grid-row: 1;"
          @click="toggleCardExpand"
        >
          <div class="card-title">
            <span>AI助手对话</span>
            <div class="conversation-status">
              <div class="status-indicator" :class="{ 'active': currentConversation }"></div>
              <span>{{ currentConversation ? '进行中—' + (currentConversation.title || '新对话') : '未开始' }}</span>
            </div>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">chat</i>
            </div>
            <!-- 返回按钮 -->
            <button v-if="isCardExpanded" class="back-btn" @click.stop="toggleCardExpand">
              <i class="material-icons-round">arrow_back</i>
            </button>
          </div>
          <div class="card-content">
            <div class="chat-container">
              <div class="chat-messages">
                <div v-if="messages.length <= 1" class="empty-chat-state">
                  <i class="material-icons-round" style="font-size: 48px; color: var(--text-secondary-alpha);">psychology</i>
                  <p style="font-size: 16px; font-weight: 500; margin-top: 16px;">开始一次新的AI对话</p>
                  <p class="sub-text">在下方输入您的问题，当您发送第一条消息时，系统将自动创建新对话</p>
                  <div class="quick-suggestions">
                    <div class="quick-suggestion" @click.stop="userInput = '我需要一些时间管理建议'">
                      <i class="material-icons-round">schedule</i>
                      <span>时间管理建议</span>
                    </div>
                    <div class="quick-suggestion" @click.stop="userInput = '帮我分析这个决策的利弊'">
                      <i class="material-icons-round">balance</i>
                      <span>决策分析</span>
                    </div>
                    <div class="quick-suggestion" @click.stop="userInput = '我想制定一个学习计划'">
                      <i class="material-icons-round">school</i>
                      <span>学习计划</span>
                    </div>
                  </div>
                </div>
                <div v-for="(message, index) in messages" :key="index" 
                     :class="['message', message.role, { 'error': message.isError }]">
                  <div class="message-avatar">
                    <template v-if="message.role === 'assistant'">AI</template>
                    <template v-else-if="message.role === 'user'">我</template>
                    <template v-else>系统</template>
                  </div>
                  <div class="message-content">
                    <!-- 思维链内容显示（如果有） -->
                    <div v-if="message.reasoning_content" class="reasoning-content">
                      <div class="reasoning-header" @click.stop="toggleReasoning(index)">
                        <i class="material-icons-round">psychology</i>
                        <span>思维过程</span>
                        <i class="material-icons-round toggle-icon" :class="{ 'expanded': message.showReasoning }">
                          {{ message.showReasoning ? 'expand_less' : 'expand_more' }}
                        </i>
                    </div>
                      <div v-if="message.showReasoning" class="reasoning-bubble">
                        <p v-for="(line, lineIndex) in message.reasoning_content.split('\n')" 
                           :key="`reasoning-${lineIndex}`">
                          {{ line }}
                        </p>
                      </div>
                    </div>
                    
                    <!-- 工具调用提示框 -->
                    <div v-if="message.toolCallInfos && message.toolCallInfos.length > 0" class="tool-calls-container">
                      <div v-for="(toolInfo, infoIndex) in filterDuplicateToolCalls(message.toolCallInfos)" 
                           :key="infoIndex" 
                           class="tool-call-indicator" 
                           :data-type="toolInfo.type">
                      <div class="tool-call-icon">
                          <i class="material-icons-round" :class="{ 'rotating': toolInfo.icon === 'settings' || toolInfo.type === 'processing' }">{{ toolInfo.icon || 'build_circle' }}</i>
                      </div>
                      <div class="tool-call-content">
                          <div class="tool-call-title">{{ toolInfo.title }}</div>
                          <div class="tool-call-desc">{{ toolInfo.desc }}</div>
                        </div>
                      </div>
                    </div>
                    
                    <!-- 常规消息内容 -->
                    <div class="message-bubble" v-if="message.content && !message.isTyping">
                      <p v-for="(line, lineIndex) in message.content.split('\n')" :key="lineIndex">
                        {{ line }}
                      </p>
                    </div>
                    <div class="message-bubble" v-else-if="message.isTyping">
                      <p>
                        <span class="typing-indicator">
                          <span class="dot"></span>
                          <span class="dot"></span>
                          <span class="dot"></span>
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
                
                <div v-if="messages.length === 1" class="quick-prompts">
                  <div class="quick-prompt-title">快速提问：</div>
                  <div class="quick-prompt-items">
                    <div class="quick-prompt-item" @click.stop="handleQuickPrompt('分析我的时间利用效率')">
                      <i class="material-icons-round">schedule</i>
                      <span>分析我的时间利用效率</span>
                    </div>
                    <div class="quick-prompt-item" @click.stop="handleQuickPrompt('为我的项目制定优先级')">
                      <i class="material-icons-round">insights</i>
                      <span>为我的项目制定优先级</span>
                    </div>
                    <div class="quick-prompt-item" @click.stop="handleQuickPrompt('帮我做出决策分析')">
                      <i class="material-icons-round">balance</i>
                      <span>帮我做出决策分析</span>
                    </div>
                    <div class="quick-prompt-item" @click.stop="handleQuickPrompt('给我日常建议')">
                      <i class="material-icons-round">campaign</i>
                      <span>给我日常建议</span>
                    </div>
                  </div>
                </div>
                
                <!-- 添加用于滚动的参考元素 -->
                <div ref="messageEnd"></div>
              </div>
              
              <div class="chat-input-container">
                <div class="chat-tools">
                  <button class="tool-btn" title="上传文件" @click.stop>
                    <i class="material-icons-round">attach_file</i>
                  </button>
                  <button class="tool-btn" title="语音输入" @click.stop>
                    <i class="material-icons-round">mic</i>
                  </button>
                </div>
                <div class="chat-input">
                  <textarea 
                    placeholder="输入您的问题或请求..." 
                    rows="1" 
                    v-model="userInput" 
                    @keyup.enter="sendMessage"
                    @click="handleInputClick"
                  ></textarea>
                </div>
                <button class="send-btn" @click.stop="sendMessage" :disabled="!userInput.trim()">
                  <i class="material-icons-round">send</i>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- AI决策模式卡片 -->
        <div class="card" style="grid-row: 1;">
          <div class="card-title">
            <span>AI决策模式</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">psychology</i>
            </div>
          </div>
          <div class="card-content">
            <div class="ai-modes">
              <div class="ai-mode-item" :class="{ 'active': selectedMode === 'default' }" @click="selectMode('default')">
                <div class="ai-mode-icon" style="background-color: #9E9E9E;">
                  <i class="material-icons-round">chat</i>
                </div>
                <div class="ai-mode-info">
                  <div class="ai-mode-name">默认模式</div>
                  <div class="ai-mode-desc">普通对话，无特定角色设定</div>
                </div>
              </div>
              
              <div class="ai-mode-item" :class="{ 'active': selectedMode === 'custom' }" @click="openCustomPromptInput">
                <div class="ai-mode-icon" style="background-color: #8D6E63;">
                  <i class="material-icons-round">edit</i>
                </div>
                <div class="ai-mode-info">
                  <div class="ai-mode-name">自由模式</div>
                  <div class="ai-mode-desc">自定义AI助手的角色和能力</div>
                </div>
              </div>
              
              <div class="ai-mode-item" :class="{ 'active': selectedMode === 'schedule' }" @click="selectMode('schedule')">
                <div class="ai-mode-icon" style="background-color: #584CE4;">
                  <i class="material-icons-round">schedule</i>
                </div>
                <div class="ai-mode-info">
                  <div class="ai-mode-name">日程管理</div>
                  <div class="ai-mode-desc">优化您的时间安排和任务计划</div>
                </div>
              </div>
              
              <div class="ai-mode-item" :class="{ 'active': selectedMode === 'decision' }" @click="selectMode('decision')">
                <div class="ai-mode-icon" style="background-color: #4ECDC4;">
                  <i class="material-icons-round">balance</i>
                </div>
                <div class="ai-mode-info">
                  <div class="ai-mode-name">决策分析</div>
                  <div class="ai-mode-desc">帮助您做出明智的决策和判断</div>
                </div>
              </div>
              
              <div class="ai-mode-item" :class="{ 'active': selectedMode === 'learning' }" @click="selectMode('learning')">
                <div class="ai-mode-icon" style="background-color: #FFD166;">
                  <i class="material-icons-round">school</i>
                </div>
                <div class="ai-mode-info">
                  <div class="ai-mode-name">学习助手</div>
                  <div class="ai-mode-desc">制定学习计划和知识整理</div>
                </div>
              </div>
              
              <div class="ai-mode-item" :class="{ 'active': selectedMode === 'creativity' }" @click="selectMode('creativity')">
                <div class="ai-mode-icon" style="background-color: #FF6B6B;">
                  <i class="material-icons-round">lightbulb</i>
                </div>
                <div class="ai-mode-info">
                  <div class="ai-mode-name">创意激发</div>
                  <div class="ai-mode-desc">帮助您产生新想法和创意灵感</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 重新设计的AI服务设置卡片 -->
        <div class="card" style="grid-row: 2;">
          <div class="card-title">
            <span>AI服务设置</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">settings</i>
            </div>
          </div>
          <div class="card-content">
            <div class="ai-settings-modern">
              <!-- API密钥设置区 -->
              <div class="settings-section">
                <div class="section-header">
                  <i class="material-icons-round section-icon">vpn_key</i>
                  <span>API密钥配置</span>
                </div>
                <div class="input-group">
                  <div class="api-key-field">
                    <input 
                      :type="showApiKey ? 'text' : 'password'" 
                      id="apiKey" 
                      v-model="apiKey"
                      placeholder="输入DeepSeek API密钥"
                    />
                    <button class="visibility-toggle" @click="showApiKey = !showApiKey">
                      <i class="material-icons-round">{{ showApiKey ? 'visibility_off' : 'visibility' }}</i>
                    </button>
                  </div>
                  <a href="https://platform.deepseek.com/api_keys" target="_blank" class="link-button">
                    <i class="material-icons-round">open_in_new</i>
                    <span>获取密钥</span>
                  </a>
                </div>
              </div>
              
              <!-- 模型配置区 -->
              <div class="settings-section">
                <div class="section-header">
                  <i class="material-icons-round section-icon">model_training</i>
                  <span>模型配置</span>
                </div>
                <div class="input-group model-section">
                  <div class="model-dropdown">
                    <div class="dropdown-label">AI模型</div>
                    <div class="custom-select">
                      <select v-model="defaultModel">
                        <option value="deepseek-chat">DeepSeek-V3 (通用对话)</option>
                        <option value="deepseek-reasoner">DeepSeek-R1 (逻辑推理)</option>
                      </select>
                      <i class="material-icons-round dropdown-icon">expand_more</i>
                </div>
              </div>
              
                  <div class="temperature-slider">
                    <div class="slider-header">
                      <div class="slider-label">创造性</div>
                      <div class="slider-value">{{ temperature }}</div>
                </div>
                    <div class="slider-container">
                      <input 
                        type="range" 
                        v-model="temperature" 
                        min="0" 
                        max="1.5" 
                        step="0.1"
                      />
                      <div class="range-ticks">
                        <div class="tick" data-label="精确"></div>
                        <div class="tick" data-label="平衡"></div>
                        <div class="tick" data-label="创造"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
              <!-- 高级选项设置区 -->
              <div class="settings-section">
                <div class="section-header">
                  <i class="material-icons-round section-icon">tune</i>
                  <span>高级选项</span>
            </div>
                <div class="toggle-options">
                  <div class="toggle-option">
                    <div class="toggle-info">
                      <div class="toggle-label">流式输出</div>
                      <div class="toggle-desc">打字机式实时响应</div>
          </div>
                    <div class="modern-toggle" :class="{'active': streamEnabled}" @click="streamEnabled = !streamEnabled">
                      <div class="toggle-thumb"></div>
                </div>
              </div>
              
                  <div class="toggle-option">
                    <div class="toggle-info">
                      <div class="toggle-label">响应缓存</div>
                      <div class="toggle-desc">减少重复API调用</div>
                </div>
                    <div class="modern-toggle" :class="{'active': cacheEnabled}" @click="cacheEnabled = !cacheEnabled">
                      <div class="toggle-thumb"></div>
                </div>
                  </div>
                </div>
              </div>
              
              <!-- 操作按钮区 -->
              <div class="actions-container">
                <button class="action-button primary" @click="saveSettings">
                  <i class="material-icons-round">save</i>
                  <span>保存设置</span>
                </button>
                <button class="action-button secondary" @click="testConnection" :disabled="isLoading || !apiKey">
                  <i class="material-icons-round">{{ isLoading ? 'hourglass_top' : 'check_circle' }}</i>
                  <span>{{ isLoading ? '测试中...' : '测试连接' }}</span>
                </button>
                </div>
              
              <!-- 测试结果消息 -->
              <transition name="fade">
                <div v-if="testResult" :class="['result-message', testResult.success ? 'success' : 'error']" ref="resultMessage">
                  <i class="material-icons-round">{{ testResult.success ? 'check_circle' : 'error' }}</i>
                  <span>{{ testResult.message }}</span>
                </div>
              </transition>
            </div>
          </div>
              </div>
              
        <!-- 最近分析记录卡片 -->
        <div class="card" style="grid-row: 2;">
          <div class="card-title">
            <span>近期分析记录</span>
            <div style="margin-left: auto; padding-right: 5px; display: flex; gap: 5px;">
                 <button @click.stop.prevent="createNewConversation($event)" title="新对话" class="mini-button primary">
                    <span>新建</span>
                </button>
            </div>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">history</i>
            </div>
          </div>
          <div class="card-content">
            <div class="analysis-history">
              <div v-if="recentConversations.length === 0" class="empty-history">
                <i class="material-icons-round">history_toggle_off</i>
                <p class="empty-title">暂无历史对话</p>
                <p class="empty-desc">发送一条消息开始您的第一次对话</p>
                <div class="empty-action" @click="userInput = '你好，AI助手'">
                  <i class="material-icons-round">add_comment</i>
                  <span>开始对话</span>
                </div>
              </div>
              <div v-for="conv in recentConversations" :key="conv.id" 
                   class="analysis-item" 
                   :class="{ 'active': currentConversation && currentConversation.id === conv.id }"
                   @click="loadConversation(conv.id)">
                <div class="analysis-icon" :style="{ backgroundColor: currentConversation && currentConversation.id === conv.id ? 'rgba(88, 76, 228, 0.2)' : 'rgba(88, 76, 228, 0.1)' }">
                  <i class="material-icons-round" style="color: #584CE4;">
                    {{ conv.mode === 'schedule' ? 'schedule' : 
                       conv.mode === 'decision' ? 'balance' :
                       conv.mode === 'learning' ? 'school' :
                       conv.mode === 'creative' ? 'lightbulb' : 'chat' }}
                  </i>
                </div>
                <div class="analysis-content">
                  <div class="analysis-title">{{ formatTitleDisplay(conv.title) }}</div>
                  <div class="analysis-time">{{ formatDateForDisplay(conv.updatedAt) }}</div>
                </div>
                 <button @click.stop="confirmDeleteConversation(conv.id, $event)" class="tool-btn delete-conv-btn" title="删除对话"
                         style="width: 28px; height: 28px; background-color: transparent; color: var(--text-secondary); z-index: 10; position: relative;">
                    <i class="material-icons-round" style="font-size: 16px;">delete_outline</i>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 工作习惯卡片 -->
        <div class="card" style="grid-row: 2;">
          <div class="card-title">
            <span>工作习惯设置</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">work</i>
            </div>
          </div>
          <div class="card-content">
            <WorkHabitsCard />
                </div>
                </div>
              </div>
    </div>
  </div>

  <!-- 删除确认对话框 -->
  <div v-if="showDeleteConfirm" class="delete-confirm-overlay" style="z-index: 99999;">
    <div class="delete-confirm-dialog" style="box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);">
      <div class="delete-confirm-header">
        <i class="material-icons-round" style="color: #FF5252; font-size: 24px;">warning</i>
        <h3>确认删除</h3>
      </div>
      <div class="delete-confirm-content">
        <p v-if="isPresetDelete">您确定要删除此方案吗？此操作无法撤销。</p>
        <p v-else>{{ isClearAll ? '您确定要清空所有对话历史吗？此操作无法撤销。' : '您确定要删除此对话吗？此操作无法撤销。' }}</p>
      </div>
      <div class="delete-confirm-actions">
        <button 
          class="delete-confirm-btn cancel" 
          @click="cancelDelete" 
          :disabled="deleteInProgress"
        >
          取消
        </button>
        <button 
          class="delete-confirm-btn confirm" 
          @click="confirmDelete" 
          :disabled="deleteInProgress"
        >
          <i v-if="deleteInProgress" class="material-icons-round loading-icon">hourglass_top</i>
          <span>{{ deleteInProgress ? '删除中...' : '确认删除' }}</span>
        </button>
      </div>
    </div>
  </div>
  
  <!-- 自定义提示词弹窗 -->
  <div v-if="showCustomPromptInput" class="modal-overlay">
    <div class="modal-container">
      <div class="modal-header">
        <div class="modal-title">
          <i class="material-icons-round">edit</i>
          <span>自定义AI助手</span>
        </div>
        <button class="modal-close" @click="cancelCustomPrompt">
          <i class="material-icons-round close-icon">close</i>
        </button>
      </div>
      <div class="modal-content">
        <div class="prompt-input-container">
          <div class="prompt-label">系统提示词<span class="prompt-tip">定义AI助手的角色和能力</span></div>
          <div 
            class="prompt-editor"
            contenteditable="true"
            ref="promptEditor"
            @input="updateCustomPrompt"
            placeholder="例如：你是一位市场营销专家，精通品牌策略和营销策划..."
          ></div>
          <!-- 新增：悬浮在输入框右下角的保存按钮 -->
          <button 
            class="save-as-preset-btn" 
            @click="showSavePresetDialog = true"
            :disabled="!customSystemPrompt.trim()"
          >
            保存为预设方案
          </button>
        </div>
        
        <div class="prompt-presets">
          <div class="presets-header">
            <div class="presets-title">
              <i class="material-icons-round">bookmark</i>
              <span>提示词预设</span>
            </div>
            <!-- 移除此处的保存按钮 -->
          </div>
          
          <!-- 预设网格布局 -->
          <div class="presets-grid">
            <div 
              v-if="allPresets.length === 0" 
              class="empty-presets"
            >
              <i class="material-icons-round">bookmarks</i>
              <div class="empty-text">暂无预设</div>
              <div class="empty-tip">编写提示词后点击右下角的"保存为预设方案"按钮添加预设</div>
            </div>
            
            <div 
              v-for="preset in allPresets" 
              :key="preset.id" 
              class="preset-card"
              @click="usePreset(preset)"
            >
              <div class="preset-card-header">
                <div class="preset-icon" :class="{ 'user-preset-icon': preset.isUser }">
                  <i class="material-icons-round">{{ preset.icon || 'bookmark' }}</i>
                </div>
                <div class="preset-name">{{ preset.name }}</div>
                <button 
                  class="delete-preset-btn" 
                  @click.stop="deleteUserPreset(preset.id)"
                  title="删除预设"
                >
                  <i class="material-icons-round">close</i>
                </button>
              </div>
              <div class="preset-preview">{{ preset.content.substring(0, 60) }}{{ preset.content.length > 60 ? '...' : '' }}</div>
            </div>
          </div>
        </div>
        
        <!-- 修复保存预设弹窗定位问题 -->
        <div v-if="showSavePresetDialog" class="save-preset-dialog-overlay">
          <div class="save-preset-dialog">
            <div class="save-preset-header">
              <div class="save-preset-title">保存为预设</div>
              <button class="close-save-dialog" @click="showSavePresetDialog = false">
                <i class="material-icons-round">close</i>
              </button>
            </div>
            <div class="save-preset-content">
              <div class="save-preset-label">预设名称</div>
              <input 
                type="text" 
                v-model="newPresetName" 
                class="save-preset-input" 
                placeholder="为您的预设起一个名字..."
                @keyup.enter="saveUserPreset"
              />
            </div>
            <div class="save-preset-footer">
              <button class="cancel-save-btn" @click="showSavePresetDialog = false">取消</button>
              <button 
                class="confirm-save-btn" 
                @click="saveUserPreset" 
                :disabled="!newPresetName.trim()"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="modal-btn cancel" @click="cancelCustomPrompt">取消</button>
        <button class="modal-btn confirm" @click="saveCustomPrompt" :disabled="!customSystemPrompt.trim()">
          应用
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { onMounted, ref, computed, watch, nextTick, onActivated } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { restoreWindowState } from '@/utils/windowManager';
import ThemeSwitch from '@/components/ui/ThemeSwitch.vue';
import { processAiRequest, streamAiResponse, testApiConnection, clearCache, processAgentRequest, streamAgentRequest } from '@/services/aiService';
import { AI_CONFIG } from '@/services/config/aiConfig';
import { ConversationStorage } from '@/utils/conversationStorage';
import { useUserAvatar } from '@/composables/useUserAvatar';
import { ElectronStore, syncUserAvatar } from '@/services/ElectronStore';
import WorkHabitsCard from '@/components/workhabits/WorkHabitsCard.vue';

export default {
  name: 'AiChatView',
  components: {
    ThemeSwitch,
    WorkHabitsCard
  },
  setup() {
    const router = useRouter();
    const store = useStore();
    
    // 将 sidebarUserName 从 computed 改为 ref
    const sidebarUserName = ref(store.state.user ? store.state.user.name : '用户');
    const sidebarUserEmail = ref(store.state.user ? store.state.user.email : '加载中...');
    
    // 暗色模式状态
    const darkMode = computed({
      get: () => store.state.darkMode,
      set: (value) => store.commit('SET_DARK_MODE', value)
    });
    
    // 初始化用户头像
    const { initUserAvatar } = useUserAvatar();
    initUserAvatar();
    
    // AI聊天相关状态
    const userInput = ref('');
    const selectedMode = ref('schedule');
    const customSystemPrompt = ref(''); // 自定义系统提示词
    const showCustomPromptInput = ref(false); // 是否显示自定义提示词输入框
    const messages = ref([]);
    const loading = ref(false);
    const autoScroll = ref(true);
    const messageEnd = ref(null);
    const resultMessage = ref(null);
    
    // 新增：对话卡片是否处于扩展状态
    const isCardExpanded = ref(false);
    
    // 新增：切换对话卡片的扩展状态
    const toggleCardExpand = () => {
      isCardExpanded.value = !isCardExpanded.value;
    };
    
    // 新增预设管理相关状态
    const promptEditor = ref(null);
    const newPresetName = ref('');
    const showSavePresetDialog = ref(false);
    
    // 定义系统预设，供初始化使用
    const systemPresetsData = [
      { 
        id: 'system1', 
        name: '项目管理专家', 
        content: '你是一位资深项目经理，精通敏捷开发和项目管理方法论，请根据我的描述帮我制定项目计划和解决项目管理中的问题。',
        icon: 'checklist',
        isUser: false
      },
      { 
        id: 'system2', 
        name: '文案创作大师', 
        content: '你是一位文案创作大师，擅长写出引人入胜、打动人心的广告文案和宣传材料。请根据我提供的产品信息，创作吸引目标受众的文案。',
        icon: 'description',
        isUser: false
      },
      { 
        id: 'system3', 
        name: '心理咨询师', 
        content: '你是一位心理咨询师，擅长倾听、共情和提供心理支持。请以专业、温和的方式回应我的困惑，提供可行的建议。',
        icon: 'psychology',
        isUser: false
      },
      { 
        id: 'system4', 
        name: '数据分析专家', 
        content: '你是一位数据分析专家，擅长从数据中提取洞察和发现模式。请帮助我分析数据并提供有价值的建议。',
        icon: 'analytics',
        isUser: false
      }
    ];
    
    // 合并后的预设列表
    const allPresets = ref([...systemPresetsData]);
    
    // 加载用户自定义预设
    const loadUserPresets = () => {
      try {
        const savedPresets = localStorage.getItem('custom-prompts-presets');
        if (savedPresets) {
          const userPresets = JSON.parse(savedPresets).map(preset => ({
            ...preset,
            isUser: true, // 标记为用户预设
            icon: 'bookmark' // 用户预设统一使用bookmark图标
          }));
          
          // 将用户预设添加到合并列表中
          allPresets.value = [...systemPresetsData, ...userPresets];
        }
      } catch (error) {
        console.error('加载自定义预设失败:', error);
      }
    };
    
    // 保存用户自定义预设
    const saveUserPreset = () => {
      if (!newPresetName.value.trim() || !customSystemPrompt.value.trim()) {
        return;
      }
      
      const newPreset = {
        id: 'user' + Date.now(),
        name: newPresetName.value.trim(),
        content: customSystemPrompt.value.trim(),
        createdAt: new Date().toISOString(),
        isUser: true,
        icon: 'bookmark'
      };
      
      // 添加到合并列表
      allPresets.value.push(newPreset);
      
      // 提取用户预设并保存到localStorage
      const userPresetsToSave = allPresets.value
        .filter(preset => preset.isUser)
        .map(({ id, name, content, createdAt }) => ({ id, name, content, createdAt }));
      
      localStorage.setItem('custom-prompts-presets', JSON.stringify(userPresetsToSave));
      
      // 重置状态并关闭对话框
      newPresetName.value = '';
      showSavePresetDialog.value = false;
    };
    
    // 删除用户预设
    const deleteUserPreset = (preset) => {
      presetToDelete.value = preset;
      isPresetDelete.value = true;
      showDeleteConfirm.value = true;
    };
    
    // 使用预设
    const usePreset = (preset) => {
      customSystemPrompt.value = preset.content;
      if (promptEditor.value) {
        promptEditor.value.textContent = preset.content;
      }
    };

    // 对话管理状态
    const currentConversation = ref(null);
    const recentConversations = ref([]);
    
    // AI设置相关状态
    const apiKey = ref('');
    const defaultModel = ref(AI_CONFIG.defaultModel);
    const temperature = ref(AI_CONFIG.defaultTemperature);
    const streamEnabled = ref(AI_CONFIG.streamEnabled);
    const cacheEnabled = ref(AI_CONFIG.cacheEnabled);
    const showApiKey = ref(false);
    const isLoading = ref(false);
    const testResult = ref(null);
    
    // 删除确认相关状态
    const showDeleteConfirm = ref(false);
    const conversationToDelete = ref(null);
    const presetToDelete = ref(null); // 新增：用于保存要删除的预设ID
    const deleteInProgress = ref(false);
    const isClearAll = ref(false);
    const isPresetDelete = ref(false); // 新增：标记是否是删除预设的操作
    
    // 加载近期对话列表
    const loadRecentConversations = async () => {
      const data = await ConversationStorage.getAllConversations();
      recentConversations.value = data.conversations
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5);
    };
    
    // 加载或创建初始对话
    const initializeConversation = async () => {
      let conversation = await ConversationStorage.getCurrentConversation();
      if (!conversation) {
        const allConvs = await ConversationStorage.getAllConversations();
        if (allConvs.conversations.length > 0) {
          conversation = allConvs.conversations.sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0];
          await ConversationStorage.setCurrentConversationId(conversation.id);
        } else {
          // 无对话情况，初始化为空消息数组
          messages.value = [];
          currentConversation.value = null;
          await loadRecentConversations();
          return;
        }
      }
      
      currentConversation.value = conversation;
      messages.value = conversation.messages || [];
      selectedMode.value = conversation.mode || 'schedule';
      
      // 确保消息数组已初始化
      if (!messages.value) {
        messages.value = [];
      }
      
      await loadRecentConversations();
    };

    // 添加pendingMessages集合，用于跟踪正在处理中的消息
    const pendingMessages = ref(new Set());

    onMounted(async () => {
      // 移除不存在的函数调用
      const savedSettings = localStorage.getItem('aiSettings');
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          apiKey.value = settings.apiKey || '';
          defaultModel.value = settings.model || AI_CONFIG.defaultModel;
          temperature.value = settings.temperature || AI_CONFIG.defaultTemperature;
          streamEnabled.value = settings.streamEnabled !== undefined ? settings.streamEnabled : AI_CONFIG.streamEnabled;
          cacheEnabled.value = settings.cacheEnabled !== undefined ? settings.cacheEnabled : AI_CONFIG.cacheEnabled;
          applySettings();
        } catch (error) {
          console.error('加载AI设置失败:', error);
        }
      }
      
      // 加载用户预设
      loadUserPresets();
      
      await initializeConversation();
      
      // 添加调试快捷键
      window.addEventListener('keydown', async (e) => {
        // 按下 Ctrl+Shift+D 触发调试
        if (e.ctrlKey && e.shiftKey && e.key === 'D') {
          console.log('触发调试...');
          await ConversationStorage.debug();
        }
      });
    });
    
    // 修改打开自定义提示词输入框函数
    const openCustomPromptInput = () => {
      showCustomPromptInput.value = true;
      
      // 打开弹窗后自动聚焦编辑器
      nextTick(() => {
        if (promptEditor.value) {
          promptEditor.value.focus();
        }
      });
    };
    
    // 新增：从编辑器更新提示词
    const updateCustomPrompt = (e) => {
      customSystemPrompt.value = e.target.textContent;
    };
    
    // 保存自定义提示词
    const saveCustomPrompt = async () => {
      if (customSystemPrompt.value.trim()) {
        selectedMode.value = 'custom';
        showCustomPromptInput.value = false;
        
        if (currentConversation.value) {
          currentConversation.value.mode = 'custom';
          currentConversation.value.customPrompt = customSystemPrompt.value;
          await ConversationStorage.updateConversation(
            currentConversation.value.id, 
            messages.value, 
            'custom',
            { customPrompt: customSystemPrompt.value }
          );
        }
      } else {
        // 如果没有输入提示词，提示用户
        alert('请输入自定义提示词');
      }
    };
    
    // 取消自定义提示词
    const cancelCustomPrompt = () => {
      showCustomPromptInput.value = false;
      // 如果之前已经选择了自由模式，恢复之前的提示词
      if (selectedMode.value === 'custom' && currentConversation.value && currentConversation.value.customPrompt) {
        customSystemPrompt.value = currentConversation.value.customPrompt;
      }
    };

    // 选择AI决策模式
    const selectMode = async (mode) => {
      selectedMode.value = mode;
      if (currentConversation.value) {
        currentConversation.value.mode = mode;
        await ConversationStorage.updateConversation(
          currentConversation.value.id, 
          messages.value, 
          mode
        );
      }
    };
    
    // 发送消息
    const sendMessage = async () => {
      if (!userInput.value.trim()) return;
      
      const text = userInput.value.trim();
        userInput.value = '';
      
      // 避免正在加载时重复发送
      if (loading.value) {
        console.log('消息正在处理中，请稍候...');
        return;
      }
      
      // 如果当前没有对话，创建一个新对话
      if (!currentConversation.value) {
        await createNewConversation();
      }
      
      // 添加用户消息
      messages.value.push({
        role: 'user',
        content: text,
        timestamp: new Date().toISOString()
      });
      
      // 添加AI正在输入的消息
      const aiMessageIndex = messages.value.length;
      const messageId = `msg-${Date.now()}`; // 添加唯一ID
      messages.value.push({
        id: messageId, // 添加消息ID用于跟踪
        role: 'assistant',
        content: '',
        isTyping: true,
        toolCallInfos: [], // 初始化为空数组
        timestamp: new Date().toISOString()
      });
      
      // 添加到待处理消息集合
      pendingMessages.value.add(messageId);
      
      // 滚动到底部
      await scrollToBottom();
      
      try {
        loading.value = true;
        
        // 构建聊天历史
        const chatHistory = buildChatHistory();
        
        // 当使用推理模型时确保最后一条消息是用户消息
        if (defaultModel.value === 'deepseek-reasoner') {
          // 检查最后一条消息是否为用户消息
          const lastMessage = chatHistory[chatHistory.length - 1];
          if (lastMessage.role !== 'user') {
            // 如果不是，则将聊天历史中的最后一条用户消息移到末尾
            const userMessages = chatHistory.filter(msg => msg.role === 'user');
            if (userMessages.length > 0) {
              // 移除最后一条非用户消息(assistant)
              chatHistory.pop();
            } else {
              console.error('无法发送请求：推理模型需要至少一条用户消息');
              messages.value[aiMessageIndex] = {
                id: messageId, // 保留消息ID
                role: 'assistant',
                content: '错误：推理模型需要至少一条用户消息，请发送一条用户消息后再试。',
                isError: true,
                toolCallInfos: [], // 初始化为空数组
                timestamp: new Date().toISOString()
              };
              loading.value = false;
              return;
            }
          }
        }
        
        // 检查是否使用智能体模式（针对日程、任务和习惯管理等功能）
        const useAgentMode = selectedMode.value === 'schedule' || selectedMode.value === 'decision' || selectedMode.value === 'learning';
        
        if (useAgentMode) {
          // 使用智能体模式
          await handleAgentResponse(chatHistory, aiMessageIndex, messageId);
        } else if (streamEnabled.value) {
          // 使用普通流式响应
          await handleStreamResponse(chatHistory, aiMessageIndex, messageId);
        } else {
          // 使用普通响应
          await handleRegularResponse(chatHistory, aiMessageIndex, messageId);
        }
        
        // 更新对话标题（如果是新对话）
        if (currentConversation.value && !currentConversation.value.title && messages.value.length >= 3) {
          const firstUserMessage = messages.value.find(m => m.role === 'user')?.content || '';
          currentConversation.value.title = firstUserMessage.substring(0, 30) + (firstUserMessage.length > 30 ? '...' : '');
          await ConversationStorage.updateConversationTitle(currentConversation.value.id, currentConversation.value.title);
          await loadRecentConversations();
        }
        
        // 保存对话，避免保存过程中自动添加系统消息
        if (currentConversation.value) {
          await ConversationStorage.updateConversation(
            currentConversation.value.id, 
            messages.value, 
            selectedMode.value
          );
        }
      } catch (error) {
        console.error('发送消息失败:', error);
        // 将正在输入的消息替换为错误消息
        if (aiMessageIndex < messages.value.length) { // 确保索引有效
          messages.value[aiMessageIndex] = {
            id: messageId, // 保留消息ID
            role: 'assistant',
            content: '抱歉，发生了错误: ' + (error.message || '未知错误'),
            isError: true,
            toolCallInfos: [], // 初始化为空数组
            timestamp: new Date().toISOString()
          };
        }
        // 从待处理集合中移除
        pendingMessages.value.delete(messageId);
      } finally {
        loading.value = false;
      }
    };
    
    // 修改智能体响应处理函数
    const handleAgentResponse = async (chatHistory, messageIndex, messageId) => {
      if (streamEnabled.value) {
        // 使用流式智能体处理
        try {
          await streamAgentRequest(chatHistory, (update) => {
            // 根据更新类型处理不同的更新
            if (update.type === 'content') {
              // 更新普通内容
              messages.value[messageIndex].content = update.content;
              messages.value[messageIndex].isTyping = false;
              // 滚动到底部
              if (autoScroll.value) {
                scrollToBottom();
              }
            } else if (update.type === 'tool_call' || update.type === 'function_calling') {
              // 确保toolCallInfos数组已初始化
              if (!messages.value[messageIndex].toolCallInfos) {
                messages.value[messageIndex].toolCallInfos = [];
              }
              
              // 更新为正在调用函数的工具提示
              messages.value[messageIndex].toolCallInfos.push({
                title: '正在分析请求',
                desc: '准备调用相关功能...',
                icon: 'psychology',
                type: 'preparing'
              });
              
              messages.value[messageIndex].isTyping = false;
              // 滚动到底部
              if (autoScroll.value) {
                scrollToBottom();
              }
            } else if (update.type === 'subsequent_tool_call') {
              // 确保toolCallInfos数组已初始化
              if (!messages.value[messageIndex].toolCallInfos) {
                messages.value[messageIndex].toolCallInfos = [];
              }
              
              // 处理后续工具调用的通知
              messages.value[messageIndex].toolCallInfos.push({
                title: '需要多步操作',
                desc: '正在准备调用其他功能来完成任务...',
                icon: 'schema',
                type: 'sequence'
              });
              
              messages.value[messageIndex].isTyping = false;
              // 滚动到底部
              if (autoScroll.value) {
                scrollToBottom();
              }
            } else if (update.type === 'function_executing') {
              // 根据不同功能设置相应图标
              let functionIcon = 'build_circle';
              let functionName = update.function || '未知功能';
              let displayName = functionName;
              
              // 根据功能类型设置图标和友好的显示名称
              if (functionName) {
                if (functionName.includes('habit')) {
                  functionIcon = 'repeat';
                  displayName = '习惯管理工具';
                } else if (functionName.includes('note')) {
                  functionIcon = 'note';
                  displayName = '笔记工具';
                } else if (functionName.includes('task')) {
                  functionIcon = 'task';
                  displayName = '任务工具';
                } else if (functionName.includes('weather')) {
                  functionIcon = 'cloud';
                  displayName = '天气查询工具';
                } else if (functionName.includes('time')) {
                  functionIcon = 'schedule';
                  displayName = '时间工具';
                }
              }
              
              // 确保toolCallInfos数组已初始化
              if (!messages.value[messageIndex].toolCallInfos) {
                messages.value[messageIndex].toolCallInfos = [];
              }
              
              // 创建工具调用状态对象
              const toolCallStatus = {
                title: `调用${displayName}`,
                desc: '正在查询数据，请稍候...',
                icon: functionIcon,
                type: 'executing',
                function: update.function,
                id: Date.now() // 添加唯一ID
              };
              
              // 添加到信息数组
              messages.value[messageIndex].toolCallInfos.push(toolCallStatus);
              
              // 保存函数信息以便后续使用
              messages.value[messageIndex].lastFunction = {
                name: functionName,
                displayName: displayName,
                icon: functionIcon
              };
              
              // 滚动到底部
              if (autoScroll.value) {
                scrollToBottom();
              }
            } else if (update.type === 'function_result' || update.type === 'function_error') {
              // 更新函数执行结果
                const lastFunction = messages.value[messageIndex].lastFunction || {};
              let displayName = lastFunction.displayName || '工具';
              let functionName = update.function || lastFunction.name || '未知功能';
                
                // 根据接收到的函数名确定显示名称
                if (update.function) {
                  // 如果后端提供了函数名，根据函数名设置友好的显示名称
                  if (functionName.includes('habit')) {
                    displayName = '习惯管理工具';
                  } else if (functionName.includes('note')) {
                    displayName = '笔记工具';
                  } else if (functionName.includes('task')) {
                    displayName = '任务工具';
                  } else if (functionName.includes('weather')) {
                    displayName = '天气查询工具';
                  } else if (functionName.includes('time')) {
                    displayName = '时间工具';
                  }
                }
                
              // 确保toolCallInfos数组已初始化
              if (!messages.value[messageIndex].toolCallInfos) {
                messages.value[messageIndex].toolCallInfos = [];
              }
              
              // 创建更新后的工具调用状态
              let updatedToolStatus;
              
              if (update.type === 'function_error') {
                updatedToolStatus = {
                  title: `${displayName}执行失败`,
                  desc: update.error || '发生未知错误',
                  icon: 'error',
                  type: 'error',
                  function: functionName,
                  id: Date.now()
                };
              } else {
                // 成功结果
                updatedToolStatus = {
                  title: `${displayName}调用完成`,
                  desc: '已成功处理请求',
                  icon: 'check_circle',
                  type: 'completed',
                  function: functionName,
                  id: Date.now()
                };
              }
              
              // 添加到信息数组
              messages.value[messageIndex].toolCallInfos.push(updatedToolStatus);
              
              // 如果是成功的函数调用结果，更新内容
              if (update.type === 'function_result') {
                messages.value[messageIndex].content = update.content;
              }
              
              // 滚动到底部
              if (autoScroll.value) {
                scrollToBottom();
              }
            } else if (update.type === 'processing_results' || update.type === 'processing_final_results') {
              // 确保toolCallInfos数组已初始化
              if (!messages.value[messageIndex].toolCallInfos) {
                messages.value[messageIndex].toolCallInfos = [];
              }
              
              const lastFunction = messages.value[messageIndex].lastFunction || {};
              
              // 记录当前接收到的函数名称
              console.log('处理结果阶段接收到的函数名称:', update.function);
              
              // 根据接收到的函数名确定显示名称
              let displayName = lastFunction.displayName || '工具';
              if (update.function) {
                // 如果后端提供了函数名，根据函数名设置友好的显示名称
                const functionName = update.function;
                if (functionName.includes('habit')) {
                  displayName = '习惯管理工具';
                } else if (functionName.includes('note')) {
                  displayName = '笔记工具';
                } else if (functionName.includes('task')) {
                  displayName = '任务工具';
                } else if (functionName.includes('weather')) {
                  displayName = '天气查询工具';
                } else if (functionName.includes('time')) {
                  displayName = '时间工具';
                }
              }
              
              // 处理多工具结果的特殊信息
              let title = `调用${displayName}`;
              let desc = '生成回复内容...';
              
              if (update.type === 'processing_final_results') {
                title = '整合多工具结果';
                desc = '正在分析多个工具的执行结果...';
              }
              
              // 添加到信息数组
              messages.value[messageIndex].toolCallInfos.push({
                title: title,
                desc: desc,
                icon: 'settings', // 使用齿轮图标
                type: 'processing',
                function: update.function || lastFunction.name
              });
              
              // 滚动到底部
              if (autoScroll.value) {
                scrollToBottom();
              }
            } else if (update.type === 'final_content') {
              // 确保toolCallInfos数组已初始化
              if (!messages.value[messageIndex].toolCallInfos) {
                messages.value[messageIndex].toolCallInfos = [];
              }
              
              // 从已有的工具调用中收集所有已使用的工具名称
              const usedToolNames = [];
              const functionNames = new Set();
              
              // 遍历现有工具调用，收集所有已调用的工具名称
              messages.value[messageIndex].toolCallInfos.forEach(tool => {
                if (tool.function && !functionNames.has(tool.function)) {
                  functionNames.add(tool.function);
                  
                  // 根据函数名决定显示名称
                  let displayName = tool.function;
                  if (tool.function.includes('habit')) {
                    displayName = '习惯管理工具';
                  } else if (tool.function.includes('note')) {
                    displayName = '笔记工具';
                  } else if (tool.function.includes('task')) {
                    displayName = '任务工具';
                  } else if (tool.function.includes('weather')) {
                    displayName = '天气查询工具';
                  } else if (tool.function.includes('time')) {
                    displayName = '时间工具';
                  }
                  
                  usedToolNames.push(displayName);
                }
              });
              
              // 生成工具名称显示字符串
              const toolsText = usedToolNames.length > 0 
                ? `调用工具：${usedToolNames.join('、')}` 
                : '生成完成';
              
              // 添加完成状态到信息数组
              messages.value[messageIndex].toolCallInfos.push({
                title: `处理完成`,
                desc: toolsText,
                icon: 'check_circle',
                type: 'completed',
                isFinalResult: true // 标记为最终结果
              });
              
              messages.value[messageIndex].content = update.content;
              messages.value[messageIndex].isTyping = false;
              
              // 滚动到底部
              if (autoScroll.value) {
                scrollToBottom();
              }
            } else if (update.type === 'error') {
              // 处理错误信息
              console.error('收到错误更新:', update.content);
              messages.value[messageIndex] = {
                id: messageId, // 保留消息ID
                role: 'assistant',
                content: update.content,
                isError: true,
                toolCallInfos: [], // 空数组代替null
                timestamp: new Date().toISOString()
              };
              // 滚动到底部
              if (autoScroll.value) {
                scrollToBottom();
              }
            }
          }, {
            temperature: parseFloat(temperature.value)
          });
      } catch (error) {
          console.error('处理智能体流式响应出错:', error);
          messages.value[messageIndex] = {
            id: messageId, // 保留消息ID
            role: 'assistant',
            content: '抱歉，处理您的请求时发生错误: ' + (error.message || '未知错误'),
            isError: true,
            timestamp: new Date().toISOString()
          };
          // 标记消息处理完成
          pendingMessages.value.delete(messageId);
        }
      } else {
        // 使用非流式智能体处理
        try {
          const response = await processAgentRequest(chatHistory, {
            temperature: parseFloat(temperature.value)
          });
          
          // 更新消息内容
          messages.value[messageIndex] = {
            id: messageId, // 保留消息ID
            role: 'assistant',
            content: response.message.content,
            toolCallInfos: [], // 初始化为空数组
            timestamp: new Date().toISOString()
          };
          
          // 滚动到底部
          scrollToBottom();
        } catch (error) {
          console.error('处理智能体响应出错:', error);
          messages.value[messageIndex] = {
            id: messageId, // 保留消息ID
            role: 'assistant',
            content: '抱歉，处理您的请求时发生错误: ' + (error.message || '未知错误'),
            isError: true,
            timestamp: new Date().toISOString()
          };
          // 标记消息处理完成
          pendingMessages.value.delete(messageId);
        }
      }
    };
    
    // 修改流式响应处理函数
    const handleStreamResponse = async (chatHistory, messageIndex, messageId) => {
      try {
        await streamAiResponse({
          apiKey: apiKey.value,
          model: defaultModel.value,
          messages: chatHistory,
          temperature: parseFloat(temperature.value),
          onMessage: (content) => {
            // 更新消息内容
            messages.value[messageIndex].content = content;
            messages.value[messageIndex].isTyping = false;
            // 滚动到底部
            if (autoScroll.value) {
              scrollToBottom();
            }
          },
          onThinking: (content) => {
            // 显示思维链
            if (content && content.trim()) {
              messages.value[messageIndex].reasoning_content = content;
            }
          },
          onComplete: (response) => {
            console.log('流式响应完成');
            // 确保消息不再显示"正在输入"状态
            messages.value[messageIndex].isTyping = false;
            // 标记消息处理完成
            pendingMessages.value.delete(messageId);
          },
          onError: (error) => {
            console.error('流式响应错误:', error);
            // 更新消息为错误提示
            messages.value[messageIndex] = {
              id: messageId, // 保留消息ID
              role: 'assistant',
              content: '抱歉，发生了错误: ' + (error.message || '未知错误'),
              isError: true,
              timestamp: new Date().toISOString()
            };
            // 标记消息处理完成
            pendingMessages.value.delete(messageId);
          }
        });
      } catch (error) {
        console.error('处理流式响应出错:', error);
        messages.value[messageIndex] = {
          id: messageId, // 保留消息ID
          role: 'assistant',
          content: '抱歉，发生了错误: ' + (error.message || '未知错误'),
          isError: true,
          timestamp: new Date().toISOString()
        };
        // 标记消息处理完成
        pendingMessages.value.delete(messageId);
      }
    };
    
    // 修改常规响应处理函数
    const handleRegularResponse = async (chatHistory, messageIndex, messageId) => {
      try {
        const response = await processAiRequest({
          apiKey: apiKey.value,
          model: defaultModel.value,
          messages: chatHistory,
          temperature: parseFloat(temperature.value),
          cacheEnabled: cacheEnabled.value
        });
        
        // 更新消息内容
        messages.value[messageIndex] = {
          id: messageId, // 保留消息ID
          role: 'assistant',
          content: response.message,
          toolCallInfos: [], // 初始化为空数组
          timestamp: new Date().toISOString()
        };
        
        // 添加思维链（如果有）
        if (response.thinking && response.thinking.trim()) {
          messages.value[messageIndex].reasoning_content = response.thinking;
          messages.value[messageIndex].showReasoning = false;
        }
        
        // 滚动到底部
        scrollToBottom();
      } catch (error) {
        console.error('处理常规响应出错:', error);
        messages.value[messageIndex] = {
          id: messageId, // 保留消息ID
          role: 'assistant',
          content: '抱歉，发生了错误: ' + (error.message || '未知错误'),
          isError: true,
          toolCallInfos: [], // 初始化为空数组
          timestamp: new Date().toISOString()
        };
      } finally {
        // 标记消息处理完成
        pendingMessages.value.delete(messageId);
      }
    };
    
    // 构建聊天历史
    const buildChatHistory = () => {
      const history = [];
      
      // 只在非推理模型或首次对话时添加系统消息
      const userMessages = messages.value.filter(m => m.role === 'user');
      const isFirstMessage = userMessages.length <= 1;
      
      if ((defaultModel.value !== 'deepseek-reasoner' || isFirstMessage) && 
          selectedMode.value) {
        const systemMessage = getActionFromMode(selectedMode.value);
        if (systemMessage) {
          history.push({ role: 'system', content: systemMessage });
        }
      }
      
      // 添加历史消息，对推理模型确保用户-助手交替
      const conversationMessages = messages.value
        .filter(m => m.role !== 'system')
        .slice(-10);
        
      // 对于推理模型且非首次对话，确保严格的用户-助手交替
      if (defaultModel.value === 'deepseek-reasoner' && !isFirstMessage) {
        // 从最后一条消息开始，确保交替顺序，移除不符合交替模式的消息
        const alternatingMessages = [];
        let expectedRole = 'user'; // 最后一条应该是用户消息
        
        for (let i = conversationMessages.length - 1; i >= 0; i--) {
          const msg = conversationMessages[i];
          if (msg.role === expectedRole) {
            // 创建消息的干净副本，移除reasoning_content字段
            const cleanMsg = {
              role: msg.role,
              content: msg.content
            };
            alternatingMessages.unshift(cleanMsg);
            expectedRole = expectedRole === 'user' ? 'assistant' : 'user';
          }
        }
        
        history.push(...alternatingMessages);
      } else {
        // 创建干净的消息副本，移除reasoning_content字段
        const cleanMessages = conversationMessages.map(msg => ({
          role: msg.role,
          content: msg.content
        }));
        history.push(...cleanMessages);
      }
      
      // 确保推理模型最后一条消息是用户消息
      if (defaultModel.value === 'deepseek-reasoner' && history.length > 0) {
        const lastMessage = history[history.length - 1];
        if (lastMessage.role !== 'user') {
          console.warn('推理模型要求最后一条消息必须是用户消息，但当前最后一条消息不是。这可能导致请求失败。');
        }
      }
      
      return history;
    };
    
    // 根据模式获取系统消息
    const getActionFromMode = (mode) => {
      const weatherCapability = `\n5. 可以查询当前用户所在城市的天气信息（无需用户指定城市）`;
      
      // 多工具组合提示
      const multiToolCapability = `\n\n重要提示：当遇到需要多个工具组合才能完成的复杂任务时，你应该依次调用多个工具。例如：
1. 获取当前时间 + 添加日程 = 可以创建以当前时间为基准的日程安排
2. 查询天气 + 添加任务 = 可以根据天气情况创建合适的任务
3. 查询笔记 + 创建任务 = 可以基于笔记内容创建相关任务

你有能力通过多个工具调用链式完成复杂任务，无需一次性解决所有问题。在处理复杂请求时，先思考需要哪些信息和工具，然后按顺序调用必要的工具。`;
      
      switch (mode) {
        case 'schedule':
          return `你是一位专业的日程管理智能助手，可以通过自然语言对话来帮助用户管理任务、日程和习惯。
你具有以下能力：
1. 可以查看用户的任务列表和日程安排
2. 能够添加新的任务和日程安排
3. 可以检查和更新习惯完成情况
4. 可以提供时间管理和任务优先级建议
5. 可以查询当前用户所在城市的天气信息（无需用户指定城市）
6. 你还可以获取用户当前设置的工作习惯（如工作时间、精力高峰、专注偏好等）来提供更个性化的日程安排和建议。

当用户请求与任务、日程或习惯相关的服务时，你应该通过调用相应的功能来帮助他们，而不仅仅是提供建议。
如果用户询问天气，请直接调用get_weather函数获取用户当前城市的天气，无需询问用户所在城市。${multiToolCapability}`;

        case 'decision':
          return `你是一位决策分析智能助手，擅长帮助用户分析复杂决策的利弊，考虑多种因素和潜在影响。
你具有以下能力：
1. 可以查看用户的习惯和任务数据，作为决策参考
2. 能够创建新的备忘录来记录决策过程
3. 可以基于用户的时间安排提供建议
4. 能够以客观、系统的方式提供分析
5. 可以查询当前用户所在城市的天气信息（无需用户指定城市）
6. 你还可以获取用户当前设置的工作习惯（如工作时间、精力高峰、专注偏好等）以便更好地理解用户的工作模式，从而提供更相关的决策支持。

请根据用户的具体需求，通过调用相应功能来提供实际帮助，而不仅是提供纯文本建议。
如果用户询问天气，请直接调用get_weather函数获取用户当前城市的天气，无需询问用户所在城市。${multiToolCapability}`;

        case 'learning':
          return `你是一位专业的学习顾问智能助手，擅长制定学习计划、提供有效的学习方法和知识整理技巧。
你具有以下能力：
1. 可以创建学习相关的任务和日程安排
2. 能够添加学习笔记和知识点记录
3. 可以设置学习习惯追踪
4. 可以根据用户的时间和日程提供学习建议
5. 可以查询当前用户所在城市的天气信息（无需用户指定城市）
6. 你还可以获取用户当前设置的工作习惯（如工作时间、精力高峰、专注偏好等），以便结合用户的作息和偏好来制定更科学有效的学习计划。

请根据用户的学习目标和情况，通过调用相应功能提供实际帮助，如创建学习计划、记录笔记等。
如果用户询问天气，请直接调用get_weather函数获取用户当前城市的天气，无需询问用户所在城市。${multiToolCapability}`;

        case 'creativity':
          return `你是一位创意教练智能助手，擅长激发灵感、拓展思维和提出创新的想法。
你具有以下能力：
1. 可以记录创意和灵感到笔记中
2. 能够创建创意相关的任务和计划
3. 可以设置创意习惯追踪
4. 能够帮助用户突破思维限制，探索新的可能性
5. 可以查询当前用户所在城市的天气信息（无需用户指定城市）
6. 你还可以获取用户当前设置的工作习惯（如工作时间、精力高峰、专注偏好等），以便在你激发创意时考虑到用户的日常作息。

请帮助用户激发创意并将想法转化为可行的方案，通过调用相应功能来提供实际帮助。
如果用户询问天气，请直接调用get_weather函数获取用户当前城市的天气，无需询问用户所在城市。${multiToolCapability}`;

        case 'custom':
          // 直接返回用户设置的系统提示词，不添加任何额外内容
          return customSystemPrompt.value || '';
          
        default:
          return `我是一位AI助手，将根据你的需求提供帮助。我可以管理你的任务、日程、习惯和笔记，请告诉我你需要什么帮助。
我可以查询当前用户所在城市的天气信息，当你询问天气时，我会直接调用get_weather函数获取你当前城市的天气，无需你指定城市。
我还可以获取你的工作习惯设置（如工作时间、精力高峰、专注偏好等），以便更好地理解你的工作模式并提供更个性化的辅助。${multiToolCapability}`;
      }
    };
    
    // 处理快速提示
    const handleQuickPrompt = (promptText) => {
      userInput.value = promptText;
      sendMessage();
    };
    
    // 切换思维链显示
    const toggleReasoning = (index) => {
      if (messages.value[index].reasoning_content) {
        messages.value[index].showReasoning = !messages.value[index].showReasoning;
      }
    };
    
    // 滚动到底部
    const scrollToBottom = async () => {
      await nextTick();
      if (messageEnd.value) {
        const chatMessagesContainer = messageEnd.value.closest('.chat-messages');
        if (chatMessagesContainer) {
          chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
        } else {
          // 如果找不到聊天容器，退回到原来的行为（但这种情况不应该发生）
        messageEnd.value.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };
    
    // 保存AI设置
    const saveSettings = () => {
      const settings = {
        apiKey: apiKey.value,
        model: defaultModel.value,
        temperature: temperature.value,
        streamEnabled: streamEnabled.value,
        cacheEnabled: cacheEnabled.value
      };
      
      localStorage.setItem('aiSettings', JSON.stringify(settings));
      applySettings();
      
      // 显示成功消息
      testResult.value = {
        success: true,
        message: '设置已保存'
      };
      
      // 3秒后清除消息
      setTimeout(() => {
        testResult.value = null;
      }, 3000);
    };
    
    // 应用设置
    const applySettings = () => {
      // 将设置应用到AI_CONFIG
      AI_CONFIG.defaultModel = defaultModel.value;
      AI_CONFIG.defaultTemperature = temperature.value;
      AI_CONFIG.streamEnabled = streamEnabled.value;
      AI_CONFIG.cacheEnabled = cacheEnabled.value;
      
      // 可以在这里添加其他设置应用逻辑
      console.log('应用设置:', {
        model: defaultModel.value,
        temperature: temperature.value,
        streamEnabled: streamEnabled.value,
        cacheEnabled: cacheEnabled.value
      });
    };
    
    // 测试API连接
    const testConnection = async () => {
      if (!apiKey.value) {
        testResult.value = {
          success: false,
          message: '请输入API密钥'
        };
        return;
      }
      
      isLoading.value = true;
      testResult.value = null;
      
      try {
        const isConnected = await testApiConnection(apiKey.value, defaultModel.value);
        
        if (isConnected) {
          testResult.value = {
            success: true,
            message: 'API连接成功'
          };
        } else {
          throw new Error('连接测试失败');
        }
      } catch (error) {
        console.error('测试连接失败:', error);
        testResult.value = {
          success: false,
          message: '连接失败: ' + (error.message || '未知错误')
        };
      } finally {
        isLoading.value = false;
        
        // 3秒后清除测试结果
        setTimeout(() => {
          if (testResult.value && testResult.value.success) {
            testResult.value = null;
          }
        }, 3000);
      }
    };
    
    // 创建新对话
    const createNewConversation = async (event = null, initialMessage = null) => {
      try {
        // 如果传入了事件对象，阻止事件传播
        if (event) {
          console.log('阻止事件传播');
          event.stopPropagation();
          event.preventDefault();
        }
        
        console.log('开始创建新对话...');
        
        // 创建新对话
        const newConversation = await ConversationStorage.createConversation(
          '新对话',  // 明确传入标题
          selectedMode.value
        );
        
        console.log('新对话创建成功:', newConversation.id);
        
        // 设置当前对话
        currentConversation.value = newConversation;
        
        // 初始化消息数组为空
        messages.value = [];
        
        // 如果有初始消息，直接发送
        if (initialMessage) {
          userInput.value = initialMessage;
          await nextTick();
          await sendMessage();
        }
        
        // 更新近期对话列表
        await loadRecentConversations();
        
        console.log('创建新对话完成');
      } catch (error) {
        console.error('创建新对话失败:', error);
      }
    };
    
    // 加载对话
    const loadConversation = async (conversationId) => {
      try {
        // 获取对话
        const conversation = await ConversationStorage.getConversation(conversationId);
        if (!conversation) {
          console.error('未找到对话:', conversationId);
          return;
        }
        
        // 设置当前对话
        currentConversation.value = conversation;
        
        // 加载消息
        messages.value = conversation.messages || [];
        
        // 确保消息数组已初始化
        if (!Array.isArray(messages.value)) {
          messages.value = [];
        }
        
        // 设置模式
        selectedMode.value = conversation.mode || 'default';
        
        // 如果是自定义模式，设置自定义提示词
        if (conversation.mode === 'custom' && conversation.customPrompt) {
          customSystemPrompt.value = conversation.customPrompt;
        }
        
        // 设置为当前对话
        await ConversationStorage.setCurrentConversationId(conversationId);
        
        // 滚动到底部
        await nextTick();
        scrollToBottom();
      } catch (error) {
        console.error('加载对话失败:', error);
      }
    };
    
    // 确认删除对话
    const confirmDeleteConversation = (conversationId, event) => {
      // 阻止冒泡
      if (event) {
        event.stopPropagation();
      }
      
      conversationToDelete.value = conversationId;
      isClearAll.value = false;
      showDeleteConfirm.value = true;
    };
    
    // 确认清空所有对话
    const confirmClearAllConversations = () => {
      conversationToDelete.value = null;
      isClearAll.value = true;
      showDeleteConfirm.value = true;
    };
    
    // 确认删除
    const confirmDelete = async () => {
      deleteInProgress.value = true;
      
      try {
        if (isPresetDelete.value && presetToDelete.value) {
          // 从列表中删除预设
          allPresets.value = allPresets.value.filter(preset => preset.id !== presetToDelete.value);
          
          // 提取用户预设并更新localStorage
          const userPresetsToSave = allPresets.value
            .filter(preset => preset.isUser)
            .map(({ id, name, content, createdAt }) => ({ id, name, content, createdAt }));
          
          localStorage.setItem('custom-prompts-presets', JSON.stringify(userPresetsToSave));
          
          // 重置预设删除相关状态
          presetToDelete.value = null;
          isPresetDelete.value = false;
        } else if (isClearAll.value) {
          // 清空所有对话
          await ConversationStorage.clearAllConversations();
          currentConversation.value = null;
          messages.value = [];
        } else if (conversationToDelete.value) {
          // 删除指定对话
          await ConversationStorage.deleteConversation(conversationToDelete.value);
          
          // 如果删除的是当前对话，加载最新对话或创建新对话
          if (currentConversation.value && currentConversation.value.id === conversationToDelete.value) {
            const allConvs = await ConversationStorage.getAllConversations();
            if (allConvs.conversations.length > 0) {
              const latestConv = allConvs.conversations.sort((a,b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0];
              await loadConversation(latestConv.id);
            } else {
              currentConversation.value = null;
              messages.value = [];
            }
          }
        }
        
        // 更新近期对话列表
        if (!isPresetDelete.value) {
          await loadRecentConversations();
        }
      } catch (error) {
        console.error('删除操作失败:', error);
      } finally {
        // 关闭确认对话框
        showDeleteConfirm.value = false;
        deleteInProgress.value = false;
        conversationToDelete.value = null;
        presetToDelete.value = null;
        isPresetDelete.value = false;
        isClearAll.value = false;
      }
    };
    
    // 取消删除
    const cancelDelete = () => {
      showDeleteConfirm.value = false;
      deleteInProgress.value = false;
      conversationToDelete.value = null;
      presetToDelete.value = null;
      isPresetDelete.value = false;
      isClearAll.value = false;
    };
    
    // 格式化日期显示
    const formatDateForDisplay = (dateString) => {
      const date = new Date(dateString);
      const now = new Date();
      const isToday = date.toDateString() === now.toDateString();
      
      if (isToday) {
        return `今天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
      } else {
        return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
      }
    };
    
    // 格式化标题显示
    const formatTitleDisplay = (title) => {
      if (!title) return '新对话';
      return title.length > 18 ? title.substring(0, 18) + '...' : title;
    };
    
    // 退出登录
    const logout = () => {
      // 清除本地存储中的登录状态
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('userInfo');
      // 导航到登录页
      router.push('/login');
    };
    
    // 过滤重复的工具调用提示
    const filterDuplicateToolCalls = (toolCalls) => {
      if (!toolCalls || !Array.isArray(toolCalls)) return [];
      
      // 检查是否有最终结果提示
      const hasFinalResult = toolCalls.some(call => call.isFinalResult === true);
      
      // 如果有最终结果，则只显示最终结果
      if (hasFinalResult) {
        return toolCalls.filter(call => call.isFinalResult === true);
      }
      
      const functionStates = new Map(); // 用于跟踪每个函数的最终状态
      const typeSet = new Set(); // 用于跟踪特殊类型提示
      const orderedFunctions = []; // 用于维护函数调用的顺序
      const uniqueToolCalls = []; // 最终结果数组
      
      // 第一次遍历，查找每个函数的最终状态（优先级：错误 > 完成 > 执行中 > 其他）
      // 同时记录函数出现的顺序（只记录第一次出现的顺序）
      for (const call of toolCalls) {
        if (call.function) {
          // 记录函数的调用顺序（仅保留第一次出现时的位置）
          if (!orderedFunctions.includes(call.function)) {
            orderedFunctions.push(call.function);
          }
          
          const currentState = functionStates.get(call.function);
          // 如果是错误或完成状态，或者该函数尚未记录任何状态，则更新
          if (call.type === 'error') {
            // 错误状态优先级最高
            functionStates.set(call.function, call);
          } else if (call.type === 'completed' && (!currentState || currentState.type !== 'error')) {
            // 完成状态次之，但不覆盖错误状态
            functionStates.set(call.function, call);
          } else if (call.type === 'executing' && (!currentState || (currentState.type !== 'error' && currentState.type !== 'completed'))) {
            // 执行中状态再次之，不覆盖错误和完成状态
            functionStates.set(call.function, call);
          } else if (!currentState) {
            // 其他状态，仅在该函数尚未记录任何状态时更新
            functionStates.set(call.function, call);
          }
        }
      }
      
      // 处理没有明确功能名称的特殊状态（按倒序添加，保持最新的状态在最上面）
      for (let i = toolCalls.length - 1; i >= 0; i--) {
        const call = toolCalls[i];
        
        // 跳过分析请求的中间状态，只保留最新的
        if (call.type === 'preparing' && i < toolCalls.length - 1) {
          continue;
        }
        
        // 对于没有明确功能名称的特殊类型，每种类型只保留一个
        if (!call.function && call.type) {
          if (['preparing', 'sequence', 'processing', 'completed'].includes(call.type) && typeSet.has(call.type)) {
            continue;
          }
          typeSet.add(call.type);
          uniqueToolCalls.push(call); // 改为push，保持原始顺序
        }
      }
      
      // 按照函数调用的原始顺序添加最终状态
      for (const functionName of orderedFunctions) {
        const finalState = functionStates.get(functionName);
        if (finalState) {
          uniqueToolCalls.push(finalState); // 改为push，保持原始顺序
        }
      }
      
      return uniqueToolCalls;
    };
    
    // 添加检查待处理消息函数
    function checkPendingMessages() {
      // 检查是否有处于加载状态但实际已完成的消息
      messages.value.forEach(message => {
        if (message.isTyping && message.id && !pendingMessages.value.has(message.id)) {
          // 此消息显示为加载中，但实际已完成，更新其状态
          message.isTyping = false;
        }
        
        // 检查工具调用状态
        if (message.toolCallInfos && message.toolCallInfos.length > 0 && 
            message.id && !pendingMessages.value.has(message.id)) {
          // 添加完成指示器，表示处理已结束
          const hasCompletionIndicator = message.toolCallInfos.some(
            info => info.type === 'completed' && info.isFinalResult
          );
          
          if (!hasCompletionIndicator) {
            message.toolCallInfos.push({
              title: `处理完成`,
              desc: `所有工具调用已完成`,
              icon: 'check_circle',
              type: 'completed',
              isFinalResult: true
            });
          }
        }
      });
    }
    
    // 添加从存储刷新对话的函数
    async function refreshConversationFromStorage() {
      if (currentConversation.value?.id) {
        const storedConversation = await ConversationStorage.getConversation(currentConversation.value.id);
        if (storedConversation && storedConversation.messages) {
          // 智能合并消息，保留处理中的状态
          mergeMessages(storedConversation.messages);
        }
      }
    }
    
    // 智能合并消息函数
    function mergeMessages(storedMessages) {
      if (!storedMessages || !Array.isArray(storedMessages)) return;
      
      // 先检查是否需要替换整个消息集合
      // 如果没有待处理消息且存储的消息数量与当前消息相同，直接使用存储的消息
      if (pendingMessages.value.size === 0 && storedMessages.length === messages.value.length) {
        // 检查是否所有消息内容都相同，只要有一条消息内容不同就需要进行差异合并
        const allSameContent = messages.value.every((msg, index) => {
          const storedMsg = storedMessages[index];
          return msg.content === storedMsg.content && msg.role === storedMsg.role;
        });
        
        if (allSameContent) {
          console.log('所有消息内容一致，无需合并');
          return; // 提前返回，避免不必要的合并操作
        }
      }
      
      // 创建当前消息ID到索引的映射
      const currentMessageMap = new Map();
      // 创建一个内容映射，用于检测重复消息
      const contentMap = new Map();
      
      // 构建ID映射和内容映射
      messages.value.forEach((msg, index) => {
        if (msg.id) currentMessageMap.set(msg.id, index);
        
        // 使用内容和角色创建唯一标识，用于检测重复
        const contentKey = `${msg.role}:${msg.content}`;
        contentMap.set(contentKey, true);
      });
      
      // 检查存储的消息是否有任何更新
      storedMessages.forEach(storedMsg => {
        if (storedMsg.id && currentMessageMap.has(storedMsg.id)) {
          // 更新已存在的消息，但保留处理状态
          const index = currentMessageMap.get(storedMsg.id);
          const currentMsg = messages.value[index];
          
          // 如果消息不再处于处理中状态，则更新它
          if (!pendingMessages.value.has(storedMsg.id)) {
            // 保留UI相关字段，更新内容
            messages.value[index] = {
              ...storedMsg,
              isTyping: false,
              toolCallInfos: currentMsg.toolCallInfos || storedMsg.toolCallInfos
            };
          }
        } else if (!storedMsg.id) {
          // 检查这个没有ID的消息是否是重复内容
          const contentKey = `${storedMsg.role}:${storedMsg.content}`;
          if (!contentMap.has(contentKey)) {
            // 不是重复内容，为其添加ID并加入消息列表
            storedMsg.id = `legacy-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
            messages.value.push(storedMsg);
            // 添加到内容映射，防止后续重复添加
            contentMap.set(contentKey, true);
          } else {
            console.log('检测到重复消息，跳过添加', contentKey);
          }
        }
      });
    }
    
    // 组件被重新激活时执行
    onActivated(() => {
      console.log('AiChat组件被重新激活, 更新用户名和邮箱');
      // 在 onActivated 中更新用户名
      sidebarUserName.value = store.state.user ? store.state.user.name : '用户';
      // 在 onActivated 中更新用户邮箱
      sidebarUserEmail.value = store.state.user ? store.state.user.email : '邮箱未设置';
      
      // 新增：同步最新用户头像
      const latestAvatar = ElectronStore.get('userAvatar');
      if (latestAvatar) {
        syncUserAvatar(latestAvatar);
      }
      
      checkPendingMessages();
      refreshConversationFromStorage();
      initUserAvatar();
    });
    
    // 输入框点击处理函数
    const handleInputClick = (event) => {
      // 阻止事件传播
      event.stopPropagation();
      
      // 如果卡片未扩展，则触发扩展
      if (!isCardExpanded.value) {
        toggleCardExpand();
      }
    };
    
    return {
      userInput,
      selectedMode,
      selectMode,
      customSystemPrompt,
      showCustomPromptInput,
      openCustomPromptInput,
      saveCustomPrompt,
      cancelCustomPrompt,
      updateCustomPrompt,
      sendMessage,
      darkMode,
      logout,
      messages,
      loading,
      handleQuickPrompt,
      messageEnd,
      apiKey,
      defaultModel,
      temperature,
      streamEnabled,
      cacheEnabled,
      showApiKey,
      isLoading,
      testResult,
      saveSettings,
      testConnection,
      resultMessage,
      toggleReasoning,
      recentConversations,
      currentConversation,
      createNewConversation,
      loadConversation,
      confirmDeleteConversation,
      confirmClearAllConversations,
      showDeleteConfirm,
      confirmDelete,
      cancelDelete,
      deleteInProgress,
      isClearAll,
      formatDateForDisplay,
      formatTitleDisplay,
      // 预设管理相关状态和方法
      promptEditor,
      allPresets,
      showSavePresetDialog,
      newPresetName,
      saveUserPreset,
      deleteUserPreset,
      usePreset,
      // 新增：卡片扩展相关
      isCardExpanded,
      toggleCardExpand,
      // 其他现有方法...
      useExamplePrompt: usePreset, // 兼容旧的方法名
      applySettings,
      getActionFromMode,
      handleRegularResponse,
      handleStreamResponse,
      buildChatHistory,
      scrollToBottom,
      filterDuplicateToolCalls,
      pendingMessages,
      checkPendingMessages,
      refreshConversationFromStorage,
      mergeMessages,
      handleInputClick,
      sidebarUserName,
      sidebarUserEmail,
    };
  }
};
</script>

<style>
/* 导入Material Icons字体 */
@import url('https://fonts.googleapis.com/icon?family=Material+Icons+Round');

/* AI辅助决策页面特有样式 */
.card-tall {
  grid-row: span 2;
}

/* 添加卡片网格布局样式 */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 14px;
  margin-top: 16px;
  transition: all 0.3s ease;
  width: 100%;
  margin-left: 0;
  margin-right: 0;
}

/* 添加卡片基础样式 */
.card {
  background-color: var(--card-bg-color);
  border-radius: 14px;
  padding: 14px;
  box-shadow: none;
  transition: all 0.4s ease;
  animation: fadeIn 0.5s ease forwards;
  opacity: 0;
  height: calc(46.3vh);
  display: flex;
  flex-direction: column;
  grid-column: span 2;
  overflow: hidden;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(88, 76, 228, 0.1);
}

.card-large {
  grid-column: span 4;
}

/* 卡片扩展样式 */
.card-expanded {
  position: relative;
  z-index: 500;
  grid-column: span 6 !important;
  height: calc(71vh) !important; /* 调整高度，考虑页面顶部区域 */
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15) !important;
  transform: translateY(0) !important; /* 确保不会有向上位移 */
}

/* 当有卡片扩展时，隐藏其他卡片 */
.card-expanded ~ .card {
  display: none;
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding-right: 10px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message {
  display: flex;
  gap: 12px;
  max-width: 100%;
}

.message.ai {
  align-self: flex-start;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #584CE4;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

.message-content {
  flex: 1;
}

.message-bubble {
  padding: 14px;
  border-radius: 12px;
  background-color: rgba(88, 76, 228, 0.08);
  border-top-left-radius: 4px;
  font-size: 14px;
  user-select: text; /* 允许用户选择文本 */
  display: inline-block; /* 将气泡改为内联块，使其宽度适应内容 */
  word-wrap: break-word; /* 确保长单词也能换行 */
  white-space: pre-wrap; /* 保留文本中的换行和空格 */
}

.message-bubble p {
  margin: 0 0 8px 0;
}

.message-bubble p:last-child {
  margin-bottom: 0;
}

.quick-prompts {
  border-radius: 12px;
  background-color: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(230, 230, 230, 0.7);
  padding: 14px;
  margin-top: 10px;
}

.quick-prompt-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 10px;
  color: var(--text-color);
}

.quick-prompt-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quick-prompt-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  border-radius: 8px;
  background-color: rgba(88, 76, 228, 0.05);
  cursor: pointer;
  transition: all 0.2s ease;
}

.quick-prompt-item:hover {
  background-color: rgba(88, 76, 228, 0.1);
  transform: translateY(-2px);
}

.quick-prompt-item i {
  font-size: 16px;
  color: #584CE4;
}

.quick-prompt-item span {
  font-size: 13px;
}

.chat-input-container {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.chat-tools {
  display: flex;
  gap: 6px;
}

.tool-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background-color: rgba(88, 76, 228, 0.08);
  color: #584CE4;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tool-btn:hover {
  background-color: rgba(88, 76, 228, 0.15);
}

.tool-btn i {
  font-size: 18px;
}

.chat-input {
  flex: 1;
  background-color: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(230, 230, 230, 0.7);
  border-radius: 20px;
  padding: 8px 16px;
}

.chat-input textarea {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  resize: none;
  font-family: inherit;
  font-size: 14px;
}

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #584CE4;
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.send-btn:hover {
  background-color: #4a40c4;
  transform: scale(1.05);
}

.send-btn:disabled {
  background-color: rgba(88, 76, 228, 0.5);
  cursor: not-allowed;
  transform: none;
}

.send-btn i {
  font-size: 18px;
}

/* AI模式卡片样式 */
.ai-modes {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ai-mode-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  background-color: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(230, 230, 230, 0.7);
  cursor: pointer;
  transition: all 0.2s ease;
}

.ai-mode-item:hover {
  background-color: rgba(255, 255, 255, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.ai-mode-item.active {
  background-color: rgba(88, 76, 228, 0.08);
  border: 1px solid rgba(88, 76, 228, 0.3);
}

.ai-mode-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.ai-mode-icon i {
  font-size: 20px;
}

.ai-mode-info {
  flex: 1;
}

.ai-mode-name {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 2px;
}

.ai-mode-desc {
  font-size: 12px;
  color: var(--text-secondary);
}

/* 洞察与建议卡片样式 */
.insights-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.insight-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  background-color: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(230, 230, 230, 0.7);
  transition: all 0.2s ease;
}

.insight-item:hover {
  background-color: rgba(255, 255, 255, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.insight-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.insight-icon i {
  font-size: 18px;
}

.insight-content {
  flex: 1;
}

.insight-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 4px;
}

.insight-text {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.5;
}

/* 最近分析记录卡片样式 */
.analysis-history {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.analysis-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  background-color: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(230, 230, 230, 0.7);
  cursor: pointer;
  transition: all 0.2s ease;
}

.analysis-item:hover {
  background-color: rgba(255, 255, 255, 0.8);
  transform: translateX(2px);
}

.analysis-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.analysis-icon i {
  font-size: 18px;
}

.analysis-content {
  flex: 1;
}

.analysis-title {
  font-weight: 500;
  font-size: 13px;
}

.analysis-time {
  font-size: 11px;
  color: var(--text-secondary);
}

.analysis-action {
  color: var(--text-secondary);
  font-size: 16px;
}

/* 数据连接卡片样式 */
.data-sources {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 添加 fadeIn 动画定义 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 添加卡片动画延迟 */
.dashboard-grid .card:nth-child(1) { animation-delay: 0.1s; }
.dashboard-grid .card:nth-child(2) { animation-delay: 0.2s; }
.dashboard-grid .card:nth-child(3) { animation-delay: 0.3s; }
.dashboard-grid .card:nth-child(4) { animation-delay: 0.4s; }
.dashboard-grid .card:nth-child(5) { animation-delay: 0.5s; }
.dashboard-grid .card:nth-child(6) { animation-delay: 0.6s; }

.data-source-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  background-color: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(230, 230, 230, 0.7);
  cursor: pointer;
  transition: all 0.2s ease;
}

.data-source-item:hover {
  background-color: rgba(255, 255, 255, 0.8);
}

.data-source-item.active {
  border-color: rgba(78, 205, 196, 0.3);
}

.data-source-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: rgba(88, 76, 228, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #584CE4;
}

.data-source-item.active .data-source-icon {
  background-color: rgba(78, 205, 196, 0.1);
  color: #4ECDC4;
}

.data-source-icon i {
  font-size: 18px;
}

.data-source-info {
  flex: 1;
}

.data-source-name {
  font-weight: 500;
  font-size: 13px;
}

.data-source-status {
  font-size: 11px;
  color: var(--text-secondary);
}

.data-source-item.active .data-source-status {
  color: #4ECDC4;
}

/* 添加打字机效果样式 */
.typing-indicator {
  display: inline-flex;
  align-items: center;
}

.typing-indicator .dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--text-secondary);
  margin: 0 2px;
  animation: typing 1.4s infinite both;
}

.typing-indicator .dot:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator .dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.6;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

/* 错误消息样式 */
.message.error .message-bubble {
  background-color: rgba(255, 107, 107, 0.1);
  color: #e63946;
  border: 1px solid rgba(255, 107, 107, 0.3);
}

.message.system .message-avatar {
  background-color: #f7c844;
}

/* 点击式快速提示项样式 */
.quick-prompt-item {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.quick-prompt-item:hover {
  transform: translateY(-2px);
  background-color: rgba(88, 76, 228, 0.08);
}

/* 添加AI设置卡片样式 */
.ai-settings-modern {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 5px;
}

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  transition: all 0.2s ease;
}

.settings-section:hover {
  background-color: rgba(255, 255, 255, 0.7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-weight: 600;
  font-size: 14px;
  color: var(--text-color);
}

.section-icon {
  font-size: 18px;
  color: var(--primary-color);
  opacity: 0.9;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.api-key-field {
  display: flex;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.8);
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
}

.api-key-field:focus-within {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.15);
}

.api-key-field input {
  flex: 1;
  padding: 10px 12px;
  border: none;
  font-size: 13px;
  background-color: transparent;
  outline: none;
}

.visibility-toggle {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  transition: all 0.2s ease;
}

.visibility-toggle:hover {
  color: var(--primary-color);
}

.visibility-toggle i {
  font-size: 18px;
}

.link-button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background-color: rgba(88, 76, 228, 0.08);
  color: var(--primary-color);
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s ease;
}

.link-button:hover {
  background-color: rgba(88, 76, 228, 0.15);
  transform: translateY(-1px);
}

.link-button i {
  font-size: 14px;
}

.model-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.model-dropdown {
  position: relative;
}

.dropdown-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-color);
  margin-bottom: 5px;
}

.custom-select {
  position: relative;
  background-color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.2s ease;
}

.custom-select:hover {
  border-color: rgba(88, 76, 228, 0.3);
}

.custom-select select {
  width: 100%;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background: transparent;
  border: none;
  outline: none;
  padding: 10px 30px 10px 12px;
  font-size: 13px;
  color: var(--text-color);
  cursor: pointer;
}

.dropdown-icon {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  color: var(--text-secondary);
  transition: transform 0.2s ease;
}

.custom-select:hover .dropdown-icon {
  color: var(--primary-color);
}

.temperature-slider {
  width: 100%;
}

.slider-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.slider-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-color);
}

.slider-value {
  font-size: 12px;
  font-weight: 600;
  color: var(--primary-color);
  padding: 3px 8px;
  background-color: rgba(88, 76, 228, 0.1);
  border-radius: 12px;
}

.slider-container {
  position: relative;
  padding: 8px 0;
}

.slider-container input[type="range"] {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  background: linear-gradient(to right, var(--primary-color), #4ECDC4);
  border-radius: 2px;
  outline: none;
}

.slider-container input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: white;
  border: 2px solid var(--primary-color);
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.slider-container input[type="range"]::-webkit-slider-thumb:hover {
  transform: scale(1.1);
  box-shadow: 0 2px 8px rgba(88, 76, 228, 0.2);
}

.slider-container input[type="range"]::-webkit-slider-thumb:active {
  transform: scale(1.2);
  box-shadow: 0 4px 16px rgba(88, 76, 228, 0.3);
}

.range-ticks {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-secondary);
  margin-top: 8px;
  padding: 0 7px;
}

.tick {
  position: relative;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background-color: var(--text-secondary);
  opacity: 0.5;
}

.tick::after {
  content: attr(data-label);
  position: absolute;
  top: 6px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  white-space: nowrap;
  color: var(--text-secondary);
}

.toggle-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toggle-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
}

.toggle-info {
  flex: 1;
}

.toggle-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-color);
  margin-bottom: 2px;
}

.toggle-desc {
  font-size: 11px;
  color: var(--text-secondary);
}

.modern-toggle {
  position: relative;
  width: 40px;
  height: 22px;
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
}

.modern-toggle.active {
  background-color: var(--primary-color);
}

.toggle-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  background-color: white;
  border-radius: 50%;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}

.modern-toggle.active .toggle-thumb {
  transform: translateX(18px);
}

.modern-toggle:hover .toggle-thumb {
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.actions-container {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 5px;
}

.action-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 10px;
  border: none;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.action-button i {
  font-size: 16px;
}

.action-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

.primary {
  background-color: var(--primary-color);
  color: white;
}

.primary:hover {
  background-color: var(--primary-light);
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(88, 76, 228, 0.2);
}

.primary:active {
  transform: translateY(1px);
  box-shadow: 0 2px 5px rgba(88, 76, 228, 0.1);
}

.secondary {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.secondary:hover {
  background-color: rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.07);
}

.secondary:active {
  transform: translateY(1px);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.03);
}

.result-message {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  margin-top: 5px;
  animation: slideUp 0.3s ease-out;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.result-message i {
  font-size: 16px;
}

.result-message.success {
  background-color: rgba(76, 175, 80, 0.1);
  color: #4CAF50;
  border-left: none;
}

.result-message.error {
  background-color: rgba(255, 82, 82, 0.1);
  color: #FF5252;
  border-left: none;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 思维链样式 */
.reasoning-content {
  margin-bottom: 10px;
}

.reasoning-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background-color: rgba(88, 76, 228, 0.05);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 13px;
  color: var(--primary-color);
}

.reasoning-header:hover {
  background-color: rgba(88, 76, 228, 0.1);
}

.reasoning-header i {
  font-size: 16px;
}

.toggle-icon {
  margin-left: auto;
  transition: transform 0.3s ease;
}

.toggle-icon.expanded {
  transform: rotate(180deg);
}

.reasoning-bubble {
  background-color: rgba(88, 76, 228, 0.03);
  border-left: 3px solid rgba(88, 76, 228, 0.3);
  padding: 12px 16px;
  margin-top: 8px;
  border-radius: 0 8px 8px 0;
  font-size: 13px;
  color: var(--text-secondary);
  overflow-x: auto;
  white-space: pre-wrap;
  font-family: 'Consolas', monospace;
}

.reasoning-bubble p {
  margin: 0 0 8px 0;
  line-height: 1.5;
}

.reasoning-bubble p:last-child {
  margin-bottom: 0;
}

.delete-confirm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease-out;
}

.delete-confirm-dialog {
  background-color: var(--card-bg-color);
  border-radius: 12px;
  padding: 24px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  animation: scaleIn 0.2s ease-out;
}

.delete-confirm-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.delete-confirm-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
}

.delete-confirm-content {
  margin-bottom: 24px;
  color: var(--text-secondary);
  font-size: 14px;
}

.delete-confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.delete-confirm-btn {
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.delete-confirm-btn.cancel {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.delete-confirm-btn.cancel:hover {
  background-color: rgba(0, 0, 0, 0.1);
}

.delete-confirm-btn.confirm {
  background-color: #FF5252;
  color: white;
}

.delete-confirm-btn.confirm:hover {
  background-color: #FF4242;
  transform: translateY(-1px);
}

.delete-confirm-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
}

.loading-icon {
  font-size: 16px;
  animation: spin 1.5s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

/* 修改空白对话区域样式 */
.empty-chat-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 240px;
  margin: 20px 0;
  text-align: center;
  color: var(--text-secondary);
  background-color: rgba(255, 255, 255, 0.5);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px dashed rgba(88, 76, 228, 0.2);
}

/* 添加黑夜模式适配 */
.dark-mode .empty-chat-state {
  background-color: rgba(42, 42, 42, 0.7);
  border: 1px dashed rgba(80, 80, 80, 0.4);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.empty-chat-state i {
  color: rgba(88, 76, 228, 0.5);
}

/* 修改黑夜模式下图标颜色 */
.dark-mode .empty-chat-state i {
  color: rgba(150, 150, 150, 0.5);
}

.empty-chat-state p {
  margin: 10px 0;
  font-size: 14px;
}

.empty-chat-state .sub-text {
  font-size: 12px;
  color: var(--text-secondary-alpha);
  max-width: 300px;
  margin-bottom: 20px;
}

.quick-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  margin-top: 10px;
}

.quick-suggestion {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background-color: rgba(88, 76, 228, 0.08);
  border-radius: 20px;
  font-size: 12px;
  color: var(--text-color);
  cursor: pointer;
  transition: all 0.2s ease;
}

.quick-suggestion:hover {
  background-color: rgba(88, 76, 228, 0.15);
  transform: translateY(-2px);
}

.quick-suggestion i {
  font-size: 14px;
  color: #584CE4;
}

.empty-history {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  padding: 24px;
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.5));
  border-radius: 12px;
  border: 1px dashed rgba(88, 76, 228, 0.15);
}

.empty-history i {
  font-size: 42px;
  color: rgba(88, 76, 228, 0.4);
  margin-bottom: 12px;
}

.empty-history .empty-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-color);
  margin: 0 0 6px 0;
}

.empty-history .empty-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 16px 0;
}

.empty-history .empty-action {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: rgba(88, 76, 228, 0.08);
  border-radius: 20px;
  padding: 8px 16px;
  font-size: 13px;
  color: #584CE4;
  cursor: pointer;
  transition: all 0.2s ease;
}

.empty-history .empty-action:hover {
  background-color: rgba(88, 76, 228, 0.15);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.empty-history .empty-action i {
  font-size: 16px;
  color: #584CE4;
  margin: 0;
}

.mini-button {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 6px;
  border: none;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  height: 24px;
  outline: none;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.mini-button.primary {
  background-color: rgba(88, 76, 228, 0.15);
  color: #584CE4;
}

.mini-button.primary:hover {
  background-color: rgba(88, 76, 228, 0.25);
  transform: translateY(-1px);
}

.mini-button.danger {
  background-color: rgba(255, 82, 82, 0.15);
  color: #FF5252;
}

.mini-button.danger:hover {
  background-color: rgba(255, 82, 82, 0.25);
  transform: translateY(-1px);
}

.mini-button i {
  font-size: 14px;
}

/* 对话状态指示器样式 */
.conversation-status {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: rgba(0, 0, 0, 0.05);
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  color: var(--text-secondary);
  margin: 0 auto;
  height: 24px;
  max-width: 200px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.conversation-status span {
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #FFA726;
  transition: background-color 0.3s ease;
}

.status-indicator.active {
  background-color: #4CAF50;
}

/* 自定义提示词输入框样式 */
.custom-prompt-container {
  margin-top: 10px;
  background-color: rgba(255, 255, 255, 0.7);
  border-radius: 10px;
  padding: 12px;
  border: 1px solid rgba(230, 230, 230, 0.7);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  animation: slideDown 0.3s ease;
}

.custom-prompt-input {
  width: 100%;
  border: 1px solid rgba(88, 76, 228, 0.2);
  border-radius: 8px;
  padding: 10px;
  font-size: 13px;
  resize: vertical;
  background-color: rgba(255, 255, 255, 0.9);
  outline: none;
  transition: all 0.2s ease;
}

.custom-prompt-input:focus {
  border-color: rgba(88, 76, 228, 0.5);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.1);
}

.custom-prompt-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}

.custom-prompt-btn {
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.custom-prompt-btn.cancel {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.custom-prompt-btn.cancel:hover {
  background-color: rgba(0, 0, 0, 0.1);
}

.custom-prompt-btn.save {
  background-color: #584CE4;
  color: white;
}

.custom-prompt-btn.save:hover {
  background-color: #4a40c4;
  transform: translateY(-1px);
}

@keyframes slideDown {
  from { 
    opacity: 0;
    transform: translateY(-10px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
}

/* 模态弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  animation: fadeIn 0.2s ease;
  backdrop-filter: blur(4px);
}

.modal-container {
  width: 600px;
  max-width: 90vw;
  background-color: var(--card-bg-color);
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  animation: modalSlideIn 0.3s ease;
  overflow: hidden;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  background-color: rgba(88, 76, 228, 0.03);
}

.modal-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.modal-title i {
  font-size: 18px;
  color: #584CE4;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-title span {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-color);
}

.modal-close {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.modal-close:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.modal-close .close-icon {
  font-size: 18px;
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.modal-close:hover .close-icon {
  transform: rotate(90deg);
}

.modal-content {
  padding: 20px;
  overflow-y: auto;
  max-height: 60vh;
}

.prompt-input-container {
  margin-bottom: 16px;
}

.prompt-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-color);
}

.prompt-tip {
  font-weight: normal;
  color: var(--text-secondary);
  margin-left: 6px;
  font-size: 12px;
}

.prompt-editor {
  min-height: 120px;
  max-height: 240px;
  border-radius: 10px;
  padding: 14px 16px;
  font-size: 14px;
  line-height: 1.6;
  background-color: rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(88, 76, 228, 0.2);
  color: var(--text-color);
  overflow-y: auto;
  transition: all 0.2s ease;
  box-shadow: 0 2px 6px rgba(88, 76, 228, 0.05);
}

body.dark-mode .prompt-editor {
  background-color: rgba(30, 30, 40, 0.6);
  border-color: rgba(88, 76, 228, 0.3);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.prompt-editor:focus {
  outline: none;
  border-color: rgba(88, 76, 228, 0.5);
  background-color: rgba(255, 255, 255, 0.95);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.1);
}

body.dark-mode .prompt-editor:focus {
  background-color: rgba(40, 40, 50, 0.95);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.2);
}

.prompt-editor:empty:before {
  content: attr(placeholder);
  color: var(--text-secondary);
  opacity: 0.5;
}

.prompt-examples {
  background-color: rgba(88, 76, 228, 0.03);
  border-radius: 10px;
  padding: 12px;
}

body.dark-mode .prompt-examples {
  background-color: rgba(88, 76, 228, 0.08);
}

.example-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  font-size: 13px;
  color: #584CE4;
}

.example-title i {
  font-size: 15px;
}

.example-items {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.example-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(88, 76, 228, 0.15);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
  color: var(--text-color);
  cursor: pointer;
  transition: all 0.2s ease;
}

body.dark-mode .example-item {
  background-color: rgba(40, 40, 50, 0.6);
  border-color: rgba(88, 76, 228, 0.25);
}

.example-item:hover {
  background-color: rgba(88, 76, 228, 0.1);
  border-color: rgba(88, 76, 228, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(88, 76, 228, 0.1);
}

body.dark-mode .example-item:hover {
  background-color: rgba(88, 76, 228, 0.2);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.example-item i {
  font-size: 16px;
  color: #584CE4;
}

.modal-footer {
  padding: 12px 16px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  background-color: rgba(88, 76, 228, 0.02);
}

body.dark-mode .modal-footer {
  border-top-color: rgba(255, 255, 255, 0.06);
  background-color: rgba(88, 76, 228, 0.05);
}

.modal-btn {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-btn.cancel {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

body.dark-mode .modal-btn.cancel {
  background-color: rgba(255, 255, 255, 0.1);
}

.modal-btn.cancel:hover {
  background-color: rgba(0, 0, 0, 0.1);
}

body.dark-mode .modal-btn.cancel:hover {
  background-color: rgba(255, 255, 255, 0.15);
}

.modal-btn.confirm {
  background-color: #584CE4;
  color: white;
}

.modal-btn.confirm:hover {
  background-color: #4a40c4;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(88, 76, 228, 0.2);
}

.modal-btn.confirm:disabled {
  background-color: rgba(88, 76, 228, 0.5);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* 适配"AI服务设置"和"近期分析记录"卡片的暗黑模式 */
.ai-settings-modern .settings-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background-color: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(230, 230, 230, 0.7);
  border-radius: 10px;
  padding: 12px;
  transition: all 0.2s ease;
}

.ai-settings-modern .settings-section:hover {
  background-color: rgba(255, 255, 255, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.dark-mode .ai-settings-modern .settings-section {
  background-color: rgba(42, 42, 42, 0.9);
  border: 1px solid rgba(60, 60, 60, 0.7);
  box-shadow: none;
}

.dark-mode .ai-settings-modern .settings-section:hover {
  background-color: rgba(48, 48, 48, 0.95);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

/* 为AI决策模式卡片添加暗黑模式样式 */
.dark-mode .ai-mode-item {
  background-color: rgba(42, 42, 42, 0.9);
  border: 1px solid rgba(60, 60, 60, 0.7);
}

.dark-mode .ai-mode-item:hover {
  background-color: rgba(48, 48, 48, 0.95);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.dark-mode .ai-mode-item.active {
  background-color: rgba(88, 76, 228, 0.15);
  border: 1px solid rgba(88, 76, 228, 0.4);
}

/* 统一数据连接卡片的样式 */
.data-source-item {
  background-color: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(230, 230, 230, 0.7);
  transition: all 0.2s ease;
}

.data-source-item:hover {
  background-color: rgba(255, 255, 255, 0.8);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.dark-mode .data-source-item {
  background-color: rgba(42, 42, 42, 0.9);
  border: 1px solid rgba(60, 60, 60, 0.7);
}

.dark-mode .data-source-item:hover {
  background-color: rgba(48, 48, 48, 0.95);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.dark-mode .data-source-item.active {
  background-color: rgba(78, 205, 196, 0.15);
  border: 1px solid rgba(78, 205, 196, 0.4);
}

/* 修正所有暗黑模式选择器 */
.dark-mode .api-key-field {
  background-color: rgba(42, 42, 42, 0.9);
  border-color: rgba(60, 60, 60, 0.7);
}

.dark-mode .api-key-field:focus-within {
  border-color: rgba(88, 76, 228, 0.5);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.2);
}

.dark-mode .api-key-field input {
  color: var(--text-color);
}

.dark-mode .custom-select {
  background-color: rgba(42, 42, 42, 0.9);
  border-color: rgba(60, 60, 60, 0.7);
}

.dark-mode .custom-select:hover {
  border-color: rgba(88, 76, 228, 0.5);
}

.dark-mode .slider-container input[type="range"] {
  background: linear-gradient(to right, var(--primary-color), #4ECDC4);
}

.dark-mode .slider-container input[type="range"]::-webkit-slider-thumb {
  background-color: #333;
  border-color: var(--primary-color);
}

.dark-mode .toggle-option {
  color: var(--text-color);
}

/* 修正近期分析记录暗黑模式选择器 */
.dark-mode .analysis-item {
  background-color: rgba(42, 42, 42, 0.9);
  border: 1px solid rgba(60, 60, 60, 0.7);
}

.dark-mode .analysis-item:hover {
  background-color: rgba(48, 48, 48, 0.95);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.dark-mode .analysis-item.active {
  background-color: rgba(88, 76, 228, 0.15);
  border: 1px solid rgba(88, 76, 228, 0.4);
}

.dark-mode .analysis-icon {
  background-color: rgba(88, 76, 228, 0.15);
}

.dark-mode .empty-history {
  background: linear-gradient(to bottom, rgba(36, 36, 36, 0.5), rgba(42, 42, 42, 0.9));
  border: 1px dashed rgba(88, 76, 228, 0.2);
}

.dark-mode .empty-history .empty-action {
  background-color: rgba(88, 76, 228, 0.15);
  color: #8b80e9;
}

.dark-mode .empty-history .empty-action:hover {
  background-color: rgba(88, 76, 228, 0.25);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* 修正其他暗黑模式选择器 */
.dark-mode .prompt-editor {
  background-color: rgba(42, 42, 42, 0.9);
  border-color: rgba(60, 60, 60, 0.7);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.dark-mode .prompt-editor:focus {
  background-color: rgba(48, 48, 48, 0.95);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.2);
}

.dark-mode .prompt-examples {
  background-color: rgba(50, 50, 50, 0.5);
}

.dark-mode .example-item {
  background-color: rgba(42, 42, 42, 0.9);
  border-color: rgba(60, 60, 60, 0.7);
}

.dark-mode .example-item:hover {
  background-color: rgba(48, 48, 48, 0.95);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.dark-mode .modal-footer {
  border-top-color: rgba(60, 60, 60, 0.7);
  background-color: rgba(36, 36, 36, 0.5);
}

.dark-mode .modal-btn.cancel {
  background-color: rgba(60, 60, 60, 0.7);
}

.dark-mode .modal-btn.cancel:hover {
  background-color: rgba(70, 70, 70, 0.9);
}

.dark-mode .modal-header {
  background-color: rgba(36, 36, 36, 0.5);
  border-bottom: 1px solid rgba(60, 60, 60, 0.7);
}

.dark-mode .empty-history {
  background: linear-gradient(to bottom, rgba(36, 36, 36, 0.5), rgba(42, 42, 42, 0.9));
  border: 1px dashed rgba(60, 60, 60, 0.7);
}

.dark-mode .empty-history i {
  color: rgba(88, 76, 228, 0.5);
}

.dark-mode .empty-history .empty-title {
  color: var(--text-color);
}

.dark-mode .empty-history .empty-desc {
  color: var(--text-secondary);
}

/* 空历史对话样式 */
.empty-history {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  padding: 24px;
  background: linear-gradient(to bottom, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.5));
  border-radius: 12px;
  border: 1px dashed rgba(88, 76, 228, 0.15);
}

.empty-history i {
  font-size: 42px;
  color: rgba(88, 76, 228, 0.4);
  margin-bottom: 12px;
}

.empty-history .empty-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-color);
  margin: 0 0 6px 0;
}

.empty-history .empty-desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 16px 0;
}

.empty-history .empty-action {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: rgba(88, 76, 228, 0.08);
  border-radius: 20px;
  padding: 8px 16px;
  font-size: 13px;
  color: #584CE4;
  cursor: pointer;
  transition: all 0.2s ease;
}

.empty-history .empty-action:hover {
  background-color: rgba(88, 76, 228, 0.15);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.empty-history .empty-action i {
  font-size: 16px;
  color: #584CE4;
  margin: 0;
}

/* 暗黑模式空历史对话样式 */
.dark-mode .empty-history {
  background: linear-gradient(to bottom, rgba(36, 36, 36, 0.5), rgba(42, 42, 42, 0.9));
  border: 1px dashed rgba(60, 60, 60, 0.7);
}

.dark-mode .empty-history i {
  color: rgba(180, 180, 180, 0.6);
}

.dark-mode .empty-history .empty-title {
  color: var(--text-color);
}

.dark-mode .empty-history .empty-desc {
  color: var(--text-secondary);
}

.dark-mode .empty-history .empty-action {
  background-color: rgba(88, 76, 228, 0.15);
  color: #8b80e9;
}

.dark-mode .empty-history .empty-action:hover {
  background-color: rgba(88, 76, 228, 0.25);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.dark-mode .empty-history .empty-action i {
  color: #8b80e9;
}

/* 预设管理样式 */
.prompt-presets {
  margin-top: 20px;
  border-radius: 10px;
  background-color: rgba(245, 245, 250, 0.5);
  overflow: hidden;
}

.dark-mode .prompt-presets {
  background-color: rgba(45, 45, 45, 0.5);
}

.presets-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 14px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.dark-mode .presets-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.presets-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
}

.presets-title i {
  font-size: 18px;
  color: #584CE4;
}

.save-preset-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: #584CE4;
  cursor: pointer;
  transition: all 0.2s ease;
}

.save-preset-btn:hover {
  background: rgba(88, 76, 228, 0.1);
  transform: scale(1.05);
}

.save-preset-btn:disabled {
  color: var(--text-secondary);
  opacity: 0.5;
  cursor: not-allowed;
}

.save-preset-btn i {
  font-size: 22px;
}

.tabs {
  display: flex;
  gap: 16px;
}

.tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab.active {
  background-color: rgba(88, 76, 228, 0.1);
  color: #584CE4;
}

.dark-mode .tab.active {
  background-color: rgba(88, 76, 228, 0.2);
}

.tab i {
  font-size: 16px;
}

.presets-list {
  max-height: 300px;
  overflow-y: auto;
  padding: 12px;
}

.preset-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(230, 230, 230, 0.7);
  overflow: hidden;
  transition: all 0.2s ease;
}

.dark-mode .preset-item {
  background-color: rgba(42, 42, 42, 0.9);
  border: 1px solid rgba(60, 60, 60, 0.7);
}

.preset-item:hover {
  background-color: rgba(255, 255, 255, 0.9);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
}

.dark-mode .preset-item:hover {
  background-color: rgba(48, 48, 48, 0.95);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.preset-content {
  display: flex;
  align-items: center;
  padding: 12px;
  cursor: pointer;
  flex: 1;
}

.preset-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background-color: rgba(88, 76, 228, 0.1);
  margin-right: 12px;
}

.preset-icon i {
  font-size: 18px;
  color: #584CE4;
}

.user-preset-icon {
  background-color: rgba(78, 205, 196, 0.1);
}

.user-preset-icon i {
  color: #4ECDC4;
}

.preset-info {
  flex: 1;
  min-width: 0;
}

.preset-name {
  font-weight: 500;
  font-size: 14px;
  color: var(--text-color);
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.preset-preview {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.delete-preset-btn {
  width: 20px;
  height: 20px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(230, 230, 230, 0.5);
  border: none;
  color: rgba(100, 100, 100, 0.7);
  cursor: pointer;
  transition: all 0.2s ease;
  opacity: 0;
  border-radius: 4px;
  position: absolute;
  right: -2px;
  top: -2px;
  font-size: 10px;
}

.preset-card:hover .delete-preset-btn {
  opacity: 0.8;
}

.delete-preset-btn:hover {
  color: #FF5252;
  opacity: 1 !important;
  background-color: rgba(255, 255, 255, 0.95);
}

.delete-preset-btn i {
  font-size: 14px;
}

.dark-mode .delete-preset-btn {
  background-color: rgba(70, 70, 70, 0.7);
  color: rgba(200, 200, 200, 0.7);
}

.dark-mode .delete-preset-btn:hover {
  background-color: rgba(60, 60, 60, 0.95);
  color: #FF7373;
}

.empty-presets {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 0;
  text-align: center;
}

.empty-presets i {
  font-size: 48px;
  color: rgba(150, 150, 150, 0.3);
  margin-bottom: 12px;
}

.dark-mode .empty-presets i {
  color: rgba(120, 120, 120, 0.3);
}

.empty-text {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-color);
  margin-bottom: 8px;
}

.empty-tip {
  font-size: 13px;
  color: var(--text-secondary);
}

/* 保存预设弹窗样式 */
.save-preset-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  animation: fadeIn 0.2s ease;
}

.save-preset-dialog {
  width: 350px;
  background-color: var(--card-bg-color);
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  z-index: 1100;
  animation: scaleIn 0.2s ease-out;
  position: relative;
}

.dark-mode .save-preset-dialog {
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
}

/* 预设标题栏样式 */
.presets-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
}

.presets-title i {
  font-size: 16px;
  color: #584CE4;
}

.save-preset-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.dark-mode .save-preset-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.save-preset-title {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-color);
}

.close-save-dialog {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.close-save-dialog:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.dark-mode .close-save-dialog:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.close-save-dialog i {
  font-size: 18px;
}

.save-preset-content {
  padding: 16px;
}

.save-preset-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-color);
  margin-bottom: 8px;
}

.save-preset-input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  font-size: 14px;
  background-color: rgba(255, 255, 255, 0.8);
  color: var(--text-color);
  transition: all 0.2s ease;
}

.dark-mode .save-preset-input {
  background-color: rgba(42, 42, 42, 0.9);
  border: 1px solid rgba(60, 60, 60, 0.7);
}

.save-preset-input:focus {
  outline: none;
  border-color: #584CE4;
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.2);
}

.save-preset-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.dark-mode .save-preset-footer {
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.cancel-save-btn {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dark-mode .cancel-save-btn {
  background-color: rgba(60, 60, 60, 0.7);
}

.cancel-save-btn:hover {
  background-color: rgba(0, 0, 0, 0.1);
}

.dark-mode .cancel-save-btn:hover {
  background-color: rgba(70, 70, 70, 0.9);
}

.confirm-save-btn {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  background-color: #584CE4;
  color: white;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.confirm-save-btn:hover {
  background-color: #4a40c4;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(88, 76, 228, 0.2);
}

.confirm-save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

/* 预设网格布局 */
.presets-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 10px;
  max-height: 320px;
  overflow-y: auto;
}

.preset-card {
  background-color: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(230, 230, 230, 0.7);
  border-radius: 8px;
  padding: 10px;
  transition: all 0.2s ease;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  height: 90px;
  overflow: hidden;
  position: relative;
}

.dark-mode .preset-card {
  background-color: rgba(40, 40, 50, 0.5);
  border: 1px solid rgba(60, 60, 70, 0.7);
}

.preset-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-color: rgba(88, 76, 228, 0.3);
}

.dark-mode .preset-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  border-color: rgba(88, 76, 228, 0.5);
}

.preset-card-header {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
  position: relative;
}

.preset-icon {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background-color: rgba(88, 76, 228, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8px;
  flex-shrink: 0;
}

.dark-mode .preset-icon {
  background-color: rgba(88, 76, 228, 0.2);
}

.preset-icon i {
  font-size: 16px;
  color: #584CE4;
}

.user-preset-icon {
  background-color: rgba(78, 205, 196, 0.1);
}

.user-preset-icon i {
  color: #4ECDC4;
}

.dark-mode .user-preset-icon {
  background-color: rgba(78, 205, 196, 0.2);
}

.preset-name {
  font-weight: 500;
  font-size: 13px;
  color: var(--text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  max-width: calc(100% - 60px);
}

.delete-preset-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
  opacity: 0;
  border-radius: 50%;
  position: absolute;
  right: -5px;
  top: -5px;
}

.preset-card:hover .delete-preset-btn {
  opacity: 0.7;
}

.delete-preset-btn:hover {
  color: #FF5252;
  opacity: 1 !important;
  background-color: rgba(255, 255, 255, 0.9);
}

.dark-mode .delete-preset-btn:hover {
  background-color: rgba(40, 40, 50, 0.9);
}

.preset-preview {
  font-size: 12px;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.4;
}

/* 修复空白预设样式适配新布局 */
.empty-presets {
  grid-column: span 3;
  padding: 30px 0;
}

/* 输入框内的保存预设按钮 */
.prompt-input-container {
  margin-bottom: 16px;
  position: relative;
}

.save-as-preset-btn {
  position: absolute;
  right: 12px;
  bottom: 12px;
  padding: 8px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  background-color: rgba(88, 76, 228, 0.1);
  color: #584CE4;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: none;
  z-index: 5;
}

.prompt-editor:focus + .save-as-preset-btn, 
.save-as-preset-btn:hover {
  background-color: rgba(88, 76, 228, 0.15);
  transform: none;
  box-shadow: none;
}

.save-as-preset-btn:active {
  transform: none;
  background-color: rgba(88, 76, 228, 0.2);
  box-shadow: none;
}

.save-as-preset-btn:disabled {
  background-color: rgba(200, 200, 200, 0.2);
  color: rgba(150, 150, 150, 0.6);
  cursor: not-allowed;
  box-shadow: none;
}

.dark-mode .save-as-preset-btn {
  background-color: rgba(70, 70, 70, 0.4);
  color: #d0d0d0;
  box-shadow: none;
}

.dark-mode .save-as-preset-btn:hover,
.dark-mode .prompt-editor:focus + .save-as-preset-btn {
  background-color: rgba(80, 80, 80, 0.5);
  box-shadow: none;
}

.dark-mode .save-as-preset-btn:disabled {
  background-color: rgba(60, 60, 60, 0.2);
  color: rgba(120, 120, 120, 0.5);
}

/* 修复暗黑模式下预设卡片颜色 */
.dark-mode .preset-card {
  background-color: rgba(50, 50, 50, 0.5);
  border: 1px solid rgba(70, 70, 70, 0.7);
}

.dark-mode .preset-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  border-color: rgba(100, 100, 100, 0.7);
}

.dark-mode .preset-icon {
  background-color: rgba(70, 70, 70, 0.6);
}

.dark-mode .preset-icon i {
  color: #d0d0d0;
}

.dark-mode .user-preset-icon {
  background-color: rgba(60, 60, 60, 0.6);
}

.dark-mode .user-preset-icon i {
  color: #a0a0a0;
}

.back-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 8px;
  border-radius: 50%;
  margin-left: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.dark-mode .back-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.back-btn i {
  font-size: 18px;
}

/* 工具调用提示样式 */
.tool-call-indicator {
  display: inline-flex;
  align-items: center;
  background: rgba(88, 76, 228, 0.1);
  border-radius: 12px;
  padding: 8px 12px;
  margin-top: 5px;
  margin-bottom: 0; /* 移除底部间距，由容器的gap控制 */
  width: fit-content; /* 改为适应内容宽度 */
  align-self: flex-start; /* 确保左对齐 */
  box-shadow: none; /* 移除阴影效果 */
  border: 1px solid rgba(88, 76, 228, 0.15);
  transition: all 0.2s ease;
}

/* 添加黑夜模式下的工具调用提示基础样式 */
.dark-mode .tool-call-indicator {
  background: rgba(70, 70, 70, 0.2);
  border: 1px solid rgba(90, 90, 90, 0.4);
}

.tool-call-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(88, 76, 228, 0.15);
  margin-right: 10px;
  color: #584CE4;
}

/* 添加黑夜模式下的图标样式 */
.dark-mode .tool-call-icon {
  background: rgba(90, 90, 90, 0.4);
  color: #b0b0b0;
}

.tool-call-content {
  display: flex;
  flex-direction: column;
}

.tool-call-title {
  font-weight: 600;
  font-size: 13px;
  color: #333;
  margin-bottom: 2px;
}

/* 添加黑夜模式下的标题样式 */
.dark-mode .tool-call-title {
  color: #e0e0e0;
}

.tool-call-desc {
  font-size: 12px;
  color: #666;
}

/* 添加黑夜模式下的描述样式 */
.dark-mode .tool-call-desc {
  color: #aaa;
}

/* 不同状态的工具调用提示样式 - 错误状态 */
.tool-call-indicator[data-type="error"] {
  background: rgba(255, 76, 76, 0.1);
  border-color: rgba(255, 76, 76, 0.2);
}

.tool-call-indicator[data-type="error"] .tool-call-icon {
  background: rgba(255, 76, 76, 0.15);
  color: #ff4c4c;
}

/* 黑夜模式下的错误状态样式 */
.dark-mode .tool-call-indicator[data-type="error"] {
  background: rgba(255, 76, 76, 0.15);
  border-color: rgba(255, 76, 76, 0.3);
}

.dark-mode .tool-call-indicator[data-type="error"] .tool-call-icon {
  background: rgba(255, 76, 76, 0.2);
  color: #ff6e6e;
}

/* 多工具调用的序列样式 */
.tool-call-indicator[data-type="sequence"] {
  background: rgba(255, 152, 0, 0.1);
  border-color: rgba(255, 152, 0, 0.2);
}

.tool-call-indicator[data-type="sequence"] .tool-call-icon {
  background: rgba(255, 152, 0, 0.15);
  color: #ff9800;
}

/* 黑夜模式下的序列状态样式 */
.dark-mode .tool-call-indicator[data-type="sequence"] {
  background: rgba(255, 152, 0, 0.15);
  border-color: rgba(255, 152, 0, 0.3);
}

.dark-mode .tool-call-indicator[data-type="sequence"] .tool-call-icon {
  background: rgba(255, 152, 0, 0.2);
  color: #ffb74d;
}

/* 完成状态的工具调用提示样式 */
.tool-call-indicator[data-type="completed"] {
  background: rgba(76, 175, 80, 0.1);
  border-color: rgba(76, 175, 80, 0.2);
}

.tool-call-indicator[data-type="completed"] .tool-call-icon {
  background: rgba(76, 175, 80, 0.15);
  color: #4CAF50;
}

/* 黑夜模式下的完成状态样式 */
.dark-mode .tool-call-indicator[data-type="completed"] {
  background: rgba(76, 175, 80, 0.15);
  border-color: rgba(76, 175, 80, 0.3);
}

.dark-mode .tool-call-indicator[data-type="completed"] .tool-call-icon {
  background: rgba(76, 175, 80, 0.2);
  color: #66bb6a;
}

/* 处理中状态的样式 */
.dark-mode .tool-call-indicator[data-type="processing"] {
  background: rgba(70, 70, 70, 0.25);
  border-color: rgba(90, 90, 90, 0.5);
}

.dark-mode .tool-call-indicator[data-type="processing"] .tool-call-icon {
  background: rgba(70, 70, 70, 0.4);
  color: #b0b0b0;
}

.tool-calls-history {
  margin-top: 10px;
  border-radius: 10px;
  background-color: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(230, 230, 230, 0.7);
  padding: 10px;
  transition: all 0.2s ease;
}

.dark-mode .tool-calls-history {
  background-color: rgba(42, 42, 42, 0.7);
  border: 1px solid rgba(60, 60, 60, 0.7);
}

.tool-calls-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background-color: rgba(88, 76, 228, 0.05);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 13px;
  color: var(--primary-color);
}

.tool-calls-header:hover {
  background-color: rgba(88, 76, 228, 0.1);
}

.tool-calls-header i {
  font-size: 16px;
}

.tool-calls-list {
  max-height: 200px;
  overflow-y: auto;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}

.tool-call-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 10px;
  margin-bottom: 8px;
  background-color: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(230, 230, 230, 0.7);
  transition: all 0.2s ease;
}

/* 为不同状态添加样式 */
.tool-call-item[data-type="error"] {
  background-color: rgba(255, 82, 82, 0.1);
  border-left: 4px solid #FF5252;
}

.tool-call-item[data-type="completed"] {
  background-color: rgba(76, 175, 80, 0.1);
  border-left: 4px solid #4CAF50;
}

.tool-call-item[data-type="executing"] {
  background-color: rgba(88, 76, 228, 0.1);
  border-left: 4px solid #584CE4;
}

.tool-call-item[data-type="sequence"] {
  background-color: rgba(255, 193, 7, 0.1);
  border-left: 4px solid #FFC107;
}

.tool-call-item[data-type="processing"] {
  background-color: rgba(3, 169, 244, 0.1);
  border-left: 4px solid #03A9F4;
}

/* 工具调用容器竖向排列 */
.tool-calls-container {
  display: flex;
  flex-direction: column;
  gap: 10px; /* 添加垂直间距 */
  margin-bottom: 10px;
}

/* 添加旋转动画，用于齿轮图标 */
.tool-call-icon i.rotating {
  animation: rotate 1.5s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 图标样式 */
.tool-call-icon i {
  font-size: 18px;
}
</style> 