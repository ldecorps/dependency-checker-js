Feature: dependency-checker-js CLI

  Scenario: help
    When I run dependency-checker-js with "--help"
    Then the exit code is 0
    And output contains "dependency-checker-js"

  Scenario: check passes on valid project
    Given a temp project with allowed policy
    When I check the temp project
    Then the exit code is 0
    And output contains "Violations: 0"
