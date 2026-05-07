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
          <div class="user-email">{{ userEmail }}</div>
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
        <div class="page-title">备忘录</div>
        <div style="display: flex; gap: 12px; align-items: center; margin-right: 130px;">
          <div class="search-container">
            <input type="text" placeholder="搜索">
          </div>
          <ThemeSwitch v-model="darkMode" />
        </div>
      </div>
      
      <div class="welcome-section">
        <div class="welcome-title">我的备忘录</div>
        <div class="welcome-subtitle">记录您的想法和灵感</div>
      </div>
      
      <div class="dashboard-grid">
        <!-- 最近备忘录卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>最近备忘录</span>
            <div class="title-actions">
              <button class="add-note-btn" @click="openAddNoteModal">
                <i class="material-icons-round">add</i>
                <span>添加</span>
              </button>
              <div class="icon">
                <i class="material-icons-round" style="font-size: 16px;">note</i>
              </div>
            </div>
          </div>
          <div class="card-content">
            <div class="note-list">
              <div v-for="note in recentNotes" :key="note.id" class="note-item" @click="editNote(note.id)">
                <div class="note-content">
                  <div class="note-title">{{ note.title }}</div>
                  <div class="note-excerpt">{{ note.content.length > 120 ? note.content.substring(0, 120) + '...' : note.content }}</div>
                </div>
                <div class="note-meta">
                  <div class="note-date">{{ formatDateTime(note.updatedAt) }}</div>
                  <div class="note-tags">
                    <span v-for="tag in note.tags" :key="tag" class="tag">{{ tag }}</span>
                  </div>
                </div>
              </div>
              <div v-if="recentNotes.length === 0" class="empty-state">
                <div class="empty-icon">
                  <i class="material-icons-round">note</i>
                </div>
                <div class="empty-text">暂无笔记，点击添加按钮创建一个新笔记吧！</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 分类统计卡片 -->
        <div class="card">
          <div class="card-title">
            <span>笔记标签统计</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">label</i>
            </div>
          </div>
          <div class="card-content">
            <div class="category-stats">
              <div v-for="stat in tagStats" :key="stat.name" class="category-item">
                <div class="category-name">{{ stat.name }}</div>
                <div class="category-bar-container">
                  <div class="category-bar" :style="{
                    width: Math.min(100, stat.count * 10) + '%', 
                    backgroundColor: getTagColor(stat.name)
                  }"></div>
                  <div class="category-count">{{ stat.count }}</div>
                </div>
              </div>
              <div v-if="tagStats.length === 0" class="empty-state">
                <div class="empty-text">暂无标签统计数据</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 备忘录标签卡片 -->
        <div class="card">
          <div class="card-title">
            <span>最近编辑</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">history</i>
            </div>
          </div>
          <div class="card-content">
            <div class="recent-edits">
              <div v-for="edit in recentEdits" :key="edit.id" class="edit-item" @click="editNote(edit.id)">
                <div class="edit-info">
                  <div class="edit-title">{{ edit.title }}</div>
                  <div class="edit-time">{{ edit.time }}</div>
                </div>
                <div class="edit-action">
                  <i class="material-icons-round">edit</i>
                </div>
              </div>
              <div v-if="recentEdits.length === 0" class="empty-state">
                <div class="empty-text">暂无编辑记录</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- AI助手卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>AI笔记助手</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">smart_toy</i>
            </div>
          </div>
          <div class="card-content">
            <!-- 加载状态 -->
            <div v-if="isLoadingAiSuggestions" class="ai-loading-state">
              <div class="ai-loading-indicator">
                <i class="material-icons-round rotating">autorenew</i>
              </div>
              <div class="ai-loading-text">正在生成笔记建议...</div>
            </div>
            
            <!-- 建议内容 -->
            <div v-else>
              <div v-for="(suggestion, index) in aiSuggestions" :key="index" class="ai-suggestion">
                <div class="ai-icon">AI</div>
                <div class="ai-content">
                  <div class="ai-title">{{ suggestion.title }}</div>
                  <div class="ai-text">{{ suggestion.content }}</div>
                </div>
              </div>
              
              <!-- 无建议时的空状态 -->
              <div v-if="aiSuggestions.length === 0" class="empty-state ai-empty-state">
                <div class="empty-illustration">
                  <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="15" y="14" width="30" height="36" rx="2" stroke="#D0D0D0" stroke-width="1.5"/>
                    <path d="M20 25H40" stroke="#BDBDBD" stroke-width="1.5" stroke-linecap="round"/>
                    <path d="M20 32H40" stroke="#BDBDBD" stroke-width="1.5" stroke-linecap="round"/>
                    <path d="M20 39H33" stroke="#BDBDBD" stroke-width="1.5" stroke-linecap="round"/>
                    <circle cx="42" cy="42" r="10" stroke="#A0A0A0" stroke-width="1.5"/>
                    <path d="M42 38V42H46" stroke="#A0A0A0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
                <div class="empty-text">暂无笔记建议</div>
                <div class="minimal-btn" @click="loadAiSuggestions">
                  生成建议
                </div>
              </div>
              
              <!-- 已有建议时才显示刷新按钮 -->
              <div v-if="aiSuggestions.length > 0" class="minimal-btn-group">
                <div class="minimal-refresh-btn" @click="loadAiSuggestions">
                  <i class="material-icons-round">refresh</i>
                  <span>刷新</span>
                </div>
                <div class="minimal-clear-btn" @click="clearAiSuggestions">
                  <i class="material-icons-round">delete_outline</i>
                  <span>清空</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 笔记添加/编辑模态框 -->
  <!-- <Teleport to="body"> -->
    <transition name="note-modal-fade">
      <div v-if="showNoteModal" class="note-modal-backdrop" @click.self="closeNoteModal">
        <div class="note-modal" :class="{ 'dark-mode': darkMode }" z-index="10001">
          <div class="note-modal-header">
            <div class="note-modal-title">
              <div class="note-icon-container">
                <i class="material-icons-round">edit_note</i>
              </div>
              <h3>{{ editingNote.id ? '编辑笔记' : '创建新笔记' }}</h3>
            </div>
            <div class="note-modal-actions">
              <button class="icon-button" @click="closeNoteModal">
                <i class="material-icons-round">close</i>
              </button>
            </div>
          </div>
          
          <div class="note-modal-body">
            <div class="note-form">
              <!-- 标题输入区 -->
              <div class="form-group note-title-group">
                <input 
                  type="text" 
                  v-model="editingNote.title" 
                  placeholder="笔记标题" 
                  class="note-title-input"
                  ref="noteTitleInput"
                >
              </div>
              
              <!-- 标签选择区 -->
              <div class="note-tags-container">
                <div 
                  v-for="tag in availableTags" 
                  :key="tag"
                  class="note-tag-chip"
                  :class="{ 'selected': editingNote.tags.includes(tag) }"
                  @click="toggleNoteTag(tag)"
                >
                  <span>{{ tag }}</span>
                </div>
                <div class="note-tag-chip add-tag" @click="showAddTagInput = true" v-if="!showAddTagInput">
                  <i class="material-icons-round">add</i>
                  <span>添加标签</span>
                </div>
                <div class="add-tag-input-container" v-if="showAddTagInput">
                  <input 
                    type="text" 
                    v-model="newTagName" 
                    placeholder="新标签名称" 
                    class="add-tag-input"
                    ref="tagInput"
                    @keyup.enter="addNewTag"
                    @blur="cancelAddTag"
                  >
                  <button class="tag-action-btn" @click="addNewTag">
                    <i class="material-icons-round">check</i>
                  </button>
                  <button class="tag-action-btn" @click="cancelAddTag">
                    <i class="material-icons-round">close</i>
                  </button>
                </div>
              </div>
              
              <!-- 内容编辑区 -->
              <div class="form-group note-content-group">
                <textarea 
                  v-model="editingNote.content" 
                  placeholder="在这里输入笔记内容..." 
                  class="note-content-input"
                  rows="12"
                ></textarea>
              </div>
            </div>
          </div>
          
          <div class="note-modal-footer">
            <div class="note-attachment-actions">
              <button class="attachment-btn" title="添加图片">
                <i class="material-icons-round">image</i>
              </button>
              <button class="attachment-btn" title="添加文件">
                <i class="material-icons-round">attach_file</i>
              </button>
              <button class="attachment-btn" title="添加待办">
                <i class="material-icons-round">check_box</i>
              </button>
            </div>
            <div class="note-submit-actions">
              <button 
                v-if="editingNote.id" 
                class="delete-note-btn" 
                @click="confirmDeleteNote"
                title="删除笔记"
              >
                <i class="material-icons-round">delete</i>
                <span>删除</span>
              </button>
              <button class="cancel-btn" @click="closeNoteModal">取消</button>
              <button 
                class="save-note-btn" 
                @click="saveNote" 
                :disabled="!editingNote.title.trim()"
              >
                <span>保存笔记</span>
                <i class="material-icons-round">check</i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  <!-- </Teleport> -->
