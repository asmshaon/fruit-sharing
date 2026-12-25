## Purpose

Lets children who share one phone each keep their own game, without a name, an age or any typing.

## ADDED Requirements

### Requirement: Choosing who is playing
The app SHALL open on a screen with one badge for each child, each in a hanging crate. Tapping a badge SHALL open that child's game.

#### Scenario: Opening the app
- **WHEN** the app opens and at least one child has a badge
- **THEN** all badges are shown and the last child to play is marked

#### Scenario: Changing child
- **WHEN** a child taps the badge button during a game
- **THEN** the app shows the "who is playing" screen, and each child's stars stay separate

### Requirement: Making a badge
A new child SHALL make a badge by choosing one of seven colours and one of six patterns, with no words or typing. Two children MUST NOT have the same badge.

#### Scenario: First time
- **WHEN** the app opens with no children
- **THEN** the badge maker opens, with no way back until a badge is made

#### Scenario: Badge already taken
- **WHEN** a child chooses a badge that another child has
- **THEN** the badge shakes and is not accepted

### Requirement: Up to four children
The app SHALL hold up to four children on one phone.

#### Scenario: Phone is full
- **WHEN** four children have badges
- **THEN** all four crates are taken and there is no way to add another
