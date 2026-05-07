<template>
  <div class="habit-tracking">
    <!-- 习惯过滤器 -->
    <div class="habit-filter">
      <div class="filter-btn" :class="{ active: activeFilter === 'all' }" @click="setFilter('all')">全部</div>
      <div class="filter-btn" :class="{ active: activeFilter === 'completed' }" @click="setFilter('completed')">已打卡</div>
      <div class="filter-btn" :class="{ active: activeFilter === 'pending' }" @click="setFilter('pending')">未打卡</div>
      <div class="add-habit-btn-small" @click="openHabitModal">
        <i class="material-icons-round" style="font-size: 14px;">add</i>
        <span>添加习惯</span>
      </div>
    </div>
    
    <!-- 习惯列表 -->
    <div class="habit-list">
      <!-- 习惯项循环 -->
      <template v-for="habit in filteredHabits" :key="habit.id">
        <div class="habit-item" 
          :class="{ 
            'habit-completed': habit.completedToday, 
            'habit-expanded': expandedHabitId === habit.id,
            'habit-warning': !habit.completedToday && habit.streak >= 3,
            'habit-danger': !habit.completedToday && habit.lastCompletedDaysAgo >= 2
          }" 
          @click="toggleHabitExpand(habit.id)">
          <div class="habit-main">
            <div class="habit-icon-container" :class="[habit.category, getCategoryColor(habit.category)]">
              <i class="material-icons-round habit-icon">{{ habit.icon }}</i>
            </div>
            <div class="habit-content">
              <div class="habit-title-row">
                <div class="habit-title">{{ habit.name }}</div>
                <div class="habit-actions">
                  <div class="habit-edit-btn" @click.stop="editHabit(habit.id)">
                    <i class="material-icons-round" style="font-size: 12px;">edit</i>
                  </div>
                  <div class="habit-category" :class="[habit.category, getCategoryColor(habit.category)]">{{ getCategoryText(habit.category) }}</div>
                </div>
              </div>
              
              <div class="habit-progress-container">
                <div class="habit-progress" :style="{ width: getHabitProgressPercent(habit) }">
                  <div class="habit-progress-indicator" v-if="showProgressIndicator === habit.id">{{ habit.streak }}天</div>
                </div>
              </div>
              
              <div class="habit-streak-row">
                <div class="habit-metrics">
                  <div class="habit-metric-item frequency">
                    <span class="metric-label">目标天数</span>
                    <span class="metric-value">{{ habit.duration || 30 }}天</span>
                  </div>
                  <div class="habit-metric-item record">
                    <span class="metric-label">最佳记录</span>
                    <span class="metric-value">{{ habit.bestStreak }}</span>
                  </div>
                  <div class="habit-metric-item rate">
                    <span class="metric-label">完成率</span>
                    <span class="metric-value">{{ getHabitCompletionRate(habit) }}%</span>
                  </div>
                </div>
                <div class="habit-action" @click.stop="checkInHabit(habit.id)" v-if="!habit.completedToday">
                  <span class="habit-check-btn">打卡</span>
                </div>
                <div class="habit-completed-tag" v-else>
                  <i class="material-icons-round">check_circle</i>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 展开的详情内容 -->
          <div class="habit-detail" v-if="expandedHabitId === habit.id">
              <!-- 历史记录可视化 -->
              <div class="habit-history-visualization">
                <div class="habit-history-title">连续记录</div>
                <div class="habit-history-grid">
                  <div v-for="(record, index) in habit.history.slice(0, 14)" :key="index" 
                        class="habit-history-day" 
                        :class="{ 'completed': record.completed }">
                    <div class="habit-day-date">{{ record.date.split('-').slice(1).join('-') }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
      
      <!-- 空状态 -->
      <div v-if="filteredHabits.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="material-icons-round">event_busy</i>
      </div>
        <div class="empty-text" v-if="habits.length === 0">还没有习惯，点击上方"添加习惯"按钮添加一个吧！</div>
        <div class="empty-text" v-else-if="activeFilter === 'completed'">没有已打卡的习惯，点击习惯打卡按钮完成今日习惯吧！</div>
        <div class="empty-text" v-else-if="activeFilter === 'pending'">太棒了！你已经完成了所有今日的习惯。</div>
        <div class="empty-text" v-else>当前筛选条件下没有匹配的习惯。</div>
      </div>
    </div>
  </div>

  <!-- 添加习惯模态框 - 使用Teleport确保渲染在body元素中 -->
  <Teleport to="body">
    <transition name="modal-fade">
      <div v-show="showAddHabitModal" class="habit-modal-backdrop" @click.self="closeHabitModal">
        <transition name="modal-scale">
          <div v-show="showAddHabitModal" class="habit-modal" @click.stop style="width: 450px;">
            <div class="habit-modal-header">
              <h3>{{ newHabit.id ? '编辑习惯' : '添加新习惯' }}</h3>
              <i class="material-icons-round close-icon" @click="closeHabitModal">close</i>
            </div>
            <div class="habit-modal-body">
              <div class="form-group">
                <label>习惯名称</label>
                <input type="text" v-model="newHabit.name" placeholder="请输入习惯名称" class="form-input" ref="habitNameInput">
              </div>
              
              <div class="form-group">
                <label>习惯图标</label>
                <div class="habit-icon-picker">
                  <div v-for="icon in habitIcons" :key="icon" 
                      class="habit-icon-option" 
                      :class="{ 'selected': newHabit.icon === icon }"
                      @click="newHabit.icon = icon">
                    <i class="material-icons-round">{{ icon }}</i>
                  </div>
                </div>
              </div>
              
              <div class="form-group">
                <label>习惯描述</label>
                <textarea v-model="newHabit.description" placeholder="简短描述一下这个习惯" class="form-input"></textarea>
              </div>
              
              <div class="form-row">
                <div class="form-group" style="flex: 1;">
                  <label>习惯类别</label>
                  <div class="category-selector">
                    <div class="custom-select">
                      <!-- 触发器：点击展开/收起菜单 -->
                      <div class="select-trigger" @click.stop="toggleCategoryDropdown($event)">
                        <span v-if="newHabit.category">{{ getCategoryText(newHabit.category) }}</span>
                        <span v-else class="placeholder">请选择类别</span>
                        <i class="material-icons-round">{{ isCategoryDropdownOpen ? 'arrow_drop_up' : 'arrow_drop_down' }}</i>
                      </div>
                      
                      <!-- 下拉菜单区域 -->
                      <div class="select-dropdown" v-if="isCategoryDropdownOpen" @click.stop>
                        <!-- 现有类别列表 -->
                        <div class="dropdown-section">
                          <div class="dropdown-section-title">类别</div>
                          <div class="category-options">
                            <!-- 每个类别选项 -->
                            <div class="category-option" 
                                 v-for="category in allCategories" 
                                 :key="category.value" 
                                 @click="selectCategory(category.value, $event)"
                                 :class="{ 'selected': newHabit.category === category.value, [category.value]: true, [getCategoryColor(category.value)]: true }"
                                 @mouseover="onCategoryHover"
                                 @mouseleave="onCategoryLeave">
                              <i class="material-icons-round">{{ getCategoryIcon(category.value) }}</i>
                              <span>{{ category.text }}</span>
                              <!-- 删除按钮，对所有类别都显示 -->
                              <div class="category-delete-btn" @click.stop="deleteCategory(category.value)">
                                <i class="material-icons-round">close</i>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <!-- 添加新类别区域 -->
                        <div class="dropdown-section">
                          <div class="dropdown-section-title">添加新类别</div>
                          <!-- 添加类别表单 -->
                          <div class="custom-category-form" v-if="isAddingCustomCategory">
                            <input type="text" 
                                   v-model="newCustomCategory" 
                                   placeholder="输入新类别名称" 
                                   @click.stop 
                                   @keyup.enter="addCustomCategory"
                                   ref="newCategoryInput">
                            <div class="custom-category-actions">
                              <button @click.stop="addCustomCategory($event)" :disabled="!newCustomCategory.trim()" class="custom-category-btn">
                                <i class="material-icons-round">check</i>
                              </button>
                              <button @click.stop="cancelAddCustomCategory($event)" class="custom-category-btn">
                                <i class="material-icons-round">close</i>
                              </button>
                            </div>
                          </div>
                          <!-- 添加新类别按钮 -->
                          <div class="add-custom-category-btn" v-else @click.stop="showCustomCategoryInput($event)">
                            <i class="material-icons-round">add</i>
                            <span>添加新类别</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="form-group" style="flex: 1; margin-left: 15px;">
                  <label>目标天数</label>
                  <div class="duration-input">
                    <input 
                      type="number" 
                      v-model.number="newHabit.duration" 
                      @input="handleDurationInput"
                      class="form-input duration-number-input"
                      placeholder="输入目标天数"
                    >
                    <span class="duration-suffix">天</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="habit-modal-footer">
              <!-- 在编辑模式下（有ID时）显示删除按钮 -->
              <button v-if="newHabit.id" class="habit-delete-btn" @click="confirmDeleteHabit">
                <i class="material-icons-round" style="font-size: 14px; margin-right: 4px;">delete</i>
                删除
              </button>
              <div style="flex: 1"></div>
              <button class="habit-cancel-btn" @click="closeHabitModal">取消</button>
              <button class="habit-save-btn" @click="submitNewHabit">保存</button>
            </div>
          </div>
        </transition>
      </div>
    </transition>
  </Teleport>
</template>

<script>
import { ref, onMounted, nextTick, computed, onUnmounted } from 'vue';
import { 
  getAllHabits, 
  addHabit, 
  updateHabit,
  deleteHabit,
  checkInHabit as checkInHabitUtil, 
  getHabitInsight, 
  getHabitFrequencyText as getFrequencyText
} from '@/data/habitUtils';
import { useMessageBox } from '@/composables/useMessageBox';

export default {
  name: 'HabitTrackingCard',
  setup() {
    // 习惯数据
    const habits = ref([]);
    const expandedHabitId = ref(null);
    const showAddHabitModal = ref(false);
    // 添加进度条指示器显示控制变量
    const showProgressIndicator = ref(null);
    
    // 添加过滤器状态
    const activeFilter = ref('all');
    
    // 过滤后的习惯列表
    const filteredHabits = computed(() => {
      if (activeFilter.value === 'all') {
        return habits.value;
      } else if (activeFilter.value === 'completed') {
        return habits.value.filter(habit => habit.completedToday);
      } else if (activeFilter.value === 'pending') {
        return habits.value.filter(habit => !habit.completedToday);
      }
      return habits.value;
    });
    
    // 设置过滤器
    const setFilter = (filter) => {
      activeFilter.value = filter;
    };
    
    // 新习惯表单数据
    const newHabit = ref({
      name: '',
      icon: 'check_circle',
      description: '',
      category: 'health'
    });
    
    // 可选的习惯图标列表
    const habitIcons = ref([
      'check_circle', 'emoji_events', 'self_improvement', 'fitness_center', 
      'directions_run', 'water_drop', 'menu_book', 'local_cafe', 'bedtime', 
      'savings', 'hiking', 'edit', 'psychology', 'health_and_safety', 'volunteer_activism'
    ]);
    
    // 可选的习惯类别列表
    const habitCategories = ref([
      { value: 'health', text: '健康' },
      { value: 'learning', text: '学习' },
      { value: 'work', text: '工作' }
    ]);
    
    // 类别相关状态
    const customCategories = ref([]);
    const isAddingCustomCategory = ref(false);
    const newCustomCategory = ref('');
    const isCategoryDropdownOpen = ref(false);
    const defaultCategories = ref(['health', 'learning', 'work']);
    
    // 预定义颜色列表用于自动分配
    const categoryColors = ref([
      { name: 'blue', bg: 'rgba(33, 150, 243, 0.08)', color: '#1976d2' },
      { name: 'green', bg: 'rgba(76, 175, 80, 0.08)', color: '#388e3c' },
      { name: 'orange', bg: 'rgba(255, 152, 0, 0.08)', color: '#f57c00' }
    ]);
    
    // 计算所有类别（包括默认和自定义）
    const allCategories = computed(() => {
      // 将自定义类别转换为与默认类别相同的格式
      const formattedCustomCategories = customCategories.value.map(cat => {
        return { value: cat.value, text: cat.text };
      });
      
      // 合并默认和自定义类别
      return [...habitCategories.value, ...formattedCustomCategories];
    });
    
    // 获取类别对应的图标
    const getCategoryIcon = (category) => {
      switch(category) {
        case 'health':
          return 'health_and_safety';
        case 'learning':
          return 'menu_book';
        case 'work':
          return 'work';
        default:
          // 对于自定义类别，查找其图标或使用默认图标
          const customCategory = customCategories.value.find(cat => cat.value === category);
          return customCategory ? customCategory.icon : 'label';
      }
    };
    
    // 判断是否为自定义类别
    const isCustomCategory = (categoryValue) => {
      return !defaultCategories.value.includes(categoryValue);
    };
    
    // 切换类别下拉菜单
    const toggleCategoryDropdown = (event) => {
      // 阻止事件冒泡
      if (event) {
        event.stopPropagation();
      }
      
      // 在切换之前，先记录当前状态
      const wasOpen = isCategoryDropdownOpen.value;
      
      // 切换下拉菜单状态
      isCategoryDropdownOpen.value = !isCategoryDropdownOpen.value;
      
      // 如果是打开菜单，设置一个短暂的延迟，确保DOM已更新
      if (!wasOpen && isCategoryDropdownOpen.value && event) {
        // 使用 nextTick 确保在DOM更新完成后进行操作
        nextTick(() => {
          // 直接操作当前组件内的下拉菜单元素，而不是全局查询
          const dropdown = event.target.closest('.category-selector').querySelector('.select-dropdown');
          if (dropdown) {
            dropdown.style.display = 'block';
            dropdown.style.opacity = '1';
            dropdown.style.visibility = 'visible';
          }
        });
      }
      
      // 关闭菜单时重置表单状态
      if (isCategoryDropdownOpen.value === false) {
        isAddingCustomCategory.value = false;
        newCustomCategory.value = '';
      }
    };
    
    // 选择类别
    const selectCategory = (categoryValue, event) => {
      // 阻止事件冒泡
      if (event) {
        event.stopPropagation();
      }
      
      newHabit.value.category = categoryValue;
      toggleCategoryDropdown();
    };
    
    // 删除类别
    const deleteCategory = async (categoryValue) => {
      // 使用非阻塞确认框
      const ok = await confirmDialog(`确定要删除"${getCategoryText(categoryValue)}"类别吗？`);
      if (ok) {
        // 直接从列表中移除类别
        if (defaultCategories.value.includes(categoryValue)) {
          // 从默认类别列表中移除
          const index = habitCategories.value.findIndex(cat => cat.value === categoryValue);
          if (index > -1) {
            habitCategories.value.splice(index, 1);
            // 从默认类别标识数组中也移除
            const defaultIndex = defaultCategories.value.indexOf(categoryValue);
            if (defaultIndex > -1) {
              defaultCategories.value.splice(defaultIndex, 1);
            }
            // 保存更改后的默认类别列表
            saveDefaultCategories();
          }
        } else {
          // 从自定义类别列表中移除
          const index = customCategories.value.findIndex(cat => cat.value === categoryValue);
          if (index > -1) {
            customCategories.value.splice(index, 1);
            saveCustomCategories();
          }
        }
        
        // 如果当前习惯正在使用此类别，重置为其他可用类别
        if (newHabit.value.category === categoryValue) {
          // 尝试使用第一个可用类别
          const firstAvailableCategory = allCategories.value.length > 0 ? allCategories.value[0].value : '';
          newHabit.value.category = firstAvailableCategory;
        }
      }
    };
    
    // 类别悬浮效果
    const onCategoryHover = (event) => {
      const categoryElement = event.currentTarget;
      categoryElement.classList.add('category-expanded');
    };
    
    // 类别离开悬浮效果
    const onCategoryLeave = (event) => {
      const categoryElement = event.currentTarget;
      categoryElement.classList.remove('category-expanded');
    };
    
    // 显示添加类别表单
    const showCustomCategoryInput = (event) => {
      // 阻止事件冒泡
      if (event) {
        event.stopPropagation();
      }
      
      isAddingCustomCategory.value = true;
      newCustomCategory.value = '';
      // 自动聚焦输入框
      setTimeout(() => {
        const categoryInput = document.querySelector('.custom-category-form input');
        if (categoryInput) {
          categoryInput.focus();
        }
      }, 100);
    };
    
    // 添加自定义类别
    const addCustomCategory = (event) => {
      // 阻止事件冒泡
      if (event) {
        event.stopPropagation();
      }
      
      const categoryText = newCustomCategory.value.trim();
      if (!categoryText) return;
      
      // 生成唯一的类别值（使用小写+下划线格式）
      const categoryValue = categoryText.toLowerCase().replace(/\s+/g, '_');
      
      // 检查类别是否已存在
      const exists = allCategories.value.some(cat => 
        cat.value === categoryValue || cat.text === categoryText
      );
      
      if (!exists) {
        // 获取下一个可用颜色
        const color = getNextColor();
        
        // 添加新类别
        customCategories.value.push({
          value: categoryValue,
          text: categoryText,
          icon: 'label', // 默认图标
          color: color
        });
        
        // 选择新类别
        newHabit.value.category = categoryValue;
        
        // 保存自定义类别
        saveCustomCategories();
        
        // 关闭下拉菜单
        toggleCategoryDropdown();
      } else {
        // 类别已存在，显示提示
        showToast('此类别已存在');
      }
      
      // 重置表单状态
      isAddingCustomCategory.value = false;
      newCustomCategory.value = '';
    };
    
    // 取消添加类别
    const cancelAddCustomCategory = (event) => {
      // 阻止事件冒泡
      if (event) {
        event.stopPropagation();
      }
      
      isAddingCustomCategory.value = false;
      newCustomCategory.value = '';
    };
    
    // 保存自定义类别
    const saveCustomCategories = () => {
      localStorage.setItem('habitCustomCategories', JSON.stringify(customCategories.value));
    };
    
    // 加载自定义类别
    const loadCustomCategories = () => {
      const saved = localStorage.getItem('habitCustomCategories');
      if (saved) {
        try {
          customCategories.value = JSON.parse(saved);
        } catch (error) {
          console.error('加载自定义类别失败:', error);
        }
      }
    };

    // 保存默认类别
    const saveDefaultCategories = () => {
      localStorage.setItem('habitDefaultCategories', JSON.stringify(habitCategories.value));
    };
    
    // 加载默认类别
    const loadDefaultCategories = () => {
      const saved = localStorage.getItem('habitDefaultCategories');
      if (saved) {
        try {
          habitCategories.value = JSON.parse(saved);
        } catch (error) {
          console.error('加载默认类别失败:', error);
        }
      }
    };

    // 获取下一个可用颜色
    const getNextColor = () => {
      // 简化为只使用三种基本颜色
      const colors = ['blue', 'green', 'orange'];
      
      // 统计已有类别的颜色使用情况
      const colorCounts = {
        blue: 0,
        green: 0,
        orange: 0
      };
      
      // 统计自定义类别的颜色使用情况
      customCategories.value.forEach(category => {
        if (category.color && colorCounts[category.color] !== undefined) {
          colorCounts[category.color]++;
        }
      });
      
      // 找出使用次数最少的颜色
      let leastUsedColor = 'blue';
      let minCount = Number.MAX_SAFE_INTEGER;
      
      Object.keys(colorCounts).forEach(color => {
        if (colorCounts[color] < minCount) {
          leastUsedColor = color;
          minCount = colorCounts[color];
        }
      });
      
      return leastUsedColor;
    };

    // 初始化习惯数据
    const initHabits = async () => {
      try {
        const allHabits = await getAllHabits();
        habits.value = allHabits;
        console.log('已加载习惯数据', habits.value);
      } catch (error) {
        console.error('加载习惯数据失败:', error);
      }
    };

    // 展开/折叠习惯详情
    const toggleHabitExpand = (id) => {
      if (expandedHabitId.value === id) {
        expandedHabitId.value = null;
      } else {
        expandedHabitId.value = id;
      }
    };

    // 修正：只在左键点击非表单元素时阻止选中，避免破坏后续输入框焦点与输入
    const preventDefault = () => {
      // 已确认全局拖选问题，此处无需再阻止默认行为
      // 留空以避免破坏输入焦点
    };

    // 打卡习惯
    const checkInHabit = async (id) => {
      try {
        // 调用habitUtils中的打卡功能
        const success = await checkInHabitUtil(id);
        
        if (success) {
          // 重新加载习惯数据
          await initHabits();
          
          const habit = habits.value.find(h => h.id === id);
          if (habit) {
            // 短暂显示进度指示器
            showProgressIndicator.value = id;
            
            // 显示成功提示
            showToast(`已完成 ${habit.name}！当前连续${habit.streak}天`);
            
            // 提示框关闭后才开始计时隐藏指示器
            setTimeout(() => {
              showProgressIndicator.value = null;
            }, 1500); // 显示1.5秒
          }
        }
      } catch (error) {
        console.error('习惯打卡失败:', error);
        showToast('打卡失败，请重试');
      }
    };

    // 获取习惯进度百分比
    const getHabitProgressPercent = (habit) => {
      // 根据习惯持续天数和当前连续记录计算进度
      const goalDays = habit.duration || 30; // 默认30天，如果未设置
      const progressPercent = Math.min(100, (habit.streak / goalDays) * 100);
      return `${progressPercent}%`;
    };

    // 获取习惯历史记录
    const getHabitHistory = (habitId) => {
      const habit = habits.value.find(h => h.id === habitId);
      return habit ? habit.history : [];
    };

    // 获取习惯频率文本
    const getHabitFrequencyText = (habit) => {
      return "每天"; // 返回固定值，不再使用频率
    };
    
    // 获取习惯完成率
    const getHabitCompletionRate = (habit) => {
      if (!habit.totalDays || habit.totalDays === 0) return 0;
      return Math.round((habit.totalCompleted / habit.totalDays) * 100);
    };
    
    // 打开添加习惯对话框
    const openHabitModal = () => {
      console.log('打开添加习惯对话框');
      // 重置新习惯表单
      newHabit.value = {
        name: '',
        icon: 'check_circle',
        description: '',
        category: 'health',
        duration: 21 // 默认21天养成习惯
      };
      
      // 显示模态框
      showAddHabitModal.value = true;
      
      // 使用nextTick确保DOM更新后再聚焦
      nextTick(() => {
        // 自动聚焦到名称输入框
        if (document.querySelector('.habit-modal input.form-input')) {
          document.querySelector('.habit-modal input.form-input').focus();
        }
      });
    };
    
    // 监听持续天数输入，确保为整数
    const handleDurationInput = (event) => {
      // 获取输入值
      const inputValue = event.target.value;
      
      // 移除非数字字符，包括小数点
      const value = inputValue.replace(/[^0-9]/g, '');
      
      // 确保值在1-9999之间
      let numValue = parseInt(value) || 1;
      if (numValue > 9999) numValue = 9999;
      if (numValue < 1) numValue = 1;
      
      // 只更新Vue绑定的数据，不直接修改DOM元素
      newHabit.value.duration = numValue;
    };
    
    // 编辑习惯
    const editHabit = (id) => {
      // 查找要编辑的习惯
      const habitToEdit = habits.value.find(h => h.id === id);
      if (habitToEdit) {
        console.log('开始编辑习惯:', habitToEdit);
        // 复制习惯数据到newHabit对象，确保创建新对象而不是引用
        newHabit.value = JSON.parse(JSON.stringify(habitToEdit));
        
        // 如果没有duration字段，添加一个默认值
        if (!newHabit.value.duration) {
          newHabit.value.duration = 21;
        }
        
        console.log('复制到表单的数据:', newHabit.value);
        
        // 打开模态框
        showAddHabitModal.value = true;
        
        // 使用nextTick确保DOM更新后再聚焦
        nextTick(() => {
          // 自动聚焦到名称输入框
          if (document.querySelector('.habit-modal input.form-input')) {
            document.querySelector('.habit-modal input.form-input').focus();
          }
        });
      }
    };
    
    // 修改提交习惯的方法，使其支持编辑
    const submitNewHabit = async () => {
      if (!newHabit.value.name.trim()) {
        showToast('请输入习惯名称');
        return;
      }
      
      try {
        let result;
        
        if (newHabit.value.id) {
          // 编辑现有习惯
          console.log('更新习惯:', newHabit.value);
          // 确保habitData包含所有必要字段
          const habitDataToUpdate = {
            ...newHabit.value,
            id: parseInt(newHabit.value.id, 10) // 确保ID是数字类型
          };
          console.log('传递给updateHabit的数据:', habitDataToUpdate);
          result = await updateHabit(habitDataToUpdate);
        } else {
          // 添加新习惯
          result = await addHabit(newHabit.value);
        }
        
        if (result) {
          // 关闭对话框
          showAddHabitModal.value = false;
          // 显示成功提示
          const actionText = newHabit.value.id ? '更新' : '添加';
          showToast(`成功${actionText}习惯：${result.name}`);
          
          // 重新加载习惯数据
          await initHabits();
        } else {
          showToast(`${newHabit.value.id ? '更新' : '添加'}习惯失败，请重试`);
        }
      } catch (error) {
        console.error(`${newHabit.value.id ? '更新' : '添加'}习惯出错:`, error);
        showToast(`${newHabit.value.id ? '更新' : '添加'}习惯时出错，请重试`);
      }
    };
    
    // 关闭习惯对话框
    const closeHabitModal = () => {
      showAddHabitModal.value = false;
      // 延迟重置表单数据，确保模态框动画完成后再重置
      setTimeout(() => {
        newHabit.value = {
          name: '',
          icon: 'check_circle',
          description: '',
          category: 'health',
          duration: 21
        };
      }, 300); // 动画时长约300ms
    };
    
    // 清除习惯数据（仅用于调试）
    const clearHabits = async () => {
      try {
        // 调用habitUtils中的saveHabits保存空数组，而不是直接操作localStorage
        await saveHabits([]);
      console.log('已清除习惯数据');
        await initHabits(); // 重新加载默认数据
      } catch (error) {
        console.error('清除习惯数据失败:', error);
        showToast('清除习惯数据失败，请重试');
      }
    };
    
    // 获取分类文本
    const getCategoryText = (category) => {
      switch(category) {
        case 'health':
          return '健康';
        case 'learning':
          return '学习';
        case 'work':
          return '工作';
        default:
          return category;
      }
    };

    // 导出习惯数据
    const exportHabits = async () => {
      try {
        // 获取习惯数据
        const habitData = await exportHabitsToJson();
        
        // 格式化为JSON字符串
        const json = JSON.stringify(habitData, null, 2);
        
        // 使用Blob创建一个临时URL
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        // 创建一个临时的a标签，触发下载
        const a = document.createElement('a');
        const date = new Date();
        const fileName = `habits_backup_${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}.json`;
        
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        
        // 清理
        setTimeout(() => {
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        }, 0);
        
        showToast('习惯数据导出成功！');
      } catch (error) {
        console.error('导出习惯数据失败:', error);
        showToast('导出习惯数据失败，请重试');
      }
    };
    
    // 导入习惯数据
    const importHabits = () => {
      try {
        // 创建文件输入框
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = async (event) => {
          const file = event.target.files[0];
          if (!file) return;
          
          const reader = new FileReader();
          reader.onload = async (e) => {
            try {
              const jsonData = JSON.parse(e.target.result);
              const success = await importHabitsFromJson(jsonData);
              
              if (success) {
                showToast('习惯数据导入成功！');
                await initHabits(); // 重新加载习惯数据
              } else {
                showToast('导入失败：数据格式不正确');
              }
            } catch (parseError) {
              console.error('解析JSON文件失败:', parseError);
              showToast('导入失败：无法解析JSON文件');
            }
          };
          
          reader.readAsText(file);
        };
        
        input.click();
      } catch (error) {
        console.error('导入习惯数据失败:', error);
        showToast('导入习惯数据失败，请重试');
      }
    };

    // 删除习惯
    const confirmDeleteHabit = async () => {
      if (!newHabit.value.id) return;
      
      const isConfirmed = await confirmDialog(`确定要删除习惯"${newHabit.value.name}"吗？此操作不可恢复。`);
      if (isConfirmed) {
        try {
          console.log('删除习惯:', newHabit.value.id);
          const success = await deleteHabit(newHabit.value.id);
          
          if (success) {
            // 关闭模态框
            closeHabitModal();
            // 显示成功提示
            showToast(`成功删除习惯：${newHabit.value.name}`);
            // 重新加载习惯数据
            await initHabits();
          } else {
            showToast('删除习惯失败，请重试');
          }
        } catch (error) {
          console.error('删除习惯出错:', error);
          showToast('删除习惯时出错，请重试');
        }
      }
    };

    // 在组件挂载时初始化习惯数据
    onMounted(() => {
      initHabits();
      loadCustomCategories(); // 加载自定义类别数据
      loadDefaultCategories(); // 加载默认类别数据
      
      // 添加全局点击事件监听器，用于关闭下拉菜单
      document.addEventListener('click', closeDropdownsOnDocumentClick);
    });
    
    // 组件卸载时清理事件监听器
    onUnmounted(() => {
      document.removeEventListener('click', closeDropdownsOnDocumentClick);
    });
    
    // 文档点击事件处理函数
    const closeDropdownsOnDocumentClick = (event) => {
      // 检查点击是否发生在下拉菜单区域外
      const categorySelectors = document.querySelectorAll('.category-selector');
      let isClickedInside = false;
      
      // 检查点击是否在任何一个下拉菜单内
      categorySelectors.forEach(selector => {
        if (selector.contains(event.target)) {
          isClickedInside = true;
        }
      });
      
      // 如果点击发生在所有下拉菜单区域外，关闭下拉菜单
      if (!isClickedInside) {
        isCategoryDropdownOpen.value = false;
        isAddingCustomCategory.value = false;
      }
    };

    // 获取类别对应的颜色
    const getCategoryColor = (category) => {
      // 内置类别的颜色映射
      if (category === 'health') return 'green';
      if (category === 'learning') return 'blue';
      if (category === 'work') return 'orange';
      
      // 查找自定义类别的颜色
      const customCategory = customCategories.value.find(cat => cat.value === category);
      if (customCategory && customCategory.color) {
        // 确保颜色是blue、green或orange之一
        if (['blue', 'green', 'orange'].includes(customCategory.color)) {
          return customCategory.color;
        }
      }
      
      // 默认分配一个颜色（轮询三种颜色）
      const colors = ['blue', 'green', 'orange'];
      const hash = category.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
      return colors[hash % 3];
    };

    // 消息框（非阻塞）
    const { toast, confirm: confirmDialog } = useMessageBox();
    const showToast = (msg, duration = 2500) => toast(msg, duration);

    return {
      habits,
      expandedHabitId,
      toggleHabitExpand,
      preventDefault,
      checkInHabit,
      getHabitProgressPercent,
      getHabitHistory,
      getHabitFrequencyText,
      getHabitCompletionRate,
      openHabitModal,
      showAddHabitModal,
      closeHabitModal,
      submitNewHabit,
      habitIcons,
      habitCategories,
      newHabit,
      getCategoryText,
      editHabit,
      showProgressIndicator,
      handleDurationInput,
      confirmDeleteHabit,
      allCategories,
      getCategoryIcon,
      isCustomCategory,
      toggleCategoryDropdown,
      selectCategory,
      deleteCategory,
      onCategoryHover,
      onCategoryLeave,
      showCustomCategoryInput,
      addCustomCategory,
      cancelAddCustomCategory,
      saveCustomCategories,
      loadCustomCategories,
      isCategoryDropdownOpen,
      isAddingCustomCategory,
      newCustomCategory,
      saveDefaultCategories,
      loadDefaultCategories,
      categoryColors,
      getNextColor,
      getCategoryColor,
      // 添加新的返回值
      activeFilter,
      setFilter,
      filteredHabits
    };
  }
}
</script>

<style scoped>
/* 习惯培养追踪相关样式 */
.habit-tracking {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
}

/* 习惯过滤器样式 */
.habit-filter {
  display: flex;
  margin-bottom: 14px;
  gap: 8px;
}

.filter-btn {
  padding: 4px 10px;
  font-size: 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: rgba(88, 76, 228, 0.05);
  color: var(--text-secondary);
  position: relative;
  overflow: hidden;
}

.filter-btn::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0%;
  height: 2px;
  background-color: var(--primary-color);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  transform: translateX(-50%);
}