</template>

<script>
import { onMounted, ref, computed, Teleport } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import WindowControls from '@/components/ui/WindowControls.vue';
import { useWindowState } from '@/composables/useWindowState';
import { useSidebarData } from '@/composables/useSidebarData';
import { restoreWindowState } from '@/utils/windowManager';
import ThemeSwitch from '@/components/ui/ThemeSwitch.vue';
import noteService from '@/services/noteService';
// 导入AI嵌入式服务
import { getNoteAssistantSuggestions, clearSuggestionCache, ScenarioType, aiLoadingState } from '@/services/aiEmbeddedService';
import { useUserAvatar } from '@/composables/useUserAvatar';

export default {
  name: 'NotesView',
  components: {
    WindowControls,
    ThemeSwitch
  },
  setup() {
    const store = useStore();
    const router = useRouter();
    
    // 主题切换状态，使用计算属性与store中的状态保持同步
    const darkMode = computed({
      get: () => store.state.darkMode,
      set: () => {
        store.dispatch('toggleDarkMode');
      }
    });
    
    // 初始化用户头像
    const { initUserAvatar } = useUserAvatar();
    initUserAvatar();
    
    // 初始化侧边栏数据 (邮箱)
    const { userEmail } = useSidebarData();
    
    const sidebarUserName = computed(() => store.state.user ? store.state.user.name : '用户');
    
    // 笔记列表相关状态
    const recentNotes = ref([]);
    const tagStats = ref([]);
    const recentEdits = ref([]);
    
    // 加载数据
    const loadNoteData = async () => {
      try {
        // 获取最近笔记
        recentNotes.value = await noteService.getRecentNotes(5);
        
        // 获取标签统计
        tagStats.value = await noteService.getTagStats();
        
        // 获取最近编辑记录（与最近笔记相同，但格式可能不同）
        recentEdits.value = recentNotes.value.map(note => ({
          id: note.id,
          title: note.title,
          time: formatDateTime(note.updatedAt)
        }));
      } catch (error) {
        console.error('加载笔记数据失败:', error);
      }
    };
    
    // 格式化日期时间
    const formatDateTime = (dateTimeStr) => {
      const date = new Date(dateTimeStr);
      const now = new Date();
      const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
      
      let timeStr;
      if (diffDays === 0) {
        // 今天
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        timeStr = `今天 ${hours}:${minutes}`;
      } else if (diffDays === 1) {
        // 昨天
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        timeStr = `昨天 ${hours}:${minutes}`;
      } else if (diffDays < 7) {
        // 一周内
        timeStr = `${diffDays}天前`;
      } else {
        // 更早
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        timeStr = `${year}-${month}-${day}`;
      }
      
      return timeStr;
    };
    
    // 笔记添加/编辑相关的状态
    const showNoteModal = ref(false);
    const showAddTagInput = ref(false);
    const newTagName = ref('');
    const editingNote = ref({
      id: null,
      title: '',
      content: '',
      tags: [],
      createdAt: null,
      updatedAt: null
    });
    const noteTitleInput = ref(null);
    const tagInput = ref(null);

    // 示例标签数据
    const availableTags = ref(['设计', '产品', '学习', '编程', '会议', '灵感', '待办']);

    // 打开添加笔记模态框
    const openAddNoteModal = () => {
      console.log('打开添加笔记模态框');
      editingNote.value = {
        id: null,
        title: '',
        content: '',
        tags: [],
        createdAt: null,
        updatedAt: null
      };
      showNoteModal.value = true;
      console.log('showNoteModal状态:', showNoteModal.value);
      
      // 自动聚焦标题输入框
      setTimeout(() => {
        if (noteTitleInput.value) {
          noteTitleInput.value.focus();
        }
      }, 100);
    };

    // 关闭笔记模态框
    const closeNoteModal = () => {
      showNoteModal.value = false;
      showAddTagInput.value = false;
      newTagName.value = '';
    };

    // 切换笔记标签
    const toggleNoteTag = (tag) => {
      const tagIndex = editingNote.value.tags.indexOf(tag);
      if (tagIndex === -1) {
        editingNote.value.tags.push(tag);
      } else {
        editingNote.value.tags.splice(tagIndex, 1);
      }
    };

    // 添加新标签
    const addNewTag = () => {
      const tagName = newTagName.value.trim();
      if (tagName && !availableTags.value.includes(tagName)) {
        availableTags.value.push(tagName);
        editingNote.value.tags.push(tagName);
        showAddTagInput.value = false;
        newTagName.value = '';
      } else if (tagName && availableTags.value.includes(tagName)) {
        // 如果标签已存在但未被选中，则选中它
        if (!editingNote.value.tags.includes(tagName)) {
          editingNote.value.tags.push(tagName);
        }
        showAddTagInput.value = false;
        newTagName.value = '';
      }
    };

    // 取消添加标签
    const cancelAddTag = () => {
      showAddTagInput.value = false;
      newTagName.value = '';
    };

    // 根据标签名称获取颜色
    const getTagColor = (tagName) => {
      // 预定义颜色映射
      const colorMap = {
        '设计': '#584CE4',  // 主色调
        '产品': '#FF6B6B',  // 红色
        '学习': '#4ECDC4',  // 青色
        '编程': '#FFD166',  // 黄色
        '会议': '#BA86FC',  // 紫色
        '灵感': '#45B7D1',  // 蓝色
        '待办': '#2ECC71'   // 绿色
      };
      
      // 返回映射的颜色或默认颜色
      return colorMap[tagName] || `hsl(${Math.abs(tagName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % 360}, 70%, 60%)`;
    };

    // 保存笔记
    const saveNote = async () => {
      if (!editingNote.value.title.trim()) {
        return;
      }

      try {
        console.log('开始保存笔记...');
        
        // 手动复制标签，确保是普通数组而非Proxy
        const plainTags = [];
        if (editingNote.value.tags && editingNote.value.tags.length) {
          for (let i = 0; i < editingNote.value.tags.length; i++) {
            plainTags.push(String(editingNote.value.tags[i]));
          }
        }
        
        // 手动创建纯JavaScript对象，避免使用任何Vue响应式属性
        const noteData = {
          title: String(editingNote.value.title.trim()),
          content: String(editingNote.value.content || ''),
          tags: plainTags // 使用手动创建的普通数组
        };
        
        console.log('准备保存的笔记数据:', noteData);
        console.log('标签类型:', Array.isArray(noteData.tags) ? '数组' : typeof noteData.tags);

        let savedNote;
        if (editingNote.value.id) {
          // 更新现有笔记
          console.log('更新现有笔记, ID:', editingNote.value.id);
          savedNote = await noteService.updateNote(editingNote.value.id, noteData);
          console.log('笔记已更新:', savedNote);
        } else {
          // 添加新笔记
          console.log('添加新笔记');
          savedNote = await noteService.addNote(noteData);
          console.log('笔记已添加:', savedNote);
        }

        // 关闭模态框
        closeNoteModal();
        
        // 刷新笔记列表
        console.log('开始刷新笔记列表...');
        await loadNoteData();
        console.log('刷新笔记列表完成, 当前笔记数量:', recentNotes.value.length);
      } catch (error) {
        console.error('保存笔记失败:', error);
        alert('保存笔记失败: ' + error.message);
      }
    };
    
    // 编辑现有笔记
    const editNote = async (noteId) => {
      try {
        // 查找要编辑的笔记
        const note = await noteService.getNote(noteId);
        if (note) {
          editingNote.value = { ...note };
          showNoteModal.value = true;
          
          // 自动聚焦标题输入框
          setTimeout(() => {
            if (noteTitleInput.value) {
              noteTitleInput.value.focus();
            }
          }, 100);
        } else {
          console.error('找不到要编辑的笔记:', noteId);
        }
      } catch (error) {
        console.error('加载笔记失败:', error);
      }
    };
    
    // 登出功能
    const logout = async () => {
      try {
        window.electronAPI.resizeWindow(707, 500);
        setTimeout(async () => {
          await store.dispatch('logout');
          router.push('/login');
        }, 50);
      } catch (error) {
        console.error('登出失败:', error);
      }
    };
    
    // 添加删除笔记函数
    const confirmDeleteNote = async () => {
      // 确认对话框，用户确认后才删除
      if (confirm(`确定要删除笔记"${editingNote.value.title}"吗？此操作不可恢复。`)) {
        try {
          console.log('准备删除笔记, ID:', editingNote.value.id);
          
          // 调用服务删除笔记
          const success = await noteService.deleteNote(editingNote.value.id);
          
          if (success) {
            console.log('笔记删除成功');
            // 关闭模态框
            closeNoteModal();
            
            // 刷新笔记列表
            console.log('开始刷新笔记列表...');
            await loadNoteData();
            console.log('刷新笔记列表完成, 当前笔记数量:', recentNotes.value.length);
          } else {
            console.error('笔记删除失败');
            alert('笔记删除失败，请稍后重试');
          }
        } catch (error) {
          console.error('删除笔记时出错:', error);
          alert('删除笔记失败: ' + error.message);
        }
      }
    };
    
    // AI笔记助手相关状态
    const aiSuggestions = ref([]);
    // isLoadingAiSuggestions 现在与全局状态同步
    const isLoadingAiSuggestions = ref(aiLoadingState.isLoading(ScenarioType.NOTE_ASSISTANT));
    
    // 检查是否有缓存的AI建议
    const checkAiSuggestions = async () => {
      try {
        // 首先检查全局加载状态
        if (aiLoadingState.isLoading(ScenarioType.NOTE_ASSISTANT)) {
          // 如果全局状态显示正在加载，则同步本地状态
          isLoadingAiSuggestions.value = true;
          console.log('检测到笔记全局加载状态为true，同步本地状态');
          return; // 不要进行缓存检查，等待正在进行的请求完成
        }
        
        // 仅获取缓存内容，forceRefresh参数设置为false确保不会触发API请求
        const suggestions = await getNoteAssistantSuggestions(false);
        if (suggestions && suggestions.length > 0) {
          aiSuggestions.value = suggestions;
          console.log('已加载缓存的笔记AI建议');
        } else {
          console.log('无缓存的笔记AI建议，等待用户手动生成');
        }
      } catch (error) {
        console.error('检查AI笔记助手建议缓存失败:', error);
      }
    };
    
    // 加载AI笔记助手建议 - 用于刷新按钮，强制刷新
    const loadAiSuggestions = async () => {
      try {
        // 设置本地和全局加载状态
        isLoadingAiSuggestions.value = true;
        aiLoadingState.setLoading(ScenarioType.NOTE_ASSISTANT, true);
        
        // 清空当前建议，确保 UI 显示加载状态而不是旧内容
        aiSuggestions.value = [];
        
        // 等待一帧以确保 UI 更新
        await new Promise(resolve => requestAnimationFrame(resolve));
        
        // 强制刷新建议
        const newSuggestions = await getNoteAssistantSuggestions(true);
        
        // 更新建议内容
        aiSuggestions.value = newSuggestions;
        
        console.log('已加载新的AI笔记助手建议，条数:', newSuggestions.length);
      } catch (error) {
        console.error('加载AI笔记助手建议失败:', error);
        aiSuggestions.value = [
          {
            title: "建议加载失败",
            content: "无法获取AI笔记助手建议，请稍后再试。"
          }
        ];
      } finally {
        // 关闭本地和全局加载状态
        isLoadingAiSuggestions.value = false;
        aiLoadingState.setLoading(ScenarioType.NOTE_ASSISTANT, false);
      }
    };
    
    // 清空AI建议
    const clearAiSuggestions = () => {
      // 清空建议数组
      aiSuggestions.value = [];
      // 清除缓存
      clearSuggestionCache(ScenarioType.NOTE_ASSISTANT);
      console.log('已清空笔记AI建议');
    };
    
    onMounted(async () => {
      // 确保窗口状态保持一致
      restoreWindowState();
      
      // 加载笔记数据
      await loadNoteData();
      
      // 同步本地加载状态与全局状态
      isLoadingAiSuggestions.value = aiLoadingState.isLoading(ScenarioType.NOTE_ASSISTANT);
      
      // 不再自动加载AI建议，改为检查缓存
      if (!isLoadingAiSuggestions.value && aiSuggestions.value.length === 0) {
        checkAiSuggestions();
      }
    });
    
    return {
      darkMode,
      logout,
      // 笔记列表相关
      recentNotes,
      tagStats,
      recentEdits,
      formatDateTime,
      getTagColor,
      editNote,
      // 笔记相关状态和方法
      showNoteModal,
      showAddTagInput,
      newTagName,
      editingNote,
      noteTitleInput,
      tagInput,
      availableTags,
      openAddNoteModal,
      closeNoteModal,
      toggleNoteTag,
      addNewTag,
      cancelAddTag,
      saveNote,
      confirmDeleteNote,
      // AI笔记助手相关
      aiSuggestions,
      isLoadingAiSuggestions,
      loadAiSuggestions,
      clearAiSuggestions,
      sidebarUserName,
      userEmail
    };
  }
};
</script>

