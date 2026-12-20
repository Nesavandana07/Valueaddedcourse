import { Difficulty, ProgrammingLanguage } from '../types';

export interface RoadmapTopic {
  id: string;
  title: string;
  stage: string;
  level: Difficulty;
  duration: string;
  summary: string;
  starterCode: string;
  samplePrompt: string;
}

export const SUGGESTED_PROMPTS = [
  { id: 'explain', label: 'Explain this concept', mode: 'explain' as const, prompt: 'Explain this concept simply with a real-world analogy.' },
  { id: 'example', label: 'Give me an example', mode: 'example' as const, prompt: 'Give me a practical real-world code example and its output.' },
  { id: 'line_by_line', label: 'Explain this code line by line', mode: 'line_by_line' as const, prompt: 'Explain the code in my editor line by line.' },
  { id: 'practice', label: 'Give me a practice question', mode: 'practice' as const, prompt: 'Give me one fun practice question for my current topic and level.' },
  { id: 'simpler', label: "I don't understand. Explain more simply", mode: 'simpler' as const, prompt: "I don't understand yet. Please explain this even more simply with a tiny example." },
  { id: 'hint', label: 'Give me a hint', mode: 'hint' as const, prompt: 'Give me a helpful hint without revealing the full answer yet.' },
  { id: 'debug', label: 'Debug my code', mode: 'debug' as const, prompt: 'Check my current code for errors or improvements and explain why.' },
];

