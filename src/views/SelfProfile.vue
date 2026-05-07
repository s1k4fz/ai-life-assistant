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
        <div class="page-title">个人主页</div>
        <div style="display: flex; gap: 12px; align-items: center; margin-right: 130px;">
          <div class="search-container">
            <input type="text" placeholder="搜索">
          </div>
          <div style="display: flex; align-items: center; height: 42px;">
            <ThemeSwitch v-model="darkMode"></ThemeSwitch>
          </div>
        </div>
      </div>
      
      <!-- 个人资料顶部区域 -->
      <div 
        class="profile-header-section" 
        :class="{ 'frosted-glass': activeEffect === 'frosted', 'gaussian-blur': activeEffect === 'gaussian' }"
        :style="{ '--opacity': opacity }"
      >
        <div class="profile-cover-image">
          <div 
            class="cover-change-btn" 
            @click="openCoverUpload"
          >
            <i class="material-icons-round">photo_camera</i>
            <span>更换封面</span>
          </div>
          <img v-if="coverImage" :src="coverImage" alt="封面图片" class="cover-image">
        </div>
        <div class="profile-header-content">
          <div class="profile-avatar-container">
            <div class="profile-avatar">
              <img :src="avatarImage || require('@/assets/images/default-avatar.png')" alt="用户头像" data-is-user-avatar="true">
              <div class="avatar-change-btn" @click="openAvatarUpload">
                <i class="material-icons-round">add_a_photo</i>
              </div>
            </div>
            <button class="share-profile-btn">
              <i class="material-icons-round">share</i>
              <span>分享</span>
            </button>
          </div>
          <div class="profile-info">
            <div class="profile-name-container editable-item" @click="startEditing('name')">
              <h2 class="profile-name">{{ userName }}</h2>
              <div class="profile-status online">
                <span class="status-dot"></span>
                <span class="status-text">在线</span>
              </div>
              <div class="edit-overlay">
                <i class="material-icons-round edit-icon">edit</i>
              </div>
            </div>
            <div class="profile-bio editable-item" @click="startEditing('bio')">
              {{ userBio }}
              <div class="edit-overlay">
                <i class="material-icons-round edit-icon">edit</i>
              </div>
            </div>
            <div class="profile-meta">
              <div class="profile-meta-item editable-item" @click="startEditing('company')">
                <i class="material-icons-round">work</i>
                <span>{{ userCompany }}</span>
                <div class="edit-overlay">
                  <i class="material-icons-round edit-icon">edit</i>
                </div>
              </div>
              <div class="profile-meta-item editable-item" @click="startEditing('location')">
                <i class="material-icons-round">location_on</i>
                <span>{{ userLocation }}</span>
                <div class="edit-overlay">
                  <i class="material-icons-round edit-icon">edit</i>
                </div>
              </div>
              <div class="profile-meta-item editable-item" @click="startEditing('email')">
                <i class="material-icons-round">mail</i>
                <span>{{ userEmail }}</span>
                <div class="edit-overlay">
                  <i class="material-icons-round edit-icon">edit</i>
                </div>
              </div>
            </div>
          </div>
          <button class="settings-btn" @click="openStyleSettings">
            <i class="material-icons-round">settings</i>
          </button>
        </div>
      </div>
      
      <div class="dashboard-grid">
        <!-- 个人统计卡片 -->
        <div class="card">
          <div class="card-title">
            <span>个人统计</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">insights</i>
            </div>
          </div>
          <div class="card-content">
            <div class="stats-grid">
              <div class="stat-card" :class="{'light-mode': !darkMode}" :style="{ backgroundColor: !darkMode ? 'rgba(88, 76, 228, 0.15)' : 'rgba(88, 76, 228, 0.08)' }">
                <div class="stat-value">{{ taskCompletionRate }}</div>
                <div class="stat-label">日程完成率</div>
                <div class="stat-icon" :style="{ color: !darkMode ? '#4a3fd9' : '#584CE4' }">
                  <i class="material-icons-round">task_alt</i>
                </div>
              </div>
              <div class="stat-card" :class="{'light-mode': !darkMode}" :style="{ backgroundColor: !darkMode ? 'rgba(255, 107, 107, 0.15)' : 'rgba(255, 107, 107, 0.08)' }">
                <div class="stat-value">{{ completedTasksCount }}</div>
                <div class="stat-label">已完成任务</div>
                <div class="stat-icon" :style="{ color: !darkMode ? '#ff5252' : '#FF6B6B' }">
                  <i class="material-icons-round">checklist</i>
                </div>
              </div>
              <div class="stat-card" :class="{'light-mode': !darkMode}" :style="{ backgroundColor: !darkMode ? 'rgba(78, 205, 196, 0.15)' : 'rgba(78, 205, 196, 0.08)' }">
                <div class="stat-value">{{ habitsCount }}</div>
                <div class="stat-label">习惯培养</div>
                <div class="stat-icon" :style="{ color: !darkMode ? '#3db9b0' : '#4ECDC4' }">
                  <i class="material-icons-round">group_work</i>
                </div>
              </div>
              <div class="stat-card" :class="{'light-mode': !darkMode}" :style="{ backgroundColor: !darkMode ? 'rgba(255, 209, 102, 0.15)' : 'rgba(255, 209, 102, 0.08)' }">
                <div class="stat-value">{{ notesCount }}</div>
                <div class="stat-label">备忘录</div>
                <div class="stat-icon" :style="{ color: !darkMode ? '#ffc629' : '#FFD166' }">
                  <i class="material-icons-round">note</i>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 工作状态卡片 -->
        <div class="card">
          <div class="card-title">
            <span>工作效率趋势</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">insights</i>
            </div>
          </div>
          <div class="card-content">
            <div class="efficiency-chart-container">
              <div class="chart-header">
                <div class="chart-legend">
                  <div class="legend-item">
                    <div class="color-box tasks"></div>
                    <div class="legend-text">日程完成</div>
              </div>
                  <div class="legend-item">
                    <div class="color-box habits"></div>
                    <div class="legend-text">习惯打卡</div>
              </div>
              </div>
              </div>
              
              <div class="line-chart">
                <div class="chart-area">
                  <svg class="chart-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path 
                      class="chart-line tasks-line" 
                      :d="generateSvgPath(weeklyTaskData)" 
                    />
                    <path 
                      class="chart-line habits-line" 
                      :d="generateSvgPath(weeklyHabitData)" 
                    />
                  </svg>
                  <div class="line-markers">
                    <template v-for="(originalValue, index) in weeklyTaskData" :key="'task-'+index">
                      <div 
                        class="marker" 
                        :style="{ bottom: `${adjustYValueForVisualPadding(originalValue)}%`, left: `${chartPadding + index * ((100 - 2 * chartPadding) / (weeklyTaskData.length - 1))}%` }"
                      >
                        <div 
                          class="marker-dot tasks"
                          @mouseover="showTooltip($event, originalValue, 'tasks', index)" 
                          @mouseout="hideTooltip"
                        ></div>
            </div>
                    </template>
                    
                    <template v-for="(originalValue, index) in weeklyHabitData" :key="'habit-'+index">
                      <div 
                        class="marker" 
                        :style="{ bottom: `${adjustYValueForVisualPadding(originalValue)}%`, left: `${chartPadding + index * ((100 - 2 * chartPadding) / (weeklyHabitData.length - 1))}%` }"
                      >
                        <div 
                          class="marker-dot habits"
                          @mouseover="showTooltip($event, originalValue, 'habits', index)"
                          @mouseout="hideTooltip"
                        ></div>
                      </div>
                    </template>
                  </div>
                </div>
                <div class="x-axis" :style="{ paddingLeft: chartPadding + '%', paddingRight: chartPadding + '%' }">
                  <div v-for="(day, index) in weekDays" :key="index">{{ day }}</div>
                </div>
              </div>
              <!-- Tooltip Element -->
              <div 
                v-if="tooltipData.visible"
                class="chart-tooltip"
                :style="{ top: tooltipData.top + 'px', left: tooltipData.left + 'px' }"
              >
                <div class="tooltip-date">{{ tooltipData.date }}</div>
                <div class="tooltip-value">{{ tooltipData.value }}%</div>
                <div class="tooltip-type">{{ tooltipData.type === 'tasks' ? '日程完成率' : '习惯打卡率' }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 成就与勋章卡片 -->
        <div class="card">
          <div class="card-title">
            <span>成就与勋章</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">emoji_events</i>
            </div>
          </div>
          <div class="card-content">
            <div class="achievements-container">
              <div 
                v-for="(achievement, index) in filteredAchievements" 
                :key="index" 
                class="achievement-modern"
                :class="{ 'locked': achievement.currentTier === 0 }"
                @click="showAchievementDetails(achievement)"
              >
                <div class="achievement-tier-badge" :style="{ backgroundColor: achievement.color }">
                  {{ achievement.currentTier > 0 ? getRomanNumeral(achievement.currentTier) : 'I' }}
                </div>
                <div 
                  class="achievement-icon-modern" 
                  :style="{ backgroundColor: achievement.currentTier > 0 ? achievement.color : '#ccc' }"
                >
                  <i class="material-icons-round">{{ achievement.icon }}</i>
                </div>
                <div class="achievement-details-modern">
                  <div class="achievement-name-modern">
                    {{ achievement.currentTier > 0 
                       ? achievement.tiers[achievement.currentTier-1].name 
                       : achievement.tiers[0].name }}
              </div>
                  <div class="achievement-description-modern">
                    {{ achievement.currentTier > 0 
                       ? achievement.tiers[achievement.currentTier-1].description 
                       : achievement.tiers[0].description }}
                </div>
                  
                  <!-- 显示下一等级的进度，或者已全部完成的标记 -->
                  <div v-if="achievement.currentTier < achievement.tiers.length" class="achievement-progress-modern">
                    <div class="progress-bar-modern">
                      <div 
                        class="progress-fill-modern" 
                        :style="{ 
                          width: `${Math.min(100, (achievement.highestProgress / achievement.nextTarget) * 100)}%`,
                          backgroundColor: achievement.color 
                        }"
                      ></div>
                </div>
                    <div class="progress-text-modern">
                      {{ achievement.highestProgress }}/{{ achievement.nextTarget }}
              </div>
                </div>
                  <div v-else class="achievement-unlocked-badge">
                    <i class="material-icons-round">verified</i>
                    <span>已全部完成</span>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 活动日历卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>近期活动</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">calendar_today</i>
            </div>
          </div>
          <div class="card-content">
            <div class="activity-timeline">
              <div v-if="activities.length === 0" class="empty-activities">
                <i class="material-icons-round">history</i>
                <p>暂无活动记录</p>
                </div>
              <div 
                v-for="(activity, index) in activities" 
                :key="activity.id || index" 
                class="timeline-item"
              >
                <div class="timeline-icon" :style="getActivityIconStyle(activity)">
                  <i class="material-icons-round">{{ activity.icon || 'event' }}</i>
                </div>
                <div class="timeline-content">
                  <div class="timeline-title" v-html="getActivityTitle(activity)"></div>
                  <div class="timeline-time">{{ formatActivityTime(activity.timestamp) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 社交媒体卡片 -->
        <div class="card">
          <div class="card-title">
            <span>社交媒体</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">share</i>
            </div>
          </div>
          <div class="card-content">
            <div class="social-links">
              <a 
                class="social-link" 
                v-for="link in socialLinks" 
                :key="link.id"
                @click="editSocialLink(link)"
              >
                <div 
                  class="social-icon" 
                  :style="{ backgroundColor: link.bgColor }"
                  @click.stop="openSocialLink(link)"
                >
                  <i class="material-icons-round" :style="{ color: link.color }">{{ link.icon }}</i>
                </div>
                <div class="social-info">
                  <div class="social-name">{{ link.name === '其他' && link.customName ? link.customName : link.name }}</div>
                  <div class="social-username">{{ link.username }}</div>
                </div>
              </a>
              <button class="add-social-btn" @click="addSocialLink">
                <i class="material-icons-round">add</i>
                <span>添加社交媒体</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 样式设置弹窗 -->
    <Teleport to="body">
    <div class="style-settings-modal" v-if="showStyleSettings">
      <div class="style-settings-container">
        <div class="style-settings-header">
          <h3>背景样式设置</h3>
          <button class="close-btn" @click="closeStyleSettings">
            <i class="material-icons-round">close</i>
          </button>
        </div>
        <div class="style-settings-content">
            <!-- 内容保持不变 -->
          <div class="effect-options">
            <h4>背景效果</h4>
            <div class="effect-option-group">
              <div 
                class="effect-option" 
                :class="{ 'active': activeEffect === 'normal' }"
                @click="selectEffect('normal')"
              >
                <div class="effect-preview normal-effect"></div>
                <span>普通</span>
              </div>
              <div 
                class="effect-option" 
                :class="{ 'active': activeEffect === 'frosted' }"
                @click="selectEffect('frosted')"
              >
                <div class="effect-preview frosted-effect"></div>
                <span>毛玻璃</span>
              </div>
              <div 
                class="effect-option" 
                :class="{ 'active': activeEffect === 'gaussian' }"
                @click="selectEffect('gaussian')"
              >
                <div class="effect-preview gaussian-effect"></div>
                <span>高斯模糊</span>
              </div>
            </div>
          </div>
          
          <div class="opacity-setting">
            <h4>不透明度: {{ opacity }}%</h4>
            <input 
              type="range" 
              min="0" 
              max="100" 
              v-model="opacity" 
              class="opacity-slider"
            >
          </div>
          
          <div class="style-settings-actions">
            <button class="cancel-btn" @click="closeStyleSettings">取消</button>
            <button class="apply-btn" @click="applyStyleSettings">应用</button>
          </div>
        </div>
      </div>
    </div>
    </Teleport>
    
    <!-- 图片上传弹窗 -->
    <Teleport to="body">
      <div class="image-upload-modal" v-if="showImageUploader">
        <div class="image-upload-container">
          <div class="image-upload-header">
            <h3>{{ uploadTarget === 'avatar' ? '更换头像' : '更换封面' }}</h3>
            <button class="close-btn" @click="closeImageUploader">
              <i class="material-icons-round">close</i>
            </button>
          </div>
          <div class="image-upload-content">
            <!-- 内容保持不变 -->
            <div class="image-preview-container" v-if="previewImage">
              <img :src="previewImage" :class="{'avatar-preview': uploadTarget === 'avatar', 'cover-preview': uploadTarget === 'cover'}" alt="预览图片">
            </div>
            <div class="upload-placeholder" v-else @click="triggerFileInput">
              <i class="material-icons-round">cloud_upload</i>
              <p>点击或拖拽图片到此处</p>
              <span>支持 JPG, PNG 格式</span>
            </div>
            <input 
              type="file" 
              ref="fileInput" 
              accept="image/jpeg, image/png" 
              style="display: none;" 
              @change="handleFileChange"
            >
            <div class="upload-actions">
              <button class="cancel-btn" @click="closeImageUploader">取消</button>
              <button class="select-btn" @click="triggerFileInput" v-if="!previewImage">选择图片</button>
              <button class="apply-btn" @click="applyImageChange" v-if="previewImage">应用更改</button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
    
    <!-- 编辑输入弹窗 -->
    <Teleport to="body">
      <div class="edit-input-modal" v-if="showEditInput">
        <div class="edit-input-container">
          <div class="edit-input-header">
            <h3>编辑{{ 
              currentEditing === 'name' ? '姓名' :
              currentEditing === 'bio' ? '个人简介' :
              currentEditing === 'company' ? '公司' :
              currentEditing === 'location' ? '位置' :
              currentEditing === 'email' ? '邮箱' : ''
            }}</h3>
            <button class="close-btn" @click="cancelEdit">
              <i class="material-icons-round">close</i>
            </button>
          </div>
          <div class="edit-input-content">
            <!-- 内容保持不变 -->
            <input v-if="currentEditing !== 'bio'" 
                   type="text" 
                   v-model="editValue" 
                   class="edit-field-input"
                   :placeholder="
                     currentEditing === 'name' ? '请输入姓名' :
                     currentEditing === 'company' ? '请输入公司名称' :
                     currentEditing === 'location' ? '请输入位置' :
                     currentEditing === 'email' ? '请输入邮箱' : ''
                   "
            >
            <textarea v-else 
                      v-model="editValue" 
                      class="edit-field-textarea"
                      placeholder="请输入个人简介"
            ></textarea>
            <div class="edit-actions">
              <button class="cancel-btn" @click="cancelEdit">取消</button>
              <button class="apply-btn" @click="saveEdit">保存</button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
    
    <!-- 成就详情弹窗 -->
    <Teleport to="body">
      <div class="achievement-details-modal" v-if="showAchievementModal">
        <div class="achievement-details-container">
          <div class="achievement-details-header">
            <h3>成就详情</h3>
            <button class="close-btn" @click="closeAchievementDetails">
              <i class="material-icons-round">close</i>
            </button>
          </div>
          <div class="achievement-details-content" v-if="selectedAchievement && selectedTier">
            <!-- 内容保持不变 -->
            <div class="achievement-details-layout">
              <!-- 左侧：图标和核心信息 -->
              <div class="achievement-left-panel">
                <div 
                  class="achievement-icon large" 
                  :style="{ backgroundColor: selectedTier.unlocked ? selectedAchievement.color : '#ccc' }"
                >
                  <i class="material-icons-round">{{ selectedTier.unlocked ? selectedAchievement.icon : 'lock' }}</i>
                </div>

                <div class="achievement-series-status">
                  <div class="series-progress">
                    <span class="current-tier">{{ getRomanNumeral(selectedTier.tier) }}</span>
                    <span class="tier-separator">/</span>
                    <span class="max-tier">{{ getRomanNumeral(selectedAchievement.tiers.length) }}</span>
                  </div>
                </div>

                <div class="achievement-core-info">
                  <div class="achievement-title">
                    {{ selectedTier.name }}
                    <span class="achievement-tier">{{ getRomanNumeral(selectedTier.tier) }}</span>
                  </div>
                  <div class="achievement-category-status">
                    <span class="category-badge" :style="{ backgroundColor: selectedAchievement.color + '20' }">
                      {{ selectedAchievement.category === 'task' ? '任务' : 
                         selectedAchievement.category === 'note' ? '笔记' : 
                         selectedAchievement.category === 'habit' ? '习惯' : 
                         selectedAchievement.category === 'login' ? '登录' : 
                         selectedAchievement.category === 'explore' ? '探索' : 
                         selectedAchievement.category }}
                    </span>
                    
                    <span v-if="selectedTier.unlocked" class="achievement-unlocked-info">
                      <i class="material-icons-round">verified</i>
                      <span>已解锁</span>
                    </span>
                    
                    <span v-else class="achievement-locked-info">
                      <i class="material-icons-round">lock</i>
                      <span>未解锁</span>
                    </span>
                  </div>
                  
                  <div v-if="selectedTier.unlockedAt" class="unlock-date">
                    {{ new Date(selectedTier.unlockedAt).toLocaleDateString('zh-CN', {year: 'numeric', month: 'long', day: 'numeric'}) }}
                  </div>
                </div>
                
                <!-- 成就总览信息 -->
                <div class="achievement-overview" v-if="selectedAchievement.tiers.length > 1">
                  <div class="overview-title">成就阶段</div>
                  <div class="overview-tiers">
                    <div 
                      v-for="(tier, index) in selectedAchievement.tiers" 
                      :key="index"
                      class="overview-tier-dot"
                      :class="{ 'active': selectedTier.tier === tier.tier, 'unlocked': tier.unlocked }"
                      :style="{ 'background-color': tier.unlocked ? selectedAchievement.color : '#e0e0e0' }"
                      @click="selectTier(tier)"
                    ></div>
                  </div>
                </div>
              </div>
              
              <!-- 右侧：详细信息和路径进度 -->
              <div class="achievement-right-panel">
                <div class="achievement-detail-section">
                  <h4>详细介绍</h4>
                  <p class="achievement-description">{{ selectedTier.description }}</p>
                  
                  <div v-if="!selectedTier.unlocked && selectedTier.progress !== undefined" class="achievement-progress-large">
                    <div class="progress-label">
                      <span>完成进度</span>
                      <span>{{ selectedTier.progress }}/{{ selectedTier.target }}</span>
                    </div>
                    <div class="progress-bar">
                      <div 
                        class="progress-fill" 
                        :style="{ 
                          width: `${Math.min(100, (selectedTier.progress / selectedTier.target) * 100)}%`, 
                          backgroundColor: selectedAchievement.color 
                        }"
                      ></div>
                    </div>
                  </div>
                </div>
                
                <div class="achievement-path" v-if="selectedAchievement && selectedAchievement.tiers && selectedAchievement.tiers.length > 1">
                  <h4>成就路径</h4>
                  
                  <div class="achievement-path-list">
                    <div 
                      v-for="(tier, index) in selectedAchievement.tiers" 
                      :key="index" 
                      class="achievement-path-item"
                      :class="{ 
                        'locked': !tier.unlocked, 
                        'selected': selectedTier && tier.tier === selectedTier.tier 
                      }"
                      @click="selectTier(tier)"
                    >
                      <div class="path-item-connector">
                        <div 
                          class="path-item-dot" 
                          :style="{ backgroundColor: tier.unlocked ? selectedAchievement.color : '#ccc' }"
                        ></div>
                        <div 
                          v-if="index < selectedAchievement.tiers.length - 1" 
                          class="path-item-line"
                          :style="{ backgroundColor: tier.unlocked 
                            ? 'rgba(' + selectedAchievement.color.substring(1).match(/[a-f0-9]{2}/gi).map(x => parseInt(x, 16)) + ',0.3)' 
                            : (darkMode ? '#888' : 'rgba(0,0,0,0.08)') }"
                        ></div>
                      </div>
                      <div class="path-item-content">
                        <div class="path-item-title">
                          {{ tier.name }}
                          <span class="achievement-tier">{{ getRomanNumeral(tier.tier) }}</span>
                        </div>
                        <div v-if="!tier.unlocked && tier.progress !== undefined" class="path-item-progress">
                          <div class="progress-bar small">
                            <div 
                              class="progress-fill" 
                              :style="{ 
                                width: `${Math.min(100, (tier.progress / tier.target) * 100)}%`, 
                                backgroundColor: selectedAchievement.color 
                              }"
                            ></div>
                          </div>
                          <div class="progress-text">{{ tier.progress }}/{{ tier.target }}</div>
                        </div>
                        <div v-else-if="tier.unlocked" class="path-item-unlocked">
                          <i class="material-icons-round">check_circle</i>
                          <span>已完成</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
    
    <!-- 社交媒体编辑弹窗 -->
    <Teleport to="body">
      <div class="social-edit-modal" v-if="showSocialEditModal">
        <div class="social-edit-container" :class="{ 'add-mode': socialEditType === 'add' }">
          <div class="social-edit-header">
            <h3>{{ socialEditType === 'add' ? '添加社交媒体' : '编辑社交媒体' }}</h3>
            <button class="close-btn" @click="closeSocialEditModal">
              <i class="material-icons-round">close</i>
            </button>
          </div>
          <div class="social-edit-content" :class="{ 'add-mode': socialEditType === 'add' }">
            <!-- 内容保持不变 -->
            <div class="social-platform-selector" v-if="socialEditType === 'add'" :class="{ 'add-mode': socialEditType === 'add' }">
              <h4>选择平台</h4>
              <div class="platform-options" :class="{ 'add-mode': socialEditType === 'add' }">
                <div 
                  v-for="platform in socialPlatforms" 
                  :key="platform.name"
                  class="platform-option"
                  :class="{ 'active': currentSocialLink && currentSocialLink.name === platform.name }"
                  @click="selectPlatform(platform)"
                >
                  <div class="platform-icon" :style="{ backgroundColor: platform.bgColor }">
                    <i class="material-icons-round" :style="{ color: platform.color }">{{ platform.icon }}</i>
                  </div>
                  <div class="platform-name">{{ platform.name }}</div>
                </div>
              </div>
            </div>
            
            <div class="social-form" :class="{ 'add-mode': socialEditType === 'add' }">
              <div class="form-group" v-if="socialEditType === 'edit' && currentSocialLink.name === '其他'">
                <label for="platformName">平台名称</label>
                <div class="platform-display">
                  <div class="platform-icon small" :style="{ backgroundColor: currentSocialLink.bgColor }">
                    <i class="material-icons-round" :style="{ color: currentSocialLink.color }">{{ currentSocialLink.icon }}</i>
                  </div>
                  <input 
                    type="text" 
                    id="platformName" 
                    v-model="currentSocialLink.customName" 
                    placeholder="自定义平台名称"
                  >
                </div>
              </div>
              
              <div class="form-group" v-if="currentSocialLink && currentSocialLink.name === '其他' && socialEditType === 'add'">
                <label for="customName">平台名称</label>
                <input 
                  type="text" 
                  id="customName" 
                  v-model="currentSocialLink.customName" 
                  placeholder="输入平台名称"
                >
              </div>
              <div class="form-group">
                <label for="username">用户名/账号</label>
                <input 
                  type="text" 
                  id="username" 
                  v-model="currentSocialLink.username" 
                  placeholder="用户名或账号"
                  :disabled="!currentSocialLink"
                >
              </div>
              <div class="form-group">
                <label for="url">链接地址</label>
                <input 
                  type="text" 
                  id="url" 
                  v-model="currentSocialLink.url" 
                  placeholder="https://"
                  :disabled="!currentSocialLink"
                >
              </div>
              <div class="form-actions">
                <button 
                  v-if="socialEditType === 'edit'"
                  class="delete-btn" 
                  @click="confirmDeleteSocialLink"
                >
                  <i class="material-icons-round">delete</i>
                  删除
                </button>
                <div style="flex: 1;"></div>
                <button class="cancel-btn" @click="closeSocialEditModal">取消</button>
                <button 
                  class="apply-btn" 
                  @click="saveSocialLink"
                  :disabled="!currentSocialLink || !currentSocialLink.name"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script>
