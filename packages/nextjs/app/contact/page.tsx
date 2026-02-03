'use client';

import { useState, useRef  } from 'react';
import { Button, Checkbox, Group, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { MantineProvider } from '@mantine/core';
import { sendMessage } from '../api/telegram';
import {  notifications, Notifications } from '@mantine/notifications';
// import '@mantine/notifications/styles.css';

import '~~/styles/globals.css'

export default function Page() {
const [isLoading, setIsLoading] = useState(false);

  const form = useForm({
    mode: 'uncontrolled',
     initialValues: { name: '', email: '', telephon: '', messages: '' },

    validate: {
      name: (value: string): string | null => value ? null : 'Name is required', // функция вместо строки
     email: (value: string): string | null => (/^\S+@\S+$/.test(value) ? null : 'Invalid email'),
//       telephon: (value: string): string | null => {
//   if (!value) return 'Требуется телефон';
  
//   // Международный формат: +7 (XXX) XXX-XX-XX или подобный
//   const phoneRegex = /^(\+?\d{1,3}[\s\-]?)?(\(?\d{1,4}\)?[\s\-]?)?[\d\s\-]{5,}$/;
  
//   if (!phoneRegex.test(value)) {
//     return 'Неверный формат телефона';
//   }
  
//   // Проверяем что есть достаточное количество цифр
//   const digitCount = (value.match(/\d/g) || []).length;
//   if (digitCount < 10) return 'Должен содержать не менее 10 цифр';
  
//   return null;
// }
    },
  });

  const handleSubmit = async ({
    email, name, telephon, messages
  }: typeof form.values): Promise<void> => {
    try {
        setIsLoading(true)

        const message = `почта: ${email} имя: ${name},телефон: ${telephon} сообщение: ${messages}`;
        await sendMessage(message);

      alert( 
     'Заявка отправлена! Мы скоро вам перезвоним.',
      
    );
    
    // notifications.show({
    //     title: '✅ Успешно!',
    //     message: 'Ваше сообщение отправлено',
      
    //   });
    }
    catch (e){
        form.setFieldError('email', e as string)
    }finally{
        setIsLoading(false)
    }
  };
 const sectionRef = useRef(null)
  return (
     
      <MantineProvider>
        
        <section
      ref={sectionRef}
      className='overflow-x-clip p-10 py-14  '
      style={{ position: 'relative' }}
    >
         <div className='collapse-plus bg-base-100 collapse mb-2 p-4 text-center'>
              <div className='my-4 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent'></div>
                 <h1 className='text-xl'>Order a call and we will call you back!</h1><br/>
          </div>

         

    <div  className=" relative w-100% border-[#dcdddd] border-2 rounded-2xl  mt-20 mb-20">
 
     <form  className="relative section-description mt-5 w-full text-center font-serif font-bold " onSubmit={form.onSubmit(handleSubmit)}>
          
         <TextInput withAsterisk {...form.getInputProps('name')} label="Имя" placeholder="Ваше Имя"  style={{fontSize: '16px'}}/> <br />
         <TextInput {...form.getInputProps('telephon')} label="Телефон" placeholder="+7 (XXX) XXX-XX-XX" style={{fontSize: '16px'}}/><br />
         
         <TextInput
            withAsterisk
            label="Email"
            placeholder="Your@email.com"
            key={form.key('email')}
            {...form.getInputProps('email')}
            style={{fontSize: '16px'}}
         /> <br />
        
         <textarea 
            {...form.getInputProps('messages') } 
            placeholder="Ваше сообщение"
            className="border  text-center border-gray-300 rounded-md w-full md:w-2/5"
            style={{
              
                height: '140px',
                fontSize: '16px',
                lineHeight: '1.2',
                resize: 'none',       // чтобы нельзя было растягивать мышкой
                overflowWrap: 'break-word', // перенос длинных слов
                whiteSpace: 'pre-wrap',     // сохраняет переносы строк
            }}
         />
        <br />
     
        <Group justify="flex-end" mt="md">
          <Button  className=" text-[#010d3e] bg-white hover:bg-[#559ebb] border-gray-800 border-2 rounded-2xl px-5 m-5" loading={isLoading} type="submit">Отправить</Button>
        </Group>
     </form>
    </div>
       </section>
    </MantineProvider>
  );
}