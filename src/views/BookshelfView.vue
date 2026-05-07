<template>
  <div class="app-container" :class="{ 'dark-mode': darkMode }">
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
        <router-link to="/bookshelf" class="nav-item" :class="{ 'active': $route.path === '/bookshelf' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">menu_book</i>
          </div>
          <div class="nav-text">我的书架</div>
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
        <div class="page-title">我的书架</div>
        <div style="display: flex; gap: 12px; align-items: center; margin-right: 130px;">
          <div class="search-container">
            <input type="text" placeholder="搜索图书" v-model="searchQuery" @input="filterBooks">
          </div>
          <div style="display: flex; align-items: center; height: 42px;">
            <ThemeSwitch v-model="darkMode"></ThemeSwitch>
          </div>
        </div>
      </div>
      
      <!-- 书架统计区域 -->
      <div class="bookshelf-stats">
        <div class="stat-card">
          <div class="stat-icon">
            <i class="material-icons-round">library_books</i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ books.length }}</div>
            <div class="stat-label">总藏书</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">
            <i class="material-icons-round">bookmark</i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ readingBooks.length }}</div>
            <div class="stat-label">正在阅读</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">
            <i class="material-icons-round">done_all</i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ finishedBooks.length }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">
            <i class="material-icons-round">star</i>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ favoriteBooks.length }}</div>
            <div class="stat-label">收藏夹</div>
          </div>
        </div>
      </div>
      
      <!-- 分类过滤器 -->
      <div class="category-filter">
        <button class="filter-btn" 
             :class="{ active: activeCategory === 'all' }" 
             @click="setCategory('all')">全部</button>
        <button class="filter-btn" 
             :class="{ active: activeCategory === 'reading' }" 
             @click="setCategory('reading')">正在阅读</button>
        <button class="filter-btn" 
             :class="{ active: activeCategory === 'technology' }" 
             @click="setCategory('technology')">技术类</button>
        <button class="filter-btn" 
             :class="{ active: activeCategory === 'business' }" 
             @click="setCategory('business')">商业管理</button>
        <button class="filter-btn" 
             :class="{ active: activeCategory === 'literature' }" 
             @click="setCategory('literature')">文学</button>
        <button class="filter-btn" 
             :class="{ active: activeCategory === 'science' }" 
             @click="setCategory('science')">科学</button>
        <div class="add-book-btn" @click="showAddBookModal = true">
          <i class="material-icons-round" style="font-size: 14px;">add</i>
          <span>添加图书</span>
        </div>
      </div>
      
      <!-- 书籍网格 -->
      <div class="books-grid">
        <div v-for="book in filteredBooks" :key="book.id" class="book-card" @click="openBook(book)">
          <div class="book-cover">
            <img :src="book.cover" :alt="book.title" v-if="book.cover">
            <div v-else class="book-cover-placeholder">
              <i class="material-icons-round">menu_book</i>
            </div>
            <div class="book-progress" v-if="book.progress > 0">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: book.progress + '%' }"></div>
              </div>
              <div class="progress-text">{{ book.progress }}%</div>
            </div>
            <div class="book-status" :class="book.status">
              <i class="material-icons-round">{{ getStatusIcon(book.status) }}</i>
            </div>
          </div>
          <div class="book-info">
            <div class="book-title">{{ book.title }}</div>
            <div class="book-author">{{ book.author }}</div>
            <div class="book-category">{{ getCategoryName(book.category) }}</div>
            <div class="book-actions">
              <button class="action-btn" @click.stop="toggleFavorite(book)" :class="{ active: book.isFavorite }">
                <i class="material-icons-round">{{ book.isFavorite ? 'favorite' : 'favorite_border' }}</i>
              </button>
              <button class="action-btn" @click.stop="editBook(book)">
                <i class="material-icons-round">edit</i>
              </button>
              <button class="action-btn" @click.stop="deleteBook(book.id)">
                <i class="material-icons-round">delete</i>
              </button>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-if="filteredBooks.length === 0" class="empty-state">
          <div class="empty-icon">
            <i class="material-icons-round">library_books</i>
          </div>
          <div class="empty-text">
            <span v-if="books.length === 0">还没有添加任何图书，点击"添加图书"开始建立您的专属书库吧！</span>
            <span v-else-if="searchQuery">没有找到匹配"{{ searchQuery }}"的图书</span>
            <span v-else>当前分类下没有图书</span>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 添加图书模态框 -->
  <Teleport to="body">
    <transition name="modal-fade">
      <div v-show="showAddBookModal" class="book-modal-backdrop" @click.self="closeAddBookModal">
        <transition name="modal-scale">
          <div v-show="showAddBookModal" class="book-modal" @click.stop>
            <div class="book-modal-header">
              <h3>{{ editingBook.id ? '编辑图书' : '添加图书' }}</h3>
              <i class="material-icons-round close-icon" @click="closeAddBookModal">close</i>
            </div>
            <div class="book-modal-body">
              <div class="form-group">
                <label for="bookTitle">书名</label>
                <input type="text" id="bookTitle" v-model="editingBook.title" placeholder="请输入书名">
              </div>
              <div class="form-row">
                <div class="form-group half-width">
                  <label for="bookAuthor">作者</label>
                  <input type="text" id="bookAuthor" v-model="editingBook.author" placeholder="请输入作者">
                </div>
                <div class="form-group half-width">
                  <label for="bookCategory">分类</label>
                  <select id="bookCategory" v-model="editingBook.category">
                    <option value="technology">技术类</option>
                    <option value="business">商业管理</option>
                    <option value="literature">文学</option>
                    <option value="science">科学</option>
                    <option value="other">其他</option>
                  </select>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group half-width">
                  <label for="bookPages">总页数</label>
                  <input type="number" id="bookPages" v-model="editingBook.totalPages" placeholder="总页数">
                </div>
                <div class="form-group half-width">
                  <label for="currentPage">当前页</label>
                  <input type="number" id="currentPage" v-model="editingBook.currentPage" placeholder="当前阅读页">
                </div>
              </div>
              <div class="form-group">
                <label for="bookCover">封面链接</label>
                <input type="url" id="bookCover" v-model="editingBook.cover" placeholder="请输入封面图片链接（可选）">
              </div>
              <div class="form-group">
                <label for="bookDescription">描述</label>
                <textarea id="bookDescription" v-model="editingBook.description" placeholder="请输入图书描述（可选）" rows="3"></textarea>
              </div>
            </div>
            <div class="book-modal-footer">
              <button class="cancel-btn" @click="closeAddBookModal">取消</button>
              <button class="save-btn" @click="saveBook" :disabled="!editingBook.title">
                <span class="btn-text">保存</span>
                <span class="btn-icon"><i class="material-icons-round">check</i></span>
              </button>
            </div>
          </div>
        </transition>
      </div>
    </transition>
  </Teleport>
  
  <!-- 阅读器模态框 -->
  <Teleport to="body">
    <transition name="modal-fade">
      <div v-show="showReaderModal" class="reader-modal-backdrop" @click.self="closeReader">
        <transition name="modal-scale">
          <div v-show="showReaderModal" class="reader-modal" @click.stop>
            <div class="reader-header">
              <div class="reader-book-info">
                <h3>{{ currentBook?.title }}</h3>
                <span>{{ currentBook?.author }}</span>
              </div>
              <div class="reader-controls">
                <button class="reader-btn" @click="updateProgress">
                  <i class="material-icons-round">bookmark</i>
                  <span>更新进度</span>
                </button>
                <button class="reader-btn" @click="closeReader">
                  <i class="material-icons-round">close</i>
                </button>
              </div>
            </div>
            <div class="reader-body">
              <div class="reader-content">
                <div class="reader-placeholder">
                  <i class="material-icons-round">menu_book</i>
                  <h4>阅读器界面</h4>
                  <p>这里将显示图书内容。可以集成PDF阅读器、EPUB阅读器等。</p>
                  <p>当前阅读：第 {{ currentBook?.currentPage || 0 }} 页 / 共 {{ currentBook?.totalPages || 0 }} 页</p>
                  <div class="reading-progress">
                    <div class="progress-bar large">
                      <div class="progress-fill" :style="{ width: getCurrentProgress() + '%' }"></div>
                    </div>
                    <div class="progress-text">{{ getCurrentProgress() }}% 完成</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </transition>
  </Teleport>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { useSidebarData } from '@/composables/useSidebarData';