import { onMounted, ref, computed, watch, onUnmounted, Teleport } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import WindowControls from '@/components/ui/WindowControls.vue';
import { useWindowState } from '@/composables/useWindowState';
import { restoreWindowState } from '@/utils/windowManager';
import ThemeSwitch from '@/components/ui/ThemeSwitch.vue';
import { ElectronStore, syncUserAvatar } from '@/services/ElectronStore';
import { useUserAvatar } from '@/composables/useUserAvatar';
import { useSidebarData } from '@/composables/useSidebarData'; // Added import
// 导入统计相关服务
import taskService from '@/services/taskService';
import noteService from '@/services/noteService';
import habitService from '@/services/HabitService';
// 导入成就服务
import achievementService from '@/services/AchievementService';
// 导入活动服务
import activityService from '@/services/ActivityService';

export default {
  name: 'SelfProfileView',
  components: {
    WindowControls,
    ThemeSwitch
  },
  setup() {
    const store = useStore();
    const router = useRouter();
    const fileInput = ref(null);
    const chartPadding = 5; // Added chartPadding variable
    
    // 辅助函数，用于调整Y轴百分比值以增加视觉边距
    const adjustYValueForVisualPadding = (originalValue) => {
      const visualPadding = 3; // 3%的视觉边距
      if (originalValue === 100) {
        return 100 - visualPadding;
      }
      if (originalValue === 0) {
        return visualPadding;
      }
      return originalValue; 
    };
    
    // 初始化用户头像
    const { initUserAvatar } = useUserAvatar();
    initUserAvatar();
    
    const { userEmail: sidebarUserEmail } = useSidebarData(); // Use alias to avoid conflict with page's userEmail
    
    const sidebarUserName = computed(() => store.state.user ? store.state.user.name : '用户');
    
    // 图片相关状态
    const avatarImage = ref(null);
    const coverImage = ref(null);
    const previewImage = ref(null);
    const showImageUploader = ref(false);
    const uploadTarget = ref(''); // 'avatar' 或 'cover'
    
    // 添加用户个人信息状态
    const userName = ref('脾酪氨酸激酶');
    const userBio = ref('产品设计师 / 时间管理爱好者 / 终身学习者');
    const userCompany = ref('腾讯科技');
    const userLocation = ref('深圳市');
    const userEmail = ref('user@example.com'); // This is for the main profile page content
    
    // 添加统计数据状态
    const taskCompletionRate = ref('0%');    // 日程完成率
    const completedTasksCount = ref(0);      // 已完成任务数量
    const habitsCount = ref(0);              // 习惯数量（替代协作项目）
    const notesCount = ref(0);               // 备忘录数量
    
    // 编辑相关状态
    const currentEditing = ref(null); // 当前正在编辑的字段
    const editValue = ref(''); // 编辑字段的临时值
    const showEditInput = ref(false); // 是否显示编辑输入框
    
    // 使用窗口状态管理
    const { handleLogout } = useWindowState();
    
    // 样式设置状态
    const showStyleSettings = ref(false);
    const activeEffect = ref('normal'); // 'normal', 'frosted', 'gaussian'
    const opacity = ref(75); // 默认不透明度75%
    const tempEffect = ref('normal');
    const tempOpacity = ref(75);
    
    // 添加主题切换状态，使用计算属性与store中的状态保持同步
    const darkMode = computed({
      get: () => store.state.darkMode,
      set: () => {
        store.dispatch('toggleDarkMode');
      }
    });
    
    // 成就系统相关状态
    const showAllAchievements = ref(true); // 默认显示所有成就
    const showAchievementModal = ref(false);
    const selectedAchievement = ref(null);
    const selectedTier = ref(null);
    
    // 定义成就数据结构
    const achievements = ref([]);
    
    // 定义活动记录数据结构
    const activities = ref([]);
    
    // 定义社交媒体相关状态
    const socialLinks = ref([]);
    const showSocialEditModal = ref(false);
    const currentSocialLink = ref(null);
    const socialEditType = ref(''); // 'add' 或 'edit'
    
    // 工作效率趋势图数据
    const weeklyTaskCompletion = ref(85);
    const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const weeklyTaskData = ref([70, 85, 65, 90, 75, 50, 65]);
    const weeklyHabitData = ref([60, 75, 80, 70, 85, 45, 55]);
    
    // Tooltip 数据
    const tooltipData = ref({
      visible: false,
      value: 0,
      type: '',
      top: 0,
      left: 0,
      date: '', // 新增字段，用于显示日期
    });
    
    const showTooltip = (event, value, type, index) => {
      const chartArea = event.target.closest('.chart-area');
      if (!chartArea) return;

      const markerDot = event.target;
      const markerDotRect = markerDot.getBoundingClientRect();
      const chartAreaRect = chartArea.getBoundingClientRect();
      
      // 确定当前日期
      const dateObj = new Date();
      dateObj.setDate(dateObj.getDate() - (6 - index)); // 从最近的一周计算日期
      const formattedDate = formatDate(dateObj);
      
      tooltipData.value = {
        visible: true,
        value: value,
        type: type,
        date: formattedDate,
        top: markerDotRect.top - chartAreaRect.top - markerDotRect.height - 8, // 8px offset
        left: markerDotRect.left - chartAreaRect.left + (markerDotRect.width / 2) - 25, // Adjust based on tooltip width (approx 50px)
      };
    };

    const hideTooltip = () => {
      tooltipData.value.visible = false;
    };
    
    // 生成曲线路径
    const generateLinePath = (data) => {
      if (!data || data.length === 0) return '';
      
      let path = 'polygon(';
      
      // 起始点（左下角）
      path += '0% 0%, ';
      
      // 添加每个数据点
      data.forEach((value, index) => {
        const x = index * (100 / (data.length - 1));
        path += `${x}% ${value}%, `;
      });
      
      // 结束点（右下角）
      path += '100% 0%';
      
      path += ')';
      return path;
    };
    
    // 为SVG生成平滑曲线路径
    const generateSvgPath = (data) => {
      if (!data || data.length === 0) return '';
      
      let path = '';
      const dataLength = data.length;
      const effectiveWidth = 100 - 2 * chartPadding;

      data.forEach((value, index) => {
        const x = chartPadding + index * (effectiveWidth / (dataLength - 1));
        const adjustedYValue = adjustYValueForVisualPadding(value); // 使用调整后的值
        
        if (index === 0) {
          path += `M ${x} ${100 - adjustedYValue}`;
        } else {
          const prevX = chartPadding + (index - 1) * (effectiveWidth / (dataLength - 1));
          // 对前一个点的Y值也进行调整，以确保曲线连接正确
          const prevAdjustedYValue = adjustYValueForVisualPadding(data[index - 1]);
          const prevY = 100 - prevAdjustedYValue;
          
          const cpX1 = prevX + (x - prevX) / 3; 
          const cpY1 = prevY; 
          const cpX2 = prevX + (x - prevX) * 2 / 3;
          const cpY2 = 100 - adjustedYValue; 
          
          path += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x} ${100 - adjustedYValue}`;
        }
      });
      
      return path;
    };
    
    // 社交媒体平台选项
    const socialPlatforms = [
      { name: '个人网站', icon: 'language', color: '#0077FF', bgColor: 'rgba(0, 119, 255, 0.1)' },
      { name: '微博', icon: 'webhook', color: '#1DA1F2', bgColor: 'rgba(29, 161, 242, 0.1)' },
      { name: '知乎', icon: 'diversity_3', color: '#00AAFF', bgColor: 'rgba(0, 170, 255, 0.1)' },
      { name: '微信', icon: 'chat', color: '#07C160', bgColor: 'rgba(7, 193, 96, 0.1)' },
      { name: 'GitHub', icon: 'code', color: '#333333', bgColor: 'rgba(51, 51, 51, 0.1)' },
      { name: '抖音', icon: 'motion_photos_on', color: '#FE2C55', bgColor: 'rgba(254, 44, 85, 0.1)' },
      { name: '小红书', icon: 'auto_awesome', color: '#FE2C55', bgColor: 'rgba(254, 44, 85, 0.1)' },
      { name: 'B站', icon: 'ondemand_video', color: '#00A1D6', bgColor: 'rgba(0, 161, 214, 0.1)' },
      { name: '其他', icon: 'public', color: '#757575', bgColor: 'rgba(117, 117, 117, 0.1)' }
    ];
    
    // 过滤显示的成就
    const filteredAchievements = computed(() => {
      // 已完成的成就（currentTier > 0）优先显示
      const unlockedAchievements = achievements.value.filter(a => a.currentTier > 0);
      // 未完成的成就
      const lockedAchievements = achievements.value.filter(a => a.currentTier === 0);
      
      // 合并结果，已完成的排在前面
      return [...unlockedAchievements, ...lockedAchievements];
    });
    
    // 切换显示全部成就
    const toggleShowAll = () => {
      showAllAchievements.value = !showAllAchievements.value;
    };
    
    // 转换数字为罗马数字（用于成就等级显示）
    const getRomanNumeral = (num) => {
      const romanNumerals = {
        1: 'I',
        2: 'II',
        3: 'III',
        4: 'IV',
        5: 'V'
      };
      return romanNumerals[num] || num.toString();
    };
    
    // 加载统计数据
    const loadStatsData = async () => {
      try {
        // 1. 获取任务数据并计算完成率
        const allTasks = await taskService.getTasks();
        if (allTasks && allTasks.length > 0) {
          const completedTasks = allTasks.filter(task => task.completed);
          const completionRate = Math.round((completedTasks.length / allTasks.length) * 100);
          taskCompletionRate.value = `${completionRate}%`;
          completedTasksCount.value = completedTasks.length;
        }
        
        // 2. 获取备忘录数量
        const allNotes = await noteService.getAllNotes();
        notesCount.value = allNotes.length;
        
        // 3. 获取习惯数量
        const habits = await habitService.getAllHabits();
        habitsCount.value = habits.length;
        
        // 4. 加载图表数据 (新增)
        await loadChartData();
        
        console.log('统计数据加载完成', {
          taskCompletionRate: taskCompletionRate.value,
          completedTasksCount: completedTasksCount.value,
          habitsCount: habitsCount.value,
          notesCount: notesCount.value
        });
      } catch (error) {
        console.error('加载统计数据失败:', error);
      }
    };
    
    // 加载图表数据 (新增方法)
    const loadChartData = async () => {
      try {
        // 获取过去7天的日期数组
        const dates = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          dates.push(formatDate(date));
        }
        
        // 获取任务和习惯数据
        const tasks = await taskService.getTasks();
        const habits = await habitService.getAllHabits();
        
        // 计算每天的任务完成率
        const taskData = [];
        for (const date of dates) {
          const dayTasks = tasks.filter(task => task.date === date || task.dueDate === date);
          if (dayTasks.length > 0) {
            const completed = dayTasks.filter(task => task.completed).length;
            const completionRate = Math.round((completed / dayTasks.length) * 100);
            taskData.push(completionRate);
          } else {
            taskData.push(0); // 如果没有任务，完成率为0
          }
        }
        
        // 计算每天的习惯打卡率
        const habitData = [];
        for (const date of dates) {
          let totalCheckins = 0;
          let completedCheckins = 0;
          
          for (const habit of habits) {
            if (habit.history && Array.isArray(habit.history)) {
              // 从 YYYY-MM-DD 中提取 MM-DD 部分进行比较
              const monthDay = date.substring(5); // "YYYY-MM-DD" -> "MM-DD"
              const dayRecord = habit.history.find(record => record.date === monthDay);
              if (dayRecord) {
                totalCheckins++;
                if (dayRecord.completed) {
                  completedCheckins++;
                }
              }
            }
          }
          
          if (totalCheckins > 0) {
            const completionRate = Math.round((completedCheckins / totalCheckins) * 100);
            habitData.push(completionRate);
          } else {
            habitData.push(0); // 如果没有习惯，完成率为0
          }
        }
        
        // 更新图表数据
        weeklyTaskData.value = taskData;
        weeklyHabitData.value = habitData;
        
        console.log('图表数据加载完成', {
          taskData,
          habitData
        });
      } catch (error) {
        console.error('加载图表数据失败:', error);
        // 保留默认数据，确保图表仍能显示
      }
    };
    
    // 格式化日期为YYYY-MM-DD (新增辅助方法)
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    // 加载成就数据
    const loadAchievements = async () => {
      try {
        // 从成就服务获取数据
        const achievementsData = await achievementService.getAllAchievements();
        
        // 检查结果中是否有准时守约系列
        const punctualSeries = achievementsData.find(series => series.id === 'task_punctual');
        if (punctualSeries) {
          console.log('成功加载准时守约系列:', punctualSeries);
          console.log('准时守约系列包含的tier数量:', punctualSeries.tiers.length);
        } else {
          console.warn('未找到准时守约系列');
          // 打印所有系列ID以便排查
          console.log('系列IDs:', achievementsData.map(series => series.id));
        }
        
        achievements.value = achievementsData;
        console.log('成就数据加载完成', achievements.value.length);
      } catch (error) {
        console.error('加载成就数据失败:', error);
      }
    };
    
    // 加载活动数据
    const loadActivities = async () => {
      try {
        // 获取整合后的活动数据（不限数量）
        const activitiesData = await activityService.getIntegratedActivities();
        activities.value = activitiesData;
        
        console.log('活动数据加载完成', activities.value.length);
      } catch (error) {
        console.error('加载活动数据失败:', error);
      }
    };
    
    onMounted(() => {
      // 确保窗口状态保持一致
      restoreWindowState();
      
      // 从store加载个人主页样式设置
      const savedStyle = store.state.profileStyle;
      if (savedStyle) {
        activeEffect.value = savedStyle.effect;
        opacity.value = savedStyle.opacity;
        tempEffect.value = savedStyle.effect;
        tempOpacity.value = savedStyle.opacity;
        
        // 设置CSS变量
        document.documentElement.style.setProperty('--opacity', savedStyle.opacity);
      }
      
      // 加载用户图片
      loadUserImages();
      
      // 加载用户个人信息
      loadUserProfile();
      
      // 加载统计数据
      loadStatsData();
      
      // 加载成就数据
      loadAchievements();
      
      // 加载活动数据
      loadActivities();
      
      // 加载社交媒体数据
      loadSocialLinks();
      
      // 设置自动刷新活动数据 (每60秒刷新一次)
      const activityRefreshInterval = setInterval(() => {
        loadActivities();
      }, 60000);
      
      // 组件销毁时清除定时器
      onUnmounted(() => {
        clearInterval(activityRefreshInterval);
      });
    });
    
    // 加载用户图片
    const loadUserImages = () => {
      // 从本地存储获取图片
      const savedAvatar = ElectronStore.get('userAvatar');
      const savedCover = ElectronStore.get('userCover');
      
      if (savedAvatar) {
        avatarImage.value = savedAvatar;
        // 立即同步所有页面的用户头像
        syncUserAvatar(savedAvatar);
      }
      
      if (savedCover) {
        coverImage.value = savedCover;
      }
    };
    
    // 加载用户个人信息
    const loadUserProfile = () => {
      const savedProfile = ElectronStore.get('userProfile');
      if (savedProfile) {
        userName.value = savedProfile.name || userName.value;
        userBio.value = savedProfile.bio || userBio.value;
        userCompany.value = savedProfile.company || userCompany.value;
        userLocation.value = savedProfile.location || userLocation.value;
        userEmail.value = savedProfile.email || userEmail.value; // Populates the main page email
      }
    };
    
    // 保存用户个人信息
    const saveUserProfile = () => {
      const profileData = {
        name: userName.value,
        bio: userBio.value,
        company: userCompany.value,
        location: userLocation.value,
        email: userEmail.value
      };
      
      ElectronStore.set('userProfile', profileData);
    };
    
    // 开始编辑字段
    const startEditing = (field) => {
      currentEditing.value = field;
      
      // 根据当前编辑的字段设置编辑值
      switch (field) {
        case 'name':
          editValue.value = userName.value;
          break;
        case 'bio':
          editValue.value = userBio.value;
          break;
        case 'company':
          editValue.value = userCompany.value;
          break;
        case 'location':
          editValue.value = userLocation.value;
          break;
        case 'email':
          editValue.value = userEmail.value;
          break;
      }
      
      showEditInput.value = true;
    };
    
    // 保存编辑内容
    const saveEdit = () => {
      // 根据当前编辑的字段更新相应的值
      switch (currentEditing.value) {
        case 'name':
          userName.value = editValue.value;
          break;
        case 'bio':
          userBio.value = editValue.value;
          break;
        case 'company':
          userCompany.value = editValue.value;
          break;
        case 'location':
          userLocation.value = editValue.value;
          break;
        case 'email':
          userEmail.value = editValue.value;
          // 如果邮件也保存在 Vuex store 的 user 对象中，也需要更新
          break;
      }
      
      // 保存到本地存储
      saveUserProfile();

      // 更新 Vuex store 中的用户信息
      if (store.state.user) {
        const updatedUser = { 
          ...store.state.user, 
          name: userName.value 
        };
        // 如果 email 也由 Vuex 管理，且在 self-profile 中可编辑
        if (currentEditing.value === 'email') {
          updatedUser.email = userEmail.value;
        }
        store.commit('SET_USER', updatedUser);
        // 同时更新 localStorage 中的 user 对象，确保刷新后信息一致
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      // 重置编辑状态
      showEditInput.value = false;
      currentEditing.value = null;
    };
    
    // 取消编辑
    const cancelEdit = () => {
      showEditInput.value = false;
      currentEditing.value = null;
    };
    
    // 监听不透明度变化，实时更新CSS变量
    watch(opacity, (newValue) => {
      document.documentElement.style.setProperty('--opacity', newValue);
    });
    
    // 登出功能
    const logout = async () => {
      handleLogout(async () => {
        // 延迟执行登出，等待窗口动画有一点点启动后再跳转
        setTimeout(async () => {
          await store.dispatch('logout');
          router.push('/login');
        }, 50);
      });
    };
    
    // 打开样式设置弹窗
    const openStyleSettings = () => {
      tempEffect.value = activeEffect.value;
      tempOpacity.value = opacity.value;
      showStyleSettings.value = true;
    };
    
    // 关闭样式设置弹窗
    const closeStyleSettings = () => {
      showStyleSettings.value = false;
      // 恢复原始设置
      activeEffect.value = tempEffect.value;
      opacity.value = tempOpacity.value;
    };
    
    // 选择效果
    const selectEffect = (effect) => {
      activeEffect.value = effect;
    };
    
    // 应用样式设置
    const applyStyleSettings = () => {
      // 保存当前设置为最终设置
      tempEffect.value = activeEffect.value;
      tempOpacity.value = opacity.value;
      showStyleSettings.value = false;
      
      // 强制更新CSS变量
      document.documentElement.style.setProperty('--opacity', opacity.value);
      
      // 将样式设置保存到store
      store.dispatch('saveProfileStyle', {
        effect: activeEffect.value,
        opacity: opacity.value
      });
    };
    
    // 打开头像上传弹窗
    const openAvatarUpload = () => {
      uploadTarget.value = 'avatar';
      previewImage.value = null;
      showImageUploader.value = true;
    };
    
    // 打开封面上传弹窗
    const openCoverUpload = () => {
      uploadTarget.value = 'cover';
      previewImage.value = null;
      showImageUploader.value = true;
    };
    
    // 关闭图片上传弹窗
    const closeImageUploader = () => {
      showImageUploader.value = false;
      previewImage.value = null;
    };
    
    // 触发文件选择
    const triggerFileInput = () => {
      fileInput.value.click();
    };
    
    // 处理文件选择变化
    const handleFileChange = (event) => {
      const file = event.target.files[0];
      if (file && (file.type === 'image/jpeg' || file.type === 'image/png')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          previewImage.value = e.target.result;
        };
        reader.readAsDataURL(file);
      } else {
        alert('请选择有效的图片文件（JPG 或 PNG）');
      }
    };
    
    // 应用图片更改
    const applyImageChange = () => {
      if (uploadTarget.value === 'avatar') {
        avatarImage.value = previewImage.value;
        ElectronStore.set('userAvatar', previewImage.value);
        // 同步所有页面的用户头像
        syncUserAvatar(previewImage.value);
      } else if (uploadTarget.value === 'cover') {
        coverImage.value = previewImage.value;
        ElectronStore.set('userCover', previewImage.value);
      }
      
      closeImageUploader();
    };
    
    // 显示成就详情
    const showAchievementDetails = (achievement) => {
      try {
        console.log('显示成就详情:', achievement);
        selectedAchievement.value = achievement;
        
        // 确保achievement.currentTier有效，否则默认使用第一个tier
        const tierIndex = achievement.currentTier > 0 ? achievement.currentTier - 1 : 0;
        selectedTier.value = achievement.tiers[tierIndex];
        
        showAchievementModal.value = true;
      } catch (error) {
        console.error('显示成就详情时出错:', error);
      }
    };
    
    // 关闭成就详情
    const closeAchievementDetails = () => {
      showAchievementModal.value = false;
      selectedAchievement.value = null;
      selectedTier.value = null;
    };
    
    // 选择指定成就
    const selectTier = (tier) => {
      try {
        if (tier) {
          console.log('选择成就等级:', tier.tier);
          selectedTier.value = tier;
        } else {
          console.warn('尝试选择无效的成就等级');
        }
      } catch (error) {
        console.error('选择成就等级时出错:', error);
      }
    };
    
    // 格式化活动时间
    const formatActivityTime = (timestamp) => {
      return activityService.formatRelativeTime(timestamp) + ' ' + 
             activityService.formatActivityTime(timestamp);
    };
    
    // 获取活动图标样式
    const getActivityIconStyle = (activity) => {
      if (!activity || !activity.color) return {};
      
      return {
        backgroundColor: activity.color
      };
    };
    
    // 获取活动标题
    const getActivityTitle = (activity) => {
      if (!activity) return '';
      
      let actionText = '';
      
      switch (activity.type) {
        case 'task_completed':
          actionText = '完成了任务';
          break;
        case 'note_created':
          actionText = '创建了备忘录';
          break;
        case 'habit_completed':
          actionText = '完成了习惯';
          break;
        case 'achievement_unlocked':
          actionText = '获得了成就';
          break;
        default:
          actionText = '进行了活动';
      }
      
      return `${actionText} <span class="highlight">${activity.title}</span>`;
    };
    
    /**
     * 更新活动数据
     * 当用户执行了可能产生新活动的操作时调用此方法
     */
    const refreshActivities = async () => {
      await loadActivities();
    };
    
    // 添加社交媒体方法
    const addSocialLink = () => {
      socialEditType.value = 'add';
      currentSocialLink.value = {
        id: Date.now().toString(),
        name: '',
        username: '',
        url: '',
        icon: 'public',
        color: '#0077FF',
        bgColor: 'rgba(0, 119, 255, 0.1)',
        type: 'website'
      };
      showSocialEditModal.value = true;
    };

    // 选择社交媒体平台
    const selectPlatform = (platform) => {
      const updatedLink = {
        ...currentSocialLink.value,
        name: platform.name,
        icon: platform.icon,
        color: platform.color,
        bgColor: platform.bgColor,
        type: platform.name.toLowerCase().replace(/\s+/g, '_')
      };
      
      // 如果从其他平台切换到其他平台，保留自定义名称
      if (currentSocialLink.value && currentSocialLink.value.name === '其他' && platform.name === '其他') {
        // 保留现有的自定义名称
      } else if (platform.name === '其他') {
        // 清空自定义名称，等待用户输入
        updatedLink.customName = '';
      } else {
        // 非"其他"平台，删除自定义名称字段
        delete updatedLink.customName;
      }
      
      currentSocialLink.value = updatedLink;
    };

    // 确认删除社交媒体链接
    const confirmDeleteSocialLink = () => {
      if (confirm(`确定要删除"${currentSocialLink.value.name}"吗？`)) {
        deleteSocialLink(currentSocialLink.value.id);
        closeSocialEditModal();
      }
    };

    // 打开社交媒体链接
    const openSocialLink = (link) => {
      if (link && link.url) {
        // 确保URL有协议前缀
        let url = link.url;
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          url = 'https://' + url;
        }
        window.open(url, '_blank');
      }
    };

    const editSocialLink = (link) => {
      socialEditType.value = 'edit';
      // 创建对象的副本避免直接修改原对象
      currentSocialLink.value = { ...link };
      showSocialEditModal.value = true;
    };

    const closeSocialEditModal = () => {
      showSocialEditModal.value = false;
      currentSocialLink.value = null;
    };

    const saveSocialLink = () => {
      // 表单验证
      if (!currentSocialLink.value.name) {
        alert('请选择平台');
        return;
      }

      // 如果选择的是"其他"平台，则需要验证自定义平台名称
      if (currentSocialLink.value.name === '其他' && !currentSocialLink.value.customName) {
        alert('请输入平台名称');
        return;
      }

      if (!currentSocialLink.value.username) {
        alert('请输入用户名');
        return;
      }

      if (socialEditType.value === 'add') {
        // 添加新链接
        socialLinks.value.push(currentSocialLink.value);
      } else {
        // 更新现有链接
        const index = socialLinks.value.findIndex(link => link.id === currentSocialLink.value.id);
        if (index !== -1) {
          socialLinks.value[index] = { ...currentSocialLink.value };
        }
      }

      // 保存到本地存储
      saveSocialLinks();

      // 关闭弹窗
      closeSocialEditModal();
    };

    // 加载社交媒体链接
    const loadSocialLinks = () => {
      try {
        const savedLinks = ElectronStore.get('socialLinks');
        if (savedLinks && Array.isArray(savedLinks)) {
          socialLinks.value = savedLinks;
        } else {
          // 如果没有保存的数据，初始化默认数据
          socialLinks.value = [
            {
              id: '1',
              name: '个人网站',
              username: 'zhangming.com',
              url: 'https://zhangming.com',
              icon: 'language',
              color: '#0077FF',
              bgColor: 'rgba(0, 119, 255, 0.1)',
              type: 'website'
            },
            {
              id: '2',
              name: '微博',
              username: '@张明设计',
              url: 'https://weibo.com/zhangmingsheji',
              icon: 'webhook',
              color: '#1DA1F2',
              bgColor: 'rgba(29, 161, 242, 0.1)',
              type: 'weibo'
            },
            {
              id: '3',
              name: '知乎',
              username: '@张明',
              url: 'https://zhihu.com/people/zhangming',
              icon: 'diversity_3',
              color: '#00AAFF',
              bgColor: 'rgba(0, 170, 255, 0.1)',
              type: 'zhihu'
            }
          ];
          // 保存默认数据
          saveSocialLinks();
        }
      } catch (error) {
        console.error('加载社交媒体链接失败:', error);
      }
    };

    // 保存社交媒体链接
    const saveSocialLinks = () => {
      try {
        ElectronStore.set('socialLinks', socialLinks.value);
      } catch (error) {
        console.error('保存社交媒体链接失败:', error);
      }
    };

    // 删除社交媒体链接
    const deleteSocialLink = (id) => {
      const index = socialLinks.value.findIndex(link => link.id === id);
      if (index !== -1) {
        socialLinks.value.splice(index, 1);
        saveSocialLinks();
      }
    };
    
    return {
      logout,
      showStyleSettings,
      activeEffect,
      opacity,
      openStyleSettings,
      closeStyleSettings,
      selectEffect,
      applyStyleSettings,
      darkMode,
      fileInput,
      avatarImage,
      coverImage,
      previewImage,
      showImageUploader,
      uploadTarget,
      openAvatarUpload,
      openCoverUpload,
      closeImageUploader,
      triggerFileInput,
      handleFileChange,
      applyImageChange,
      // 添加个人信息相关的状态和方法
      userName,
      userBio,
      userCompany,
      userLocation,
      userEmail,
      currentEditing,
      editValue,
      showEditInput,
      startEditing,
      saveEdit,
      cancelEdit,
      // 添加统计数据状态
      taskCompletionRate,
      completedTasksCount,
      habitsCount,
      notesCount,
      achievements,
      filteredAchievements,
      showAllAchievements,
      toggleShowAll,
      getRomanNumeral,
      showAchievementModal,
      selectedAchievement,
      selectedTier,
      showAchievementDetails,
      closeAchievementDetails,
      selectTier,
      // 添加活动相关方法
      activities,
      formatActivityTime,
      getActivityIconStyle,
      getActivityTitle,
      refreshActivities,
      // 添加社交媒体相关状态和方法
      socialLinks,
      showSocialEditModal,
      currentSocialLink,
      socialEditType,
      socialPlatforms,
      // 添加社交媒体相关方法
      addSocialLink,
      editSocialLink,
      saveSocialLink,
      closeSocialEditModal,
      deleteSocialLink,
      openSocialLink,
      selectPlatform,
      confirmDeleteSocialLink,
      // 工作效率趋势图数据
      weeklyTaskCompletion,
      weekDays,
      weeklyTaskData,
      weeklyHabitData,
      // 生成曲线路径
      generateLinePath,
      // 为SVG生成平滑曲线路径
      generateSvgPath,
      // Tooltip 相关
      tooltipData,
      showTooltip,
      hideTooltip,
      chartPadding, // Expose chartPadding to the template
      loadChartData,
      formatDate,
      adjustYValueForVisualPadding, // Expose to template
      sidebarUserName, // Expose to template for sidebar
      sidebarUserEmail, // For sidebar
    };
  },
  async created() {
    // ... existing code if any ...
    
    // 加载用户数据
    await this.loadUserData();
    
    // 更新夜猫子成就
    this.updateNightOwlAchievement();
  },
  methods: {
    // ... existing code ...
    
    /**
     * 更新夜猫子成就状态
     */
    async updateNightOwlAchievement() {
      try {
        // 检查当前时间是否符合夜猫子成就条件
        const nightOwlStreak = await achievementService.updateNightOwlStreak();
        if (nightOwlStreak > 0) {
          console.log(`当前夜猫子连续记录: ${nightOwlStreak}天`);
        }
      } catch (error) {
        console.error('更新夜猫子成就失败:', error);
      }
    },
    
    // ... existing code ...
  }
};
</script>

<style>
/* 个人主页特定样式 */
.profile-header-section {
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  position: relative;
  --text-color-adjustment: calc((100 - var(--opacity, 75)) / 100);
  --text-color: rgba(0, 0, 0, calc(0.87 + var(--text-color-adjustment) * 0.13));
  --text-secondary-color: rgba(0, 0, 0, calc(0.6 + var(--text-color-adjustment) * 0.2));
}

.profile-cover-image {
  height: 100%;
  background-image: url('@/assets/images/profile-cover.jpg');
  background-size: cover;
  background-position: center;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.cover-change-btn {
  position: absolute;
  right: 20px;
  top: 20px;
  background-color: rgba(var(--bg-color, 255, 255, 255), 0.7);
  border-radius: 20px;
  padding: 6px 12px;
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s ease;
  z-index: 2;
  color: var(--text-color);
  backdrop-filter: blur(4px);
}

.cover-change-btn:hover {
  background-color: rgba(var(--bg-color, 255, 255, 255), 0.85);
  transform: translateY(-1px);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.cover-change-btn i {
  font-size: 16px;
  color: inherit;
  transition: color 0.3s ease;
}

/* 深色模式下按钮适配 */
.dark-mode .cover-change-btn {
  --bg-color: 50, 50, 50;
}

.profile-header-content {
  padding: 30px;
  display: flex;
  position: relative;
  z-index: 2;
  background: none;
  margin-top: 150px;
}

/* 添加一个新的内容背景容器，将渐变效果分离 */
.profile-header-section::after {
  content: '';
  position: absolute;
  top: 190px;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, calc(var(--opacity, 75) / 100));
  z-index: 1;
  border-radius: 0 0 12px 12px;
  transition: all 0.3s ease;
}

.frosted-glass::after {
  backdrop-filter: blur(10px) saturate(180%);
  -webkit-backdrop-filter: blur(10px) saturate(180%);
  background: rgba(255, 255, 255, calc(var(--opacity, 75) / 100 * 0.8));
}

.gaussian-blur::after {
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  background: rgba(255, 255, 255, calc(var(--opacity, 75) / 100 * 0.7));
}

.profile-avatar-container {
  margin-top: -50px;
  margin-right: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.profile-avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  border: 5px solid white;
  overflow: hidden;
  position: relative;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  cursor: pointer;
}

.profile-avatar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle, transparent 60%, rgba(0, 0, 0, 0.4) 100%);
  opacity: 0;
  z-index: 1;
  transition: opacity 0.3s ease;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.4s ease;
}

.avatar-change-btn {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: all 0.3s ease;
  z-index: 2;
}

.avatar-change-btn i {
  font-size: 24px;
  transform: translateY(10px);
  transition: all 0.3s ease;
  background-color: rgba(0, 0, 0, 0.5);
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(2px);
}

.profile-avatar:hover::before {
  opacity: 1;
}

.profile-avatar:hover img {
  transform: scale(1.08);
}

.profile-avatar:hover .avatar-change-btn {
  opacity: 1;
}

.profile-avatar:hover .avatar-change-btn i {
  transform: translateY(0);
}

.profile-avatar:active img {
  transform: scale(1.05);
}

.dark-mode .profile-avatar {
  border-color: rgba(30, 30, 30, 0.8);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}

.profile-info {
  flex: 1;
  padding-top: 15px;
  color: var(--text-color);
  position: relative;
  z-index: 3;
  transition: color 0.3s ease;
}

.profile-name-container {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 5px;
  position: relative;
}

.profile-name {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  color: var(--text-color);
  transition: color 0.3s ease;
}

.profile-status {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  padding: 3px 10px;
  border-radius: 20px;
  background-color: rgba(0, 0, 0, 0.05);
}

.profile-status .status-text {
  color: var(--text-color);
  transition: color 0.3s ease;
}

.profile-status.online .status-dot {
  background-color: #4CAF50;
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.profile-bio {
  font-size: 14px;
  color: var(--text-secondary-color);
  margin-bottom: 15px;
  position: relative;
  padding: 4px 8px;
  border-radius: 6px;
  transition: all 0.2s ease, color 0.3s ease;
}

.profile-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.profile-meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: var(--text-secondary-color);
  position: relative;
  padding: 4px 8px;
  border-radius: 6px;
  transition: all 0.2s ease, color 0.3s ease;
}

.profile-meta-item i {
  font-size: 16px;
  opacity: 0.8;
  color: var(--text-secondary-color);
  transition: color 0.3s ease;
}

.profile-actions {
  display: flex;
  align-items: flex-start;
  margin-top: 30px;
}

.share-profile-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 32px;
  border-radius: 16px;
  border: none;
  cursor: pointer;
  font-size: 13px;
  margin-top: 12px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  background-color: white;
  color: #666;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.share-profile-btn:hover {
  background-color: var(--primary-color);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(88, 76, 228, 0.2);
}

.share-profile-btn i {
  font-size: 16px;
  margin-right: 4px;
}

/* 可编辑项目样式 */
.editable-item {
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 4px 8px;
  border-radius: 6px;
}

.editable-item:hover {
  background-color: rgba(88, 76, 228, 0.08);
  transform: scale(1.02);
  color: var(--primary-color);
  box-shadow: 0 3px 8px rgba(88, 76, 228, 0.12);
}

.editable-item:active {
  transform: scale(0.98);
  box-shadow: 0 1px 3px rgba(88, 76, 228, 0.1);
}

.edit-overlay {
  display: none;
}

.edit-icon {
  display: none;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.stat-card {
  background-color: white;
  border-radius: 10px;
  padding: 12px;
  position: relative;
  transition: all 0.2s ease;
  overflow: hidden;
  box-shadow: none;
  z-index: 1;
  height: 90px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border: none;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-color);
  transition: all 0.3s ease;
  position: relative;
  z-index: 2;
  align-self: flex-start;
  margin-top: 4px;
}

.stat-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
  transition: all 0.3s ease;
  position: relative;
  z-index: 2;
  align-self: flex-start;
  margin-top: auto;
  margin-bottom: 4px;
}

.stat-icon {
  position: absolute;
  bottom: -15px;
  right: -15px;
  z-index: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  opacity: 0.15;
  transition: opacity 0.3s ease, transform 0.3s ease;
  transform-origin: bottom right;
}

.stat-icon i {
  font-size: 60px;
}

.stat-card:hover .stat-icon {
  opacity: 0.25;
  transform: scale(1.1);
}

/* 当侧边栏悬停或展开时调整数据展示 */
body[data-sidebar-hovered="true"] .stat-value,
body[data-sidebar-hovered="true"] .stat-label {
  text-align: center;
}

body[data-sidebar-hovered="true"] .stat-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}



.skills-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.skill-tag {
  padding: 6px 12px;
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 20px;
  font-size: 12px;
  transition: all 0.2s ease;
  cursor: default;
}

.skill-tag:hover {
  background-color: rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.skill-tag.primary {
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  cursor: pointer;
}

.skill-tag.primary:hover {
  background-color: rgba(88, 76, 228, 0.2);
}

.activity-timeline {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 5px;
}

.timeline-item {
  display: flex;
  gap: 15px;
  position: relative;
}

.timeline-item:not(:last-child):before {
  content: '';
  position: absolute;
  top: 30px;
  left: 14px;
  bottom: -20px;
  width: 2px;
  background-color: rgba(0, 0, 0, 0.05);
}

.timeline-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.timeline-icon i {
  font-size: 16px;
}

.timeline-content {
  flex: 1;
  padding-top: 5px;
}

.timeline-title {
  font-size: 14px;
  margin-bottom: 5px;
}

.timeline-title .highlight {
  color: var(--primary-color);
  font-weight: 500;
}

.timeline-time {
  font-size: 12px;
  color: var(--text-secondary);
}

.social-links {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.social-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 15px;
  border-radius: 8px;
  text-decoration: none;
  color: var(--text-color);
  transition: transform 0.2s ease, background-color 0.2s ease;
  position: relative;
  cursor: pointer;
}

.social-link:hover {
  background-color: rgba(0, 0, 0, 0.02);
  transform: translateY(-2px);
}

.social-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.3s ease;
  cursor: pointer;
  position: relative;
  z-index: 2;
}

.social-icon:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.dark-mode .social-icon:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  background-color: rgba(255, 255, 255, 0.05);
}

.social-icon:active {
  transform: scale(0.95);
}

.social-info {
  flex: 1;
  transition: transform 0.2s ease;
}

.social-name {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 3px;
}

.social-username {
  font-size: 12px;
  color: var(--text-secondary);
}

.social-link:active .social-info {
  transform: scale(0.98);
}

.add-social-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  border-radius: 8px;
  border: 1px dashed rgba(0, 0, 0, 0.1);
  background: none;
  color: var(--primary-color);
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-social-btn:hover {
  background-color: rgba(88, 76, 228, 0.05);
  border-color: var(--primary-color);
}

.achievements-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.achievement-modern {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  transition: all 0.2s ease;
  position: relative;
  background-color: rgba(var(--card-bg-color, 255, 255, 255), 0.5);
  cursor: pointer;
  height: 72px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.03);
  box-shadow: none;
}

.achievement-modern:hover {
  background-color: rgba(var(--card-bg-color, 255, 255, 255), 0.8);
  transform: translateY(-1px);
  border-color: rgba(0, 0, 0, 0.06);
  box-shadow: none;
}

.achievement-tier-badge {
  position: absolute;
  right: 0;
  top: 0;
  height: 18px;
  padding: 0 8px;
  border-radius: 0 8px 0 8px;
  font-size: 10px;
  font-weight: 600;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 1px;
}

.achievement-icon-modern {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.achievement-icon-modern i {
  font-size: 18px;
}

.achievement-details-modern {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.achievement-name-modern {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 2px;
  display: flex;
  align-items: center;
  color: var(--text-color, rgba(0, 0, 0, 0.87));
}

.achievement-description-modern {
  font-size: 12px;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 6px;
}

.achievement-progress-modern {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 16px;
}

.progress-bar-modern {
  flex: 1;
  height: 4px;
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill-modern {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.progress-text-modern {
  font-size: 10px;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  min-width: 32px;
  text-align: right;
}

.achievement-unlocked-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #4CAF50;
}

.achievement-unlocked-badge i {
  font-size: 12px;
}

/* 深色模式适配 */
.dark-mode .achievement-modern {
  --card-bg-color: 45, 45, 45;
  border: 1px solid rgba(255, 255, 255, 0.03);
  box-shadow: none;
}

.dark-mode .achievement-modern:hover {
  background-color: rgba(var(--card-bg-color, 45, 45, 45), 1);
  border-color: rgba(255, 255, 255, 0.06);
  box-shadow: none;
}

.show-more-btn, .show-less-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px;
  margin-top: 5px;
  cursor: pointer;
  border-radius: 8px;
  transition: all 0.2s ease;
  font-size: 13px;
  color: var(--primary-color);
}

.show-more-btn:hover, .show-less-btn:hover {
  background-color: rgba(88, 76, 228, 0.05);
}

.show-more-btn i, .show-less-btn i {
  font-size: 16px;
}

.settings-btn {
  position: absolute;
  right: 20px;
  bottom: 20px;
  width: 40px;
  height: 36px;
  border-radius: 10px;
  border: none;
  background-color: #f0f0f0;
  color: #555;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 3;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.settings-btn:hover {
  background-color: var(--primary-color);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(88, 76, 228, 0.2);
}

.settings-btn i {
  font-size: 18px;
}

/* 样式设置弹窗 */
.style-settings-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  animation: fadeIn 0.2s ease;
}

.style-settings-container {
  width: 360px;
  background-color: var(--card-bg-color, white);
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  z-index: 10001; /* 添加z-index */
}

.style-settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.style-settings-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  transition: color 0.3s ease;
}

.close-btn {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
  transition: all 0.2s ease;
}

.close-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.style-settings-content {
  padding: 20px;
}

.style-settings-content h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  transition: color 0.3s ease;
}

.effect-options {
  margin-bottom: 20px;
}

.effect-option-group {
  display: flex;
  gap: 12px;
}

.effect-option {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 10px;
  border-radius: 8px;
}

.effect-option:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.effect-option.active {
  background-color: rgba(88, 76, 228, 0.08);
}

.effect-preview {
  width: 80px;
  height: 50px;
  border-radius: 6px;
  margin-bottom: 8px;
  background-image: url('@/assets/images/profile-cover.jpg');
  background-size: cover;
  position: relative;
  overflow: hidden;
}

.effect-preview::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50%;
  border-radius: 0 0 6px 6px;
}

.normal-effect::after {
  background-color: rgba(255, 255, 255, 0.75);
}

.frosted-effect::after {
  backdrop-filter: blur(10px) saturate(180%);
  -webkit-backdrop-filter: blur(10px) saturate(180%);
  background-color: rgba(255, 255, 255, 0.6);
}

.gaussian-effect::after {
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  background-color: rgba(255, 255, 255, 0.55);
}

.effect-option span {
  font-size: 13px;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
  transition: color 0.3s ease;
}

.effect-option.active span {
  color: var(--primary-color);
  font-weight: 500;
}

.opacity-setting {
  margin-bottom: 24px;
}

.opacity-slider {
  width: 100%;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
  outline: none;
}

.opacity-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--primary-color);
  cursor: pointer;
}

.style-settings-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.cancel-btn, .apply-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn {
  background: none;
  border: 1px solid rgba(0, 0, 0, 0.1);
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
}

.cancel-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.apply-btn {
  background-color: var(--primary-color);
  border: none;
  color: white;
}

.apply-btn:hover {
  background-color: #4a3fd9;
  transform: translateY(-2px);
  box-shadow: 0 3px 8px rgba(88, 76, 228, 0.2);
}

/* 深色模式下弹窗颜色适配 */
.dark-mode .style-settings-container {
  --card-bg-color: #2d2d2d;
  --card-text-color: rgba(255, 255, 255, 0.87);
  --card-text-secondary: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.dark-mode .style-settings-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.dark-mode .close-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .effect-option:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .effect-option.active {
  background-color: rgba(88, 76, 228, 0.15);
}

.dark-mode .cancel-btn {
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.dark-mode .cancel-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.9);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* 添加封面图片样式 */
.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
}

/* 图片上传弹窗样式 */
.image-upload-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  animation: fadeIn 0.25s ease;
}

.image-upload-container {
  width: 450px;
  background-color: var(--card-bg-color, white);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  animation: slideIn 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  border: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 10001; /* 添加z-index */
}

.image-upload-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.image-upload-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.image-upload-header .close-btn {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: transparent;
  border: none;
  outline: none;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
  padding: 0;
}

.image-upload-header .close-btn i {
  font-size: 18px;
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.image-upload-header .close-btn:hover {
  background-color: rgba(0, 0, 0, 0.04);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.image-upload-header .close-btn:hover i {
  transform: rotate(90deg);
}

.image-upload-content {
  padding: 18px;
}

.image-preview-container {
  width: 100%;
  height: 250px;
  margin-bottom: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--preview-bg-color, #f5f5f5);
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.avatar-preview {
  height: 200px;
  width: 200px;
  object-fit: cover;
  border-radius: 50%;
}

.cover-preview {
  width: 100%;
  max-height: 250px;
  object-fit: cover;
  border-radius: 8px;
}

.upload-placeholder {
  width: 100%;
  height: 200px;
  border: 2px dashed rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 18px;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
}

.upload-placeholder:hover {
  border-color: var(--primary-color);
  background-color: rgba(88, 76, 228, 0.02);
}

.upload-placeholder i {
  font-size: 48px;
  color: var(--placeholder-icon-color, #ccc);
  margin-bottom: 12px;
  transition: color 0.3s ease;
}

.upload-placeholder p {
  margin: 0 0 8px 0;
  font-size: 15px;
  font-weight: 500;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.upload-placeholder span {
  font-size: 13px;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
}

.upload-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.upload-actions .cancel-btn,
.upload-actions .select-btn,
.upload-actions .apply-btn {
  padding: 6px 14px;
  border-radius: 5px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  height: 32px;
  display: flex;
  align-items: center;
}

.upload-actions .cancel-btn {
  background: none;
  border: 1px solid rgba(0, 0, 0, 0.08);
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
}

.upload-actions .cancel-btn:hover {
  background-color: rgba(0, 0, 0, 0.03);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.upload-actions .select-btn,
.upload-actions .apply-btn {
  background-color: var(--primary-color);
  border: none;
  color: white;
}

.upload-actions .select-btn:hover,
.upload-actions .apply-btn:hover {
  background-color: #4a3fd9;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(88, 76, 228, 0.2);
}

/* 暗黑模式适配 */
.dark-mode .image-upload-modal {
  background-color: rgba(0, 0, 0, 0.4);
}

.dark-mode .image-upload-container {
  --card-bg-color: #2c2c2c;
  --card-text-color: rgba(255, 255, 255, 0.87);
  --card-text-secondary: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.dark-mode .image-upload-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.dark-mode .image-upload-header .close-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .image-preview-container {
  --preview-bg-color: #222;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.dark-mode .upload-placeholder {
  border: 2px dashed rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

.dark-mode .upload-placeholder:hover {
  border-color: var(--primary-color);
  background-color: rgba(88, 76, 228, 0.05);
}

.dark-mode .upload-placeholder i {
  --placeholder-icon-color: #444;
}

.dark-mode .upload-actions .cancel-btn {
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.7);
}

.dark-mode .upload-actions .cancel-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.9);
}

/* 编辑输入弹窗样式 */
.edit-input-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  animation: fadeIn 0.25s ease;
}

.edit-input-container {
  width: 360px;
  background-color: var(--card-bg-color, white);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  animation: slideIn 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  border: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 10001; /* 添加z-index */
}

.edit-input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.edit-input-header h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.edit-input-header .close-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: transparent;
  border: none;
  outline: none;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
  padding: 0;
}

.edit-input-header .close-btn i {
  font-size: 18px;
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.edit-input-header .close-btn:hover {
  background-color: rgba(0, 0, 0, 0.04);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.edit-input-header .close-btn:hover i {
  transform: rotate(90deg);
}

.edit-input-content {
  padding: 16px;
}

.edit-field-input, .edit-field-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 6px;
  font-size: 14px;
  margin-bottom: 16px;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  background-color: transparent;
  transition: all 0.2s ease;
}

.edit-field-textarea {
  min-height: 90px;
  resize: vertical;
  font-family: inherit;
  line-height: 1.5;
}

.edit-field-input:focus, .edit-field-textarea:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.15);
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 4px;
}

.edit-actions .cancel-btn, 
.edit-actions .apply-btn {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  height: 30px;
  display: flex;
  align-items: center;
}

.edit-actions .cancel-btn {
  background: none;
  border: 1px solid rgba(0, 0, 0, 0.08);
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
}

.edit-actions .cancel-btn:hover {
  background-color: rgba(0, 0, 0, 0.03);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.edit-actions .apply-btn {
  background-color: var(--primary-color);
  border: none;
  color: white;
}

.edit-actions .apply-btn:hover {
  background-color: #4a3fd9;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(88, 76, 228, 0.2);
}

.dark-mode .edit-input-modal {
  background-color: rgba(0, 0, 0, 0.4);
}

.dark-mode .edit-input-container {
  --card-bg-color: #2c2c2c;
  --card-text-color: rgba(255, 255, 255, 0.87);
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.dark-mode .edit-input-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.dark-mode .edit-input-header .close-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .edit-field-input, 
.dark-mode .edit-field-textarea {
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.87);
  background-color: rgba(255, 255, 255, 0.02);
}

.dark-mode .edit-actions .cancel-btn {
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.7);
}

.dark-mode .edit-actions .cancel-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.9);
}

/* 深色模式下的文字颜色自适应 */
.dark-mode .profile-header-section {
  --text-color: rgba(255, 255, 255, calc(0.87 + var(--text-color-adjustment) * 0.13));
  --text-secondary-color: rgba(255, 255, 255, calc(0.7 + var(--text-color-adjustment) * 0.15));
}

/* 调整毛玻璃效果下的文字对比度 */
.frosted-glass {
  --text-color-adjustment: calc((100 - var(--opacity, 75)) / 100 * 1.2);
}

/* 调整高斯模糊效果下的文字对比度 */
.gaussian-blur {
  --text-color-adjustment: calc((100 - var(--opacity, 75)) / 100 * 1.4);
}

/* 白昼模式下增强卡片样式 */
.stat-card.light-mode {
  border: none;
  box-shadow: none;
}

.stat-card.light-mode .stat-label {
  color: rgba(0, 0, 0, 0.7);
}

.stat-card.light-mode .stat-icon {
  opacity: 0.2;
}

.stat-card.light-mode:hover .stat-icon {
  opacity: 0.3;
}

/* 成就详情弹窗样式 */
.achievement-details-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  animation: fadeIn 0.2s ease;
}

.achievement-details-container {
  width: 520px;
  max-width: 90vw;
  background-color: var(--card-bg-color, white);
  border-radius: 16px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  z-index: 10001; /* 添加z-index */
}

.achievement-details-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.achievement-details-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.achievement-details-header .close-btn {
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.achievement-details-header .close-btn i {
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.achievement-details-header .close-btn:hover i {
  transform: rotate(90deg);
}

.achievement-details-content {
  padding: 0;
  overflow-y: auto;
  flex: 1;
}

.achievement-details-layout {
  display: flex;
  height: 100%;
}

.achievement-left-panel {
  width: 180px;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-right: 1px solid rgba(0, 0, 0, 0.05);
  background-color: rgba(0, 0, 0, 0.01);
}

.achievement-right-panel {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.achievement-icon.large {
  width: 80px;
  height: 80px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
  margin-bottom: 14px;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
  position: relative;
}

.achievement-icon.large i {
  font-size: 32px;
}

.achievement-series-status {
  position: relative;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.series-progress {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
  background-color: rgba(0, 0, 0, 0.04);
  padding: 4px 10px;
  border-radius: 16px;
}

.current-tier {
  color: var(--primary-color);
}

.tier-separator {
  margin: 0 3px;
  opacity: 0.5;
}

.unlock-date {
  font-size: 12px;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.5));
  margin-top: 8px;
  text-align: center;
}

.achievement-overview {
  width: 100%;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.overview-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
  margin-bottom: 12px;
  text-align: center;
}

.overview-tiers {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
}

.overview-tier-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.overview-tier-dot:hover {
  transform: scale(1.2);
}

.overview-tier-dot.active {
  transform: scale(1.3);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.2);
}

.next-target {
  width: 100%;
  position: relative;
  margin-top: 12px;
}

.next-target-label {
  font-size: 12px;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
  margin-bottom: 4px;
}

.next-target-value {
  font-size: 13px;
  font-weight: 500;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  margin-bottom: 6px;
  text-align: right;
}

.next-target-progress {
  height: 4px;
  background-color: var(--primary-color);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.achievement-core-info {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.achievement-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  line-height: 1.3;
}

.achievement-tier {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 5px;
  border-radius: 4px;
  margin-left: 6px;
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
}

.achievement-category {
  margin-bottom: 12px;
}

.category-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  color: var(--card-text-color);
}

.achievement-unlocked-info {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #4CAF50;
  font-size: 12px;
  margin-top: 6px;
  padding: 3px 8px;
  border-radius: 16px;
  background-color: rgba(76, 175, 80, 0.1);
}

.achievement-unlocked-info i {
  font-size: 14px;
}

.achievement-detail-section {
  margin-bottom: 20px;
}

.achievement-detail-section h4 {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 10px 0;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
}

.achievement-description {
  font-size: 14px;
  line-height: 1.5;
  margin: 0 0 16px 0;
  color: var(--card-text-color);
}

.achievement-progress-large {
  margin-top: 16px;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 13px;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}

.progress-bar {
  height: 6px;
  width: 100%;
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: var(--primary-color);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.achievement-path {
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  padding-top: 20px;
}

.achievement-path h4 {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 12px 0;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
}

.achievement-path-list {
  display: flex;
  flex-direction: column;
  position: relative;
  margin-left: 4px;
}

.achievement-path-item {
  display: flex;
  cursor: pointer;
  padding: 8px 10px;
  border-radius: 8px;
  transition: all 0.2s ease;
  position: relative;
}

.achievement-path-item:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.achievement-path-item.locked {
  opacity: 0.8;
}

.achievement-path-item.selected {
  background-color: rgba(88, 76, 228, 0.08);
}

.path-item-connector {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 10px;
  position: relative;
  width: 16px;
  flex-shrink: 0;
}

.path-item-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  z-index: 2;
}

.path-item-line {
  position: absolute;
  width: 2px;
  top: 16px;
  bottom: -8px;
  background-color: rgba(0, 0, 0, 0.08);
  z-index: 1;
}

.path-item-content {
  flex: 1;
  padding-top: 1px;
}

.path-item-title {
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 3px;
  display: flex;
  align-items: center;
}

.path-item-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 3px;
}

.progress-bar.small {
  height: 4px;
  flex: 1;
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 2px;
  overflow: hidden;
}

.progress-text {
  font-size: 11px;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
  min-width: 40px;
  text-align: right;
}

.path-item-unlocked {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 3px;
  color: #4CAF50;
  font-size: 11px;
}

.path-item-unlocked i {
  font-size: 13px;
}

/* 深色模式适配 */
.dark-mode .achievement-details-container {
  --card-bg-color: #2c2c2c;
  --card-text-color: rgba(255, 255, 255, 0.87);
  --card-text-secondary: rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.dark-mode .achievement-details-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.dark-mode .achievement-left-panel {
  border-right: 1px solid rgba(255, 255, 255, 0.05);
  background-color: rgba(255, 255, 255, 0.02);
}

.dark-mode .achievement-path {
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.dark-mode .path-item-line {
  background-color: #888;
}

.dark-mode .achievement-path-item:hover {
  background-color: rgba(255, 255, 255, 0.03);
}

.dark-mode .achievement-path-item.selected {
  background-color: rgba(88, 76, 228, 0.15);
}

.dark-mode .progress-bar,
.dark-mode .progress-bar.small {
  background-color: rgba(255, 255, 255, 0.08);
}

.achievement-category-status {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
}

.category-badge {
  display: inline-flex;
  padding: 3px 8px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
  color: var(--card-text-color);
  align-items: center;
}

.achievement-unlocked-info, .achievement-locked-info {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 16px;
  background-color: rgba(76, 175, 80, 0.1);
  margin-top: 0;
}

.achievement-unlocked-info {
  color: #4CAF50;
}

.achievement-locked-info {
  color: #9e9e9e;
  background-color: rgba(158, 158, 158, 0.1);
}

.achievement-unlocked-info i, .achievement-locked-info i {
  font-size: 14px;
}

.achievement-overview {
  width: 100%;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.overview-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
  margin-bottom: 8px;
  text-align: center;
}

.dark-mode .path-item-line {
  background-color: #888;
}

.dark-mode .path-item-line {
  background-color: #888;
}

.dark-mode .path-item-line {
  background-color: #fff;
}

/* 空活动状态样式 */
.empty-activities {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}

.empty-activities i {
  font-size: 36px;
  margin-bottom: 10px;
  opacity: 0.4;
}

.empty-activities p {
  font-size: 14px;
  margin: 0;
}

.dark-mode .empty-activities {
  color: rgba(255, 255, 255, 0.6);
}

/* 活动时间线相关样式增强 */
.timeline-item {
  transition: all 0.3s ease;
}

.timeline-item:hover {
  transform: translateX(2px);
}

.timeline-icon {
  transition: all 0.3s ease;
}

.timeline-item:hover .timeline-icon {
  transform: scale(1.05);
}

/* 动画效果 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.timeline-item {
  animation: fadeInUp 0.3s ease forwards;
}

.timeline-item:nth-child(1) { animation-delay: 0.05s; }
.timeline-item:nth-child(2) { animation-delay: 0.1s; }
.timeline-item:nth-child(3) { animation-delay: 0.15s; }
.timeline-item:nth-child(4) { animation-delay: 0.2s; }
.timeline-item:nth-child(5) { animation-delay: 0.25s; }

/* 社交媒体编辑弹窗样式 */
.social-edit-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  animation: fadeIn 0.2s ease;
}

.social-edit-container {
  width: 400px;
  background-color: var(--card-bg-color, white);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  animation: slideIn 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  border: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 10001; /* 添加z-index */
}

/* 添加模式下增加容器宽度 */
.social-edit-container.add-mode {
  width: 650px;
}

.social-edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 18px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

.social-edit-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.social-edit-content {
  padding: 18px;
}

/* 添加模式下的横向布局 */
.social-edit-content.add-mode {
  display: flex;
  padding: 0;
}

.social-platform-selector {
  margin-bottom: 20px;
}

/* 添加模式下的平台选择器样式 */
.social-platform-selector.add-mode {
  width: 280px;
  padding: 18px;
  margin-bottom: 0;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
  height: 100%;
}

.social-platform-selector h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
}

.platform-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}

/* 添加模式下的平台选项样式 */
.platform-options.add-mode {
  margin-bottom: 0;
}

.platform-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.platform-option:hover {
  background-color: rgba(0, 0, 0, 0.03);
  transform: translateY(-2px);
}

.platform-option.active {
  background-color: rgba(88, 76, 228, 0.08);
}

.platform-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
}

.platform-name {
  font-size: 12px;
  text-align: center;
}

.social-form {
  display: flex;
  flex-direction: column;
}

/* 添加模式下的表单样式 */
.social-form.add-mode {
  flex: 1;
  padding: 18px;
}

.dark-mode .social-edit-content.add-mode {
  border-color: rgba(255, 255, 255, 0.06);
}

.dark-mode .social-platform-selector.add-mode {
  border-color: rgba(255, 255, 255, 0.06);
}

.social-edit-header .close-btn {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: transparent;
  border: none;
  outline: none;
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
  padding: 0;
}

.social-edit-header .close-btn i {
  font-size: 18px;
  transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.social-edit-header .close-btn:hover {
  background-color: rgba(0, 0, 0, 0.04);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.social-edit-header .close-btn:hover i {
  transform: rotate(90deg);
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  font-size: 14px;
  margin-top: 4px;
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
  background-color: transparent;
  transition: all 0.2s ease;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.2);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}

.form-actions .cancel-btn,
.form-actions .apply-btn,
.form-actions .delete-btn {
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 4px;
}

.form-actions .cancel-btn {
  background: none;
  border: 1px solid rgba(0, 0, 0, 0.1);
  color: var(--card-text-secondary, rgba(0, 0, 0, 0.6));
}

.form-actions .cancel-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--card-text-color, rgba(0, 0, 0, 0.87));
}

.form-actions .apply-btn {
  background-color: var(--primary-color);
  border: none;
  color: white;
}

.form-actions .apply-btn:hover {
  background-color: #4a3fd9;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(88, 76, 228, 0.2);
}

.form-actions .apply-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.form-actions .delete-btn {
  background: rgb(211, 47, 47);
  border: none;
  color: white;
}

.form-actions .delete-btn:hover {
  background-color: rgb(229, 57, 53);
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(229, 57, 53, 0.3);
}

/* 深色模式下弹窗颜色适配 */
.dark-mode .social-edit-container {
  --card-bg-color: #2c2c2c;
  --card-text-color: rgba(255, 255, 255, 0.87);
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.dark-mode .social-edit-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.dark-mode .social-edit-header .close-btn:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .platform-option:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .platform-option.active {
  background-color: rgba(88, 76, 228, 0.15);
}

.dark-mode .social-edit-content {
  color: rgba(255, 255, 255, 0.87);
}

.dark-mode .form-group input,
.dark-mode .form-group textarea,
.dark-mode .form-group select {
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.87);
  background-color: rgba(255, 255, 255, 0.02);
}

.dark-mode .form-actions .cancel-btn {
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

.dark-mode .form-actions .apply-btn {
  background-color: #4a3fd9;
  border: none;
  color: white;
}

.dark-mode .form-actions .apply-btn:hover {
  background-color: #3a32b8;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(88, 76, 228, 0.2);
}

.dark-mode .form-actions .delete-btn {
  background: rgb(211, 47, 47);
  border: none;
  color: white;
}

.dark-mode .form-actions .delete-btn:hover {
  background-color: rgb(229, 57, 53);
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(229, 57, 53, 0.4);
}

.platform-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.platform-icon.small {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dark-mode .form-actions .delete-btn:hover {
  background-color: rgba(255, 107, 107, 0.15);
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(255, 107, 107, 0.2);
}

.efficiency-chart-container {
  position: relative;
  height: 180px;
  padding: 5px 5px 20px 5px;
}

.chart-header {
  display: flex;
  /* justify-content: space-between; */ /* Removed to allow legend to align left */
  justify-content: flex-start; /* Align legend to the left */
  align-items: center;
  margin-bottom: 15px;
  padding-left: 5px; /* Add some padding if chart-info is removed */
}

/* .chart-info class can be removed or commented out if no longer used */
/*
.chart-info {
  display: flex;
  flex-direction: column;
}
*/

/* .chart-value and .chart-label can be removed or commented out */

.chart-legend {
  display: flex;
  gap: 12px;
}

.legend-item {
  display: flex;
  align-items: center;
  font-size: 11px;
}

.color-box {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-right: 5px;
}

.color-box.tasks {
  background-color: rgba(88, 76, 228, 0.8);
}

.color-box.habits {
  background-color: rgba(78, 205, 196, 0.8);
}

.legend-text {
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}

.line-chart {
  position: relative;
  height: 120px;
  width: 100%;
  padding-bottom: 20px;
}

.chart-area {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 20px;
  background-image: linear-gradient(to bottom, transparent 9.09%, rgba(0, 0, 0, 0.02) 9.09%, rgba(0, 0, 0, 0.02) 9.19%, transparent 9.19%),
                    linear-gradient(to bottom, transparent 27.27%, rgba(0, 0, 0, 0.02) 27.27%, rgba(0, 0, 0, 0.02) 27.37%, transparent 27.37%),
                    linear-gradient(to bottom, transparent 45.45%, rgba(0, 0, 0, 0.02) 45.45%, rgba(0, 0, 0, 0.02) 45.55%, transparent 45.55%),
                    linear-gradient(to bottom, transparent 63.63%, rgba(0, 0, 0, 0.02) 63.63%, rgba(0, 0, 0, 0.02) 63.73%, transparent 63.73%),
                    linear-gradient(to bottom, transparent 81.81%, rgba(0, 0, 0, 0.02) 81.81%, rgba(0, 0, 0, 0.02) 81.91%, transparent 81.91%);
  border-radius: 4px;
  overflow: hidden;
}

.chart-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.chart-line {
  fill: none;
  stroke-width: 1.5px;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.chart-line.tasks-line {
  stroke: rgba(88, 76, 228, 0.8);
}

.chart-line.habits-line {
  stroke: rgba(78, 205, 196, 0.8);
}

.line-markers {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  /* pointer-events: none; removed */
}

.marker {
  position: absolute;
  width: 6px;
  height: 6px;
  transform: translate(-3px, 3px);
}

.marker-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: white;
  border: 1.5px solid rgba(88, 76, 228, 0.9);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  pointer-events: auto; /* Added */
  transition: transform 0.2s ease; /* Added for smooth scaling */
}

.marker-dot:hover {
  transform: scale(1.8); /* Added hover scale effect */
}

.marker-dot.tasks {
  border-color: rgba(88, 76, 228, 0.9);
}

.marker-dot.habits {
  border-color: rgba(78, 205, 196, 0.9);
}

.x-axis {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 16px;
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: var(--text-secondary, rgba(0, 0, 0, 0.6));
}

.x-axis div {
  flex: 1;
  text-align: center;
  font-weight: 500;
}

/* 深色模式适配 */
.dark-mode .chart-area {
  background-image: linear-gradient(to bottom, transparent 9.09%, rgba(255, 255, 255, 0.03) 9.09%, rgba(255, 255, 255, 0.03) 9.19%, transparent 9.19%),
                    linear-gradient(to bottom, transparent 27.27%, rgba(255, 255, 255, 0.03) 27.27%, rgba(255, 255, 255, 0.03) 27.37%, transparent 27.37%),
                    linear-gradient(to bottom, transparent 45.45%, rgba(255, 255, 255, 0.03) 45.45%, rgba(255, 255, 255, 0.03) 45.55%, transparent 45.55%),
                    linear-gradient(to bottom, transparent 63.63%, rgba(255, 255, 255, 0.03) 63.63%, rgba(255, 255, 255, 0.03) 63.73%, transparent 63.73%),
                    linear-gradient(to bottom, transparent 81.81%, rgba(255, 255, 255, 0.03) 81.81%, rgba(255, 255, 255, 0.03) 81.91%, transparent 81.91%);
}

.dark-mode .marker-dot {
  background-color: rgba(45, 45, 45, 0.9);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.chart-tooltip {
  position: absolute;
  background-color: var(--tooltip-bg, rgba(40, 40, 40, 0.85));
  backdrop-filter: blur(3px);
  color: var(--tooltip-text-color, #ffffff);
  padding: 6px 10px;
  border-radius: 5px;
  font-size: 11px;
  line-height: 1.3;
  pointer-events: none; /* So it doesn't interfere with mouse events on markers */
  /* opacity: 0; */ /* Controlled by v-if, direct opacity transition not needed */
  transition: transform 0.2s ease-out, opacity 0.2s ease-out;
  transform: translateY(5px); /* Initial position for animation */
  z-index: 1001; /* Ensure tooltip is above chart lines/markers */
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  white-space: nowrap;
}

.chart-tooltip .tooltip-date {
  font-size: 10px;
  opacity: 0.8;
  margin-bottom: 1px;
}

.chart-tooltip .tooltip-value {
  font-weight: 600;
  font-size: 12px;
}

.chart-tooltip .tooltip-type {
  font-size: 10px;
  opacity: 0.8;
  margin-top: 1px;
}

/* Dark mode specific tooltip colors if needed, otherwise handled by vars */
.dark-mode .chart-tooltip {
  --tooltip-bg: rgba(55, 55, 55, 0.85);
  --tooltip-text-color: #f0f0f0;
  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
}
</style> 