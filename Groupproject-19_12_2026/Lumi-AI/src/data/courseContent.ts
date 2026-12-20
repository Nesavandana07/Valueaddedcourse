import { ProgrammingLanguage } from '../types';

interface TopicReference {
  id: string;
  title: string;
  summary: string;
  starterCode: string;
}

export interface CourseLesson {
  concept: string;
  example: string;
  expectedOutput: string;
  practiceQuestion: string;
  practiceAnswer: string;
  quizQuestion: string;
  quizOptions: string[];
  quizAnswer: number;
  quizExplanation: string;
  exercise: string;
  hint: string;
}

interface LessonGuide extends Omit<CourseLesson, 'example' | 'expectedOutput'> {
  concept: string;
  expectedOutput: Record<ProgrammingLanguage, string>;
}

const guides: Record<string, LessonGuide> = {
  variables: {
    concept: 'A variable is a named place to keep a value. Give it a clear name, then read or update that value whenever your program needs it.',
    expectedOutput: {
      python: 'Name: Lumi\nAge: 20\nScore: 94.5\nActive: True',
      java: 'Name: Lumi\nAge: 20',
      c: 'Name: Lumi\nAge: 20',
      cpp: 'Name: Lumi\nAge: 20',
      javascript: 'Name: Lumi\nAge: 20',
    },
    practiceQuestion: 'Which value would you store in a Boolean variable: a name, a count, or whether a task is complete?',
    practiceAnswer: 'Whether a task is complete: a Boolean stores one of two values, such as true or false.',
    quizQuestion: 'What is the main purpose of a variable?',
    quizOptions: ['To give a name to a value', 'To repeat a block of code', 'To stop a program'],
    quizAnswer: 0,
    quizExplanation: 'A variable binds a readable name to a value so the program can use it later.',
    exercise: 'Create a variable for a city and one for its population, then print both with labels.',
    hint: 'Use a text value for the city and a whole number for the population.',
  },
  operators: {
    concept: 'Operators combine or compare values. Arithmetic operators calculate; comparison operators answer true-or-false questions.',
    expectedOutput: {
      python: 'Sum: 19\nDivision: 3.75\nFloor Division: 3\nRemainder: 3\nIs a > b? True',
      java: 'Sum: 19\nIs greater? true',
      c: 'Sum: 19\nIs greater? 1',
      cpp: 'Sum: 19\nIs greater? true',
      javascript: 'Sum: 19\nIs greater? true',
    },
    practiceQuestion: 'What does the remainder operator (%) return for 17 % 5?',
    practiceAnswer: '2, because 5 fits into 17 three times with 2 left over.',
    quizQuestion: 'Which operator checks whether two values are equal?',
    quizOptions: ['=', '==', '%'],
    quizAnswer: 1,
    quizExplanation: 'In these languages, == compares values. A single = usually assigns a value.',
    exercise: 'Use two numbers to print their sum, product, and which one is larger.',
    hint: 'Try +, *, and >, then print each result with a short label.',
  },
  conditionals: {
    concept: 'A conditional lets a program choose what to do. It checks a condition and runs the matching if, else-if, or else branch.',
    expectedOutput: {
      python: 'Grade: A',
      java: 'Pass',
      c: 'Pass',
      cpp: 'Pass',
      javascript: 'Pass',
    },
    practiceQuestion: 'A score is 42 and the pass mark is 50. Which branch should run?',
    practiceAnswer: 'The else branch (or the branch for scores below 50), because 42 is less than 50.',
    quizQuestion: 'When does an else branch run?',
    quizOptions: ['Whenever the program starts', 'When no earlier condition matched', 'Only when a loop ends'],
    quizAnswer: 1,
    quizExplanation: 'else is the fallback path when the preceding if / else-if conditions are false.',
    exercise: 'Write a program that prints “Even” or “Odd” for a number.',
    hint: 'A number is even when its remainder after division by 2 is 0.',
  },
  loops: {
    concept: 'A loop repeats a block of instructions. Use a for loop when you know the sequence or number of repetitions; use while when a condition controls when to stop.',
    expectedOutput: {
      python: 'Step 1\nStep 2\nStep 3\nStep 4\nStep 5\nLoop finished!',
      java: 'Step 1\nStep 2\nStep 3\nStep 4\nStep 5',
      c: 'Step 1\nStep 2\nStep 3\nStep 4\nStep 5',
      cpp: 'Step 1\nStep 2\nStep 3\nStep 4\nStep 5',
      javascript: 'Step 1\nStep 2\nStep 3\nStep 4\nStep 5',
    },
    practiceQuestion: 'How many times does a loop from 1 through 5 run?',
    practiceAnswer: 'Five times: once for each value 1, 2, 3, 4, and 5.',
    quizQuestion: 'What prevents a while loop from running forever?',
    quizOptions: ['Changing state so its condition eventually becomes false', 'Adding more print statements', 'Naming the loop'],
    quizAnswer: 0,
    quizExplanation: 'A while loop needs a condition that can become false, often by updating a counter inside the loop.',
    exercise: 'Use a loop to print the numbers from 1 through 10 and their total.',
    hint: 'Start a running total at zero and add the current number during each repetition.',
  },
  functions: {
    concept: 'A function is a reusable named block. Parameters are its inputs; a return value sends a result back to the caller.',
    expectedOutput: {
      python: 'Hello, Aarav!',
      java: 'Welcome, Aarav!',
      c: 'Sum: 10',
      cpp: 'Sum: 10',
      javascript: 'Welcome, Aarav!',
    },
    practiceQuestion: 'What is the difference between a parameter and an argument?',
    practiceAnswer: 'A parameter is the input name in a function definition; an argument is the actual value supplied when calling it.',
    quizQuestion: 'Which keyword sends a value back from a function in these examples?',
    quizOptions: ['return', 'repeat', 'break'],
    quizAnswer: 0,
    quizExplanation: 'return ends a function call and provides its result to the code that called it.',
    exercise: 'Write a function that accepts a price and quantity and returns the total cost.',
    hint: 'Multiply the two inputs and return the product.',
  },
  collections: {
    concept: 'Collections hold groups of values. Choose a list when order matters and values may repeat, a tuple for a fixed group, a set for unique values, and a dictionary for key-value lookups.',
    expectedOutput: {
      python: "Skills: ['Python', 'SQL', 'AI']\nUnique tags: ['ai', 'code']\nName: Lumi",
      java: '',
      c: '',
      cpp: '',
      javascript: '',
    },
    practiceQuestion: 'Which Python collection is designed to keep only unique values?',
    practiceAnswer: 'A set removes duplicate values.',
    quizQuestion: 'Which collection is a good fit for looking up a value by a named key?',
    quizOptions: ['Dictionary / map', 'Loop', 'Boolean'],
    quizAnswer: 0,
    quizExplanation: 'A dictionary or map stores key-value pairs for convenient lookup.',
    exercise: 'Store three favorite languages in a collection and display the first one and the number of items.',
    hint: 'Use an ordered collection, then access its first item and its length.',
  },
  oop: {
    concept: 'Object-oriented programming groups related data and behavior. A class describes a kind of thing; an object is one concrete instance.',
    expectedOutput: {
      python: 'Welcome from Lumi',
      java: 'Hello, Lumi!',
      c: 'Aarav: 95',
      cpp: 'Hello, Lumi!',
      javascript: 'Hello, Lumi!',
    },
    practiceQuestion: 'If Student is a class, what is one enrolled student in your program?',
    practiceAnswer: 'An object (instance) created from the Student class.',
    quizQuestion: 'What does a class usually define?',
    quizOptions: ['A blueprint for related data and behavior', 'A single output line', 'A condition that must be true'],
    quizAnswer: 0,
    quizExplanation: 'A class describes the fields and methods that its objects can use.',
    exercise: 'Create a Book class or struct with a title and page count, then display one book.',
    hint: 'Give the class/struct two fields and initialize them before printing.',
  },
  structs: {
    concept: 'C does not have classes, but a struct groups related fields into one value. A pointer stores an address; use it carefully and make sure it points to valid memory before dereferencing it.',
    expectedOutput: {
      python: '',
      java: '',
      c: 'Aarav: 95',
      cpp: '',
      javascript: '',
    },
    practiceQuestion: 'What does a C struct help you group together?',
    practiceAnswer: 'Related fields, such as a student name and score, under one type.',
    quizQuestion: 'What does a pointer store?',
    quizOptions: ['A memory address', 'A loop condition', 'A printed message'],
    quizAnswer: 0,
    quizExplanation: 'A pointer holds the address of an object in memory.',
    exercise: 'Add an age field to the Student struct and print it beside the name and score.',
    hint: 'Add an integer field, initialize it in the struct value, and use %d to print it.',
  },
  dsa: {
    concept: 'Data structures organize information; algorithms describe steps for solving a problem. First make the result correct, then consider how time and memory grow as input grows.',
    expectedOutput: {
      python: 'Is palindrome? True',
      java: 'Found index: 2',
      c: 'Found index: 2',
      cpp: 'Found index: 2',
      javascript: 'Found index: 2',
    },
    practiceQuestion: 'For a list of n values, how many checks might a simple linear search make in the worst case?',
    practiceAnswer: 'Up to n checks, so its worst-case time grows linearly: O(n).',
    quizQuestion: 'What does O(n) describe?',
    quizOptions: ['How work grows with input size', 'The number of variables in a program', 'A specific programming language'],
    quizAnswer: 0,
    quizExplanation: 'Big-O describes how an algorithm’s resource use scales as the input gets larger.',
    exercise: 'Search a list for a target and return its index, or -1 if it is missing.',
    hint: 'Check each item once and stop as soon as it matches the target.',
  },
  strings: {
    concept: 'A string is text made of characters. String methods can change letter case, measure length, or create a new text value.',
    expectedOutput: {
      python: 'LUMI AI CODING MENTOR\nlumi ai coding mentor\nLength: 21',
      java: '',
      c: '',
      cpp: '',
      javascript: '',
    },
    practiceQuestion: 'How can you make a lowercase word uppercase without changing the original variable?',
    practiceAnswer: 'Call the language’s uppercase conversion method and store or print the returned string.',
    quizQuestion: 'What does a string’s length usually count?',
    quizOptions: ['Its characters', 'Its variables', 'Its functions'],
    quizAnswer: 0,
    quizExplanation: 'Length reports how many characters are in the string.',
    exercise: 'Ask the program to display a word in uppercase and report its length.',
    hint: 'Try the string’s uppercase method and a built-in length function or property.',
  },
  exceptions: {
    concept: 'An exception is an error reported while a program runs. Handle expected failures near the operation so the program can respond safely.',
    expectedOutput: {
      python: 'Cannot divide by zero!\nSafe cleanup complete.',
      java: '',
      c: '',
      cpp: '',
      javascript: '',
    },
    practiceQuestion: 'Why should a program handle division by zero instead of continuing with an invalid result?',
    practiceAnswer: 'It prevents an unexpected crash or invalid calculation and lets the program show a useful recovery message.',
    quizQuestion: 'What is the purpose of a finally block in Python?',
    quizOptions: ['Run cleanup code whether an exception happened or not', 'Repeat the try block', 'Ignore every error silently'],
    quizAnswer: 0,
    quizExplanation: 'finally runs after the try/except flow and is useful for cleanup.',
    exercise: 'Read or set a number, divide 10 by it, and handle a zero value with a friendly message.',
    hint: 'Wrap the risky division in try/except and catch ZeroDivisionError.',
  },
};

