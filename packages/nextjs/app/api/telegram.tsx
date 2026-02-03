const baseUrl = "https://api.telegram.org/bot8295392250:AAHbObVA-sSB4FWhEDissZAKpGCcAEO7Qls/";

export const sendMessage =async (message: string): Promise<void> => {
    const url :string = `${baseUrl}sendMessage?chat_id=-5018249110&text=${message}`;

    const response = await fetch(url);
   if(!response.ok) {
    const error = await response.json();
    
    await Promise.reject(error.description || 'Что-то не так!!!')
   }
}