<style>
/* 导入Material Icons字体 */
@import url('https://fonts.googleapis.com/icon?family=Material+Icons+Round');

/* 基础样式已在全局CSS中定义 */
/* 以下是备忘录特有的样式 */

.note-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.note-item {
  padding: 15px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.note-item:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
  transform: translateY(-2px);
}

.note-title {
  font-weight: 600;
  font-size: 15px;
  margin-bottom: 6px;
}

.note-excerpt {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 10px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.note-date {
  color: var(--text-secondary);
}

.note-tags {
  display: flex;
  gap: 5px;
}

.tag {
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 11px;
}

.category-stats {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.category-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.category-name {
  font-size: 14px;
  font-weight: 500;
}

.category-bar-container {
  display: flex;
  align-items: center;
  height: 8px;
  gap: 10px;
}

.category-bar {
  height: 8px;
  border-radius: 4px;
}

.category-count {
  font-size: 12px;
  color: var(--text-secondary);
}

.recent-edits {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.edit-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.5);
  transition: all 0.2s ease;
}

.edit-item:hover {
  background: rgba(255, 255, 255, 0.8);
  transform: translateX(2px);
}

.edit-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.edit-title {
  font-size: 13px;
  font-weight: 500;
}

.edit-time {
  font-size: 11px;
  color: var(--text-secondary);
}

.edit-action {
  color: var(--primary-color);
  opacity: 0.7;
  transition: all 0.2s ease;
}

.edit-action i {
  font-size: 18px;
}

.edit-item:hover .edit-action {
  opacity: 1;
}

.title-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.add-note-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 6px;
  border: none;
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-note-btn:hover {
  background: rgba(88, 76, 228, 0.2);
  transform: translateY(-1px);
}

.add-note-btn i {
  font-size: 16px;
}

.empty-task-list::before {
  content: '';
  display: block;
  width: 40px;
  height: 40px;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23999"><path d="M19 3h-4.2c-0.4-1.2-1.5-2-2.8-2s-2.4 0.8-2.8 2H5c-1.1 0-2 0.9-2 2v14c0 1.1 0.9 2 2 2h14c1.1 0 2-0.9 2-2V5c0-1.1-0.9-2-2-2zm-7 0c0.6 0 1 0.4 1 1s-0.4 1-1 1-1-0.4-1-1 0.4-1 1-1z"/></svg>');
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
  margin-bottom: 15px;
  opacity: 0.5;
}

/* 笔记模态框样式 */
.note-modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.note-modal {
  width: 750px;
  max-width: 90vw;
  max-height: 85vh;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.2), 
              0 5px 15px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 10001;
}