.filter-btn:hover {
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--text-color);
}

.filter-btn.active {
  color: var(--primary-color);
  background-color: rgba(88, 76, 228, 0.15);
  font-weight: 600;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(88, 76, 228, 0.15);
}

.filter-btn.active::after {
  width: 80%;
}

.add-habit-btn-small {
  margin-left: auto;
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 4px;
}

.add-habit-btn-small:hover {
  background-color: rgba(88, 76, 228, 0.2);
  transform: translateY(-2px);
}

/* 空状态样式 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 0;
  color: var(--text-tertiary);
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 10px;
  opacity: 0.5;
}

.empty-icon i {
  font-size: 48px;
}

.empty-text {
  font-size: 14px;
  opacity: 0.7;
}

.habit-scroll {
  overflow-y: auto;
  padding-right: 10px;
}

.habit-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.habit-item {
  background-color: #fcf6f0;
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
  cursor: pointer;
  border: 1px solid rgba(0, 0, 0, 0.02);
  transition: all 0.2s cubic-bezier(0.15, 1.15, 0.6, 1);
  position: relative;
  overflow: hidden;
}

.habit-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

.habit-item.habit-expanded {
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.07);
  transform: translateY(-2px);
}

.habit-item.habit-completed {
  background-color: #f4f9f4;
  border-color: rgba(76, 175, 80, 0.1);
}

.habit-item.habit-warning {
  border-color: rgba(255, 152, 0, 0.3);
}

.habit-item.habit-danger {
  border-color: rgba(244, 67, 54, 0.3);
}

.habit-main {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
}

.habit-icon-container {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #6b5cf0;
  color: white;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(107, 92, 240, 0.2);
  position: relative;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.habit-icon-container::after {
  display: none; /* 移除渐变效果 */
}

