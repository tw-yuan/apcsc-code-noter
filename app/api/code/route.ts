import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { getDatabase, initDatabase, CodeSnippet } from '@/lib/database';

// 初始化資料庫
await initDatabase();

// 輸入驗證函數
function validateCodeInput(data: any): { code: string; language: string; title?: string; description?: string } {
  if (!data || typeof data !== 'object') {
    throw new Error('無效的請求資料');
  }

  const { code, language, title, description } = data;

  if (!code || typeof code !== 'string') {
    throw new Error('程式碼是必填欄位且必須是字串');
  }

  if (!language || typeof language !== 'string') {
    throw new Error('語言是必填欄位且必須是字串');
  }

  if (code.length > 100000) {
    throw new Error('程式碼長度不能超過 100KB');
  }

  if (code.length === 0) {
    throw new Error('程式碼不能為空');
  }

  // 驗證語言格式
  const validLanguages = [
    'javascript', 'typescript', 'python', 'java', 'cpp', 'csharp', 'php',
    'ruby', 'go', 'rust', 'swift', 'kotlin', 'html', 'css', 'sql', 'json',
    'xml', 'yaml', 'markdown', 'bash', 'plaintext'
  ];

  if (!validLanguages.includes(language.toLowerCase())) {
    throw new Error(`不支援的程式語言: ${language}`);
  }

  return {
    code: code.trim(),
    language: language.toLowerCase(),
    title: title ? title.trim().substring(0, 200) : '',
    description: description ? description.trim().substring(0, 500) : ''
  };
}

// POST - 創建新的程式碼片段
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = validateCodeInput(body);

    const id = nanoid(8); // 生成 8 位短 ID
    const snippet: Omit<CodeSnippet, 'created_at' | 'views'> = {
      id,
      code: validatedData.code,
      language: validatedData.language,
      title: validatedData.title,
      description: validatedData.description
    };

    const db = getDatabase();
    await db.createSnippet(snippet);

    const url = `https://coder.apcs.top/code/${id}`;

    return NextResponse.json({
      success: true,
      id,
      url
    }, { status: 201 });
  } catch (error) {
    console.error('創建程式碼片段時發生錯誤:', error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: '伺服器內部錯誤' },
      { status: 500 }
    );
  }
}

// GET - 獲取所有程式碼片段
export async function GET() {
  try {
    const db = getDatabase();
    const snippets = await db.getAllSnippets();

    return NextResponse.json({
      success: true,
      snippets
    });
  } catch (error) {
    console.error('獲取所有程式碼片段時發生錯誤:', error);
    return NextResponse.json(
      { error: '伺服器內部錯誤' },
      { status: 500 }
    );
  }
} 