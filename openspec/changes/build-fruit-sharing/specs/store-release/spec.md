## Purpose

Makes sure that the released app keeps its promises to families: nothing collected, nothing misleading, and pictures that suit the game.

## ADDED Requirements

### Requirement: Nothing leaves the phone
The app SHALL work fully without the internet and MUST NOT collect or send any data. The store version MUST NOT ask for internet, microphone, camera, location, storage or advertising ID access.

#### Scenario: Flight mode
- **WHEN** the phone is in flight mode from the first opening
- **THEN** everything in the app works

#### Scenario: Checking permissions
- **WHEN** a parent looks at the app's permissions on the phone
- **THEN** none of these permissions are listed

### Requirement: Icon and pictures that suit the game
The icon, opening picture and store pictures SHALL look like the game and MUST NOT show animals, people, faces or hands. Store screenshots SHALL be real pictures from the app.

#### Scenario: Any phone
- **WHEN** a phone shows the icon as a circle, a square or in one colour
- **THEN** the picture is whole and easy to recognise

### Requirement: Works on small and large screens
Every screen SHALL be complete and usable on small phones, tall phones and tablets, with nothing hidden behind the phone's own bars.

#### Scenario: Small phone
- **WHEN** the app opens on a 360 by 640 screen
- **THEN** all buttons and pieces are visible and can be touched

### Requirement: A public privacy policy
The store page SHALL link to a public privacy policy that says the same as the one in the app and gives a contact address.

#### Scenario: Opening the link
- **WHEN** a parent opens the privacy policy link from the store page
- **THEN** the page opens without signing in and matches the text in the app
