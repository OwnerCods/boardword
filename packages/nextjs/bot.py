from telebot import TeleBot
import time
import os
import requests
from dotenv import load_dotenv

# === Загружаем .env ===
load_dotenv()

# === Конфигурация ===
BOT_TOKEN = os.getenv("BOT_TOKEN")
NEXT_PUSH_URL = os.getenv("NEXT_PUSH_URL")
PUSH_SECRET = os.getenv("PUSH_SECRET")

# === Проверка переменных окружения ===
print("=" * 60)
print("🔧 Проверка конфигурации:")
print(f"BOT_TOKEN: {'✅ Установлен' if BOT_TOKEN else '❌ Не найден'}")
print(f"NEXT_PUSH_URL: {NEXT_PUSH_URL or '❌ Не найден'}")
print(f"PUSH_SECRET: {'✅ Установлен' if PUSH_SECRET else '❌ Не найден'}")
print("=" * 60)

if not BOT_TOKEN:
    print("[✗] Ошибка: BOT_TOKEN не найден в .env файле")
    exit(1)

# Создаем экземпляр бота ПОСЛЕ проверки переменных
BOT = TeleBot(BOT_TOKEN)

# === ПУТЬ К ФАЙЛУ ДЛЯ СООБЩЕНИЙ ===
MESSAGE_FILE = os.path.join(os.getcwd(), 'data', 'message.txt')
os.makedirs(os.path.dirname(MESSAGE_FILE), exist_ok=True)

if not os.path.exists(MESSAGE_FILE):
    with open(MESSAGE_FILE, 'w', encoding='utf-8') as f:
        f.write('None')

# === ФУНКЦИИ ===
def check_bot_token():
    """Проверка валидности токена бота"""
    try:
        url = f"https://api.telegram.org/bot{BOT_TOKEN}/getMe"
        response = requests.get(url, timeout=10)
        result = response.json()
        
        if result.get('ok'):
            print(f"[✅] Бот @{result['result']['username']} подключен")
            return True
        else:
            print(f"[✗] Ошибка токена: {result}")
            return False
    except Exception as e:
        print(f"[✗] Ошибка проверки токена: {e}")
        return False

def save_message(text: str) -> None:
    """Сохранить сообщение в файл"""
    try:
        with open(MESSAGE_FILE, "w", encoding="utf-8") as f:
            f.write(text.strip())
        print(f"[💾] Сообщение сохранено: {text.strip()}")
    except Exception as e:
        print(f"[✗] Ошибка записи файла: {e}")

def push_to_nextjs(text: str) -> None:
    """Отправить сообщение на Next.js API"""
    try:
        print(f"[→] Пытаюсь отправить в Next.js: '{text}'")
        print(f"[→] URL: {NEXT_PUSH_URL}")
        
        response = requests.post(
            NEXT_PUSH_URL,
            json={"message": text, "secret": PUSH_SECRET},
            timeout=5
        )
        
        print(f"[→] Статус ответа: {response.status_code}")
        print(f"[→] Текст ответа: {response.text}")
        
        if response.ok:
            print(f"[✅] Сообщение отправлено в Next.js ({response.status_code})")
            try:
                json_response = response.json()
                print(f"[✅] Ответ JSON: {json_response}")
            except:
                print(f"[ℹ️] Ответ не в JSON формате: {response.text}")
        else:
            print(f"[✗] Ошибка push: {response.status_code} — {response.text}")
            
    except requests.exceptions.Timeout:
        print(f"[✗] Таймаут подключения к Next.js")
    except requests.exceptions.ConnectionError:
        print(f"[✗] Ошибка подключения к Next.js - сервер недоступен")
    except Exception as e:
        print(f"[✗] Ошибка запроса push: {e}")

# === ОБРАБОТЧИКИ СООБЩЕНИЙ ===
@BOT.message_handler(commands=['start', 'help'])
def send_welcome(message):
    try:
        BOT.reply_to(
            message,
            "🤖 Бот работает!\n\n"
            "Отправьте мне любое сообщение (от 2 символов) и оно будет передано в систему."
        )
        print(f"[START] Приветствие отправлено {message.chat.id}")
    except Exception as e:
        print(f"[START] Ошибка: {e}")

@BOT.message_handler(commands=['test'])
def test_command(message):
    try:
        BOT.reply_to(message, "✅ Тест пройден! Бот работает корректно.")
        print(f"[TEST] Тест выполнен для {message.chat.id}")
    except Exception as e:
        print(f"[TEST] Ошибка: {e}")

@BOT.message_handler(content_types=['text'])
def handle_message(message):
    try:
        text = message.text.strip()
        chat_id = message.chat.id
        
        print(f"\n[📨] Получено сообщение от {chat_id}: '{text}'")
        print(f"[📨] Длина сообщения: {len(text)} символов")

        # Игнорируем команды (они обрабатываются отдельно)
        if text.startswith('/'):
            print(f"[ℹ️] Игнорирую команду: {text}")
            return

        # Обрабатываем сообщения от 2 символов
        if len(text) >= 2:
            print(f"[💾] Сохраняю сообщение...")
            save_message(text)
            
            print(f"[→] Отправляю в Next.js...")
            push_to_nextjs(text)

            # Отправляем ответ пользователю
            print(f"[←] Отправляю подтверждение пользователю...")
            BOT.send_message(
                chat_id,
                f"<b>✅ Ваше сообщение отправлено:</b>\n<code>{text}</code>",
                parse_mode='HTML'
            )
            print(f"[✅] Подтверждение отправлено пользователю {chat_id}")
        else:
            # Отвечаем на короткие сообщения
            print(f"[ℹ️] Сообщение слишком короткое")
            BOT.send_message(
                chat_id,
                "📝 Сообщение слишком короткое (нужно от 2 символов)",
                parse_mode='HTML'
            )

    except Exception as e:
        print(f"[✗] Критическая ошибка в handle_message: {e}")
        try:
            BOT.send_message(
                message.chat.id,
                "❌ Произошла ошибка при обработке сообщения"
            )
        except:
            pass

# === ЗАПУСК ===
if __name__ == '__main__':
    print("=" * 60)
    print("🤖 Telegram Bot запускается...")
    print(f"📁 Файл сообщений: {MESSAGE_FILE}")
    print("=" * 60)

    # Проверка токена
    if not check_bot_token():
        print("[✗] Неверный токен бота! Проверьте BOT_TOKEN в .env")
        exit(1)

    # Запуск бота
    restart_count = 0
    max_restarts = 10
    
    while restart_count < max_restarts:
        try:
            print(f"[🔄] Запуск polling (попытка {restart_count + 1})...")
            BOT.polling(
                none_stop=True,
                interval=1,
                timeout=30,
                long_polling_timeout=60
            )
        except KeyboardInterrupt:
            print("[⏹️] Бот остановлен пользователем")
            break
        except Exception as e:
            print(f"[⚡] Ошибка polling: {e}")
            restart_count += 1
            if restart_count < max_restarts:
                print(f"[🔄] Перезапуск через 5 секунд...")
                time.sleep(5)
            else:
                print("[✗] Достигнут лимит перезапусков. Остановка.")