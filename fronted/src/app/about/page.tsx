'use client'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'

export default function AboutPage() {
  return (
    <>
      <Header />
      
      <main className="main-content">
        {/* Hero-секция */}
        <section className="hero-section">
          <div className="container">
            <h1>Даём старт карьере. С 14 лет.</h1>
            <p className="hero-subtitle">
              Мы — первая в России фриланс-биржа, созданная специально для школьников и студентов. 
              Наша миссия — помочь молодому поколению получить первый опыт, построить портфолио 
              и заработать в безопасной и дружелюбной среде, где ценят потенциал, а не только длинное резюме.
            </p>
          </div>
        </section>

        {/* Проблема */}
        <section className="problem-section">
          <div className="container">
            <h2>Проблема, которую мы решаем</h2>
            <div className="problem-content">
              <p className="problem-intro">
                Талант не зависит от возраста. Но возможности — часто да. Представьте: вы — талантливый школьник, 
                который уже освоил основы дизайна, или студент, пишущий отличные тексты. Вы полны идей и хотите 
                применить их на практике. Но выходите на крупные биржи фриланса и сталкиваетесь с суровой реальностью:
              </p>
              <div className="problem-list">
                <div className="problem-item">
                  <div className="problem-icon">🚫</div>
                  <div>
                    <h3>Вас не выбирают</h3>
                    <p>Конкуренция с опытными специалистами слишком высока</p>
                  </div>
                </div>
                <div className="problem-item">
                  <div className="problem-icon">📚</div>
                  <div>
                    <h3>У вас нет портфолио</h3>
                    <p>А чтобы его собрать, нужны первые заказы. Замкнутый круг</p>
                  </div>
                </div>
                <div className="problem-item">
                  <div className="problem-icon">👶</div>
                  <div>
                    <h3>Вам не доверяют</h3>
                    <p>Из-за юного возраста и отсутствия «корочек»</p>
                  </div>
                </div>
              </div>
              <p className="problem-conclusion">
                Результат: мотивация угасает, а ценные для страны кадры теряют веру в себя ещё до начала карьеры.
              </p>
            </div>
          </div>
        </section>

        {/* Решение */}
        <section className="solution-section">
          <div className="container">
            <h2>Наше решение</h2>
            <p className="solution-intro">
              Мы ломаем эту систему. Мы создали защищённое пространство, где:
            </p>
            <div className="solution-grid">
              <div className="solution-card">
                <div className="solution-icon">⚔️</div>
                <h3>Конкуренция — здоровая</h3>
                <p>Здесь такие же, как вы — молодые и амбициозные. Заказчики понимают, что дают шанс новичку, и ценят свежий взгляд</p>
              </div>
              <div className="solution-card">
                <div className="solution-icon">🎯</div>
                <h3>Портфолио начинается с нуля</h3>
                <p>У нас есть бесплатные и учебные задания, чтобы вы могли наработать первые кейсы без стресса</p>
              </div>
              <div className="solution-card">
                <div className="solution-icon">🛡️</div>
                <h3>Доверие — под защитой</h3>
                <p>Мы проверяем заказчиков, модерируем задания и обеспечиваем безопасные сделки. Все финансовые и юридические вопросы (включая налоги для самозанятых) мы автоматизировали</p>
              </div>
              <div className="solution-card">
                <div className="solution-icon">🎉</div>
                <h3>Возраст — ваше преимущество</h3>
                <p>Мы официально работаем с исполнителями от 14 лет</p>
              </div>
            </div>
          </div>
        </section>

        {/* Ценности */}
        <section className="values-section">
          <div className="container">
            <h2>Наши ценности</h2>
            <div className="values-grid">
              <div className="value-card">
                <div className="value-icon">🚀</div>
                <h3>Старт для каждого</h3>
                <p>Мы верим, что первый шаг в профессию должен быть доступен всем, независимо от места жительства, возраста и бэкграунда</p>
              </div>
              <div className="value-card">
                <div className="value-icon">🛡️</div>
                <h3>Безопасность прежде всего</h3>
                <p>Мы создаём среду, где родители могут быть спокойны, а заказчики — уверены в результате</p>
              </div>
              <div className="value-card">
                <div className="value-icon">💡</div>
                <h3>Практика вместо теории</h3>
                <p>Настоящие проекты и реальные задачи — лучший учитель. Мы даём возможность учиться на деле</p>
              </div>
              <div className="value-card">
                <div className="value-icon">🤝</div>
                <h3>Сообщество и поддержка</h3>
                <p>Мы строим не просто платформу, а сообщество, где можно делиться опытом, получать обратную связь и расти вместе</p>
              </div>
            </div>
          </div>
        </section>

        {/* Аудитории */}
        <section className="audience-section">
          <div className="container">
            <h2>Для кого создана наша платформа</h2>
            <div className="audience-tabs">
              <div className="audience-tab active">
                <h3>Для молодых исполнителей</h3>
                <p className="audience-subtitle">(школьники и студенты)</p>
                <div className="audience-content">
                  <p><strong>Твоя карьера начинается здесь. Прямо сейчас.</strong> Хватит ждать диплома, чтобы проявить себя. Здесь ты сможешь:</p>
                  <ul>
                    <li>Найти первые проекты по дизайну, программированию, копирайтингу, SMM и не только</li>
                    <li>Собрать крутое портфолио, которое впечатлит любого работодателя</li>
                    <li>Заработать свои первые деньги легально и безопасно</li>
                    <li>Прокачать скиллы на практике и понять, какое направление тебе по-настоящему нравится</li>
                  </ul>
                  <a href="/register" className="about-button about-button-primary">
                    Зарегистрироваться и начать
                  </a>
                </div>
              </div>

              <div className="audience-tab">
                <h3>Для заказчиков</h3>
                <p className="audience-subtitle">(бизнесмены и предприниматели)</p>
                <div className="audience-content">
                  <p><strong>Получите свежий взгляд и качественную работу по выгодной цене.</strong> Если вам нужны нестандартные идеи, энергия молодости и лояльность начинающих специалистов — вы по адресу.</p>
                  <ul>
                    <li><strong>Доступные бюджеты.</strong> Экономьте до 40% без потери качества</li>
                    <li><strong>Свежие идеи.</strong> Поколение Z мыслит иначе и знает тренды лучше многих</li>
                    <li><strong>Лояльные исполнители.</strong> Для них ваш проект — возможность проявить себя, поэтому они горят задачей</li>
                    <li><strong>Минимизация рисков.</strong> Мы проверяем исполнителей и обеспечиваем безопасность сделки через встроенные инструменты</li>
                  </ul>
                  <a href="/orders/create" className="about-button about-button-primary">
                    Разместить первый заказ
                  </a>
                </div>
              </div>

              <div className="audience-tab">
                <h3>Для инвесторов и партнёров</h3>
                <div className="audience-content">
                  <p><strong>Инвестируйте в будущее кадрового потенциала России.</strong> Мы решаем острую социально-экономическую проблему, имея чёткую бизнес-модель.</p>
                  <ul>
                    <li><strong>Социальная значимость:</strong> Мы способствуем ранней профориентации, снижаем молодежную безработицу и удерживаем таланты в стране</li>
                    <li><strong>Растущий рынок:</strong> Рынок удалённой работы и фриланса в России показывает стабильный рост</li>
                    <li><strong>Уникальное позиционирование:</strong> Мы занимаем узкую, но востребованную нишу без прямых аналогов</li>
                    <li><strong>Проверенная гипотеза:</strong> У нас есть разработанная стратегия, прототипы и первые результаты</li>
                  </ul>
                  <p>Мы открыты к диалогу о стратегическом партнёрстве и инвестициях для масштабирования нашего воздействия.</p>
                  <div className="investor-buttons">
                    <a href="/investor-presentation.pdf" className="about-button about-button-secondary">
                      Скачать презентацию для инвесторов
                    </a>
                    <a href="/contacts" className="about-button about-button-primary">
                      Связаться с основателями
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Футер-секция */}
        <section className="final-section">
          <div className="container">
            <h2>Вместе мы строим будущее, где у каждого таланта есть возможность раскрыться</h2>
            <p>Присоединяйтесь к нашему сообществу!</p>
            <div className="final-logo">
              <div className="logo-text">
                <strong>Твой Фриланс</strong>
                <span>Социальная фриланс-биржа для подростков</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <style jsx>{`
        .main-content {
          min-height: 100vh;
          background: #ffffff;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
        }

        /* Hero Section */
        .hero-section {
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          padding: 5rem 2rem;
          text-align: center;
          border-radius: 30px;
          margin: 1rem;
          border: 1px solid #e0e0e0;
        }

        .hero-section h1 {
          font-size: 3.5rem;
          margin-bottom: 2rem;
          color: #000000;
          font-weight: 700;
          line-height: 1.2;
        }

        .hero-subtitle {
          font-size: 1.3rem;
          color: #666666;
          line-height: 1.6;
          max-width: 800px;
          margin: 0 auto;
        }

        /* Problem Section */
        .problem-section {
          padding: 5rem 0;
          background: #ffffff;
        }

        .problem-section h2 {
          text-align: center;
          font-size: 2.8rem;
          margin-bottom: 3rem;
          color: #000000;
          font-weight: 700;
        }

        .problem-intro {
          font-size: 1.2rem;
          line-height: 1.6;
          color: #666666;
          margin-bottom: 3rem;
          text-align: center;
        }

        .problem-list {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .problem-item {
          display: flex;
          align-items: flex-start;
          gap: 1.5rem;
          background: #ffffff;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          border: 2px solid #f0f0f0;
          transition: all 0.3s ease;
        }

        .problem-item:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.1);
          border-color: #20ee79;
        }

        .problem-icon {
          font-size: 2.5rem;
          flex-shrink: 0;
        }

        .problem-item h3 {
          font-size: 1.4rem;
          margin-bottom: 0.5rem;
          color: #000000;
          font-weight: 600;
        }

        .problem-item p {
          color: #666666;
          line-height: 1.5;
        }

        .problem-conclusion {
          font-size: 1.2rem;
          font-weight: 600;
          color: #000000;
          text-align: center;
          font-style: italic;
        }

        /* Solution Section */
        .solution-section {
          padding: 5rem 0;
          background: #f8f9fa;
        }

        .solution-section h2 {
          text-align: center;
          font-size: 2.8rem;
          margin-bottom: 2rem;
          color: #000000;
          font-weight: 700;
        }

        .solution-intro {
          text-align: center;
          font-size: 1.2rem;
          color: #666666;
          margin-bottom: 3rem;
        }

        .solution-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
        }

        .solution-card {
          background: #ffffff;
          border-radius: 20px;
          padding: 2.5rem 2rem;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          border: 2px solid #f0f0f0;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          height: 100%;
        }

        .solution-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.1);
          border-color: #20ee79;
        }

        .solution-icon {
          font-size: 3rem;
          margin-bottom: 1.5rem;
        }

        .solution-card h3 {
          font-size: 1.3rem;
          margin-bottom: 1rem;
          color: #000000;
          font-weight: 600;
        }

        .solution-card p {
          color: #666666;
          line-height: 1.5;
          margin: 0;
        }

        /* Values Section */
        .values-section {
          padding: 5rem 0;
          background: #ffffff;
        }

        .values-section h2 {
          text-align: center;
          font-size: 2.8rem;
          margin-bottom: 3rem;
          color: #000000;
          font-weight: 700;
        }

        .values-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
        }

        .value-card {
          background: #ffffff;
          border-radius: 20px;
          padding: 2.5rem 2rem;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          border: 2px solid #f0f0f0;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          height: 100%;
        }

        .value-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.1);
          border-color: #20ee79;
        }

        .value-icon {
          font-size: 3rem;
          margin-bottom: 1.5rem;
          filter: grayscale(30%) brightness(90%);
          opacity: 0.8;
        }

        .value-card:hover .value-icon {
          filter: grayscale(0%) brightness(100%);
          opacity: 1;
        }

        .value-card h3 {
          font-size: 1.3rem;
          margin-bottom: 1rem;
          color: #000000;
          font-weight: 600;
        }

        .value-card p {
          color: #666666;
          line-height: 1.5;
          margin: 0;
        }

        /* Audience Section */
        .audience-section {
          padding: 5rem 0;
          background: #f8f9fa;
        }

        .audience-section h2 {
          text-align: center;
          font-size: 2.8rem;
          margin-bottom: 3rem;
          color: #000000;
          font-weight: 700;
        }

        .audience-tabs {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .audience-tab {
          background: #ffffff;
          border-radius: 25px;
          padding: 3rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.06);
          border: 2px solid #f0f0f0;
          transition: all 0.3s ease;
        }

        .audience-tab:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.1);
          border-color: #20ee79;
        }

        .audience-tab h3 {
          font-size: 1.8rem;
          margin-bottom: 0.5rem;
          color: #000000;
          font-weight: 600;
        }

        .audience-subtitle {
          color: #666666;
          margin-bottom: 2rem;
          font-style: italic;
        }

        .audience-content p {
          font-size: 1.1rem;
          line-height: 1.6;
          color: #666666;
          margin-bottom: 1.5rem;
        }

        .audience-content ul {
          margin: 1.5rem 0;
          padding-left: 1.5rem;
        }

        .audience-content li {
          margin-bottom: 0.8rem;
          color: #666666;
          line-height: 1.5;
        }

        /* Кнопки - полностью переработанные стили */
        .about-button {
          display: inline-block;
          padding: 15px 35px;
          border-radius: 50px;
          text-decoration: none;
          font-weight: 700;
          font-size: 16px;
          text-align: center;
          transition: all 0.3s ease;
          border: 2px solid transparent;
          cursor: pointer;
          margin-top: 20px;
          min-width: 200px;
          box-shadow: 0 4px 15px rgba(32, 238, 121, 0.3);
        }

        .about-button-primary {
          background: linear-gradient(135deg, #20ee79 0%, #1ad46b 100%);
          color: white !important;
          border: 2px solid #20ee79;
        }

        .about-button-primary:hover {
          background: linear-gradient(135deg, #1ad46b 0%, #17c962 100%);
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(32, 238, 121, 0.4);
          color: white !important;
        }

        .about-button-secondary {
          background: white;
          color: #20ee79 !important;
          border: 2px solid #20ee79;
          box-shadow: 0 4px 15px rgba(32, 238, 121, 0.2);
        }

        .about-button-secondary:hover {
          background: #20ee79;
          color: white !important;
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(32, 238, 121, 0.3);
        }

        .investor-buttons {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
          margin-top: 25px;
        }

        /* Final Section */
        .final-section {
          padding: 5rem 0;
          background: #ffffff;
          text-align: center;
        }

        .final-section h2 {
          font-size: 2.5rem;
          margin-bottom: 2rem;
          color: #000000;
          font-weight: 700;
          line-height: 1.3;
        }

        .final-section p {
          font-size: 1.2rem;
          color: #666666;
          margin-bottom: 3rem;
        }

        .final-logo {
          display: inline-flex;
          align-items: center;
          gap: 1.5rem;
          background: #f8f9fa;
          padding: 2rem;
          border-radius: 20px;
          border: 2px solid #e0e0e0;
        }

        .logo-text {
          text-align: left;
        }

        .logo-text strong {
          display: block;
          font-size: 1.5rem;
          color: #000000;
          margin-bottom: 0.5rem;
        }

        .logo-text span {
          color: #666666;
        }

        @media (max-width: 768px) {
          .hero-section {
            padding: 3rem 1.5rem;
            border-radius: 20px;
            margin: 0.5rem;
          }

          .hero-section h1 {
            font-size: 2.5rem;
          }

          .problem-item {
            flex-direction: column;
            text-align: center;
            padding: 1.5rem;
          }

          .solution-grid,
          .values-grid {
            grid-template-columns: 1fr;
          }

          .audience-tab {
            padding: 2rem;
          }

          .investor-buttons {
            flex-direction: column;
          }

          .final-logo {
            flex-direction: column;
            text-align: center;
          }

          .about-button {
            width: 100%;
            padding: 12px 25px;
          }
        }

        @media (max-width: 480px) {
          .hero-section {
            padding: 2rem 1rem;
            border-radius: 15px;
          }

          .hero-section h1 {
            font-size: 2rem;
          }

          .audience-tab {
            padding: 1.5rem;
          }

          .final-section h2 {
            font-size: 2rem;
          }
        }
      `}</style>
    </>
  )
}