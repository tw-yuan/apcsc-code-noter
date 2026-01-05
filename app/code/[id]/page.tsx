'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check, Eye, Clock, ArrowLeft, Share2 } from 'lucide-react';
import { CodeSnippet } from '@/lib/database';

export default function CodeViewPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [snippet, setSnippet] = useState<CodeSnippet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id) {
      fetchSnippet();
    }
  }, [id]);

  const fetchSnippet = async () => {
    try {
      const response = await fetch(`/api/code/${id}`);
      const data = await response.json();

      if (data.success) {
        setSnippet(data.snippet);
      } else {
        setError(data.error || '找不到程式碼片段');
      }
    } catch (error) {
      setError('載入失敗，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!snippet) return;
    
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('複製失敗:', error);
    }
  };

  const shareCode = async () => {
    if (!snippet) return;
    
    try {
      await navigator.share({
        title: snippet.title || '程式碼片段',
        text: snippet.description || '查看這個程式碼片段',
        url: window.location.href,
      });
    } catch (error) {
      // 如果瀏覽器不支援 Web Share API，複製連結
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">載入程式碼中...</p>
        </div>
      </div>
    );
  }

  if (error || !snippet) {
    return (
      <div className="max-w-2xl mx-auto text-center">
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Eye className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            找不到程式碼片段
          </h1>
          <p className="text-gray-600 mb-6">
            {error || '您要查看的程式碼片段不存在或已被刪除。'}
          </p>
          <Link
            href="/"
            className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回首頁</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-4 mb-4">
              <Link
                href="/"
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">
                {snippet.title || '無標題程式碼'}
              </h1>
            </div>
            
            {snippet.description && (
              <p className="text-gray-600 mb-4">{snippet.description}</p>
            )}
            
            <div className="flex items-center space-x-6 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                  {snippet.language}
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Eye className="w-4 h-4" />
                <span>{snippet.views} 次瀏覽</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{formatDate(snippet.created_at)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={shareCode}
              className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
              title="分享"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={copyToClipboard}
              className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
              title="複製程式碼"
            >
              {copied ? (
                <Check className="w-5 h-5 text-green-600" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Code Display */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="bg-gray-50 px-4 py-2 border-b flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">
            {snippet.language.toUpperCase()}
          </span>
          <button
            onClick={copyToClipboard}
            className="text-xs text-gray-500 hover:text-gray-700 transition-colors flex items-center space-x-1"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>已複製</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>複製</span>
              </>
            )}
          </button>
        </div>
        
        <div className="relative">
          <SyntaxHighlighter
            language={snippet.language}
            style={tomorrow}
            customStyle={{
              margin: 0,
              padding: '1rem',
              fontSize: '14px',
              lineHeight: '1.6',
              fontFamily: 'JetBrains Mono, monospace',
            }}
            showLineNumbers={true}
            wrapLines={true}
          >
            {snippet.code}
          </SyntaxHighlighter>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex justify-center">
        <Link
          href="/"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          返回首頁
        </Link>
      </div>
    </div>
  );
} 