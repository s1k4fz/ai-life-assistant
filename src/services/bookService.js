/**
 * 图书管理服务
 * 提供图书的增删改查、收藏、进度管理等功能
 */

class BookService {
  constructor() {
    this.storageKey = 'ai_assistant_books';
    this.nextId = 1;
    this.initializeData();
  }

  /**
   * 初始化数据
   */
  initializeData() {
    const books = this.getBooks();
    if (books.length === 0) {
      // 添加一些示例数据
      const sampleBooks = [
        {
          id: 1,
          title: 'JavaScript高级程序设计',
          author: 'Matt Frisbie',
          category: 'technology',
          totalPages: 896,
          currentPage: 156,
          progress: 17,
          status: 'reading',
          isFavorite: true,
          cover: 'https://img9.doubanio.com/view/subject_l/public/s33703494.jpg',
          description: '全面深入地介绍了JavaScript开发的各个方面',
          addedDate: new Date().toISOString(),
          lastReadDate: new Date().toISOString()
        },
        {
          id: 2,
          title: '人类简史',
          author: '尤瓦尔·赫拉利',
          category: 'literature',
          totalPages: 440,
          currentPage: 440,
          progress: 100,
          status: 'finished',
          isFavorite: true,
          cover: 'https://img1.doubanio.com/view/subject_l/public/s27814883.jpg',
          description: '从认知革命、农业革命到科学革命，重新认识人类发展史',
          addedDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          lastReadDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 3,
          title: '深度学习',
          author: 'Ian Goodfellow',
          category: 'technology',
          totalPages: 800,
          currentPage: 0,
          progress: 0,
          status: 'wishlist',
          isFavorite: false,
          cover: 'https://img3.doubanio.com/view/subject_l/public/s29353606.jpg',
          description: 'AI领域经典教材，全面介绍深度学习理论与实践',
          addedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          lastReadDate: null
        },
        {
          id: 4,
          title: '原则',
          author: '瑞·达利欧',
          category: 'business',
          totalPages: 592,
          currentPage: 298,
          progress: 50,
          status: 'reading',
          isFavorite: false,
          cover: 'https://img3.doubanio.com/view/subject_l/public/s29464126.jpg',
          description: '生活和工作中的原则，来自桥水基金创始人的分享',
          addedDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          lastReadDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 5,
          title: '时间简史',
          author: '史蒂芬·霍金',
          category: 'science',
          totalPages: 256,
          currentPage: 256,
          progress: 100,
          status: 'finished',
          isFavorite: true,
          cover: 'https://img9.doubanio.com/view/subject_l/public/s1113668.jpg',
          description: '探索宇宙的起源和命运，物理学的经典科普读物',
          addedDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          lastReadDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      
      localStorage.setItem(this.storageKey, JSON.stringify(sampleBooks));
      this.nextId = 6;
    } else {
      // 获取下一个ID
      const maxId = Math.max(...books.map(book => book.id), 0);
      this.nextId = maxId + 1;
    }
  }

  /**
   * 获取所有图书
   * @returns {Array} 图书列表
   */
  getBooks() {
    try {
      const books = localStorage.getItem(this.storageKey);
      return books ? JSON.parse(books) : [];
    } catch (error) {
      console.error('获取图书列表失败:', error);
      return [];
    }
  }

  /**
   * 根据ID获取图书
   * @param {number} id 图书ID
   * @returns {Object|null} 图书对象
   */
  getBookById(id) {
    const books = this.getBooks();
    return books.find(book => book.id === id) || null;
  }

  /**
   * 添加新图书
   * @param {Object} bookData 图书数据
   * @returns {Object} 添加的图书对象
   */
  addBook(bookData) {
    const books = this.getBooks();
    
    const newBook = {
      id: this.nextId++,
      title: bookData.title,
      author: bookData.author || '未知作者',
      category: bookData.category || 'other',
      totalPages: parseInt(bookData.totalPages) || 0,
      currentPage: parseInt(bookData.currentPage) || 0,
      progress: 0,
      status: bookData.status || 'wishlist',
      isFavorite: false,
      cover: bookData.cover || '',
      description: bookData.description || '',
      addedDate: new Date().toISOString(),
      lastReadDate: null
    };

    // 计算进度
    if (newBook.totalPages > 0) {
      newBook.progress = Math.round((newBook.currentPage / newBook.totalPages) * 100);
    }

    // 根据进度设置状态
    if (newBook.progress === 0) {
      newBook.status = 'wishlist';
    } else if (newBook.progress === 100) {
      newBook.status = 'finished';
    } else {
      newBook.status = 'reading';
    }

    books.push(newBook);
    localStorage.setItem(this.storageKey, JSON.stringify(books));
    
    return newBook;
  }

  /**
   * 更新图书信息
   * @param {number} id 图书ID
   * @param {Object} updates 更新的数据
   * @returns {Object|null} 更新后的图书对象
   */
  updateBook(id, updates) {
    const books = this.getBooks();
    const index = books.findIndex(book => book.id === id);
    
    if (index === -1) {
      throw new Error('图书不存在');
    }

    // 更新图书信息
    books[index] = {
      ...books[index],
      ...updates,
      id: id, // 确保ID不被覆盖
      lastModifiedDate: new Date().toISOString()
    };

    // 重新计算进度
    if (books[index].totalPages > 0) {
      books[index].progress = Math.round((books[index].currentPage / books[index].totalPages) * 100);
    }

    // 根据进度自动更新状态
    if (books[index].progress === 0) {
      books[index].status = 'wishlist';
    } else if (books[index].progress === 100) {
      books[index].status = 'finished';
    } else if (books[index].status === 'wishlist') {
      books[index].status = 'reading';
    }

    localStorage.setItem(this.storageKey, JSON.stringify(books));
    
    return books[index];
  }

  /**
   * 删除图书
   * @param {number} id 图书ID
   * @returns {boolean} 是否删除成功
   */
  deleteBook(id) {
    const books = this.getBooks();
    const index = books.findIndex(book => book.id === id);
    
    if (index === -1) {
      throw new Error('图书不存在');
    }

    books.splice(index, 1);
    localStorage.setItem(this.storageKey, JSON.stringify(books));
    
    return true;
  }

  /**
   * 切换收藏状态
   * @param {number} id 图书ID
   * @param {boolean} isFavorite 是否收藏
   * @returns {Object|null} 更新后的图书对象
   */
  toggleFavorite(id, isFavorite) {
    return this.updateBook(id, { isFavorite });
  }

  /**
   * 更新阅读进度
   * @param {number} id 图书ID
   * @param {number} currentPage 当前页数
   * @returns {Object|null} 更新后的图书对象
   */
  updateProgress(id, currentPage) {
    const updates = {
      currentPage: parseInt(currentPage),
      lastReadDate: new Date().toISOString()
    };

    return this.updateBook(id, updates);
  }

  /**
   * 搜索图书
   * @param {string} query 搜索关键词
   * @returns {Array} 匹配的图书列表
   */
  searchBooks(query) {
    const books = this.getBooks();
    const lowerQuery = query.toLowerCase();
    
    return books.filter(book => 
      book.title.toLowerCase().includes(lowerQuery) ||
      book.author.toLowerCase().includes(lowerQuery) ||
      book.description.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * 按分类获取图书
   * @param {string} category 分类
   * @returns {Array} 该分类的图书列表
   */
  getBooksByCategory(category) {
    const books = this.getBooks();
    return books.filter(book => book.category === category);
  }

  /**
   * 按状态获取图书
   * @param {string} status 状态 (reading/finished/wishlist)
   * @returns {Array} 该状态的图书列表
   */
  getBooksByStatus(status) {
    const books = this.getBooks();
    return books.filter(book => book.status === status);
  }

  /**
   * 获取收藏的图书
   * @returns {Array} 收藏的图书列表
   */
  getFavoriteBooks() {
    const books = this.getBooks();
    return books.filter(book => book.isFavorite);
  }

  /**
   * 获取最近阅读的图书
   * @param {number} limit 限制数量
   * @returns {Array} 最近阅读的图书列表
   */
  getRecentBooks(limit = 5) {
    const books = this.getBooks();
    return books
      .filter(book => book.lastReadDate)
      .sort((a, b) => new Date(b.lastReadDate) - new Date(a.lastReadDate))
      .slice(0, limit);
  }

  /**
   * 获取阅读统计
   * @returns {Object} 统计信息
   */
  getReadingStats() {
    const books = this.getBooks();
    
    const stats = {
      totalBooks: books.length,
      readingBooks: books.filter(book => book.status === 'reading').length,
      finishedBooks: books.filter(book => book.status === 'finished').length,
      wishlistBooks: books.filter(book => book.status === 'wishlist').length,
      favoriteBooks: books.filter(book => book.isFavorite).length,
      totalPages: books.reduce((sum, book) => sum + book.totalPages, 0),
      readPages: books.reduce((sum, book) => sum + book.currentPage, 0),
      categoryStats: {}
    };

    // 计算各分类统计
    const categories = ['technology', 'business', 'literature', 'science', 'other'];
    categories.forEach(category => {
      const categoryBooks = books.filter(book => book.category === category);
      stats.categoryStats[category] = {
        total: categoryBooks.length,
        reading: categoryBooks.filter(book => book.status === 'reading').length,
        finished: categoryBooks.filter(book => book.status === 'finished').length
      };
    });

    // 计算总体进度
    stats.overallProgress = stats.totalPages > 0 ? 
      Math.round((stats.readPages / stats.totalPages) * 100) : 0;

    return stats;
  }

  /**
   * 导出图书数据
   * @returns {string} JSON格式的图书数据
   */
  exportBooks() {
    const books = this.getBooks();
    return JSON.stringify(books, null, 2);
  }

  /**
   * 导入图书数据
   * @param {string} jsonData JSON格式的图书数据
   * @returns {boolean} 是否导入成功
   */
  importBooks(jsonData) {
    try {
      const importedBooks = JSON.parse(jsonData);
      
      if (!Array.isArray(importedBooks)) {
        throw new Error('数据格式错误');
      }

      // 验证数据格式
      const validBooks = importedBooks.filter(book => 
        book.title && typeof book.title === 'string'
      );

      if (validBooks.length === 0) {
        throw new Error('没有有效的图书数据');
      }

      // 重新分配ID以避免冲突
      const existingBooks = this.getBooks();
      const maxId = Math.max(...existingBooks.map(book => book.id), 0);
      
      validBooks.forEach((book, index) => {
        book.id = maxId + index + 1;
      });

      // 合并数据
      const allBooks = [...existingBooks, ...validBooks];
      localStorage.setItem(this.storageKey, JSON.stringify(allBooks));
      
      this.nextId = Math.max(...allBooks.map(book => book.id)) + 1;
      
      return true;
    } catch (error) {
      console.error('导入图书数据失败:', error);
      throw error;
    }
  }

  /**
   * 清空所有图书数据
   * @returns {boolean} 是否清空成功
   */
  clearAllBooks() {
    localStorage.removeItem(this.storageKey);
    this.nextId = 1;
    return true;
  }
}

// 创建单例实例
const bookService = new BookService();

export default bookService; 