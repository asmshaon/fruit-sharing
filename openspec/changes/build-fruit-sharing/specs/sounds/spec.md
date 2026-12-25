## Purpose

Makes the game feel calm and alive with sounds from nature, and never with music.

## ADDED Requirements

### Requirement: Natural sounds only
The app SHALL play soft water and wind in the background, and small natural sounds for actions (fruit landing in a basket, rustling leaves). It MUST NOT play music, voices or animal sounds.

#### Scenario: Playing
- **WHEN** the app is open and sounds are on
- **THEN** water and wind play softly, without a gap or click when they repeat

### Requirement: Polite to the phone
Sounds SHALL stop when the app is not on the screen, and SHALL NOT stop other audio that is already playing.

#### Scenario: Leaving the app
- **WHEN** the child goes to another app or the screen turns off
- **THEN** all sounds stop

#### Scenario: Sound cannot play
- **WHEN** the phone cannot play a sound
- **THEN** the game goes on without it
