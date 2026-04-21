describe('🔧 ДИАГНОСТИКА ПРОБЛЕМЫ 404', () => {
  const baseUrl = 'https://dev.profteam.su';
  const employer = { username: 'testerEmployer', password: 'Password1' };

  it('Диагностика: Проверка реальных URL и навигации', () => {
    // 1. Проверяем логин
    cy.visit(`${baseUrl}/login`);
    cy.log('📍 Страница логина загружена');

    cy.get('input').first().type(employer.username);
    cy.get('input[type="password"]').first().type(employer.password);
    cy.contains('button', /войти|Войти|Login|Sign in/i).click();

    // 2. Ждём редиректа и смотрим куда попали
    cy.url().then(url => {
      cy.log(`✅ После логина URL: ${url}`);
    });

    // 3. Ищем все ссылки на странице
    cy.get('a').each(($a, index) => {
      const href = $a.attr('href');
      const text = $a.text().trim();
      if (href && (text.includes('ваканс') || href.includes('vacanc'))) {
        cy.log(`🔗 Найдена ссылка: "${text}" -> ${href}`);
      }
    });

    // 4. Пробуем найти кнопку/ссылку "Вакансии" в навигации
    cy.contains(/вакансии|vacancies/i).then($el => {
      cy.log(`🎯 Найден элемент: ${$el.text().trim()}`);
      cy.log(`🎯 Тег: ${$el.prop('tagName')}`);
      cy.log(`🎯 href: ${$el.attr('href') || 'нет href'}`);

      // Кликаем по найденному элементу
      cy.wrap($el).click({ force: true });

      // Смотрим куда попали
      cy.url().then(newUrl => {
        cy.log(`📍 После клика URL: ${newUrl}`);

        if (newUrl.includes('404')) {
          cy.log('❌ 404! Пробуем альтернативные URL...');

          // Пробуем все возможные варианты
          const possibleUrls = [
            '/account/vacancies',
            '/employer/vacancies',
            '/vacancies/my',
            '/vacancies/employer',
            '/profile/vacancies',
            '/dashboard/vacancies'
          ];

          possibleUrls.forEach(testUrl => {
            cy.visit(`${baseUrl}${testUrl}`, { failOnStatusCode: false });
            cy.url().then(currentUrl => {
              const is404 = currentUrl.includes('404') ||
                  cy.get('body').then($body => $body.text().includes('404'));
              cy.log(`${is404 ? '❌' : '✅'} ${testUrl} -> ${currentUrl}`);
            });
          });
        }
      });
    });

    // 5. Делаем скриншот для визуальной проверки
    cy.screenshot('diagnostics-page');
  });
});
describe('Модуль Вакансии — Полный цикл (все требования задания)', () => {
  const baseUrl = 'https://dev.profteam.su';
  const employer = { username: 'testerEmployer', password: 'Password1' };
  const student = { username: 'testerStudent', password: 'Password1' };

  let vacancyTitle = `Тестовая вакансия Кладовщик ${Date.now()}`;

  Cypress.on('uncaught:exception', (err, runnable) => {
    console.error('Uncaught exception:', err.message);
    return false;
  });

  // ⚠️ ВАЖНО: Определяем функцию ДО её использования
  const loginAs = (user) => {
    cy.session([user.username], () => {
      cy.visit(`${baseUrl}/login`);

      cy.get('input')
          .filter((_, el) => /логин|email|username|login/i.test(el.placeholder || el.name || el.id || ''))
          .first()
          .type(user.username, { delay: 100 });

      cy.get('input[type="password"], input[placeholder*="пароль" i]')
          .first()
          .type(user.password, { delay: 100 });

      cy.contains('button', /войти|Войти|Login|Sign in/i).click();

      cy.url().should('include', '/account/main', { timeout: 15000 });
    });
  };

  // Теперь можно использовать loginAs в before()
  before(() => {
    loginAs(employer);
  });
  beforeEach(() => {
  });

  // 1. Создание новой вакансии работодателем
  it('Позитив: Работодатель создаёт новую вакансию', () => {

    cy.contains('button', /Создать|Новая вакансия/i).click();

    cy.get('input[placeholder*="Название вакансии"], input[placeholder*="должность" i]')
        .type(vacancyTitle);

    cy.contains('label', 'По договорённости').click();
    cy.contains('label', '5/2').click();
    cy.get('textarea').eq(0).type('Знание складского учета, внимательность');
    cy.get('textarea').eq(1).type('Приемка товара, отгрузка, инвентаризация');

    cy.contains('button', /Обновить|Создать|Сохранить/i).click();
    cy.contains(/успешно создана|вакансия создана/i, { timeout: 15000 }).should('be.visible');
  });

  it('Негатив: Создание вакансии без названия', () => {
    loginAs(employer);
    cy.visit(`${baseUrl}/account/vacancies`);
    cy.contains('button', /Создать|Новая вакансия/i).click();

    cy.contains('button', /Обновить|Создать/i).click();
    cy.contains(/название.*обязательно|заполните поле/i).should('be.visible');
  });

  // 2. Просмотр страницы с вакансиями (поиск + фильтр)
  it('Позитив: Поиск и фильтрация вакансий', () => {
    cy.visit(`${baseUrl}/vacancies`);                   // ← ваш точный URL

    cy.get('input[placeholder*="Поиск" i], input[type="search"]')
        .first()
        .clear()
        .type(vacancyTitle)
        .type('{enter}');

    cy.contains(vacancyTitle, { timeout: 10000 }).should('be.visible');
  });

  it('Негатив: Поиск несуществующей вакансии', () => {
    cy.visit(`${baseUrl}/vacancies`);
    cy.get('input[placeholder*="Поиск" i], input[type="search"]')
        .first()
        .type('НесуществующаяВакансия2026XYZ')
        .type('{enter}');
    cy.contains(/ничего не найдено|результатов нет/i, { timeout: 10000 }).should('be.visible');
  });

  // 3. Отклик на вакансию студентом
  it('Позитив: Студент откликается на вакансию', () => {
    loginAs(student);
    cy.visit(`${baseUrl}/vacancies`);
    cy.get('input[placeholder*="Поиск" i], input[type="search"]').first().type(vacancyTitle);
    cy.contains('button', 'Подробнее').click();

    cy.contains('button', /Откликнуться|Отклик/i).click();
    cy.contains(/отклик отправлен|заявка отправлена/i).should('be.visible');
  });

  it('Негатив: Повторный отклик невозможен', () => {
    loginAs(student);
    cy.visit(`${baseUrl}/vacancies`);
    cy.contains('button', 'Подробнее').click();
    cy.contains('button', /Откликнуться/i).should('be.disabled');
  });

  // 4–6. Подтверждение отклика + рабочее пространство
  it('Позитив: Подтверждение отклика + взаимодействие в рабочем пространстве + смена статуса', () => {
    loginAs(employer);
    cy.visit(`${baseUrl}/vacancies`);
    cy.contains('button', 'Подробнее').click();

    // Переход в рабочее пространство
    cy.contains('button', /Рабочее пространство|Чат|Перейти в чат/i).click();
    cy.url().should('include', '/workspaces/', { timeout: 10000 });   // ← ваш точный URL

    // Чат + комментарий
    cy.get('textarea[placeholder*="Напишите комментарий"]').type('Тестовое сообщение из Cypress');

    // Прикрепление файла (скрытый input)
    cy.get('input[type="file"]').selectFile('cypress/fixtures/test-file.pdf', { force: true });

    // Кнопка отправки (иконка самолётика)
    cy.get('button').contains('svg').parent().click();   // или cy.get('[data-v-...]') если нужно

    cy.contains('Тестовое сообщение из Cypress').should('be.visible');

    // Смена статуса (точные кнопки из вашего скриншота)
    cy.contains('button', 'Принят на вакансию').click();
    cy.contains(/принят|статус обновлён/i).should('be.visible');
  });

  it('Негатив: Студент не может менять статус рабочего пространства', () => {
    loginAs(student);
    cy.visit(`${baseUrl}/vacancies`);
    cy.contains('button', 'Подробнее').click();
    cy.contains('button', /Рабочее пространство/i).click();

    cy.contains('button', 'Принят на вакансию').should('be.disabled');
  });
});