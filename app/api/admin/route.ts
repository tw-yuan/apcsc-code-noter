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
    return NextResponse.json({ success: true, admin: { id: admin.id, email: admin.email, name: admin.name, created_at: admin.created_at } });
  } catch (error) {
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 });
  }
}

// GET /api/admin
export async function GET() {
  try {
    const db = getDatabase();
    const admins = await db.getAllAdmins();
    return NextResponse.json({ success: true, admins });
  } catch (error) {
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 });
  }
}

// PUT /api/admin 新增管理員或重設密碼
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 檢查是否為重設密碼請求
    if (body.reset && body.id && body.password) {
      const db = getDatabase();
      const success = await db.resetAdminPassword(body.id, body.password);
      if (success) {
        return NextResponse.json({ success: true });
      } else {
        return NextResponse.json({ error: '重設密碼失敗' }, { status: 404 });
      }
    }
    
    // 新增管理員
    const { email, name, password } = body;
    if (!email || !name || !password) {
      return NextResponse.json({ error: '缺少欄位' }, { status: 400 });
    }
    const db = getDatabase();
    await db.addAdmin(email, name, password);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PUT 錯誤:', error);
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 });
  }
}

// DELETE /api/admin?id=xx
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    if (!id) {
      return NextResponse.json({ error: '缺少 id' }, { status: 400 });
    }
    const db = getDatabase();
    const ok = await db.deleteAdmin(id);
    if (!ok) {
      return NextResponse.json({ error: '刪除失敗' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 });
  }
} 