.dark-mode.note-modal {
  background: rgba(30, 30, 30, 0.95);
  box-shadow: 0 15px 50px rgba(0, 0, 0, 0.4), 
              0 5px 15px rgba(0, 0, 0, 0.2);
}

.note-modal-header {
  padding: 14px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.dark-mode .note-modal-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.note-modal-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.note-icon-container {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(88, 76, 228, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
}

.note-icon-container i {
  font-size: 18px;
}

.note-modal-title h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.note-modal-actions {
  display: flex;
  gap: 10px;
}

.icon-button {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dark-mode .icon-button {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

.icon-button:hover {
  background: rgba(0, 0, 0, 0.1);
  color: var(--text-color);
  transform: translateY(-2px);
}

.dark-mode .icon-button:hover {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.note-modal-body {
  flex: 1;
  padding: 0;
  overflow-y: auto;
}

.note-form {
  padding: 20px 24px;
}

.note-title-group {
  margin-bottom: 16px;
}

.note-title-input {
  width: 100%;
  font-size: 22px;
  font-weight: 600;
  padding: 10px 0;
  border: none;
  border-bottom: 2px solid rgba(88, 76, 228, 0.2);
  background: transparent;
  color: var(--text-color);
  transition: border-color 0.3s ease;
}

.dark-mode .note-title-input {
  color: white;
  border-bottom-color: rgba(88, 76, 228, 0.3);
}

.note-title-input:focus {
  outline: none;
  border-bottom-color: var(--primary-color);
}

.note-title-input::placeholder {
  color: rgba(0, 0, 0, 0.3);
}

.dark-mode .note-title-input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.note-tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.note-tag-chip {
  padding: 6px 12px;
  border-radius: 30px;
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.dark-mode .note-tag-chip {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

.note-tag-chip:hover {
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  transform: translateY(-2px);
}

.dark-mode .note-tag-chip:hover {
  background: rgba(88, 76, 228, 0.2);
}

.note-tag-chip.selected {
  background: rgba(88, 76, 228, 0.8);
  color: white;
}

.add-tag {
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
}

.add-tag-input-container {
  display: flex;
  align-items: center;
  background: rgba(88, 76, 228, 0.08);
  border-radius: 30px;
  padding: 3px 3px 3px 12px;
  gap: 5px;
}

.add-tag-input {
  border: none;
  background: transparent;
  font-size: 13px;
  color: var(--text-color);
  width: 100px;
}

.dark-mode .add-tag-input {
  color: white;
}

.add-tag-input:focus {
  outline: none;
}

.tag-action-btn {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(88, 76, 228, 0.2);
  color: var(--primary-color);
  cursor: pointer;
  transition: all 0.2s ease;
}

.dark-mode .tag-action-btn {
  background: rgba(88, 76, 228, 0.3);
  color: white;
}

.tag-action-btn:hover {
  background: rgba(88, 76, 228, 0.3);
  transform: scale(1.1);
}

.tag-action-btn:first-of-type {
  background: rgba(88, 76, 228, 0.8);
  color: white;
}

.tag-action-btn i {
  font-size: 14px;
}

.note-content-group {
  margin-bottom: 16px;
}

.note-content-input {
  width: 100%;
  font-size: 15px;
  padding: 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.7);
  color: var(--text-color);
  resize: none;
  transition: all 0.3s ease;
  min-height: 200px;
  line-height: 1.5;
}

.dark-mode .note-content-input {
  background: rgba(30, 30, 30, 0.8);
  border-color: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.9);
}

.note-content-input:focus {
  outline: none;
  border-color: var(--primary-color);
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 15px rgba(88, 76, 228, 0.08);
}

.dark-mode .note-content-input:focus {
  border-color: var(--primary-color);
  background: rgba(40, 40, 40, 0.9);
  box-shadow: 0 4px 15px rgba(88, 76, 228, 0.15);
}

.note-content-input::placeholder {
  color: rgba(0, 0, 0, 0.3);
}

.dark-mode .note-content-input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.note-modal-footer {
  padding: 12px 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dark-mode .note-modal-footer {
  border-top-color: rgba(255, 255, 255, 0.06);
}

.note-attachment-actions {
  display: flex;
  gap: 10px;
}

.attachment-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: none;
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dark-mode .attachment-btn {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

.attachment-btn:hover {
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  transform: translateY(-2px);
}

.attachment-btn i {
  font-size: 16px;
}

.note-submit-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.delete-note-btn {
  padding: 8px 14px;
  border: 1px solid rgba(255, 76, 76, 0.2);
  border-radius: 8px;
  background: rgba(255, 76, 76, 0.05);
  color: #FF4D4D;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-right: auto;
  display: flex;
  align-items: center;
  gap: 6px;
}

.delete-note-btn:hover {
  background: rgba(255, 76, 76, 0.15);
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(255, 76, 76, 0.2);
}

.delete-note-btn i {
  font-size: 16px;
}

.dark-mode .delete-note-btn {
  border-color: rgba(255, 76, 76, 0.3);
  background: rgba(255, 76, 76, 0.1);
  color: #FF6B6B;
}

.dark-mode .delete-note-btn:hover {
  background: rgba(255, 76, 76, 0.2);
}

.cancel-btn {
  padding: 8px 14px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.dark-mode .cancel-btn {
  border-color: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

.cancel-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
  transform: translateY(-2px);
}

.dark-mode .cancel-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  color: white;
}

.save-note-btn {
  padding: 8px 14px;
  border: none;
  border-radius: 8px;
  background: var(--primary-color);
  color: white;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.save-note-btn:hover {
  background: var(--primary-color-dark);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.2);
}

.save-note-btn:disabled {
  background: rgba(88, 76, 228, 0.5);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.save-note-btn i {
  font-size: 16px;
}

/* 模态框动画 */
.note-modal-fade-enter-active,
.note-modal-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.note-modal-fade-enter-from,
.note-modal-fade-leave-to {
  opacity: 0;
}

.note-modal-fade-enter-from .note-modal,
.note-modal-fade-leave-to .note-modal {
  transform: translateY(20px) scale(0.95);
  opacity: 0;
}

.note-modal-fade-enter-to .note-modal,
.note-modal-fade-leave-from .note-modal {
  transform: translateY(0) scale(1);
  opacity: 1;
}

/* AI笔记助手样式 */
.ai-loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 180px;
  color: var(--text-secondary);
}

.ai-loading-indicator {
  margin-bottom: 10px;
}

.ai-loading-indicator i {
  font-size: 32px;
  color: var(--primary-color);
  opacity: 0.7;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.rotating {
  animation: rotate 1.5s linear infinite;
}

.ai-loading-text {
  font-size: 14px;
}

.ai-suggestion {
  background-color: rgba(88, 76, 228, 0.05);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
  position: relative;
}

.ai-suggestion:last-child {
  margin-bottom: 0;
}

.ai-icon {
  position: absolute;
  top: 12px;
  left: 12px;
  width: 22px;
  height: 22px;
  background-color: var(--primary-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 11px;
  font-weight: bold;
}

.ai-content {
  padding-left: 32px;
}

.ai-title {
  font-weight: 600;
  margin-bottom: 4px;
  font-size: 13px;
}

.ai-text {
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.4;
}

.empty-state.ai-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 25px 0;
  color: #757575;
  text-align: center;
}

.empty-illustration {
  width: 60px;
  height: 60px;
  margin-bottom: 12px;
  opacity: 0.8;
}

.empty-text {
  font-size: 14px;
  opacity: 0.8;
  margin-bottom: 12px;
}

.minimal-btn {
  margin-top: 5px;
  padding: 8px 16px;
  border-radius: 6px;
  background-color: #f5f5f5;
  color: #333333;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s ease;
  border: 1px solid #e0e0e0;
}

.dark-mode .minimal-btn {
  background-color: #2c2c2c;
  color: #e0e0e0;
  border: 1px solid #3c3c3c;
}

.minimal-btn:hover {
  background-color: #eeeeee;
}

.dark-mode .minimal-btn:hover {
  background-color: #383838;
}

.minimal-btn:active {
  background-color: #e8e8e8;
}

.dark-mode .minimal-btn:active {
  background-color: #444444;
}

.minimal-refresh-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 10px;
  padding: 6px 0;
  border-radius: 6px;
  background-color: rgba(0, 0, 0, 0.03);
  color: #555555;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.minimal-refresh-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
  transform: translateY(-1px);
  color: #333333;
}

.minimal-refresh-btn i {
  font-size: 14px;
  margin-right: 5px;
}

.minimal-btn-group {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}

.minimal-btn-group .minimal-refresh-btn,
.minimal-btn-group .minimal-clear-btn {
  flex: 1;
  margin-top: 0;
}

.minimal-clear-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px 0;
  border-radius: 6px;
  background-color: rgba(243, 66, 66, 0.15);
  color: #f34242;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid rgba(243, 66, 66, 0.25);
}

.minimal-clear-btn:hover {
  background-color: rgba(243, 66, 66, 0.25);
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(243, 66, 66, 0.2);
}

.minimal-clear-btn i {
  font-size: 14px;
  margin-right: 5px;
}
</style> 