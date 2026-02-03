'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import styles from './LiveChat.module.css';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'support';
  time: string;
}

export default function LiveChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Здравствуйте! Чем я могу вам помочь?',
      sender: 'support',
      time: '00:00'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const chatHistoryRef = useRef<HTMLDivElement>(null);

  // Автоскролл к последнему сообщению
  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [messages]);

  // Polling для получения сообщений от поддержки
  // useEffect(() => {
  //   const interval = setInterval(async () => {
  //     try {
  //       const response = await fetch('/api/support-message', {
  //         method: 'POST',
  //       });
  //       const data = await response.json();
  //       // ...
  //       // const response = await fetch('/get-message.php'); // URL вашего PHP-скрипта
  //       // const data = await response.json();



  //       if (data.message && data.message !== false) {
  //         const currentTime = new Date().toLocaleTimeString('ru-RU', {
  //           hour: '2-digit',
  //           minute: '2-digit'
  //         });

  //         setMessages(prev => [
  //           ...prev,
  //           {
  //             id: Date.now().toString(),
  //             text: data.message,
  //             sender: 'support',
  //             time: currentTime
  //           }
  //         ]);
  //       }
  //     } catch (error) {
  //       console.error('Error fetching support message:', error);
  //     }
  //   }, 3000);

  //   return () => clearInterval(interval);
  // }, []);

// Добавьте ref для отслеживания последнего сообщения
const lastSupportMessageRef = useRef<string>('');

useEffect(() => {
  const interval = setInterval(async () => {
    try {
      const response = await fetch('/get-message.php');
      const data = await response.json();
      
      if (data.status === 'success' && data.message) {
        // ✅ Проверяем, не дубликат ли это
        if (data.message !== lastSupportMessageRef.current) {
          lastSupportMessageRef.current = data.message;
          
          const currentTime = new Date().toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
          });

          const supportMessage: Message = {
            id: Date.now().toString(),
            text: data.message,
            sender: 'support',
            time: currentTime
          };
          
          setMessages(prev => [...prev, supportMessage]);
        }
      }
    } catch (error) {
      console.error('Error fetching support message:', error);
    }
  }, 3000);

  return () => clearInterval(interval);
}, []);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const sendMessage = async () => {
  if (inputValue.trim() === '') return;

  const currentTime = new Date().toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const newMessage: Message = {
    id: Date.now().toString(),
    text: inputValue,
    sender: 'user',
    time: currentTime
  };

  // 1. Показываем сообщение пользователя СРАЗУ (локально)
  setMessages(prev => [...prev, newMessage]);

  // 2. Отправляем на сервер (в u_message.txt для бота)
  try {
    await fetch('/send-message.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message: inputValue })
    });
  } catch (error) {
    console.error('Error sending message:', error);
  }

  setInputValue('');
};

  // const sendMessage = async () => {
  //   if (inputValue.trim() === '') return;

  //   const currentTime = new Date().toLocaleTimeString('ru-RU', {
  //     hour: '2-digit',
  //     minute: '2-digit'
  //   });

  //   const newMessage: Message = {
  //     id: Date.now().toString(),
  //     text: inputValue,
  //     sender: 'user',
  //     time: currentTime
  //   };

  //   setMessages(prev => [...prev, newMessage]);

  //   try {
  //     // await fetch('/api/message', {
  //     //   method: 'POST',
  //     //   headers: {
  //     //     'Content-Type': 'application/json'
  //     //   },
  //     //   body: JSON.stringify({ message: inputValue })
  //     // });
  //     await fetch('/send-message.php', {
  //       method: 'POST', // Обязательно указываем метод POST
  //       headers: {
  //         'Content-Type': 'application/json' // Указываем, что отправляем данные в формате JSON
  //       },
  //       body: JSON.stringify({ message: inputValue }) // Преобразуем JavaScript-объект в JSON-строку
  //      });
  //   } catch (error) {
  //     console.error('Error sending message:', error);
  //   }

  //   setInputValue('');
  // };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div className={`${styles.liveChat} ${!isOpen ? styles.closed : ''}`}>
      <div className={styles.chatHeader} onClick={toggleChat}>
        {/* <span className="absolute flex  w-2 h-2 rounded-full  opacity-75 animation-delay-4000 animate-ping bg-lime-500"></span> */}
        <div className={styles.dot}></div>
        <div className={styles.chatTitleBlock}>
          <h4 className={styles.supportTitle}>Support</h4>
          <span  className={styles.supportDescription}>
            Поддержка 24/7
          </span>
             
        </div>
        
      </div>

      {isOpen && (
        <div className={styles.chat}>
          <div className={styles.chatHistory} ref={chatHistoryRef}>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`${styles.chatMessage} ${
                  message.sender === 'user' ? styles.userMessage : ''
                }`}
              >
                <div className={styles.messageAvatar}>
                  {message.sender === 'support' ? '👨‍⚕️' : '💬'}
                </div>
                <div className={styles.messageContent}>
                  <h5>{message.sender === 'support' ? 'Support' : 'You'}</h5>
                  <div className={styles.chatMessageContent}>
                    <p>{message.text}</p>
                    <span className={styles.chatTime}>{message.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.inputContainer}>
            <div className={styles.inputBlock}>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Введите сообщение..."
              />
            </div>
            <button className={styles.sendButton} onClick={sendMessage}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}