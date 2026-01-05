import sqlite3 from 'sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

export interface CodeSnippet {
  id: string;
  code: string;
  language: string;
  title?: string;
  description?: string;
  created_at: string;
  views: number;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
}

// 輸入驗證函數（用於非程式碼欄位）
function validateInput(input: string, maxLength: number = 1000): string {
  if (typeof input !== 'string') {
    throw new Error('輸入必須是字串');
  }
  
  // 只對非程式碼欄位進行基本清理，移除潛在的危險字元
  const sanitized = input
    .replace(/[<>]/g, '') // 移除 < 和 >（僅用於標題、描述等）
    .trim();
    
  if (sanitized.length > maxLength) {
    throw new Error(`輸入長度不能超過 ${maxLength} 字元`);
  }
  
  return sanitized;
}

// 程式碼內容驗證函數（保留所有字符）
function validateCodeContent(code: string, maxLength: number = 100000): string {
  if (typeof code !== 'string') {
    throw new Error('程式碼必須是字串');
  }
  
  if (code.length > maxLength) {
    throw new Error(`程式碼長度不能超過 ${maxLength} 字元`);
  }
  
  // 程式碼內容不進行字符清理，保留原始內容
  return code;
}

// 驗證 ID 格式
function validateId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{8,12}$/.test(id);
}

class Database {
  private db: sqlite3.Database;

  constructor() {
    const dbPath = path.join(process.cwd(), 'database.sqlite');
    this.db = new sqlite3.Database(dbPath);
  }

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      // 建立 code_snippets 表
      this.db.run(`
        CREATE TABLE IF NOT EXISTS code_snippets (
          id TEXT PRIMARY KEY,
          code TEXT NOT NULL,
          language TEXT NOT NULL,
          title TEXT,
          description TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          views INTEGER DEFAULT 0
        )
      `, (err) => {
        if (err) reject(err);
        else {
          // 建立 admins 表
          this.db.run(`
            CREATE TABLE IF NOT EXISTS admins (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              email TEXT NOT NULL UNIQUE,
              name TEXT NOT NULL,
              password_hash TEXT NOT NULL,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `, async (err) => {
            if (err) reject(err);
            else {
              try {
                // 預設管理員（如不存在）
                const defaultEmail = 'apcscamp2024@gmail.com';
                const defaultName = '5T4FF';
                const defaultPassword = 'apcs2024';
                const hash = await bcrypt.hash(defaultPassword, 10);
                this.db.run(
                  `INSERT OR IGNORE INTO admins (email, name, password_hash) VALUES (?, ?, ?)`,
                  [defaultEmail, defaultName, hash],
                  (err) => {
                    if (err) reject(err);
                    else {
                      console.log('✅ 資料庫初始化完成');
                      resolve();
                    }
                  }
                );
              } catch (error) {
                reject(error);
              }
            }
          });
        }
      });
    });
  }

  // 管理員操作
  async getAdminByEmail(email: string): Promise<AdminUser | null> {
    return new Promise((resolve, reject) => {
      this.db.get('SELECT * FROM admins WHERE email = ?', [email], (err, row) => {
        if (err) reject(err);
        else resolve(row as AdminUser | null);
      });
    });
  }

  async getAllAdmins(): Promise<AdminUser[]> {
    return new Promise((resolve, reject) => {
      this.db.all('SELECT id, email, name, created_at FROM admins ORDER BY created_at DESC', (err, rows) => {
        if (err) reject(err);
        else resolve(rows as AdminUser[]);
      });
    });
  }

  async addAdmin(email: string, name: string, password: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        const hash = await bcrypt.hash(password, 10);
        this.db.run(
          'INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)',
          [email, name, hash],
          (err) => {
            if (err) reject(err);
            else resolve();
          }
        );
      } catch (error) {
        reject(error);
      }
    });
  }

  async deleteAdmin(id: number): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.db.run('DELETE FROM admins WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else resolve(this.changes > 0);
      });
    });
  }

  async resetAdminPassword(id: number, newPassword: string): Promise<boolean> {
    return new Promise(async (resolve, reject) => {
      try {
        const hash = await bcrypt.hash(newPassword, 10);
        this.db.run('UPDATE admins SET password_hash = ? WHERE id = ?', [hash, id], function(err) {
          if (err) reject(err);
          else resolve(this.changes > 0);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  async verifyAdmin(email: string, password: string): Promise<AdminUser | null> {
    return new Promise(async (resolve, reject) => {
      this.db.get('SELECT * FROM admins WHERE email = ?', [email], async (err, row) => {
        if (err) reject(err);
        else {
          const admin = row as AdminUser;
          if (admin && await bcrypt.compare(password, admin.password_hash)) {
            resolve(admin);
          } else {
            resolve(null);
          }
        }
      });
    });
  }

  async createSnippet(snippet: Omit<CodeSnippet, 'created_at' | 'views'>): Promise<void> {
    return new Promise((resolve, reject) => {
      // 驗證輸入
      const validatedId = validateInput(snippet.id, 20);
      const validatedCode = validateCodeContent(snippet.code, 100000); // 使用程式碼專用驗證函數
      const validatedLanguage = validateInput(snippet.language, 50);
      const validatedTitle = snippet.title ? validateInput(snippet.title, 200) : '';
      const validatedDescription = snippet.description ? validateInput(snippet.description, 500) : '';
      
      if (!validateId(validatedId)) {
        reject(new Error('無效的 ID 格式'));
        return;
      }
      
      this.db.run(
        'INSERT INTO code_snippets (id, code, language, title, description) VALUES (?, ?, ?, ?, ?)',
        [validatedId, validatedCode, validatedLanguage, validatedTitle, validatedDescription],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  async getSnippet(id: string): Promise<CodeSnippet | null> {
    return new Promise((resolve, reject) => {
      // 驗證 ID
      if (!validateId(id)) {
        reject(new Error('無效的 ID 格式'));
        return;
      }
      
      // 增加瀏覽次數
      this.db.run('UPDATE code_snippets SET views = views + 1 WHERE id = ?', [id], (err) => {
        if (err) reject(err);
        else {
          this.db.get('SELECT * FROM code_snippets WHERE id = ?', [id], (err, row) => {
            if (err) reject(err);
            else resolve(row as CodeSnippet | null);
          });
        }
      });
    });
  }

  async getAllSnippets(): Promise<CodeSnippet[]> {
    return new Promise((resolve, reject) => {
      this.db.all('SELECT * FROM code_snippets ORDER BY created_at DESC LIMIT 50', (err, rows) => {
        if (err) reject(err);
        else resolve(rows as CodeSnippet[]);
      });
    });
  }

  async deleteSnippet(id: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      // 驗證 ID
      if (!validateId(id)) {
        reject(new Error('無效的 ID 格式'));
        return;
      }
      
      this.db.run('DELETE FROM code_snippets WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else resolve(this.changes > 0);
      });
    });
  }

  close(): void {
    this.db.close();
  }
}

// 單例模式
let dbInstance: Database | null = null;

export function getDatabase(): Database {
  if (!dbInstance) {
    dbInstance = new Database();
  }
  return dbInstance;
}

export async function initDatabase(): Promise<void> {
  const db = getDatabase();
  await db.init();
} 