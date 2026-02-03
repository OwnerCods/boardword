// utils/messageQueue.ts
let messageQueue: string[] = [];

export function addMessageToQueue(message: string) {
  messageQueue.push(message);
  console.log(`[QUEUE] Сообщение добавлено: ${message}, размер очереди: ${messageQueue.length}`);
  
  // Ограничиваем размер очереди
  if (messageQueue.length > 100) {
    messageQueue = messageQueue.slice(-100);
  }
}

export function getNextMessage() {
  return messageQueue.shift();
}

export function getMessages() {
  return [...messageQueue];
}

export function getQueueSize() {
  return messageQueue.length;
}