// Задаёт корневой layout, метаданные и общую HTML-оболочку приложения
import type { Metadata } from "next";
import type { ReactNode } from "react";
// ЛР № 3: подключаем новую адаптивную навигацию.
import BurgerMenu from "./ui/BurgerMenu/BurgerMenu";
import DemoAuthProvider from "./providers/DemoAuthProvider";
import "./globals.css";

// Задаём заголовок и описание страницы для Metadata API.
export const metadata: Metadata = {
 title: "StudySpace",
 description: "Учебный проект на Next.js",
};

// Типизируем дочернее содержимое корневого layout.
type RootLayoutProps = Readonly<{
 children: ReactNode;
}>;

// Объявляем основной компонент этого файла.
export default function RootLayout({ children }: RootLayoutProps) {
 // Возвращаем JSX-разметку, которую React выведет на странице.
 return (
 <html lang="ru">
 <body>
    <DemoAuthProvider>
    <BurgerMenu />
    {children}
    </DemoAuthProvider>
    </body>
 </html>
 );
}
 