import { useMessageBox } from '@/composables/useMessageBox';
import ThemeSwitch from '@/components/ui/ThemeSwitch.vue';
import bookService from '@/services/bookService';

export default {
  name: 'BookshelfView',
  components: {
    ThemeSwitch
  },
  setup() {
    const store = useStore();
    const router = useRouter();
    const { toast, confirm } = useMessageBox();
    
    // 数据状态
    const books = ref([]);
    const searchQuery = ref('');
    const activeCategory = ref('all');
    const showAddBookModal = ref(false);
    const showReaderModal = ref(false);
    const currentBook = ref(null);
    
    // 编辑中的图书
    const editingBook = ref({
      title: '',
      author: '',
      category: 'technology',
      totalPages: '',
      currentPage: 0,
      cover: '',
      description: ''
    });
    
    // 计算属性
    const sidebarUserName = computed(() => store.state.user ? store.state.user.name : '用户');
    const { userEmail } = useSidebarData();
    
    const darkMode = computed({
      get: () => store.state.darkMode,
      set: () => {
        store.dispatch('toggleDarkMode');
      }
    });
    
    const readingBooks = computed(() => books.value.filter(book => book.status === 'reading'));
    const finishedBooks = computed(() => books.value.filter(book => book.status === 'finished'));
    const favoriteBooks = computed(() => books.value.filter(book => book.isFavorite));
    
    const filteredBooks = computed(() => {
      let filtered = books.value;
      
      // 分类过滤
      if (activeCategory.value !== 'all') {
        if (activeCategory.value === 'reading') {
          filtered = filtered.filter(book => book.status === 'reading');
        } else {
          filtered = filtered.filter(book => book.category === activeCategory.value);
        }
      }
      
      // 搜索过滤
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        filtered = filtered.filter(book => 
          book.title.toLowerCase().includes(query) || 
          book.author.toLowerCase().includes(query)
        );
      }
      
      return filtered;
    });
    
    // 方法
    const fetchBooks = async () => {
      try {
        const bookList = await bookService.getBooks();
        books.value = bookList;
      } catch (error) {
        console.error('获取图书列表失败:', error);
      }
    };
    
    const setCategory = (category) => {
      activeCategory.value = category;
    };
    
    const filterBooks = () => {
      // 搜索过滤由computed属性自动处理
    };
    
    const openBook = (book) => {
      currentBook.value = book;
      showReaderModal.value = true;
    };
    
    const closeReader = () => {
      showReaderModal.value = false;
      currentBook.value = null;
    };
    
    const getCurrentProgress = () => {
      if (!currentBook.value || !currentBook.value.totalPages) return 0;
      return Math.round((currentBook.value.currentPage / currentBook.value.totalPages) * 100);
    };
    
    const updateProgress = () => {
      // 这里可以打开一个进度更新对话框
      toast('进度更新功能待实现');
    };
    
    const toggleFavorite = async (book) => {
      try {
        await bookService.toggleFavorite(book.id, !book.isFavorite);
        book.isFavorite = !book.isFavorite;
      } catch (error) {
        console.error('切换收藏状态失败:', error);
      }
    };
    
    const editBook = (book) => {
      editingBook.value = { ...book };
      showAddBookModal.value = true;
    };
    
    const deleteBook = async (bookId) => {
      const confirmed = await confirm('确定要删除这本图书吗？');
      if (confirmed) {
        try {
          await bookService.deleteBook(bookId);
          await fetchBooks();
          toast('图书删除成功');
        } catch (error) {
          console.error('删除图书失败:', error);
          toast('删除失败，请重试');
        }
      }
    };
    
    const saveBook = async () => {
      try {
        if (editingBook.value.id) {
          await bookService.updateBook(editingBook.value.id, editingBook.value);
          toast('图书更新成功');
        } else {
          await bookService.addBook(editingBook.value);
          toast('图书添加成功');
        }
        closeAddBookModal();
        await fetchBooks();
      } catch (error) {
        console.error('保存图书失败:', error);
        toast('保存失败，请重试');
      }
    };
    
    const closeAddBookModal = () => {
      showAddBookModal.value = false;
      editingBook.value = {
        title: '',
        author: '',
        category: 'technology',
        totalPages: '',
        currentPage: 0,
        cover: '',
        description: ''
      };
    };
    
    const getStatusIcon = (status) => {
      const icons = {
        reading: 'bookmark',
        finished: 'done',
        wishlist: 'bookmark_border'
      };
      return icons[status] || 'book';
    };
    
    const getCategoryName = (category) => {
      const names = {
        technology: '技术类',
        business: '商业管理',
        literature: '文学',
        science: '科学',
        other: '其他'
      };
      return names[category] || '未分类';
    };
    
    const logout = async () => {
      try {
        await store.dispatch('logout');
        router.push('/login');
      } catch (error) {
        console.error('登出失败:', error);
      }
    };
    
    onMounted(() => {
      fetchBooks();
    });
    
    return {
      books,
      searchQuery,
      activeCategory,
      showAddBookModal,
      showReaderModal,
      currentBook,
      editingBook,
      sidebarUserName,
      userEmail,
      darkMode,
      readingBooks,
      finishedBooks,
      favoriteBooks,
      filteredBooks,
      fetchBooks,
      setCategory,
      filterBooks,
      openBook,
      closeReader,
      getCurrentProgress,
      updateProgress,
      toggleFavorite,
      editBook,
      deleteBook,
      saveBook,
      closeAddBookModal,
      getStatusIcon,
      getCategoryName,
      logout
    };
  }
};
</script>

