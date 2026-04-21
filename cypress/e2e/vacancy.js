describe('Модуль Вакансии — Полный цикл (все требования задания)', () => {
  const baseUrl = 'https://dev.profteam.su';
  const employer = { username: 'testerEmployer', password: 'Password1' };
  const student = { username: 'testerStudent', password: 'Password1' };

  let vacancyTitle = `Тестовая вакансия Кладовщик ${Date.now()}`;

  beforeEach(() => {
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
  });

  // 1. Создание новой вакансии работодателем
  it('Позитив: Работодатель создаёт новую вакансию', () => {
    cy.visit(`${baseUrl}/login`);
    cy.get('input[name="username"]').type(employer.username);
    cy.get('input[name="password"]').type(employer.password);
    cy.get('button[type="submit"]').click();

    cy.visit(`${baseUrl}/account/vacancies`);
    cy.contains('button', 'Создать вакансию').click();

    cy.get('input[placeholder*="Название вакансии"]').type(vacancyTitle);
    cy.contains('label', 'По договорённости').click();
    cy.contains('label', '5/2').click();
    cy.get('textarea').first().type('Знание складского учета, внимательность');
    cy.get('textarea').last().type('Приемка товара, отгрузка, инвентаризация');

    cy.contains('button', 'Обновить вакансию').click();   // или «Создать»
    cy.contains('Вакансия успешно создана', { timeout: 10000 }).should('be.visible');
  });

  it('Негатив: Создание вакансии без названия', () => {
    cy.visit(`${baseUrl}/login`);
    cy.get('input[name="username"]').type(employer.username);
    cy.get('input[name="password"]').type(employer.password);
    cy.get('button[type="submit"]').click();

    cy.visit(`${baseUrl}/account/vacancies`);
    cy.contains('button', 'Создать вакансию').click();
    cy.contains('button', 'Обновить вакансию').click();
    cy.contains('Название вакансии обязательно').should('be.visible'); // подправьте текст валидации при необходимости
  });

  // 2. Просмотр + поиск + фильтр
  it('Позитив: Поиск и фильтрация вакансий', () => {
    cy.visit(`${baseUrl}/vacancies`);
    cy.get('input[placeholder*="Поиск"]').type(vacancyTitle).type('{enter}');
    cy.contains(vacancyTitle).should('be.visible');
  });

  it('Негатив: Поиск несуществующей вакансии', () => {
    cy.visit(`${baseUrl}/vacancies`);
    cy.get('input[placeholder*="Поиск"]').type('НесуществующаяВакансия2026XYZ').type('{enter}');
    cy.contains('Ничего не найдено', { timeout: 8000 }).should('be.visible');
  });

  // 3. Отклик студентом
  it('Позитив: Студент откликается на вакансию', () => {
    cy.visit(`${baseUrl}/login`);
    cy.get('input[name="username"]').type(student.username);
    cy.get('input[name="password"]').type(student.password);
    cy.get('button[type="submit"]').click();

    cy.visit(`${baseUrl}/vacancies`);
    cy.get('input[placeholder*="Поиск"]').type(vacancyTitle);
    cy.contains('button', 'Подробнее').click();
    cy.contains('button', 'Откликнуться').click();
    cy.contains('Отклик отправлен').should('be.visible');
  });

  it('Негатив: Повторный отклик невозможен', () => {
    cy.visit(`${baseUrl}/login`);
    cy.get('input[name="username"]').type(student.username);
    cy.get('input[name="password"]').type(student.password);
    cy.get('button[type="submit"]').click();

    cy.visit(`${baseUrl}/vacancies`);
    cy.contains('button', 'Подробнее').click();
    cy.contains('button', 'Откликнуться').should('be.disabled');
  });

  // 4–6. Подтверждение отклика + рабочее пространство
  it('Позитив: Подтверждение отклика + взаимодействие в рабочем пространстве + смена статуса', () => {
    cy.visit(`${baseUrl}/login`);
    cy.get('input[name="username"]').type(employer.username);
    cy.get('input[name="password"]').type(employer.password);
    cy.get('button[type="submit"]').click();

    cy.visit(`${baseUrl}/vacancies`);
    cy.contains('button', 'Подробнее').click();
    cy.contains('button', 'Рабочее пространство').click();

    // Чат + файл
    cy.get('textarea[placeholder*="Сообщение"]').type('Тестовое сообщение из Cypress');
    cy.get('input[type="file"]').selectFile('cypress/fixtures/test-file.pdf', { force: true });
    cy.contains('button', 'Отправить').click();
    cy.contains('Тестовое сообщение из Cypress').should('be.visible');

    // Смена статуса
    cy.contains('button', 'Принят на вакансию').click();
    cy.contains('Статус обновлён').should('be.visible');
  });

  it('Негатив: Студент не может менять статус', () => {
    cy.visit(`${baseUrl}/login`);
    cy.get('input[name="username"]').type(student.username);
    cy.get('input[name="password"]').type(student.password);
    cy.get('button[type="submit"]').click();

    cy.visit(`${baseUrl}/vacancies`);
    cy.contains('button', 'Подробнее').click();
    cy.contains('button', 'Рабочее пространство').click();
    cy.contains('button', 'Принят на вакансию').should('be.disabled');
  });
});