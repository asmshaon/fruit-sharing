## Purpose

Shows children how far they have come with stars and friendly leader boards, using only what is saved on the phone.

## ADDED Requirements

### Requirement: Earning stars
An Easy puzzle SHALL give one star, Medium two and Hard three. Each puzzle SHALL count once a day, so a full day gives 18 stars.

#### Scenario: Playing a puzzle again
- **WHEN** a child solves a puzzle they already solved today
- **THEN** they get the reward but no new stars

### Requirement: Carrying on
The app SHALL open each child's game at the first puzzle they have not solved today.

#### Scenario: Coming back later
- **WHEN** a child solved four puzzles, closed the app and opens it again the same day
- **THEN** the fifth puzzle opens

#### Scenario: All nine done
- **WHEN** a child has solved all nine puzzles and opens the game again
- **THEN** the first puzzle opens, to play for fun

### Requirement: My weeks
The leader board SHALL rank this week against the nine weeks before it, by stars. Weeks start on Monday.

#### Scenario: A better week
- **WHEN** this week's stars pass an earlier week's
- **THEN** this week moves above it

#### Scenario: A new week
- **WHEN** Monday begins
- **THEN** this week starts at zero stars and last week keeps its stars

### Requirement: Children on this phone
A second board SHALL rank the children who share the phone by this week's stars, and show which of today's nine puzzles each has done.

#### Scenario: Two children
- **WHEN** two children have played this week
- **THEN** the one with more stars is higher, and both rows show today's puzzles

### Requirement: Nothing is lost
Badges and stars SHALL still be there after the app or the phone restarts. Damaged saved data MUST NOT stop the app from opening.

#### Scenario: Restart
- **WHEN** the phone is switched off and on again
- **THEN** every child has the same badge and stars as before

#### Scenario: Damaged data
- **WHEN** part of the saved data cannot be read
- **THEN** the app opens and keeps everything that can still be read