.habit-icon {
  font-size: 16px;
  position: relative;
  z-index: 1;
}

.habit-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.habit-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.habit-title {
  font-weight: 600;
  font-size: 16px;
  color: #333;
}

.habit-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.habit-edit-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px; /* 固定宽度 */
  height: 22px; /* 固定高度 */
  padding: 0; /* 移除内边距 */
  border-radius: 50%; /* 变为圆形 */
  background-color: rgba(0, 0, 0, 0.04);
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.habit-edit-btn i {
  font-size: 12px; /* 确保图标大小一致 */
}

.habit-edit-btn:hover {
  background-color: rgba(0, 0, 0, 0.08);
}

.habit-category {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 20px;
  background-color: rgba(33, 150, 243, 0.1);
  color: #1976d2;
}

.habit-category.health {
  background-color: rgba(76, 175, 80, 0.1);
  color: #388e3c;
}

.habit-category.learning {
  background-color: rgba(33, 150, 243, 0.1);
  color: #1976d2;
}

.habit-category.work {
  background-color: rgba(255, 152, 0, 0.1);
  color: #f57c00;
}

.habit-progress-container {
  width: 100%;
  height: 7px;
  background-color: rgba(0, 0, 0, 0.04);
  border-radius: 10px;
  overflow: visible; /* 改为visible让标记可以显示在外部 */
  margin-top: 3px;
  margin-bottom: 10px; /* 增加底部间距，为标记留出空间 */
  position: relative;
}

