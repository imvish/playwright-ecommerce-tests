Feature: End-to-End Product Ordering

  As a Style Haven customer,
  I want to log in, select a product, and complete a purchase,
  So that I can receive my unique fashion items.

  Scenario: Successful Purchase of a Product

    Given I am on the login page
    When I log in with valid credentials "suryawanshi.vishal913@gmail.com" and "Vishal@7709"
    And I add "ZARA COAT 3" to the cart
    And I navigate to the cart page
    Then I should successfully place the order