function getGuideKey(id: string): string {
  if (id.startsWith('c-') && id.endsWith('oop')) return 'structs';
  if (id.endsWith('vars') || id.endsWith('variables')) return 'variables';
  if (id.endsWith('ops') || id.endsWith('operators')) return 'operators';
  if (id.endsWith('cond') || id.endsWith('conditionals')) return 'conditionals';
  if (id.endsWith('loops')) return 'loops';
  if (id.endsWith('fn') || id.endsWith('functions')) return 'functions';
  if (id.endsWith('oop')) return 'oop';
  if (id.endsWith('dsa')) return 'dsa';
  if (id.endsWith('collections')) return 'collections';
  if (id.endsWith('strings')) return 'strings';
  if (id.endsWith('exceptions')) return 'exceptions';
  return 'dsa';
}

export function getCourseLesson(topic: TopicReference, language: ProgrammingLanguage): CourseLesson {
  const guideKey = getGuideKey(topic.id);
  const guide = guides[guideKey];
  const expectedOutput = guide.expectedOutput[language];
  return {
    concept: `${topic.summary} ${guide.concept}`,
    example: topic.starterCode,
    expectedOutput: expectedOutput || 'Use the example to trace the values and compare them with your program output.',
    practiceQuestion: guide.practiceQuestion,
    practiceAnswer: guide.practiceAnswer,
    quizQuestion: guide.quizQuestion,
    quizOptions: guide.quizOptions,
    quizAnswer: guide.quizAnswer,
    quizExplanation: guide.quizExplanation,
    exercise: guide.exercise,
    hint: guide.hint,
  };
}
