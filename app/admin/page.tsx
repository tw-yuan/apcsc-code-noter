'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trash2, Eye, Copy, Check, AlertCircle, Shield, Plus, KeyRound } from 'lucide-react';

interface AdminUser {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

interface CodeSnippet {
  id: string;
  code: string;
  language: string;
  title?: string;
  description?: string;
  created_at: string;
  views: number;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminInfo, setAdminInfo] = useState<AdminUser | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [snippets, setSnippets] = useState<CodeSnippet[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [addForm, setAddForm] = useState({ email: '', name: '', password: '' });
  const [resetForm, setResetForm] = useState({ id: 0, password: '' });
  const [showResetId, setShowResetId] = useState<number | null>(null);

  // 登入
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        setIsAuthenticated(true);
        setAdminInfo(data.admin);
        fetchAdmins();
        fetchSnippets();
      } else {
        alert(data.error || '登入失敗');
      }
    } finally {
      setLoading(false);
    }
  };

  // 取得所有管理員
  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin');
      const data = await res.json();
      if (data.success) setAdmins(data.admins);
    } finally {
      setLoading(false);
    }
  };

  // 取得所有程式碼片段
  const fetchSnippets = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/code');
      const data = await res.json();
      if (data.success) setSnippets(data.snippets);
    } finally {
      setLoading(false);
    }
  };

  // 新增管理員
  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm)
      });
      const data = await res.json();
      if (data.success) {
        fetchAdmins();
        setAddForm({ email: '', name: '', password: '' });
        alert('新增成功');
      } else {
        alert(data.error || '新增失敗');
      }
    } finally {
      setLoading(false);
    }
  };

  // 刪除管理員
  const handleDeleteAdmin = async (id: number) => {
    if (!confirm('確定要刪除這個管理員嗎？')) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchAdmins();
        alert('刪除成功');
      } else {
        alert(data.error || '刪除失敗');
      }
    } finally {
      setLoading(false);
    }
  };

  // 刪除程式碼片段
  const handleDeleteSnippet = async (id: string) => {
    if (!confirm('確定要刪除這個程式碼片段嗎？')) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/code/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchSnippets();
        alert('刪除成功');
      } else {
        alert(data.error || '刪除失敗');
      }
    } finally {
      setLoading(false);
    }
  };

  // 重設密碼
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetForm.id || !resetForm.password) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...resetForm, reset: true })
      });
      const data = await res.json();
      if (data.success) {
        setShowResetId(null);
        setResetForm({ id: 0, password: '' });
        alert('密碼已重設');
      } else {
        alert(data.error || '重設失敗');
      }
    } finally {
      setLoading(false);
    }
  };

  // 複製連結
  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      console.error('複製失敗:', error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              管理員登入
            </h1>
            <p className="text-gray-600">
              請輸入管理員憑證以存取管理功能
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                電子郵件
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="請輸入電子郵件"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                密碼
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="請輸入密碼"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              disabled={loading}
            >
              登入管理系統
            </button>
          </form>
          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-700 text-sm"
            >
              返回首頁
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 管理員資訊 */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              管理員管理
            </h1>
            <p className="text-gray-600">
              管理所有管理員帳號（密碼僅能由其他管理員重設）
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500">
              已登入: {adminInfo?.email}
            </span>
            <button
              onClick={() => { setIsAuthenticated(false); setAdminInfo(null); }}
              className="text-red-600 hover:text-red-700 text-sm font-medium"
            >
              登出
            </button>
          </div>
        </div>
      </div>

      {/* 新增管理員 */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <form onSubmit={handleAddAdmin} className="flex flex-col md:flex-row md:items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">電子郵件</label>
            <input type="email" value={addForm.email} onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))} required className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
            <input type="text" value={addForm.name} onChange={e => setAddForm(f => ({ ...f, name: e.target.value }))} required className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">密碼</label>
            <input type="password" value={addForm.password} onChange={e => setAddForm(f => ({ ...f, password: e.target.value }))} required className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2" disabled={loading}>
            <Plus className="w-4 h-4" /> 新增管理員
          </button>
        </form>
      </div>

      {/* 管理員列表 */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">管理員列表</h2>
        </div>
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">載入中...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">電子郵件</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">姓名</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">建立時間</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">{admin.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{admin.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{admin.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(admin.created_at).toLocaleString('zh-TW')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => { setShowResetId(admin.id); setResetForm({ id: admin.id, password: '' }); }}
                          className="text-yellow-600 hover:text-yellow-800"
                          title="重設密碼"
                          disabled={adminInfo?.id === admin.id}
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        {showResetId === admin.id && (
                          <form onSubmit={handleResetPassword} className="inline-flex gap-1 items-center">
                            <input type="password" value={resetForm.password} onChange={e => setResetForm(f => ({ ...f, password: e.target.value }))} placeholder="新密碼" className="px-2 py-1 border border-gray-300 rounded text-xs" required />
                            <button type="submit" className="text-green-600 hover:text-green-800 text-xs font-bold">儲存</button>
                            <button type="button" onClick={() => setShowResetId(null)} className="text-gray-400 hover:text-gray-600 text-xs font-bold">取消</button>
                          </form>
                        )}
                        <button
                          onClick={() => handleDeleteAdmin(admin.id)}
                          className="text-red-600 hover:text-red-900"
                          title="刪除"
                          disabled={adminInfo?.id === admin.id}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="flex justify-center mt-4">
        <button onClick={fetchAdmins} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">重新整理</button>
      </div>

      {/* 程式碼片段管理 */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900">程式碼片段管理</h2>
        </div>
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">載入中...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">標題</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">語言</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">瀏覽次數</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">建立時間</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {snippets.map((snippet) => (
                  <tr key={snippet.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">{snippet.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{snippet.title || '無標題'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{snippet.language}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{snippet.views}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(snippet.created_at).toLocaleString('zh-TW')}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <a
                          href={`/code/${snippet.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                          title="查看"
                        >
                          <Eye className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => copyToClipboard(`https://coder.apcs.top/code/${snippet.id}`, snippet.id)}
                          className="text-gray-600 hover:text-gray-800"
                          title="複製連結"
                        >
                          {copied === snippet.id ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteSnippet(snippet.id)}
                          className="text-red-600 hover:text-red-900"
                          title="刪除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="flex justify-center mt-4">
        <button onClick={fetchSnippets} className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">重新整理程式碼片段</button>
      </div>
    </div>
  );
} 