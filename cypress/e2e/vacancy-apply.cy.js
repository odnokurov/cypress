describe('Отклик на вакансию и подтверждение', () => {
  it('Полный цикл: студент откликается → работодатель подтверждает', () => {
    cy.login('testerStudent', 'Password1')
    cy.visit('/vacancies')
    cy.get('[data-cy="vacancy-card"]').first().find('[data-cy="btn-apply"]').click()

    cy.login('testerEmployer', 'Password1')
    cy.visit('/dashboard/responses')
    cy.get('[data-cy="btn-accept"]').first().click()

    cy.get('[data-cy="status-badge"]').should('contain', 'Принят')
  })

  it('Негативный: отклик на уже закрытую вакансию', () => {
  })
})