describe('Просмотр страницы с вакансиями', () => {
  beforeEach(() => {
    cy.login('testerStudent', 'Password1')
    cy.visit('/vacancies')
    cy.intercept('GET', '/api/vacancies**').as('getVacancies')
  })

  it('Поиск по ключевому слову', () => {
  })

  it('Фильтрация по зарплате', () => {
  })

  it('Комбинированный поиск и фильтр', () => {
  })
})