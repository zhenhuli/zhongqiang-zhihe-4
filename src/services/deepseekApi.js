export async function sendMessageToDeepSeek(apiKey, messages) {
  try {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-reasoner',
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error?.message || 
        `API请求失败: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    
    if (!data.choices || data.choices.length === 0) {
      throw new Error('API返回数据格式异常');
    }

    const message = data.choices[0].message;
    return {
      content: message.content || '',
      reasoningContent: message.reasoning_content || null,
    };
  } catch (error) {
    console.error('DeepSeek API Error:', error);
    throw error;
  }
}

export async function sendMessageToDeepSeekStream(apiKey, messages, onChunk) {
  try {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-reasoner',
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error?.message || 
        `API请求失败: ${response.status} ${response.statusText}`
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';
    let fullReasoningContent = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta || {};
            
            if (delta.reasoning_content) {
              fullReasoningContent += delta.reasoning_content;
              onChunk({
                content: fullContent,
                reasoningContent: fullReasoningContent,
                isComplete: false,
              });
            }
            
            if (delta.content) {
              fullContent += delta.content;
              onChunk({
                content: fullContent,
                reasoningContent: fullReasoningContent,
                isComplete: false,
              });
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    }

    return {
      content: fullContent,
      reasoningContent: fullReasoningContent || null,
    };
  } catch (error) {
    console.error('DeepSeek Stream API Error:', error);
    throw error;
  }
}