export const PYTHON_ROADMAP: RoadmapTopic[] = [
  {
    id: 'py-variables',
    title: 'Variables and Data Types',
    stage: 'Foundations',
    level: 'Beginner',
    duration: '15 min',
    summary: 'Store text, numbers, booleans, and inspect types with type().',
    starterCode: `# Variables and Data Types\nname = "Lumi"\nage = 20\nscore = 94.5\nis_learning = True\n\nprint("Name:", name)\nprint("Age:", age)\nprint("Score:", score)\nprint("Active:", is_learning)`,
    samplePrompt: 'Explain Python variables and data types with a simple real-world example.',
  },
  {
    id: 'py-operators',
    title: 'Operators',
    stage: 'Foundations',
    level: 'Beginner',
    duration: '15 min',
    summary: 'Arithmetic, comparison, logical, and assignment operators.',
    starterCode: `# Operators in Python\na = 15\nb = 4\nprint("Sum:", a + b)\nprint("Division:", a / b)\nprint("Floor Division:", a // b)\nprint("Remainder:", a % b)\nprint("Is a > b?", a > b)`,
    samplePrompt: 'Explain Python operators (arithmetic, comparison, logical) clearly.',
  },
  {
    id: 'py-conditionals',
    title: 'Conditional Statements',
    stage: 'Control Flow',
    level: 'Beginner',
    duration: '20 min',
    summary: 'Make smart decisions in programs using if, elif, and else.',
    starterCode: `# Conditional Statements\nmarks = 82\n\nif marks >= 90:\n    print("Grade: A+")\nelif marks >= 75:\n    print("Grade: A")\nelse:\n    print("Keep practicing!")`,
    samplePrompt: 'Explain if, elif, and else statements in Python.',
  },
  {
    id: 'py-loops',
    title: 'Loops',
    stage: 'Control Flow',
    level: 'Beginner',
    duration: '25 min',
    summary: 'Repeat tasks cleanly with for loops, range(), and while loops.',
    starterCode: `# Python Loops\nfor i in range(1, 6):\n    print("Step", i)\n\nprint("Loop finished!")`,
    samplePrompt: 'Explain Python loops (for and while) in simple language.',
  },
  {
    id: 'py-functions',
    title: 'Functions',
    stage: 'Modular Code',
    level: 'Intermediate',
    duration: '25 min',
    summary: 'Organize reusable logic with parameters, return values, and scope.',
    starterCode: `# Functions in Python\ndef greet(student):\n    return "Hello, " + student + "!"\n\nmessage = greet("Aarav")\nprint(message)`,
    samplePrompt: 'Explain Python functions, parameters, and return values.',
  },
  {
    id: 'py-collections',
    title: 'Lists, Tuples, Sets and Dictionaries',
    stage: 'Data Collections',
    level: 'Intermediate',
    duration: '30 min',
    summary: 'Choose the right Python collection for ordered, unique, or key-value data.',
    starterCode: `# Collections\nskills = ["Python", "SQL", "AI"]\npoint = (10, 20)\nunique_tags = {"code", "ai", "code"}\nprofile = {"name": "Lumi", "level": "Intermediate"}\n\nprint("Skills:", skills)\nprint("Unique tags:", sorted(unique_tags))\nprint("Name:", profile["name"])`,
    samplePrompt: 'Compare Python lists, tuples, sets, and dictionaries with examples.',
  },
  {
    id: 'py-strings',
    title: 'Strings',
    stage: 'Data Collections',
    level: 'Intermediate',
    duration: '20 min',
    summary: 'Slice, format, clean, and transform text efficiently.',
    starterCode: `# Strings in Python\ntitle = "Lumi AI Coding Mentor"\nprint(title.upper())\nprint(title.lower())\nprint("Length:", len(title))`,
    samplePrompt: 'Explain Python string slicing and useful string methods.',
  },
  {
    id: 'py-oop',
    title: 'OOP',
    stage: 'Software Design',
    level: 'Advanced',
    duration: '35 min',
    summary: 'Design classes, objects, encapsulation, and inheritance cleanly.',
    starterCode: `# Object-Oriented Programming\nclass Mentor:\n    def __init__(self, name):\n        self.name = name\n\n    def welcome(self):\n        return "Welcome from " + self.name\n\nbot = Mentor("Lumi")\nprint(bot.welcome())`,
    samplePrompt: 'Explain Object-Oriented Programming (classes and objects) in Python.',
  },
  {
    id: 'py-exceptions',
    title: 'Exception Handling',
    stage: 'Reliability',
    level: 'Advanced',
    duration: '20 min',
    summary: 'Handle unexpected runtime errors gracefully using try/except/finally.',
    starterCode: `# Exception Handling\ntry:\n    result = 10 / 0\nexcept ZeroDivisionError:\n    print("Cannot divide by zero!")\nfinally:\n    print("Safe cleanup complete.")`,
    samplePrompt: 'Explain try, except, else, and finally in Python.',
  },
  {
    id: 'py-dsa',
    title: 'Data Structures and Algorithms',
    stage: 'Interview Prep',
    level: 'Advanced',
    duration: '40 min',
    summary: 'Stacks, queues, hash maps, sorting, recursion, and Big-O thinking.',
    starterCode: `# Two-pointer palindrome check\nword = "level"\nis_pal = word == word[::-1]\nprint("Is palindrome?", is_pal)`,
    samplePrompt: 'Explain essential Data Structures and Algorithms in Python with Big-O basics.',
  },
];

