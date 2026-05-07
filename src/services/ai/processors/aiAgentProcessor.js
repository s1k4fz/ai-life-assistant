/**
 * AI智能体处理器
 * 处理与DeepSeek API的交互，包括对话处理和函数调用
 */

import { getActiveModel, getActiveModelConfig } from '@/services/config/aiConfig';
import { openai } from '@/services/aiService';
import { allTools } from '../tools/functionTools';
import { executeFunction } from '../adapters/functionAdapter';

/**
 * 处理用户消息并执行函数调用
 * @param {Array} messages - 对话历史消息数组
 * @param {Object} config - 配置选项
 * @param {Function} statusCallback - 状态更新回调函数，用于流式更新（可选）
 * @returns {Promise<Object>} - 处理结果
 */
export async function processAgentRequest(messages, config = {}, statusCallback = null) {
  const activeModel = getActiveModel();
  const modelConfig = getActiveModelConfig(activeModel);
  
  // 设置基本配置
  const requestConfig = {
    model: activeModel,
    temperature: config.temperature || modelConfig.temperature || 0.7,
    max_tokens: config.max_tokens || modelConfig.max_tokens || 2000,
    top_p: config.top_p || modelConfig.top_p || 1,
    presence_penalty: config.presence_penalty || modelConfig.presence_penalty || 0,
    frequency_penalty: config.frequency_penalty || modelConfig.frequency_penalty || 0,
    tools: allTools, // 提供可用的工具/函数列表
    messages: messages // 传入对话历史
  };
  
  try {
    // 调用API
    const response = await openai.chat.completions.create(requestConfig);
    
    // 获取模型返回的消息对象
    const message = response.choices[0].message;
    
    // 检查是否有工具调用
    if (message.tool_calls && message.tool_calls.length > 0) {
      console.log('模型请求调用函数:', message.tool_calls);
      
      // 记录函数调用到消息历史
      messages.push(message);
      
      // 处理每个工具调用
      for (const toolCall of message.tool_calls) {
        const functionName = toolCall.function.name;
        
        // 添加参数验证，防止空字符串导致JSON解析错误
        const functionArgsStr = toolCall.function.arguments || '{}';
        const functionArgs = JSON.parse(functionArgsStr);
        
        // 如果提供了状态回调，通知正在执行函数
        if (statusCallback) {
          statusCallback({
            type: 'function_executing',
            content: `正在执行: ${functionName}`,
            function: functionName
          });
        }
        
        try {
          // 执行函数调用
          const functionResult = await executeFunction(functionName, functionArgs);
          
          // 如果提供了状态回调，通知函数执行结果
          if (statusCallback) {
            statusCallback({
              type: 'function_result',
              content: `${functionName} 执行完成`,
              result: functionResult,
              function: functionName
            });
          }
          
          // 对于笔记相关函数，特殊处理笔记内容，确保长文本可以正确传递
          if (functionName === 'get_note_by_title' || functionName === 'get_recent_notes' || functionName === 'search_notes') {
            console.log(`处理笔记相关函数 ${functionName} 的返回结果`);
            let serializedContent;
            
            try {
              // 使用两空格缩进，确保换行符可以正确处理
              serializedContent = JSON.stringify(functionResult, null, 2);
              console.log(`笔记内容序列化成功，长度: ${serializedContent.length}`);
            } catch (serializeError) {
              console.error('笔记内容序列化失败:', serializeError);
              // 如果序列化失败，尝试递归复制对象，去除可能导致问题的循环引用
              const sanitizedResult = JSON.parse(JSON.stringify({
                message: "笔记内容过长或包含特殊字符，已简化返回",
                id: functionResult.id,
                title: functionResult.title,
                summary: functionResult.content ? functionResult.content.substring(0, 500) + "..." : "无内容",
                tags: functionResult.tags
              }));
              serializedContent = JSON.stringify(sanitizedResult, null, 2);
            }
            
            // 将函数结果添加到消息历史
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: serializedContent
            });
          } else {
            // 其他普通函数调用结果正常处理
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify(functionResult, null, 2)
            });
          }
        } catch (error) {
          // 如果提供了状态回调，通知函数执行错误
          if (statusCallback) {
            statusCallback({
              type: 'function_error',
              content: `${functionName} 执行失败: ${error.message}`,
              error: error.message,
              function: functionName
            });
          }
          
          // 处理函数执行错误
          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify({ error: error.message }, null, 2)
          });
        }
      }
      
      // 再次调用API，让模型根据函数结果生成最终回复
      // 传递状态回调到递归调用
      const nextResponse = await processAgentRequest(messages, config, statusCallback);
      
      // 增强对多工具调用的支持
      // 检查下一个响应是否包含更多工具调用
      if (nextResponse && nextResponse.message && nextResponse.message.tool_calls && nextResponse.message.tool_calls.length > 0) {
        console.log('非流式处理：检测到后续工具调用，继续处理...');
        
        // 通知前端有后续工具调用要处理
        if (statusCallback) {
          statusCallback({
            type: 'subsequent_tool_call',
            content: '需要进一步处理，正在调用其他工具...'
          });
        }
        
        // 处理每个后续工具调用
        for (const toolCall of nextResponse.message.tool_calls) {
          const functionName = toolCall.function.name;
          // 通知前端开始执行函数
          if (statusCallback) {
            statusCallback({
              type: 'function_executing',
              content: `正在执行后续工具: ${functionName}`,
              function: functionName
            });
          }
          
          // 工具调用处理在递归中完成，这里不需要重复处理逻辑
          // 已由processAgentRequest递归处理，只需发送通知
        }

        // 直接使用已递归的结果，因为processAgentRequest已递归处理了所有工具调用
        return nextResponse;
      }
      
      return nextResponse;
    }
    
    // 如果没有函数调用，直接返回模型回复
    return {
      message: message,
      usage: response.usage
    };
  } catch (error) {
    console.error('AI智能体处理请求失败:', error);
    throw error;
  }
}

