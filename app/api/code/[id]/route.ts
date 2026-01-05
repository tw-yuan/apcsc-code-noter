import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, initDatabase } from '@/lib/database';

// 初始化資料庫
await initDatabase();

// ID 驗證函數
function validateId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{8,12}$/.test(id);
}

// GET - 獲取特定程式碼片段
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    // 驗證 ID 格式
    if (!validateId(id)) {
      return NextResponse.json(
        { error: '無效的 ID 格式' },
        { status: 400 }
      );
    }

    const db = getDatabase();
    const snippet = await db.getSnippet(id);

    if (!snippet) {
      return NextResponse.json(
        { error: '找不到程式碼片段' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      snippet
    });
  } catch (error) {
    console.error('獲取程式碼片段時發生錯誤:', error);
    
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

// DELETE - 刪除程式碼片段
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    // 驗證 ID 格式
    if (!validateId(id)) {
      return NextResponse.json(
        { error: '無效的 ID 格式' },
        { status: 400 }
      );
    }

    const db = getDatabase();
    const deleted = await db.deleteSnippet(id);

    if (!deleted) {
      return NextResponse.json(
        { error: '找不到程式碼片段' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '程式碼片段已刪除'
    });
  } catch (error) {
    console.error('刪除程式碼片段時發生錯誤:', error);
    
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