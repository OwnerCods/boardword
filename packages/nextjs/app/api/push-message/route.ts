import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const MESSAGE_FILE_PATH = path.join(process.cwd(), 'data', 'message.txt');

// Функция для записи сообщения в файл
async function saveMessage(text: string): Promise<void> {
  try {
    const dir = path.dirname(MESSAGE_FILE_PATH);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(MESSAGE_FILE_PATH, text.trim(), 'utf-8');
  } catch (error) {
    console.error('[Push] Error saving message:', error);
    throw error;
  }
}

export async function POST(request: Request) {
  try {
    const { message, secret } = await request.json();

    // Простой секрет для защиты (опционально)
    const expectedSecret = process.env.PUSH_SECRET || 'your-secret-key';
    
    if (secret && secret !== expectedSecret) {
      console.log('[Push] Unauthorized attempt');
      return NextResponse.json(
        { ok: false, error: 'Unauthorized' }, 
        { status: 401 }
      );
    }

    if (!message || message.trim() === '') {
      return NextResponse.json(
        { ok: false, error: 'Empty message' }, 
        { status: 400 }
      );
    }

    // Сохраняем сообщение в файл
    await saveMessage(message);
    
    console.log('[Push] Сообщение сохранено:', message);
    
    return NextResponse.json({ ok: true }, { status: 200 });
    
  } catch (e) {
    console.error('[Push] Ошибка:', e);
    return NextResponse.json(
      { ok: false, error: 'Internal error' }, 
      { status: 500 }
    );
  }
}