<style scoped>
/* 基础布局样式复用Dashboard的样式 */
.app-container {
  background-color: #ffffff;
  border-radius: var(--border-radius);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
  display: flex;
  overflow: hidden;
  position: fixed;
  opacity: 1;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  border: none;
  z-index: 9999;
}

/* 侧边栏样式继承 */
.sidebar {
  width: var(--sidebar-collapsed-width, 55px);
  transition: width var(--transition-speed, 0.3s) cubic-bezier(0.4, 0, 0.2, 1);
  height: 100%;
  background-color: white;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(0, 0, 0, 0.05);
  overflow: hidden;
  padding: 12px 0;
  position: relative;
  z-index: 2;
  margin-right: 0;
}

.sidebar:hover {
  width: var(--sidebar-width, 240px);
}

/* 主内容区样式 */
.main-container {
  flex: 1;
  padding: 20px 20px;
  height: 100%;
  overflow-y: auto;
  background-color: var(--bg-color);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0 18px 0;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: var(--text-color);
}

/* 书架统计区域 */
.bookshelf-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background-color: var(--card-bg-color, #F0F2F5);
  border-radius: 14px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 16px rgba(88, 76, 228, 0.1);
}

.stat-icon {
  width: 48px;
  height: 48px;
  background-color: rgba(88, 76, 228, 0.1);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
}