const genericTopics = (lang: ProgrammingLanguage): RoadmapTopic[] => {
  const templates: Record<
    Exclude<ProgrammingLanguage, 'python'>,
    { hello: string; operators: string; condition: string; loop: string; fn: string; oop: string; dsa: string }
  > = {
    javascript: {
      hello: `const name = "Lumi";\nconst age = 20;\nconsole.log("Name:", name);\nconsole.log("Age:", age);`,
      operators: `const left = 15, right = 4;\nconsole.log("Sum:", left + right);\nconsole.log("Is greater?", left > right);`,
      condition: `const score = 82;\nif (score >= 60) {\n  console.log("Pass");\n} else {\n  console.log("Try again");\n}`,
      loop: `for (let i = 1; i <= 5; i++) {\n  console.log("Step", i);\n}`,
      fn: `function greet(student) {\n  return \`Welcome, \${student}!\`;\n}\nconsole.log(greet("Aarav"));`,
      oop: `class Mentor {\n  constructor(name) { this.name = name; }\n  welcome() { return \`Hello, \${this.name}!\`; }\n}\nconsole.log(new Mentor("Lumi").welcome());`,
      dsa: `const values = [4, 8, 12, 16];\nconst target = 12;\nconst index = values.indexOf(target);\nconsole.log("Found index:", index);`,
    },
    java: {
      hello: `public class Main {\n  public static void main(String[] args) {\n    String name = "Lumi";\n    int age = 20;\n    System.out.println("Name: " + name);\n    System.out.println("Age: " + age);\n  }\n}`,
      operators: `public class Main {\n  public static void main(String[] args) {\n    int left = 15, right = 4;\n    System.out.println("Sum: " + (left + right));\n    System.out.println("Is greater? " + (left > right));\n  }\n}`,
      condition: `public class Main {\n  public static void main(String[] args) {\n    int score = 82;\n    if (score >= 60) System.out.println("Pass");\n    else System.out.println("Try again");\n  }\n}`,
      loop: `public class Main {\n  public static void main(String[] args) {\n    for (int i = 1; i <= 5; i++) {\n      System.out.println("Step " + i);\n    }\n  }\n}`,
      fn: `public class Main {\n  static String greet(String s) { return "Welcome, " + s + "!"; }\n  public static void main(String[] args) {\n    System.out.println(greet("Aarav"));\n  }\n}`,
      oop: `class Mentor {\n  String name;\n  Mentor(String name) { this.name = name; }\n  void hi() { System.out.println("Hello, " + name + "!"); }\n  public static void main(String[] args) { new Mentor("Lumi").hi(); }\n}`,
      dsa: `public class Main {\n  public static void main(String[] args) {\n    int[] values = {4, 8, 12, 16};\n    int target = 12, index = -1;\n    for (int i = 0; i < values.length; i++) {\n      if (values[i] == target) { index = i; break; }\n    }\n    System.out.println("Found index: " + index);\n  }\n}`,
    },
    c: {
      hello: `#include <stdio.h>\nint main() {\n  char name[] = "Lumi";\n  int age = 20;\n  printf("Name: %s\\n", name);\n  printf("Age: %d\\n", age);\n  return 0;\n}`,
      operators: `#include <stdio.h>\nint main() {\n  int left = 15, right = 4;\n  printf("Sum: %d\\n", left + right);\n  printf("Is greater? %d\\n", left > right);\n  return 0;\n}`,
      condition: `#include <stdio.h>\nint main() {\n  int score = 82;\n  if (score >= 60) printf("Pass\\n");\n  else printf("Try again\\n");\n  return 0;\n}`,
      loop: `#include <stdio.h>\nint main() {\n  for (int i = 1; i <= 5; i++) {\n    printf("Step %d\\n", i);\n  }\n  return 0;\n}`,
      fn: `#include <stdio.h>\nint add(int a, int b) { return a + b; }\nint main() {\n  printf("Sum: %d\\n", add(4, 6));\n  return 0;\n}`,
      oop: `#include <stdio.h>\nstruct Student { char name[20]; int score; };\nint main() {\n  struct Student student = {"Aarav", 95};\n  printf("%s: %d\\n", student.name, student.score);\n  return 0;\n}`,
      dsa: `#include <stdio.h>\nint main() {\n  int values[] = {4, 8, 12, 16}, target = 12, index = -1;\n  for (int i = 0; i < 4; i++) {\n    if (values[i] == target) { index = i; break; }\n  }\n  printf("Found index: %d\\n", index);\n  return 0;\n}`,
    },
    cpp: {
      hello: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() {\n  string name = "Lumi";\n  int age = 20;\n  cout << "Name: " << name << endl;\n  cout << "Age: " << age << endl;\n  return 0;\n}`,
      operators: `#include <iostream>\nusing namespace std;\nint main() {\n  int left = 15, right = 4;\n  cout << "Sum: " << left + right << endl;\n  cout << boolalpha << "Is greater? " << (left > right) << endl;\n  return 0;\n}`,
      condition: `#include <iostream>\nusing namespace std;\nint main() {\n  int score = 82;\n  if (score >= 60) cout << "Pass" << endl;\n  else cout << "Try again" << endl;\n}`,
      loop: `#include <iostream>\nusing namespace std;\nint main() {\n  for (int i = 1; i <= 5; i++) {\n    cout << "Step " << i << endl;\n  }\n  return 0;\n}`,
      fn: `#include <iostream>\nusing namespace std;\nint add(int a, int b) { return a + b; }\nint main() {\n  cout << "Sum: " << add(4, 6) << endl;\n  return 0;\n}`,
      oop: `#include <iostream>\n#include <string>\nusing namespace std;\nclass Mentor {\npublic:\n  string name = "Lumi";\n  void hi() { cout << "Hello, " << name << "!" << endl; }\n};\nint main() { Mentor m; m.hi(); }`,
      dsa: `#include <iostream>\nusing namespace std;\nint main() {\n  int values[] = {4, 8, 12, 16}, target = 12, index = -1;\n  for (int i = 0; i < 4; i++) {\n    if (values[i] == target) { index = i; break; }\n  }\n  cout << "Found index: " << index << endl;\n}`,
    },
  };

  const t = templates[lang as Exclude<ProgrammingLanguage, 'python'>];
  const label = lang === 'cpp' ? 'C++' : lang.charAt(0).toUpperCase() + lang.slice(1);

  return [
    { id: `${lang}-vars`, title: 'Variables and Data Types', stage: 'Foundations', level: 'Beginner', duration: '15 min', summary: `Core primitive types, constants, and output in ${label}.`, starterCode: t.hello, samplePrompt: `Explain variables and data types in ${label}.` },
    { id: `${lang}-ops`, title: 'Operators & Expressions', stage: 'Foundations', level: 'Beginner', duration: '15 min', summary: `Arithmetic, relational, and logical expressions in ${label}.`, starterCode: t.operators, samplePrompt: `Explain operators in ${label} with examples.` },
    { id: `${lang}-cond`, title: 'Conditional Statements', stage: 'Control Flow', level: 'Beginner', duration: '20 min', summary: `Branching logic using if/else and switch in ${label}.`, starterCode: t.condition, samplePrompt: `Explain conditional statements in ${label}.` },
    { id: `${lang}-loops`, title: 'Loops', stage: 'Control Flow', level: 'Beginner', duration: '20 min', summary: `Iterative control with for and while loops in ${label}.`, starterCode: t.loop, samplePrompt: `Explain loops in ${label} clearly.` },
    { id: `${lang}-fn`, title: 'Functions & Modularity', stage: 'Modular Code', level: 'Intermediate', duration: '25 min', summary: `Reusable functions, parameters, and return types in ${label}.`, starterCode: t.fn, samplePrompt: `Explain functions in ${label}.` },
    { id: `${lang}-oop`, title: lang === 'c' ? 'Structs & Pointers' : 'OOP & Classes', stage: 'Software Design', level: 'Intermediate', duration: '30 min', summary: lang === 'c' ? 'Group related fields and work with memory safely.' : `Encapsulation, constructors, and methods in ${label}.`, starterCode: t.oop, samplePrompt: lang === 'c' ? 'Explain structs and pointers in C.' : `Explain OOP concepts in ${label}.` },
    { id: `${lang}-dsa`, title: 'Data Structures and Algorithms', stage: 'Interview Prep', level: 'Advanced', duration: '35 min', summary: `Arrays, hash maps, sorting, and complexity in ${label}.`, starterCode: t.dsa, samplePrompt: `Give me an interview-ready DSA roadmap in ${label}.` },
  ];
};

export const ROADMAPS_BY_LANGUAGE: Record<ProgrammingLanguage, RoadmapTopic[]> = {
  python: PYTHON_ROADMAP,
  javascript: genericTopics('javascript'),
  java: genericTopics('java'),
  c: genericTopics('c'),
  cpp: genericTopics('cpp'),
};