/**
 * 处理流式对话请求并支持函数调用
 * @param {Array} messages - 对话历史消息数组 
 * @param {Function} onUpdate - 流式更新回调函数
 * @param {Object} config - 配置选项
 * @returns {Promise<Object>} - 处理结果
 */
export async function streamAgentRequest(messages, onUpdate, config = {}) {
  const activeModel = getActiveModel();
  const modelConfig = getActiveModelConfig(activeModel);
  
  // 设置基本配置
  const requestConfig = {
    model: activeModel,
    temperature: config.temperature || modelConfig.temperature || 0.7,
    max_tokens: config.max_tokens || modelConfig.max_tokens || 2000,
    top_p: config.top_p || modelConfig.top_p || 1,
    presence_penalty: config.presence_penalty || modelConfig.presence_penalty || 0,
    frequency_penalty: config.frequency_penalty || modelConfig.frequency_penalty || 0,
    tools: allTools, // 提供可用的工具/函数列表
    messages: messages, // 传入对话历史
    stream: true // 开启流式响应
  };
  
  try {
    // 流式调用API
    const stream = await openai.chat.completions.create(requestConfig);
    
    let assistantMessage = {
      role: 'assistant',
      content: '',
      tool_calls: []
    };
    
    let currentToolCall = null;
    let toolCalls = [];
    
    // 处理流式响应 - 使用ReadableStream API手动处理
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    
    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          break;
        }
        
        // 解码数据块
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.substring(6);
            
            // 检查结束标记
            if (data === '[DONE]') continue;
            
            try {
              const chunk = JSON.parse(data);
              const delta = chunk.choices[0]?.delta;
              
              // 更新内容
              if (delta?.content) {
                assistantMessage.content += delta.content;
                onUpdate({ 
                  type: 'content', 
                  content: assistantMessage.content 
                });
              }
              
              // 处理工具调用开始
              if (delta?.tool_calls && delta.tool_calls.length > 0) {
                const deltaToolCall = delta.tool_calls[0];
                
                // 新工具调用
                if (deltaToolCall.index !== undefined) {
                  currentToolCall = {
                    id: deltaToolCall.id || '',
                    type: deltaToolCall.type || 'function',
                    function: {
                      name: deltaToolCall.function?.name || '',
                      arguments: deltaToolCall.function?.arguments || ''
                    }
                  };
                  
                  if (!toolCalls[deltaToolCall.index]) {
                    toolCalls[deltaToolCall.index] = currentToolCall;
                  }
                } else {
                  // 更新现有工具调用
                  if (deltaToolCall.function) {
                    if (deltaToolCall.function.name) {
                      currentToolCall.function.name += deltaToolCall.function.name;
                    }
                    if (deltaToolCall.function.arguments) {
                      currentToolCall.function.arguments += deltaToolCall.function.arguments;
                    }
                  }
                  if (deltaToolCall.id) {
                    currentToolCall.id = deltaToolCall.id;
                  }
                }
                
                // 通知前端正在处理工具调用
                onUpdate({ 
                  type: 'tool_call', 
                  content: '正在分析并处理您的请求...',
                  tool_calls: toolCalls.filter(Boolean)
                });
              }
              
              // 检查是否完成
              if (chunk.choices[0]?.finish_reason) {
                // 如果是工具调用完成
                if (chunk.choices[0].finish_reason === 'tool_calls' && toolCalls.length > 0) {
                  assistantMessage.tool_calls = toolCalls.filter(Boolean);
                  
                  // 添加到消息历史
                  messages.push(assistantMessage);
                  
                  onUpdate({ 
                    type: 'function_calling', 
                    content: '正在执行功能...' 
                  });
                  
                  // 处理每个工具调用
                  for (const toolCall of assistantMessage.tool_calls) {
                    const functionName = toolCall.function.name;
                    try {
                      // 添加参数验证，防止空字符串导致JSON解析错误
                      const functionArgsStr = toolCall.function.arguments || '{}';
                      const functionArgs = JSON.parse(functionArgsStr);
                      
                      // 通知前端正在调用特定函数
                      onUpdate({ 
                        type: 'function_executing', 
                        content: `正在执行: ${functionName}`,
                        function: functionName
                      });
                      
                      // 执行函数
                      const functionResult = await executeFunction(functionName, functionArgs);

                      // 对于笔记相关函数，特殊处理笔记内容
                      if (['get_note_by_title', 'get_recent_notes', 'search_notes'].includes(functionName)) {
                        console.log(`流式处理: 处理笔记相关函数 ${functionName} 的返回结果`);
                        let serializedContent;
                        
                        try {
                          // 使用两空格缩进，确保换行符可以正确处理
                          serializedContent = JSON.stringify(functionResult, null, 2);
                          console.log(`流式处理: 笔记内容序列化成功，长度: ${serializedContent.length}`);
                        } catch (serializeError) {
                          console.error('流式处理: 笔记内容序列化失败:', serializeError);
                          // 如果序列化失败，尝试递归复制对象，去除可能导致问题的循环引用
                          const sanitizedResult = {
                            message: "笔记内容过长或包含特殊字符，已简化返回",
                            id: functionResult.id,
                            title: functionResult.title,
                            summary: functionResult.content ? functionResult.content.substring(0, 500) + "..." : "无内容",
                            tags: functionResult.tags
                          };
                          serializedContent = JSON.stringify(sanitizedResult, null, 2);
                        }
                        
                        // 将结果添加到消息历史
                        messages.push({
                          role: 'tool',
                          tool_call_id: toolCall.id,
                          content: serializedContent
                        });
                      } else {
                        // 非笔记相关函数，正常处理
                        messages.push({
                          role: 'tool',
                          tool_call_id: toolCall.id,
                          content: JSON.stringify(functionResult, null, 2)
                        });
                      }
                      
                      // 通知前端函数执行完成
                      onUpdate({ 
                        type: 'function_result', 
                        content: `${functionName} 执行完成`,
                        result: functionResult,
                        function: functionName
                      });
                    } catch (error) {
                      console.error(`执行函数 ${functionName} 失败:`, error);
                      
                      // 错误处理
                      messages.push({
                        role: 'tool',
                        tool_call_id: toolCall.id,
                        content: JSON.stringify({ error: error.message }, null, 2)
                      });
                      
                      // 通知前端函数执行失败
                      onUpdate({ 
                        type: 'function_error', 
                        content: `${functionName} 执行失败: ${error.message}`,
                        error: error.message,
                        function: functionName
                      });
                    }
                  }
                  
                  // 获取最后一个函数调用的名称
                  const lastFunctionName = assistantMessage.tool_calls[assistantMessage.tool_calls.length - 1].function.name;
                  
                  // 再次调用API，处理函数结果
                  onUpdate({ 
                    type: 'processing_results', 
                    content: '正在处理结果...',
                    function: lastFunctionName // 使用保存的最后一个函数名称
                  });
                  
                  try {
                    // 递归调用，但这次使用普通非流式响应，避免嵌套流式处理的复杂性
                    console.log('开始递归调用处理函数调用结果');
                    const finalResponse = await processAgentRequest(messages, config, onUpdate);
                    console.log('函数调用后的最终响应:', finalResponse);
                    
                    // 检查最终响应是否包含新的工具调用 - 多工具调用支持
                    if (finalResponse && finalResponse.message && finalResponse.message.tool_calls && finalResponse.message.tool_calls.length > 0) {
                      console.log('检测到后续工具调用，继续处理...');
                      // 通知前端正在进行后续工具调用
                      onUpdate({
                        type: 'subsequent_tool_call',
                        content: '需要进一步处理，正在调用其他工具...'
                      });
                      
                      // 重新进入工具调用流程处理后续工具
                      assistantMessage = finalResponse.message;
                      
                      // 将当前的message替换为新的包含工具调用的消息
                      messages[messages.length - 1] = assistantMessage;
                      
                      // 通知前端即将执行新的工具调用
                      onUpdate({ 
                        type: 'function_calling', 
                        content: '正在执行后续功能...' 
                      });
                      
                      // 处理每个工具调用 - 与之前的处理逻辑相同
                      for (const toolCall of assistantMessage.tool_calls) {
                        const functionName = toolCall.function.name;
                        try {
                          // 添加参数验证，防止空字符串导致JSON解析错误
                          const functionArgsStr = toolCall.function.arguments || '{}';
                          const functionArgs = JSON.parse(functionArgsStr);
                          
                          // 通知前端正在调用特定函数
                          onUpdate({ 
                            type: 'function_executing', 
                            content: `正在执行后续工具: ${functionName}`,
                            function: functionName
                          });
                          
                          // 执行函数
                          const functionResult = await executeFunction(functionName, functionArgs);
                          
                          // 处理函数结果，将结果添加到消息历史 - 代码与前面相同
                          if (['get_note_by_title', 'get_recent_notes', 'search_notes'].includes(functionName)) {
                            console.log(`流式处理: 处理笔记相关函数 ${functionName} 的返回结果`);
                            let serializedContent;
                            
                            try {
                              serializedContent = JSON.stringify(functionResult, null, 2);
                              console.log(`流式处理: 笔记内容序列化成功，长度: ${serializedContent.length}`);
                            } catch (serializeError) {
                              console.error('流式处理: 笔记内容序列化失败:', serializeError);
                              const sanitizedResult = {
                                message: "笔记内容过长或包含特殊字符，已简化返回",
                                id: functionResult.id,
                                title: functionResult.title,
                                summary: functionResult.content ? functionResult.content.substring(0, 500) + "..." : "无内容",
                                tags: functionResult.tags
                              };
                              serializedContent = JSON.stringify(sanitizedResult, null, 2);
                            }
                            
                            messages.push({
                              role: 'tool',
                              tool_call_id: toolCall.id,
                              content: serializedContent
                            });
                          } else {
                            messages.push({
                              role: 'tool',
                              tool_call_id: toolCall.id,
                              content: JSON.stringify(functionResult, null, 2)
                            });
                          }
                          
                          // 通知前端函数执行完成
                          onUpdate({ 
                            type: 'function_result', 
                            content: `${functionName} 执行完成`,
                            result: functionResult,
                            function: functionName
                          });
                        } catch (error) {
                          console.error(`执行函数 ${functionName} 失败:`, error);
                          
                          messages.push({
                            role: 'tool',
                            tool_call_id: toolCall.id,
                            content: JSON.stringify({ error: error.message }, null, 2)
                          });
                          
                          onUpdate({ 
                            type: 'function_error', 
                            content: `${functionName} 执行失败: ${error.message}`,
                            error: error.message,
                            function: functionName
                          });
                        }
                      }
                      
                      // 递归处理，获取最终结果
                      onUpdate({ 
                        type: 'processing_final_results', 
                        content: '正在整合多工具结果...',
                        function: assistantMessage.tool_calls[assistantMessage.tool_calls.length - 1].function.name // 传递最后一个工具的函数名
                      });
                      
                      // 再次递归调用，获取最终汇总结果
                      const finalIntegratedResponse = await processAgentRequest(messages, config, onUpdate);
                      
                      // 通知前端最终的处理结果
                      if (finalIntegratedResponse && finalIntegratedResponse.message) {
                        onUpdate({
                          type: 'final_content',
                          content: finalIntegratedResponse.message.content
                        });
                      }
                      
                      return finalIntegratedResponse;
                    } else {
                      // 如果没有后续工具调用，按原来逻辑处理
                      // 通知前端最终的处理结果
                      if (finalResponse && finalResponse.message) {
                        console.log('发送最终内容给前端:', finalResponse.message.content);
                        // 更新为最终回复内容
                        onUpdate({
                          type: 'final_content',
                          content: finalResponse.message.content
                        });
                      }
                      
                      return finalResponse;
                    }
                  } catch (recursiveError) {
                    console.error('递归处理函数调用结果时出错:', recursiveError);
                    // 通知前端出错
                    onUpdate({
                      type: 'error',
                      content: `处理结果时出错: ${recursiveError.message}`
                    });
                    throw recursiveError;
                  }
                }
                
                // 在最后添加一次reader释放，确保流处理完成时释放资源
                reader.releaseLock();
                
                // 正常完成（无工具调用）
                return {
                  message: assistantMessage,
                  usage: chunk.usage || null
                };
              }
            } catch (e) {
              console.error('解析流式数据失败:', e);
            }
          }
        }
      }
      
      return {
        message: assistantMessage,
        usage: null
      };
      
    } catch (streamError) {
      console.error('处理流式响应时出错:', streamError);
      
      // 确保在发生错误时也释放reader
      try {
        if (reader) {
          reader.releaseLock();
        }
      } catch (releaseError) {
        console.warn('释放reader时出错:', releaseError);
      }
      
      throw streamError;
    }
  } catch (error) {
    console.error('AI智能体流式处理请求失败:', error);
    throw error;
  }
} 