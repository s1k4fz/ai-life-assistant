/**
 * AI功能工具定义
 * 定义AI智能体可以调用的所有函数
 */

// 习惯管理相关功能
const habitTools = [
  {
    type: "function",
    function: {
      name: "get_all_habits",
      description: "获取用户的所有习惯",
      parameters: {
        type: "object",
        properties: {},
        required: []
      }
    }
  },
  {
    type: "function",
    function: {
      name: "add_habit",
      description: "添加新的习惯追踪项",
      parameters: {
        type: "object",
        properties: {
          name: { 
            type: "string", 
            description: "习惯名称，如'晨跑'、'阅读'" 
          },
          icon: { 
            type: "string", 
            description: "习惯图标，如'check_circle'、'self_improvement'、'menu_book'、'directions_run'" 
          },
          description: { 
            type: "string", 
            description: "习惯的详细描述" 
          },
          category: { 
            type: "string", 
            description: "习惯类别，如'health'(健康)、'learning'(学习)、'work'(工作)" 
          },
          duration: { 
            type: "integer", 
            description: "习惯培养的目标天数，默认21天" 
          }
        },
        required: ["name"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "complete_habit",
      description: "标记习惯为今日已完成",
      parameters: {
        type: "object",
        properties: {
          id: { 
            type: "integer", 
            description: "习惯ID" 
          }
        },
        required: ["id"]
      }
    }
  }
];

// 笔记管理相关功能
const noteTools = [
  {
    type: "function",
    function: {
      name: "get_recent_notes",
      description: "获取最近的笔记",
      parameters: {
        type: "object",
        properties: {
          limit: { 
            type: "integer", 
            description: "获取的笔记数量限制，默认为5" 
          }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_note_by_title",
      description: "根据标题获取完整的笔记内容",
      parameters: {
        type: "object",
        properties: {
          title: { 
            type: "string", 
            description: "笔记标题，需要精确匹配" 
          }
        },
        required: ["title"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "add_note",
      description: "创建新的笔记",
      parameters: {
        type: "object",
        properties: {
          title: { 
            type: "string", 
            description: "笔记标题" 
          },
          content: { 
            type: "string", 
            description: "笔记内容" 
          },
          tags: { 
            type: "array", 
            items: { type: "string" },
            description: "笔记标签" 
          }
        },
        required: ["title", "content"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "search_notes",
      description: "搜索笔记",
      parameters: {
        type: "object",
        properties: {
          query: { 
            type: "string", 
            description: "搜索关键词" 
          }
        },
        required: ["query"]
      }
    }
  }
];

// 任务/日程管理相关功能
const taskTools = [
  {
    type: "function",
    function: {
      name: "get_today_tasks",
      description: "获取今日任务",
      parameters: {
        type: "object",
        properties: {},
        required: []
      }
    }
  },
  {
    type: "function",
    function: {
      name: "add_task",
      description: "创建新的任务或日程",
      parameters: {
        type: "object",
        properties: {
          title: { 
            type: "string", 
            description: "任务标题" 
          },
          dueDate: { 
            type: "string", 
            description: "截止日期，格式为YYYY-MM-DD" 
          },
          startTime: { 
            type: "string", 
            description: "开始时间，格式为HH:MM" 
          },
          endTime: { 
            type: "string", 
            description: "结束时间，格式为HH:MM" 
          },
          priority: { 
            type: "string", 
            enum: ["low", "medium", "high"],
            description: "优先级" 
          },
          location: { 
            type: "string", 
            description: "任务地点" 
          },
          tag: { 
            type: "string", 
            description: "任务标签" 
          }
        },
        required: ["title"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "toggle_task_completion",
      description: "切换任务完成状态",
      parameters: {
        type: "object",
        properties: {
          id: { 
            type: "string", 
            description: "任务ID" 
          }
        },
        required: ["id"]
      }
    }
  }
];

// 辅助功能
const utilityTools = [
  {
    type: "function",
    function: {
      name: "get_current_time",
      description: "获取当前时间信息",
      parameters: {
        type: "object",
        properties: {
          format: { 
            type: "string", 
            description: "时间格式，如'HH:MM'、'YYYY-MM-DD'等" 
          }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_weather",
      description: "获取当前天气信息，默认返回用户所在城市的天气状况，无需用户指定城市",
      parameters: {
        type: "object",
        properties: {
          location: { 
            type: "string", 
            description: "可选参数：城市名称，如不提供则使用用户当前所在城市" 
          },
          forceUpdate: { 
            type: "boolean", 
            description: "可选参数：是否强制更新天气数据，默认为false" 
          }
        }
      }
    }
  }
];

// 新增：工作习惯读取工具
const workHabitTools = [
  {
    type: "function",
    function: {
      name: "get_user_work_habits",
      description: "获取用户当前的工作习惯设置，包括工作时间、精力高峰时段、专注偏好和会议偏好。这些信息可以用于提供更个性化的建议和辅助。",
      parameters: {
        type: "object",
        properties: {},
        required: []
      }
    }
  }
];

// 合并所有工具
const allTools = [
  ...habitTools,
  ...noteTools,
  ...taskTools,
  ...utilityTools,
  ...workHabitTools
];

export {
  habitTools,
  noteTools,
  taskTools,
  utilityTools,
  allTools
}; 