.stat-icon i {
  font-size: 24px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
}

/* 分类过滤器 */
.category-filter {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  align-items: center;
}

.filter-btn {
  padding: 8px 16px;
  font-size: 14px;
  border-radius: 20px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: rgba(88, 76, 228, 0.08);
  color: var(--text-secondary);
}

.filter-btn:hover {
  background-color: rgba(88, 76, 228, 0.15);
  color: var(--text-color);
}

.filter-btn.active {
  background-color: var(--primary-color);
  color: white;
  font-weight: 500;
}

.add-book-btn {
  margin-left: auto;
  padding: 8px 16px;
  border-radius: 20px;
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 500;
}

.add-book-btn:hover {
  background-color: rgba(88, 76, 228, 0.2);
  transform: translateY(-2px);
}

/* 图书网格 */
.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  padding-bottom: 20px;
}

.book-card {
  background-color: var(--card-bg-color);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
}

.book-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(88, 76, 228, 0.15);
}

.book-cover {
  position: relative;
  width: 100%;
  height: 240px;
  overflow: hidden;
}

.book-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.book-cover-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.book-cover-placeholder i {
  font-size: 48px;
  opacity: 0.5;
}

.book-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.8);
  padding: 8px;
  color: white;
}

.progress-bar {
  height: 4px;
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 4px;
}

