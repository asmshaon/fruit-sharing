## Purpose

Gives parents control over sound, children and saved data, in a place that young children cannot enter by accident.

## ADDED Requirements

### Requirement: A sum keeps children out
The parent screen SHALL open only after a multiplication with a two-digit answer is solved, and SHALL lock again each time it is left.

#### Scenario: Wrong answer
- **WHEN** someone types a wrong answer
- **THEN** a new sum appears and the screen stays locked

#### Scenario: Leaving
- **WHEN** a parent leaves the parent screen and comes back
- **THEN** a new sum must be solved

### Requirement: Erasing
A parent SHALL be able to erase one child or everything. The app MUST ask first.

#### Scenario: Erasing one child
- **WHEN** a parent chooses to erase a child and confirms
- **THEN** that badge and its stars are gone, and the other children keep theirs

#### Scenario: Changing their mind
- **WHEN** a parent chooses "Keep"
- **THEN** nothing is erased

#### Scenario: Erasing everything
- **WHEN** a parent erases everything and leaves
- **THEN** the badge maker opens, as on the first day

### Requirement: Sound switch
A parent SHALL be able to turn all sounds off and on. The choice SHALL be kept.

#### Scenario: Sounds off
- **WHEN** a parent turns sounds off and the app is opened again later
- **THEN** the app is still silent

### Requirement: Privacy in plain words
The parent screen SHALL say in plain words what is saved and where, and SHALL show the privacy policy without the internet.

#### Scenario: Reading the policy offline
- **WHEN** a parent opens the privacy policy in flight mode
- **THEN** the full text is shown
