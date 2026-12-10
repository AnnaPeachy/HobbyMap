
// export default function StartPage() {
//   return (
//     <main>
//       <p className="eyebrow">Творчество начинается здесь</p>
//       <h1>HobbyMap</h1>
//       <p>
//         Находи творческие мастер-классы в Санкт-Петербурге
//         и пробуй новое без долгих обязательств.
//       </p>
//     </main>
//   );
// }


// Формирует главную страницу HobbyMap из смысловых разделов
// и переиспользуемых карточек основных функций приложения.
import Image from "next/image";
import Link from "next/link";
import FeatureCard from "../ui/FeatureCard";

// Объявляем основной компонент этого файла.
export default function HomePage() {
  // Возвращаем JSX-разметку, которую React выведет на странице.
  return (
    <main>
      <section className="home-hero" aria-labelledby="home-title">
        <header className="home-hero-copy">
          <p className="eyebrow">Учебный проект</p>

          <h1 id="home-title">HobbyMap</h1>

          <p>
            HobbyMap помогает находить и пробовать новые творческие,
            культурные и интеллектуальные занятия в городе.
          </p>

          {/* Главный переход ведёт к доступным мастер-классам галереи. */}
          <Link className="home-hero-cta" href="/gallery">
            Попробовать хобби
          </Link>
        </header>

        <div className="home-hero-visual">
          <Image
            src="/images/main.png"
            alt="Участница мастер-класса создаёт керамическую посуду"
            width={1086}
            height={1448}
            priority
            className="home-hero-image"
          />
        </div>
      </section>

      <section aria-labelledby="problem-title">
        <h2 id="problem-title">Проблема</h2>

        <p>
          Информация о творческих, культурных и интеллектуальных
          занятиях часто размещена на разных сайтах и страницах
          организаторов. Пользователю сложно быстро понять, чем
          заняться в свободное время, сравнить подходящие варианты
          и выбрать занятие с учётом своих интересов, времени,
          стоимости и расположения.
        </p>
      </section>

      <section aria-labelledby="audience-title">
        <h2 id="audience-title">Целевая аудитория</h2>

        <p>
          Молодые люди 18–35 лет, которые хотят разнообразить
          свободное время, пробовать новые хобби и посещать
          творческие, культурные и интеллектуальные занятия.
        </p>
      </section>

      <section aria-labelledby="features-title">
        <h2 id="features-title">Основные функции</h2>

        <div className="feature-list">
          <FeatureCard
            title="Каталог занятий"
            description="Просмотр творческих, культурных и интеллектуальных занятий с информацией о времени, стоимости и месте проведения."
          />

          <FeatureCard
            title="Поиск и фильтрация"
            description="Поиск подходящих занятий с помощью фильтров по категории, дате, стоимости и расположению."
          />

          <FeatureCard
            title="Персональные рекомендации"
            description="Подбор занятий на основе интересов пользователя, его предпочтений и доступного времени."
          />
        </div>
      </section>

      <Link className="main-link" href="/about">
        Подробнее о проекте
      </Link>
    </main>
  );
}