.progress-bar.large {
  height: 8px;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background-color: var(--primary-color);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  text-align: center;
}

.book-status {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
}

.book-status.reading {
  background-color: #4CAF50;
}

.book-status.finished {
  background-color: #2196F3;
}

.book-status.wishlist {
  background-color: #FF9800;
}

.book-info {
  padding: 16px;
}

.book-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
  margin-bottom: 6px;
  line-height: 1.3;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.book-author {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.book-category {
  font-size: 12px;
  color: var(--primary-color);
  background-color: rgba(88, 76, 228, 0.1);
  padding: 4px 8px;
  border-radius: 12px;
  display: inline-block;
  margin-bottom: 12px;
}

.book-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.book-card:hover .book-actions {
  opacity: 1;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  transform: scale(1.1);
}

.action-btn.active {
  background-color: var(--primary-color);
  color: white;
}

/* 空状态 */
.empty-state {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: var(--text-secondary);
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-icon i {
  font-size: 64px;
}

.empty-text {
  font-size: 16px;
  opacity: 0.8;
  max-width: 400px;
  line-height: 1.5;
}

/* 模态框样式 */
.book-modal-backdrop,
.reader-modal-backdrop {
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
}

.book-modal {
  background-color: white;
  border-radius: 16px;
  width: 600px;
  max-width: 90%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
}

.reader-modal {
  background-color: white;
  border-radius: 16px;
  width: 90%;
  height: 90%;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
}

.book-modal-header,
.reader-header {
  padding: 20px 24px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.book-modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.reader-book-info h3 {
  margin: 0 0 4px 0;
  font-size: 18px;
  font-weight: 600;
}

.reader-book-info span {
  font-size: 14px;
  color: var(--text-secondary);
}

.reader-controls {
  display: flex;
  gap: 12px;
  align-items: center;
}

.reader-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.reader-btn:hover {
  background-color: rgba(88, 76, 228, 0.2);
}

.book-modal-body {
  padding: 24px;
}

.reader-body {
  flex: 1;
  overflow: hidden;
}

.reader-content {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.reader-placeholder {
  text-align: center;
  color: var(--text-secondary);
}

.reader-placeholder i {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.reader-placeholder h4 {
  margin: 0 0 12px 0;
  font-size: 20px;
  color: var(--text-color);
}

.reader-placeholder p {
  margin: 8px 0;
  line-height: 1.5;
}

.reading-progress {
  margin-top: 24px;
  max-width: 300px;
  margin-left: auto;
  margin-right: auto;
}

/* 表单样式 */
.form-group {
  margin-bottom: 16px;
}

.form-row {
  display: flex;
  gap: 16px;
}

.half-width {
  flex: 1;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s ease;
  background-color: white;
  color: var(--text-color);
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(88, 76, 228, 0.1);
}

.book-modal-footer {
  padding: 20px 24px;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.cancel-btn {
  padding: 10px 20px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  background-color: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.save-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background-color: var(--primary-color);
  color: white;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.save-btn:hover {
  background-color: var(--primary-dark);
}

.save-btn:disabled {
  background-color: rgba(88, 76, 228, 0.5);
  cursor: not-allowed;
}

/* 过渡动画 */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-scale-enter-active,
.modal-scale-leave-active {
  transition: all 0.3s ease;
}

.modal-scale-enter-from,
.modal-scale-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

/* 侧边栏样式复用 */
.logo-container {
  display: flex;
  align-items: center;
  padding: 16px;
  margin-bottom: 8px;
  white-space: nowrap;
}

.logo-icon {
  width: 32px;
  height: 32px;
  min-width: 32px;
  background-color: var(--primary-color);
  opacity: 0.8;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  color: white;
  font-size: 18px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
  opacity: 0;
  transform: translateX(-20px);
  transition: all var(--transition-speed) cubic-bezier(0.4, 0, 0.2, 1);
}

.sidebar:hover .logo-text {
  opacity: 1;
  transform: translateX(0);
}

.user-profile {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  margin-bottom: 16px;
  white-space: nowrap;
}

.user-avatar {
  width: 40px;
  height: 40px;
  min-width: 40px;
  background-color: var(--primary-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  font-weight: bold;
  margin-right: 10px;
  margin-left: -6px;
}

.user-info {
  display: flex;
  flex-direction: column;
  opacity: 0;
  transform: translateX(-20px);
  transition: all var(--transition-speed) cubic-bezier(0.4, 0, 0.2, 1);
}

.sidebar:hover .user-info {
  opacity: 1;
  transform: translateX(0);
}

.user-name {
  font-weight: 600;
  font-size: 16px;
}

.user-email {
  color: var(--text-secondary);
  font-size: 12px;
}

.nav-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0 8px;
  overflow-y: auto;
  justify-content: space-evenly;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 8px 10px;
  border-radius: 8px;
  color: var(--text-color);
  margin-bottom: 3px;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
  text-decoration: none;
}

.nav-item:hover {
  background-color: rgba(88, 76, 228, 0.05);
}

.nav-item.active {
  background-color: var(--primary-color);
  color: white;
}

.nav-icon {
  font-size: 18px;
  min-width: 18px;
  margin-right: 12px;
  margin-left: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-text {
  opacity: 0;
  transform: translateX(-20px);
  transition: all var(--transition-speed) cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
  font-size: 13px;
}

.sidebar:hover .nav-text {
  opacity: 1;
  transform: translateX(0);
}

.bottom-nav {
  margin-top: auto;
  padding: 12px 8px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.bottom-nav .nav-item {
  padding: 8px 10px;
}

.bottom-nav .nav-icon {
  margin-left: 2.5px;
}

.bottom-nav .nav-item:last-child {
  color: #e74c3c;
}

.search-container {
  display: flex;
  align-items: center;
  background-color: var(--card-bg-color);
  border-radius: 14px;
  padding: 5px 12px;
  width: 220px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}

.search-container input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
  font-size: 13px;
  padding: 3px 0;
  color: var(--text-color);
}

.search-container input::placeholder {
  color: #aaa;
}

.close-icon {
  cursor: pointer;
  font-size: 18px;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.close-icon:hover {
  color: var(--primary-color);
  transform: rotate(90deg);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .books-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 16px;
  }
  
  .bookshelf-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .books-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 12px;
  }
  
  .bookshelf-stats {
    grid-template-columns: repeat(1, 1fr);
  }
  
  .category-filter {
    flex-wrap: wrap;
  }
  
  .book-modal,
  .reader-modal {
    width: 95%;
    height: 95%;
  }
}
</style> 