'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Code, Share2, Send, Copy } from 'lucide-react';
import { CodeSnippet } from '@/lib/database';
// 客戶端動態載入 flourite（避免 SSR 問題）
// 支援的語言列表（需與後端 API 保持一致）
const SUPPORTED_LANGUAGES = [
  'javascript', 'typescript', 'python', 'java', 'cpp', 'csharp', 'php',
  'ruby', 'go', 'rust', 'swift', 'kotlin', 'html', 'css', 'sql', 'json',
  'xml', 'yaml', 'markdown', 'bash', 'plaintext'
];

async function detectLanguage(code: string): Promise<string> {
  try {
    // 動態載入 flourite，僅在客戶端執行
    if (typeof window !== 'undefined') {
      const { default: flourite } = await import('flourite');
      const result = flourite(code, { shiki: true });

      const detected = result.language.toLowerCase();

      // 如果偵測結果是 unknown，或是偵測到的語言不在支援列表內，使用 fallback 規則
      if (detected === 'unknown' || !SUPPORTED_LANGUAGES.includes(detected)) {
        console.log(`Detected '${detected}' which is not supported/unknown, using fallback.`);
        return fallbackDetection(code);
      }

      return detected;
    } else {
      // 伺服器端使用簡單的 fallback
      return fallbackDetection(code);
    }
  } catch (error) {
    console.error('語言偵測錯誤:', error);
    return fallbackDetection(code);
  }
}

// Fallback 偵測邏輯
function fallbackDetection(code: string): string {
  const firstLine = code.trim().split('\n')[0].toLowerCase();

  // Shebang 偵測
  if (firstLine.includes('#!/usr/bin/env python') || firstLine.includes('#!/usr/bin/python')) return 'python';
  if (firstLine.includes('#!/usr/bin/env node') || firstLine.includes('#!/usr/bin/node')) return 'javascript';
  if (firstLine.includes('#!/bin/bash') || firstLine.includes('#!/bin/sh')) return 'bash';

  // 簡單的內容偵測
  if (code.includes('<?php')) return 'php';
  if (code.includes('<?xml')) return 'xml';
  if (code.includes('<html') || code.includes('<!DOCTYPE')) return 'html';
  if (code.includes('---') && code.includes(':')) return 'yaml';
  if (code.includes('# ') && code.includes('## ')) return 'markdown';
  if (code.includes('function') && code.includes('console.log')) return 'javascript';
  if (code.includes('def ') && code.includes('print(')) return 'python';
  if (code.includes('public class') || code.includes('System.out.println')) return 'java';
  // 加強 C++ 偵測
  if ((code.includes('#include') && code.includes('iostream')) ||
    (code.includes('using namespace std')) ||
    (code.includes('std::cout')) ||
    (code.includes('#include') && code.includes('<vector>'))) return 'cpp';
  if (code.includes('func ') && code.includes('fmt.Println')) return 'go';
  if (code.includes('fn ') && code.includes('println!')) return 'rust';

  // 預設為 javascript
  return 'javascript';
}

function HomePageContent() {
  const searchParams = useSearchParams();
  const studentId = searchParams.get('id') || '';

  const [code, setCode] = useState('');
  const [studentIdInput, setStudentIdInput] = useState(studentId);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) {
      alert('請輸入程式碼');
      return;
    }

    if (!studentIdInput.trim()) {
      alert('請輸入學員號碼');
      return;
    }

    setSubmitting(true);

    try {
      const detectedLanguage = await detectLanguage(code);

      const response = await fetch('/api/code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code.trim(),
          language: detectedLanguage,
          title: `學員 ${studentIdInput} 的程式碼`,
          description: `學員號碼: ${studentIdInput}`,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setShareUrl(data.url);
        setSuccess(true);
        // 清空程式碼，保留學員號碼
        setCode('');
      } else {
        alert(data.error || '建立失敗');
      }
    } catch (error) {
      alert('網路錯誤，請稍後再試');
    } finally {
      setSubmitting(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('複製失敗:', error);
    }
  };

  const handleNewSnippet = () => {
    setSuccess(false);
    setShareUrl('');
    setCopied(false);
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Share2 className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            程式碼分享成功！
          </h1>
          <p className="text-gray-600 mb-6">
            您的程式碼已成功建立，可以透過以下連結分享給他人：
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <code className="text-sm text-gray-700 break-all">{shareUrl}</code>
              <button
                onClick={copyToClipboard}
                className="ml-4 p-2 text-gray-500 hover:text-gray-700 transition-colors"
                title="複製連結"
              >
                {copied ? (
                  <Share2 className="w-5 h-5 text-green-600" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-center space-x-4">
            <button
              onClick={handleNewSnippet}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              建立新的程式碼
            </button>
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-medium transition-colors"
            >
              查看程式碼
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-bold text-gray-900">
          快速分享您的
          <span className="text-blue-600"> 程式碼</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          貼上程式碼，輸入學員號碼，立即生成短網址分享給他人。
        </p>
      </div>

      {/* Code Input Form */}
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="mb-6">
              <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-2">
                學員號碼 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="studentId"
                value={studentIdInput}
                onChange={(e) => setStudentIdInput(e.target.value)}
                placeholder="請輸入您的學員號碼"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
                程式碼 <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="在此貼上您的程式碼..."
                  rows={15}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  required
                />
                <div className="absolute top-3 right-3">
                  <Code className="w-5 h-5 text-gray-400" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                系統會自動偵測程式語言並進行語法高亮
              </p>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>建立中...</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>建立並分享</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div>載入中...</div>}>
      <HomePageContent />
    </Suspense>
  );
} 