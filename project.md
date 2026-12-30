
# Tech Stack:
HTML TypeScript vuejs latest

# Idea
This is a project for the user to do everyday calculation in their head by simply listening to everyday equations about money addition, multiplication or subtraction or division.

# Structure:
A easy centered form 

1 row: a play button, which will transform to a pause button while playing and vice versa - it plays or pauses the everyday equation and a reset button and a select box og how slow or fast the speech is.
for speaking out the text of the everyday equation, it uses the newest browser text to speech API.
2 row: a toggle button that shows / hides a text area of the everyday equation in text.
3 row: two number input fields next to each other and separated by a comma and followed by a € sign. First field ist the Euro price, the other is the Cent.
4 row: Submit button - the two input fields are interpreted as a result in Euro - if it is the correct result of the everyday equation then a green button appears that leads to the next task or if it is wrong then the focus jumps to the first input field and a red button appears to go ahead anyway.

# Note:
- everyday equation is written text, only a short sentence

# How a everyday equation is created?

With every new task, everyday equation is generated.
1. Type: A weighted random selecting of addition, multiplication, subtraction or division. Addition is the most likely to be selected. A multiplication or subtraction happens not so often and division the least of those 4.
2. Randomly select a starting value and depending on the type - another value affecting the equation.
(multiplication affects only by 2, 3, 4, 5, 10, use words instead of numbers like "double of" instead of 2 or "ten times" instead of 10)
(division only by 2, 4, use words instead of numbers like "half of" instead of 2 or "quarter of" instead of 4)
3. Language: German, English, Spanish - Language selector in the upper right corner - flag buttons for every language.
4. Difficulty: Level 1 restricts every value to multiples of 50 cents, level 2 to multiples of 5 cents, level 3 has no restriction. Selector in the header, persisted with language and speech rate.

Example of everyday equation:
1. Language: German, Type: Addition, Starting value: 3,50 €, Affecting value: 4,40 € - Result: 7,90 € -> "Addiere 4 Euro und 40 Cents zu 3 Euro und 50 Cents!"
2. Language: German, Type: Multiplikation, Starting value: 2,25 €, Affecting value: 4 - Result: 10,00 € -> "Was ist das Vierfache von 2 Euro und 25 Cents?"
3. Language: German, Type: Subtraction, Starting value: 10,20 €, Affecting value: 2,70 € - Result: 7,50 € -> "Subtrahiere 2 Euro und 70 Cents von 10 Euro und 20 Cents!"
4. Language: German, Type: Division, Starting value: 10,40 €, Affecting value: 2 - Result: 5,20 € -> "Was ist die Hälfte von 10 Euro und 40 Cents?"
