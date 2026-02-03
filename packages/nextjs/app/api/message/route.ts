import { NextRequest, NextResponse } from 'next/server';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ;
const SUPPORT_CHAT_ID = process.env.TELEGRAM_SUPPORT_CHAT_ID ;

export async function POST(request: NextRequest) {
  console.log('[API] POST /api/message called'); // Отладка
  
  try {
    const body = await request.json();
    const message = body.message;

    console.log('[API] Received message:', message);

    if (!message || message.trim() === '') {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Отправляем сообщение в Telegram
    const telegramUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
    
    console.log('[API] Sending to Telegram...');
    
    const telegramResponse = await fetch(telegramUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: SUPPORT_CHAT_ID,
        text: `<b>Новое сообщение с сайта:</b>\n\n${message}`,
        parse_mode: 'HTML',
      }),
    });

    if (!telegramResponse.ok) {
      const errorText = await telegramResponse.text();
      console.error('[API] Telegram error:', errorText);
    } else {
      console.log('[API] Message sent to Telegram ✓');
    }

    return NextResponse.json({ status: 'ok' }, { status: 200 });
  } catch (error) {
    console.error('[API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}