import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const MESSAGE_FILE_PATH = path.join(process.cwd(), 'data', 'message.txt');

// Функция для чтения сообщения
async function getMessage(): Promise<string> {
  try {
    const dir = path.dirname(MESSAGE_FILE_PATH);
    
    // Проверяем и создаем директорию
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
      // Создаем файл если его нет
      await fs.writeFile(MESSAGE_FILE_PATH, 'None', 'utf-8');
    }

    // Проверяем файл
    try {
      await fs.access(MESSAGE_FILE_PATH);
    } catch {
      // Создаем файл если его нет
      await fs.writeFile(MESSAGE_FILE_PATH, 'None', 'utf-8');
    }

    const content = await fs.readFile(MESSAGE_FILE_PATH, 'utf-8');
    return content.trim();
  } catch (error) {
    console.error('Error reading message:', error);
    return 'None';
  }
}

// Функция для записи сообщения
async function saveMessage(text: string): Promise<void> {
  try {
    const dir = path.dirname(MESSAGE_FILE_PATH);
    
    // Создаем директорию, если её нет
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(MESSAGE_FILE_PATH, text.trim(), 'utf-8');
  } catch (error) {
    console.error('Error saving message:', error);
  }
}

export async function POST() {
  try {
    const supportMessage = await getMessage();
    
    console.log('[API] Read message:', supportMessage); // Для отладки
    
    // Очищаем файл после прочтения
    await saveMessage('None');

    if (supportMessage && supportMessage !== 'None' && supportMessage !== '') {
      return NextResponse.json(
        { message: supportMessage }, 
        { 
          status: 200,
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );
    }

    return NextResponse.json(
      { message: false }, 
      { 
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );
  } catch (error) {
    console.error('Error in /api/support-message:', error);
    return NextResponse.json(
      { message: false, error: String(error) }, 
      { 
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );
  }
}