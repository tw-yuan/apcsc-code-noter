import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, initDatabase } from '@/lib/database';

await initDatabase();

// POST /api/admin/login
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ error: '缺少 email 或 password' }, { status: 400 });
    }
    const db = getDatabase();
    const admin = await db.verifyAdmin(email, password);
    if (!admin) {
      return NextResponse.json({ error: '帳號或密碼錯誤' }, { status: 401 });
    }
    // 回傳基本資料（不含密碼）
    return NextResponse.json({ 
      success: true, 
      admin: { 
        id: admin.id, 
        email: admin.email, 
        name: admin.name, 
        created_at: admin.created_at 
      } 
    });
  } catch (error) {
    console.error('登入錯誤:', error);
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 });
  }
} 