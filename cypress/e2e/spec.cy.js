describe('Модуль Вакансии — Полный цикл (все требования)', () => {
  const baseUrl = 'https://dev.profteam.su';
  const employer = { username: 'testerEmployer', password: 'Password1' };
  const student = { username: 'testerStudent', password: 'Password1' };

  let vacancyTitle = `Тестовая вакансия Кладовщик ${Date.now()}`;

  beforeEach(() => {
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
  });

  const loginAs = (user) => {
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
  };

  // ====================== 1. СОЗДАНИЕ ВАКАНСИИ ======================
  it('Позитив: Работодатель создаёт новую вакансию', () => {
    loginAs(employer);
    cy.visit(`${baseUrl}/account/main`);

    // Переходим в раздел Вакансии через меню
    cy.contains('a, button, div', /ваканси/i, { timeout: 10000 }).click();

    // Открываем создание (модальное окно)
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
    cy.visit(`${baseUrl}/account/main`);
    cy.contains(/ваканси/i).click();
    cy.contains('button', /Создать|Новая вакансия/i).click();

    cy.contains('button', /Обновить|Создать/i).click();
    cy.contains(/название.*обязательно|заполните поле/i).should('be.visible');
  });

  // ====================== 2. ПОИСК И ФИЛЬТР ======================
  it('Позитив: Поиск и фильтрация вакансий', () => {
    cy.visit(`${baseUrl}/vacancies`);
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

  // ====================== 3. ОТКЛИК СТУДЕНТОМ ======================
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

  // ====================== 4-6. РАБОЧЕЕ ПРОСТРАНСТВО ======================
  it('Позитив: Подтверждение + взаимодействие в рабочем пространстве + смена статуса', () => {
    loginAs(employer);
    cy.visit(`${baseUrl}/vacancies`);
    cy.contains('button', 'Подробнее').click();
    cy.contains('button', /Рабочее пространство|Чат|Перейти в чат/i).click();

    cy.get('textarea[placeholder*="Сообщение" i]').type('Тестовое сообщение из Cypress');
    cy.get('input[type="file"]').selectFile('cypress/fixtures/test-file.pdf', { force: true });
    cy.contains('button', /Отправить|Send/i).click();
    cy.contains('Тестовое сообщение из Cypress').should('be.visible');

    cy.contains('button', 'потребность выполнена').click();
    cy.contains(/статус обновлён|выполнена/i).should('be.visible');
  });

  it('Негатив: Студент не может менять статус', () => {
    loginAs(student);
    cy.visit(`${baseUrl}/vacancies`);
    cy.contains('button', 'Подробнее').click();
    cy.contains('button', /Рабочее пространство/i).click();
    cy.contains('button', 'потребность выполнена').should('be.disabled');
  });
});