.habit-progress {
  height: 100%;
  background-color: #6b5cf0; /* 使用单一颜色替代渐变 */
  border-radius: 10px;
  transition: width 0.5s cubic-bezier(0.15, 1.15, 0.6, 1);
  position: relative;
}

.habit-progress-indicator {
  position: absolute;
  right: 0;
  top: -18px;
  background-color: #6b5cf0;
  color: white;
  font-size: 10px;
  padding: 2px 5px;
  border-radius: 10px;
  transform: translateX(50%);
  white-space: nowrap;
  font-weight: 500;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.habit-streak-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
}

.habit-metrics {
  display: flex;
  gap: 8px;
  margin-top: 0;
  flex-wrap: wrap;
}

.habit-metric-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background-color: rgba(0, 0, 0, 0.04);
  border-radius: 16px;
  padding: 3px 8px;
  height: 24px;
}

.metric-label {
  font-size: 11px;
  color: #666;
  font-weight: 500;
}

.metric-value {
  font-size: 12px;
  font-weight: 600;
  color: #333;
  margin-left: 2px;
}

.habit-action {
  display: flex;
  align-items: center;
}

.habit-check-btn {
  background-color: #6b5cf0;
  color: white;
  padding: 3px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.habit-check-btn:hover {
  background-color: #5a4cd6;
  box-shadow: 0 3px 8px rgba(107, 92, 240, 0.3);
}

.habit-completed-tag {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #4CAF50;
  font-size: 14px;
}

/* 修复详情展开区域样式 */
.habit-detail, .habit-details {
  overflow: hidden;
  max-height: 0;
  transition: max-height 0.5s ease;
  position: relative;
  z-index: 1;
}

.habit-expanded .habit-detail, .habit-expanded .habit-details {
  max-height: 400px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  margin-top: 12px;
  padding-top: 12px;
}

.habit-analytics {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}

.habit-frequency, .habit-best-record, .habit-completion-rate {
  display: flex;
  flex-direction: column;
  padding: 12px 16px;
  background-color: white;
  border-radius: 12px;
  min-width: 100px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
}

.habit-label {
  font-size: 13px;
  color: #666;
  margin-bottom: 6px;
}

.habit-value {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.habit-details {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid rgba(0, 0, 0, 0.04);
  animation: fadeIn 0.3s ease-out;
}

.habit-history-visualization {
  width: 100%;
  padding: 14px;
  background-color: rgba(255, 255, 255, 0.2); /* 简单的白色半透明，与任何底色混合都能保持协调 */
  border-radius: 16px;
  border: 1px solid rgba(220, 215, 205, 0.5);
  box-shadow: none;
}

.habit-history-title {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #333;
  display: flex;
  align-items: center;
}

.habit-history-title::before {
  content: "";
  display: inline-block;
  width: 3px;
  height: 12px;
  background-color: #4CAF50;
  margin-right: 6px;
  border-radius: 2px;
}

.habit-history-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.habit-history-day {
  width: 22px;
  height: 22px;
  border-radius: 4px;
  background-color: rgba(0, 0, 0, 0.03);
  position: relative;
}

.habit-history-day.completed {
  background-color: #4CAF50;
}

.habit-day-date {
  font-size: 10px;
  color: rgba(0, 0, 0, 0.4);
  position: absolute;
  bottom: -16px;
  left: 50%;
  transform: translateX(-50%);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.habit-history-day:hover .habit-day-date {
  opacity: 1;
}

/* 暗黑模式适配 */
.dark-mode .habit-item {
  background-color: #2a2a2a;
  border-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .habit-title {
  color: #e0e0e0;
}

.dark-mode .habit-detail-content,
.dark-mode .habit-history-visualization,
.dark-mode .habit-frequency, 
.dark-mode .habit-best-record, 
.dark-mode .habit-completion-rate {
  background-color: #3a3a4c;
}

.dark-mode .habit-value,
.dark-mode .habit-history-title,
.dark-mode .metric-value {
  color: #e0e0e0;
}

.dark-mode .habit-label,
.dark-mode .metric-label {
  color: #a0a0a0;
}

.dark-mode .habit-history-day {
  background-color: rgba(255, 255, 255, 0.08);
}

.dark-mode .habit-history-day.completed {
  background-color: #4CAF50;
}

.dark-mode .habit-add-btn {
  background-color: rgba(107, 92, 240, 0.1);
  border-color: rgba(107, 92, 240, 0.2);
}

.dark-mode .habit-detail-content,
.dark-mode .habit-analytics {
  background-color: #323232;
}

.dark-mode .habit-history-title::before {
  background-color: #4CAF50;
}

.dark-mode .habit-modal {
  background-color: #2a2a2a;
}

.dark-mode .habit-modal-header,
.dark-mode .habit-modal-footer {
  border-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .form-input {
  background-color: #333;
  border-color: rgba(255, 255, 255, 0.1);
  color: #e0e0e0;
}

.dark-mode .habit-icon-option {
  background-color: rgba(255, 255, 255, 0.08);
}

.dark-mode .habit-metric-item {
  background-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .metric-label {
  color: #999;
}

.dark-mode .metric-value {
  color: #e0e0e0;
}

.habit-add-btn {
  margin-top: 8px;
  padding: 16px;
  border-radius: 16px;
  background-color: rgba(107, 92, 240, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #6b5cf0;
  border: 1px dashed rgba(107, 92, 240, 0.3);
}

.habit-add-btn:hover {
  background-color: rgba(107, 92, 240, 0.1);
  transform: translateY(-2px);
}

.habit-add-btn i {
  font-size: 20px;
}

/* 模态窗口样式 */
.habit-modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.habit-modal {
  background-color: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
  max-height: 85vh;
  max-width: 85vw;
  width: 450px;
}

.habit-modal-header {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.habit-modal-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.habit-modal-body {
  padding: 16px;
  overflow-y: auto;
}

.habit-modal-footer {
  padding: 12px 16px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.habit-cancel-btn {
  padding: 6px 14px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  background-color: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.habit-cancel-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.habit-save-btn {
  padding: 6px 14px;
  border: none;
  border-radius: 8px;
  background-color: #6b5cf0;
  color: white;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.habit-save-btn:hover {
  background-color: #5a4cd6;
  box-shadow: 0 3px 8px rgba(88, 76, 228, 0.3);
}

.habit-icon-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 5px;
}

.habit-icon-option {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition: all 0.2s ease;
}

.habit-icon-option:hover {
  background-color: rgba(88, 76, 228, 0.1);
  transform: scale(1.1);
}

.habit-icon-option.selected {
  background-color: var(--primary-color);
  color: white;
  box-shadow: 0 3px 8px rgba(88, 76, 228, 0.3);
}

/* 表单相关样式 */
.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color-primary);
}

.form-input {
  width: 100%;
  padding: 10px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  font-size: 14px;
  background-color: white;
  transition: all 0.2s ease;
}

.form-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.15);
}

textarea.form-input {
  min-height: 80px;
  resize: vertical;
}

.form-row {
  display: flex;
  gap: 15px;
}

/* 模态窗口动画 */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-scale-enter-active,
.modal-scale-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-scale-enter-from,
.modal-scale-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.dark-mode .habit-day-date {
  color: rgba(255, 255, 255, 0.6);
}

.dark-mode .habit-history-visualization {
  background-color: rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.dark-mode .habit-item.habit-completed {
  background-color: rgba(76, 175, 80, 0.1); /* 暗黑模式下的完成状态背景 */
  border-color: rgba(76, 175, 80, 0.2);
}

.dark-mode .habit-item.habit-warning {
  border-color: rgba(255, 152, 0, 0.3);
}

.dark-mode .habit-item.habit-danger {
  border-color: rgba(244, 67, 54, 0.3);
}

.dark-mode .habit-completed-tag {
  color: #4CAF50; /* 确保完成标签在暗黑模式下依然是绿色 */
}

.dark-mode .habit-progress-container {
  background-color: rgba(255, 255, 255, 0.05);
}

.dark-mode .habit-progress {
  background-color: #5a4cd6; /* 暗黑模式下深一点的主色 */
  border-radius: 10px;
  transition: width 0.5s cubic-bezier(0.15, 1.15, 0.6, 1);
  position: relative;
}

.dark-mode .habit-progress-indicator {
  background-color: #5a4cd6;
}

.dark-mode .habit-check-btn {
  background-color: #5a4cd6; /* 暗黑模式下的按钮颜色 */
}

.dark-mode .habit-check-btn:hover {
  background-color: #6b5cf0;
  box-shadow: 0 3px 8px rgba(107, 92, 240, 0.4);
}

.dark-mode .habit-metric-item {
  background-color: rgba(255, 255, 255, 0.05);
}

/* 为不同类别的习惯图标设置不同颜色 */
.habit-icon-container.health {
  background-color: #4CAF50;
  box-shadow: 0 2px 6px rgba(76, 175, 80, 0.2);
}

.habit-icon-container.learning {
  background-color: #2196F3;
  box-shadow: 0 2px 6px rgba(33, 150, 243, 0.2);
}

.habit-icon-container.work {
  background-color: #FF9800;
  box-shadow: 0 2px 6px rgba(255, 152, 0, 0.2);
}

/* 完成状态的习惯图标增强效果 */
.habit-completed .habit-icon-container {
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.2);
}

/* 暗黑模式下完成状态的图标 */
.dark-mode .habit-completed .habit-icon-container {
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.1);
}

/* 暗黑模式下不同类别的图标样式 */
.dark-mode .habit-icon-container.health {
  background-color: #388E3C; /* 暗黑模式下深一点的绿色 */
  box-shadow: 0 2px 6px rgba(56, 142, 60, 0.3);
}

.dark-mode .habit-icon-container.learning {
  background-color: #1976D2; /* 暗黑模式下深一点的蓝色 */
  box-shadow: 0 2px 6px rgba(25, 118, 210, 0.3);
}

.dark-mode .habit-icon-container.work {
  background-color: #F57C00; /* 暗黑模式下深一点的橙色 */
  box-shadow: 0 2px 6px rgba(245, 124, 0, 0.3);
}

/* 当鼠标悬停在习惯项上时轻微放大图标 */
.habit-item:hover .habit-icon-container {
  transform: scale(1.05);
  box-shadow: 0 3px 8px rgba(107, 92, 240, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.2);
}

/* 暗黑模式下编辑按钮的样式 */
.dark-mode .habit-edit-btn {
  background-color: rgba(255, 255, 255, 0.05);
  color: #e0e0e0;
}

.dark-mode .habit-edit-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

/* 导入导出工具栏样式 */
.habit-tools-bar {
  display: none; /* 隐藏未使用的元素 */
}

.habit-tool-btn {
  display: none; /* 隐藏未使用的元素 */
}

/* 持续时间输入相关样式 */
.duration-input {
  position: relative;
  display: flex;
  align-items: center;
}

/* 隐藏number输入框的上下箭头 */
.duration-number-input::-webkit-inner-spin-button, 
.duration-number-input::-webkit-outer-spin-button { 
  -webkit-appearance: none; 
  margin: 0; 
}

.duration-number-input {
  -moz-appearance: textfield; /* Firefox */
}

.duration-suffix {
  position: absolute;
  right: 10px;
  color: #666;
  font-weight: 500;
}

/* 暗黑模式下的样式 */
.dark-mode .duration-suffix {
  color: #aaa;
}

/* 习惯详情中添加持续天数显示 */
.habit-duration-info {
  margin-top: 8px;
  font-size: 13px;
  color: #777;
  display: flex;
  align-items: center;
  gap: 5px;
}

.habit-duration-info i {
  font-size: 14px;
  color: #6b5cf0;
}

.dark-mode .habit-duration-info {
  color: #aaa;
}

.dark-mode .habit-duration-info i {
  color: #a590f9;
}

.habit-delete-btn {
  padding: 6px 14px;
  border: 1px solid rgba(244, 67, 54, 0.3);
  border-radius: 8px;
  background-color: rgba(244, 67, 54, 0.05);
  color: #f44336;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
}

.habit-delete-btn:hover {
  background-color: rgba(244, 67, 54, 0.1);
  box-shadow: 0 2px 5px rgba(244, 67, 54, 0.2);
}

.dark-mode .habit-delete-btn {
  background-color: rgba(244, 67, 54, 0.1);
  border-color: rgba(244, 67, 54, 0.4);
  color: #ff5252;
}

.dark-mode .habit-delete-btn:hover {
  background-color: rgba(244, 67, 54, 0.15);
}

/* 类别选择器相关样式 */
.category-selector {
  width: 100%;
  position: relative;
}

.category-selector .custom-select {
  width: 100%;
  position: relative;
}

.category-selector .select-trigger {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 6px;
  background-color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
  color: var(--text-color);
}

.category-selector .select-trigger .placeholder {
  color: var(--text-secondary);
}

.category-selector .select-trigger:hover {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 1px rgba(88, 76, 228, 0.1);
}

.dark-mode .category-selector .select-trigger {
  background-color: rgba(40, 40, 40, 0.6);
  border-color: rgba(255, 255, 255, 0.1);
  color: #e0e0e0;
}

.category-selector .select-dropdown {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  width: 100%;
  background-color: white;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 12000; /* 增加z-index确保在模态框内部也能显示在最上层 */
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid rgba(0, 0, 0, 0.1);
  pointer-events: auto;
  /* 确保下拉菜单始终可见且不受父元素overflow属性影响 */
  transform: translateZ(0);
  /* 增加以下属性确保弹出层可见 */
  opacity: 1;
  visibility: visible;
  display: block;
}

.dark-mode .category-selector .select-dropdown {
  background-color: #2a2a2a;
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* 添加新的样式确保弹出框内部的点击事件正确处理 */
.dropdown-section, .category-options, .custom-category-form, .add-custom-category-btn {
  position: relative;
  z-index: 1;
}

.category-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  pointer-events: auto;
}

.category-option {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: 20px;
  background-color: rgba(88, 76, 228, 0.08);
  color: var(--primary-color);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
  max-width: 120px;
  pointer-events: auto;
}

.category-option.category-expanded {
  max-width: 150px;
  padding-right: 30px;
}

.category-option:hover {
  background-color: rgba(88, 76, 228, 0.15);
  transform: translateY(-1px);
}

.category-option.selected {
  background-color: var(--primary-color);
  color: white;
}

/* 各种类别的颜色 */
.category-option.health {
  background-color: rgba(76, 175, 80, 0.08);
  color: #388e3c;
}

.category-option.health:hover {
  background-color: rgba(76, 175, 80, 0.15);
}

.category-option.health.selected {
  background-color: #388e3c;
  color: white;
}

.category-option.learning {
  background-color: rgba(33, 150, 243, 0.08);
  color: #1976d2;
}

.category-option.learning:hover {
  background-color: rgba(33, 150, 243, 0.15);
}

.category-option.learning.selected {
  background-color: #1976d2;
  color: white;
}

.category-option.work {
  background-color: rgba(255, 152, 0, 0.08);
  color: #f57c00;
}

.category-option.work:hover {
  background-color: rgba(255, 152, 0, 0.15);
}

.category-option.work.selected {
  background-color: #f57c00;
  color: white;
}

.category-option i {
  font-size: 14px;
  min-width: 14px;
}

.category-option span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.category-delete-btn {
  position: absolute;
  right: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: rgba(243, 66, 66, 0.15);
  color: #f34242;
  opacity: 0;
  transform: translateX(20px);
  transition: all 0.3s ease;
  z-index: 5; /* 添加更高的z-index确保可见 */
}

.category-option:hover .category-delete-btn {
  opacity: 1;
  transform: translateX(0);
}

.category-delete-btn:hover {
  background-color: rgba(243, 66, 66, 0.25);
  transform: scale(1.1);
}

.category-option.selected .category-delete-btn {
  color: white;
  background-color: rgba(255, 255, 255, 0.2);
}

.category-delete-btn i {
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  line-height: 1;
}

.custom-category-form {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 5px;
  pointer-events: auto;
}

.custom-category-form input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 20px;
  font-size: 13px;
  background-color: white;
  color: var(--text-color);
  pointer-events: auto;
}

.dark-mode .custom-category-form input {
  background-color: rgba(40, 40, 40, 0.6);
  border-color: rgba(255, 255, 255, 0.1);
  color: #e0e0e0;
}

.custom-category-actions {
  display: flex;
  gap: 5px;
  pointer-events: auto;
}

.custom-category-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  cursor: pointer;
  transition: all 0.2s ease;
  pointer-events: auto;
}

.custom-category-btn:hover {
  background-color: rgba(88, 76, 228, 0.2);
  transform: scale(1.1);
}

.custom-category-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.custom-category-btn i {
  font-size: 14px;
}

.add-custom-category-btn {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: 20px;
  background-color: rgba(88, 76, 228, 0.08);
  color: var(--primary-color);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
  width: fit-content;
}

.add-custom-category-btn:hover {
  background-color: rgba(88, 76, 228, 0.15);
  transform: translateY(-1px);
}

/* 自定义类别颜色样式 */
.category-option.blue, .habit-category.blue, .habit-icon-container.blue {
  background-color: rgba(33, 150, 243, 0.08);
  color: #1976d2;
}

.category-option.blue:hover {
  background-color: rgba(33, 150, 243, 0.15);
}

.category-option.blue.selected, .habit-icon-container.blue {
  background-color: #1976d2;
  color: white;
}

.category-option.green, .habit-category.green, .habit-icon-container.green {
  background-color: rgba(76, 175, 80, 0.08);
  color: #388e3c;
}

.category-option.green:hover {
  background-color: rgba(76, 175, 80, 0.15);
}

.category-option.green.selected, .habit-icon-container.green {
  background-color: #388e3c;
  color: white;
}

.category-option.orange, .habit-category.orange, .habit-icon-container.orange {
  background-color: rgba(255, 152, 0, 0.08);
  color: #f57c00;
}

.category-option.orange:hover {
  background-color: rgba(255, 152, 0, 0.15);
}

.category-option.orange.selected, .habit-icon-container.orange {
  background-color: #f57c00;
  color: white;
}


</style>
