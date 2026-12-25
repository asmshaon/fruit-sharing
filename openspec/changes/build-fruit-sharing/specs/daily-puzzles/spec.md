## Purpose

Gives a child nine new sharing puzzles every day, so they learn equal sharing by seeing baskets hang level, with no words or numbers.

## ADDED Requirements

### Requirement: Nine new puzzles each day
The app SHALL give three Easy, three Medium and three Hard puzzles for each date. Every phone SHALL show the same puzzles on the same local date, without the internet.

#### Scenario: Same day on two phones
- **WHEN** two phones open the app on the same date
- **THEN** both show the same nine puzzles in the same order

#### Scenario: A new day begins
- **WHEN** the date changes and the child goes to the next puzzle
- **THEN** the child gets the first Easy puzzle of the new day

### Requirement: Levels grow step by step
Easy SHALL use two baskets and one kind of fruit. Medium SHALL use three baskets and one kind. Hard SHALL use two to four baskets and two kinds, one heavy and one light. The fruit SHALL always divide equally between the baskets.

#### Scenario: Fruit divides equally
- **WHEN** a puzzle is made for any date and level
- **THEN** each kind of fruit divides by the number of baskets with none left over

### Requirement: Three kinds of start
At each level, the first puzzle SHALL start with all the fruit on the tree, the second with some fruit already in baskets, and the third with one basket too full.

#### Scenario: Third puzzle of a level
- **WHEN** the third puzzle opens
- **THEN** one basket holds more than its fair share, so fruit must be taken out

### Requirement: Fruit follows the finger
A dragged fruit SHALL stay under the finger, even on a quick swipe. A child SHALL be able to drag fruit into a basket, between baskets and back to the tree, or tap a fruit and then tap a basket.

#### Scenario: Into a basket
- **WHEN** the child drops a fruit on a basket with room
- **THEN** the fruit joins the heap in that basket

#### Scenario: Back to the tree
- **WHEN** the child taps a fruit in a basket, or drops it away from the baskets
- **THEN** the fruit goes back to its own place on the tree

#### Scenario: Basket is full
- **WHEN** the child drops a fruit on a basket that can hold no more
- **THEN** the fruit goes back to where it came from

#### Scenario: Tap and tap
- **WHEN** the child taps a fruit on the tree and then taps a basket
- **THEN** the fruit moves into that basket

### Requirement: Baskets show the weight
A basket SHALL sink lower with each fruit, and further for heavy fruit than for light. Baskets SHALL hang level only when each holds the same number of each kind. A dotted line between the baskets SHALL make the difference easy to see.

#### Scenario: Uneven baskets
- **WHEN** two baskets do not hold the same fruit
- **THEN** they hang at different heights

### Requirement: Solved when everything is shared equally
The puzzle SHALL be solved when all the fruit is in baskets and every basket has the same number of each kind.

#### Scenario: Fair share
- **WHEN** the last fruit makes all baskets equal
- **THEN** the puzzle is solved and nothing can be moved any more

#### Scenario: Level but not finished
- **WHEN** the baskets are equal but fruit is still on the tree
- **THEN** the puzzle is not solved yet

### Requirement: Help without words
The app SHALL show a glowing dot that makes a good move when the child asks, and once by itself the first time a child plays each level. Any touch SHALL stop it.

#### Scenario: Fruit on the tree
- **WHEN** the child taps the help button and fruit is on the tree
- **THEN** the dot takes a fruit to the basket with the fewest

#### Scenario: One basket too full
- **WHEN** no fruit is left on the tree and the child asks for help
- **THEN** the dot takes a fruit from the fullest basket to the emptiest

### Requirement: A clear reward
When the puzzle is solved, the sun SHALL move one step along the sky and the stars earned SHALL appear, followed by one large button to go on.

#### Scenario: Puzzle finished
- **WHEN** the baskets are equal and the tree is empty
- **THEN** the stars appear and the next button is shown

#### Scenario: Last puzzle of the day
- **WHEN** the child solves the ninth puzzle
- **THEN** the button leads to the leader board
