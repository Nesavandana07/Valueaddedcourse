import { InterviewModuleId } from '../types';

export interface InterviewModuleMeta {
  id: InterviewModuleId;
  title: string;
  shortTitle: string;
  description: string;
  duration: string;
  difficulty: string;
  skills: string[];
  accent: string;
  iconBg: string;
  instructions: string[];
}

export const INTERVIEW_MODULES: InterviewModuleMeta[] = [
  {
    id: 'resume',
    title: 'Resume Screening & ATS Analysis',
    shortTitle: 'Resume & ATS',
    description: 'Scan your resume against target roles, audit keywords, formatting, and get AI-rewritten impact bullets.',
    duration: '5 min',
    difficulty: 'Essential',
    skills: ['ATS Parsing', 'Keyword Match', 'Impact Metrics'],
    accent: 'from-violet-600 to-indigo-600',
    iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
    instructions: [
      'Select your target engineering role (Frontend, Full Stack, Backend, or Data/ML).',
      'Paste your resume text or upload a .txt/.md file, or load a sample resume to explore.',
      'Click Analyze Resume to generate an ATS compatibility scorecard and rewrite tips.',
    ],
  },
  {
    id: 'aptitude',
    title: 'Aptitude & Online Assessment',
    shortTitle: 'Aptitude Test',
    description: 'Timed assessment covering quantitative reasoning, logic puzzles, data interpretation, and verbal clarity.',
    duration: '12 min',
    difficulty: 'Timed',
    skills: ['Quantitative', 'Logical', 'Verbal'],
    accent: 'from-blue-600 to-violet-600',
    iconBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
    instructions: [
      'Answer 8 curated placement questions before the countdown timer reaches zero.',
      'Use the question palette to jump between items or flag questions for review.',
      'Submit anytime to unlock step-by-step solutions and category accuracy charts.',
    ],
  },
  {
    id: 'gd',
    title: 'Group Discussion Arena',
    shortTitle: 'Group Discussion',
    description: 'Debate live topics with 3 AI peers (Aarav, Maya, Rohan) while Lumi tracks clarity, etiquette, and balance.',
    duration: '10 min',
    difficulty: 'Interactive',
    skills: ['Collaboration', 'Persuasion', 'Listening'],
    accent: 'from-purple-600 to-fuchsia-600',
    iconBg: 'bg-purple-500/15 text-purple-600 dark:text-purple-300',
    instructions: [
      'Pick a trending tech or workplace discussion topic.',
      'Read peer viewpoints and contribute structured, respectful arguments.',
      'End the GD to see your Participation, Leadership, Listening, and Clarity report.',
    ],
  },
  {
    id: 'technical',
    title: 'Technical Interview Drill',
    shortTitle: 'Technical Round',
    description: 'Master DSA, System Design, OOP, DBMS, and API architecture with keyword checks and ideal answers.',
    duration: '20 min',
    difficulty: 'Advanced',
    skills: ['DSA', 'System Design', 'CS Fundamentals'],
    accent: 'from-indigo-600 to-blue-600',
    iconBg: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300',
    instructions: [
      'Filter by topic or practice a complete mixed engineering round.',
      'Draft your answer and use optional hints from Lumi if you get stuck.',
      'Evaluate your response for technical depth or launch live in the AI Interview Room.',
    ],
  },
  {
    id: 'behavioral',
    title: 'Managerial & Behavioral Interview',
    shortTitle: 'Behavioral (STAR)',
    description: 'Structure compelling leadership and conflict stories using guided Situation, Task, Action, and Result fields.',
    duration: '15 min',
    difficulty: 'Strategic',
    skills: ['Ownership', 'STAR Method', 'Conflict'],
    accent: 'from-violet-600 to-purple-500',
    iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
    instructions: [
      'Choose a leadership, deadline pressure, or disagreement scenario.',
      'Fill in each STAR block separately — watch the completeness meter climb.',
      'Generate your AI evaluation covering specificity, metrics, and ownership.',
    ],
  },
  {
    id: 'hr',
    title: 'HR & Culture Fit Interview',
    shortTitle: 'HR Round',
    description: 'Nail self-introductions, career vision, strengths/weaknesses, and compensation conversations with tone analysis.',
    duration: '10 min',
    difficulty: 'Foundational',
    skills: ['Confidence', 'Culture Fit', 'Tone'],
    accent: 'from-sky-500 to-indigo-600',
    iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
    instructions: [
      'Select an HR prompt and craft a natural 60–90 second response.',
      'Lumi automatically flags filler words, tone warmth, and clarity.',
      'Compare with the polished benchmark script and review your final HR report.',
    ],
  },
];

export const RESUME_ROLES: Record<string, { label: string; keywords: string[] }> = {
  fullstack: {
    label: 'Full Stack Engineer',
    keywords: ['react', 'typescript', 'node', 'rest', 'sql', 'docker', 'git', 'testing', 'api', 'cloud', 'performance', 'ci/cd'],
  },
  frontend: {
    label: 'Frontend Engineer',
    keywords: ['react', 'typescript', 'javascript', 'css', 'tailwind', 'accessibility', 'performance', 'vite', 'redux', 'testing', 'responsive', 'web vitals'],
  },
  backend: {
    label: 'Backend / SDE',
    keywords: ['java', 'python', 'microservices', 'sql', 'redis', 'kafka', 'docker', 'kubernetes', 'rest', 'grpc', 'latency', 'scalability'],
  },
  data: {
    label: 'Data / ML Engineer',
    keywords: ['python', 'sql', 'pytorch', 'pandas', 'etl', 'airflow', 'feature engineering', 'statistics', 'llm', 'deployment', 'evaluation', 'spark'],
  },
};

export const SAMPLE_RESUME = `Aarav Sharma — Full Stack Software Engineer
Email: aarav.sharma@example.com | GitHub: github.com/aaravdev | LinkedIn: linkedin.com/in/aaravsharma

SUMMARY
Product-focused Software Engineer with 2+ years building scalable web applications using React, TypeScript, Node.js, and SQL databases. Passionate about clean architecture, web performance, and AI developer tools.

EXPERIENCE
Software Engineer Intern — CloudNova Labs (2025 – Present)
• Built a real-time analytics dashboard in React & TypeScript serving 18,000+ monthly active users, improving page performance by 42%.
• Designed REST API endpoints in Node.js with PostgreSQL indexing, cutting p95 query latency from 480ms to 110ms.
• Containerized microservices with Docker and automated Git CI/CD pipelines, reducing deployment time by 60%.

PROJECTS
Lumi AI Study Planner
• Developed an AI-assisted spaced repetition platform using Python, React, and REST APIs.
• Added unit testing and responsive mobile UI achieving 94 Lighthouse score.

EDUCATION
B.Tech in Computer Science — GPA 8.9/10 (2022 – 2026)

SKILLS
React, TypeScript, JavaScript, Python, Node.js, SQL, PostgreSQL, Docker, Git, REST APIs`;

export interface AptitudeQuestion {
  id: string;
  category: 'Quantitative' | 'Logical' | 'Verbal' | 'Data Interpretation' | 'Technical MCQ';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  {
    id: 'q1',
    category: 'Quantitative',
    question: 'A server handles 240 requests in 15 seconds. At the same rate, how many requests will it handle in 2 minutes?',
    options: ['1,440', '1,800', '1,920', '2,160'],
    correctIndex: 2,
    explanation: 'Rate = 240 / 15 = 16 req/sec. In 120 seconds: 16 × 120 = 1,920 requests.',
  },
  {
    id: 'q2',
    category: 'Logical',
    question: 'Find the next number in the series: 3, 7, 15, 31, 63, ?',
    options: ['95', '126', '127', '129'],
    correctIndex: 2,
    explanation: 'Each term follows 2n + 1: 63 × 2 + 1 = 127.',
  },
  {
    id: 'q3',
    category: 'Quantitative',
    question: 'If a laptop price increases by 20% and then decreases by 20%, what is the net percentage change?',
    options: ['0% change', '4% decrease', '4% increase', '2% decrease'],
    correctIndex: 1,
    explanation: '100 → 120 → 120 × 0.8 = 96. Net change is a 4% decrease.',
  },
  {
    id: 'q4',
    category: 'Verbal',
    question: 'Choose the best replacement: "Neither the backend engineers nor the lead architect ___ approved the schema."',
    options: ['have', 'has', 'are', 'were'],
    correctIndex: 1,
    explanation: 'With "neither…nor", the verb agrees with the nearest subject ("lead architect" → singular "has").',
  },
  {
    id: 'q5',
    category: 'Logical',
    question: 'All microservices use JSON. Some JSON payloads are encrypted. Which conclusion must be true?',
    options: [
      'All microservices are encrypted',
      'Some microservices may use encrypted payloads',
      'No JSON payload is encrypted',
      'Every encrypted file is a microservice',
    ],
    correctIndex: 1,
    explanation: 'Since "some JSON" overlaps with "encrypted", overlap with microservices is possible (not guaranteed).',
  },
  {
    id: 'q6',
    category: 'Data Interpretation',
    question: 'Team A shipped 45 PRs (60% frontend), Team B shipped 50 PRs (40% frontend). Total frontend PRs?',
    options: ['42', '45', '47', '51'],
    correctIndex: 2,
    explanation: 'Team A: 0.6 × 45 = 27. Team B: 0.4 × 50 = 20. Total = 47 frontend PRs.',
  },
  {
    id: 'q7',
    category: 'Quantitative',
    question: 'Working alone, Dev completes a sprint task in 6 hours and Priya in 12 hours. Together, how long?',
    options: ['3 hours', '4 hours', '4.5 hours', '5 hours'],
    correctIndex: 1,
    explanation: 'Combined rate = 1/6 + 1/12 = 3/12 = 1/4 task/hour → 4 hours.',
  },
  {
    id: 'q8',
    category: 'Verbal',
    question: 'Select the word closest in meaning to "pragmatic":',
    options: ['Idealistic', 'Practical', 'Ambiguous', 'Hesitant'],
    correctIndex: 1,
    explanation: 'Pragmatic means dealing with problems sensibly and practically based on real conditions.',
  },
  {
    id: 'q9',
    category: 'Technical MCQ',
    question: 'What is the average time complexity of searching for a key in a well-sized hash table?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 0,
    explanation: 'With a good hash function and low load factor, hash table lookup takes constant O(1) average time.',
  },
  {
    id: 'q10',
    category: 'Technical MCQ',
    question: 'Which HTTP status code indicates a resource was successfully created on the server?',
    options: ['200 OK', '201 Created', '204 No Content', '302 Found'],
    correctIndex: 1,
    explanation: '201 Created indicates that a request succeeded and resulted in one or more new resources being created.',
  },
  {
    id: 'q11',
    category: 'Technical MCQ',
    question: 'In Python, which keyword is used to call a method from a parent (super) class?',
    options: ['this()', 'parent()', 'super()', 'base()'],
    correctIndex: 2,
    explanation: '`super()` returns a proxy object to delegate method calls to a parent or sibling class in the MRO.',
  },
  {
    id: 'q12',
    category: 'Technical MCQ',
    question: 'Which scheduling algorithm can cause starvation for long-running processes?',
    options: ['Round Robin', 'FIFO', 'Shortest Job First (SJF)', 'Multilevel Queue with Aging'],
    correctIndex: 2,
    explanation: 'In SJF, continuous arrival of shorter jobs can indefinitely delay longer jobs (starvation).',
  },
];

export const GD_TOPICS = [
  {
    id: 'ai-jobs',
    title: 'Will AI Assistants Replace Junior Developers?',
    context: 'Debate productivity gains vs. entry-level mentorship, code review judgment, and evolving engineering skills.',
    peers: [
      { name: 'Maya', role: 'Optimist', message: 'AI speeds up boilerplate hugely! Junior devs can focus earlier on architecture, product impact, and testing.' },
      { name: 'Rohan', role: 'Realist', message: 'True, yet if juniors skip debugging fundamentals, who becomes a reliable senior engineer five years from now?' },
      { name: 'Aarav', role: 'Synthesizer', message: 'Maybe companies should shift onboarding toward system literacy and AI code auditing rather than syntax drills.' },
    ],
  },
  {
    id: 'remote-work',
    title: 'Hybrid vs. Fully Remote Engineering Teams',
    context: 'Weigh deep focus, global hiring access, onboarding friction, and team culture.',
    peers: [
      { name: 'Maya', role: 'Remote Advocate', message: 'Remote work removes commutes and lets startups hire top talent globally without geographical barriers.' },
      { name: 'Rohan', role: 'Hybrid Supporter', message: 'Early-career engineers absorb context so much faster through whiteboarding and spontaneous desk chats.' },
      { name: 'Aarav', role: 'Balanced View', message: 'Async documentation fixes most remote gaps, while quarterly offsites rebuild trust and creative momentum.' },
    ],
  },
  {
    id: 'open-source',
    title: 'Should AI Models Be Open-Weight by Default?',
    context: 'Explore innovation velocity, auditability, security risks, and commercial incentives.',
    peers: [
      { name: 'Maya', role: 'Openness Lead', message: 'Open weights let universities audit bias and prevent capability monopolies across just a few corporations.' },
      { name: 'Rohan', role: 'Safety Focused', message: 'Once powerful weights leak, you cannot patch misuse as easily as behind a monitored API boundary.' },
      { name: 'Aarav', role: 'Policy Bridge', message: 'Tiered release evaluations could let researchers inspect models early while safeguarding high-risk thresholds.' },
    ],
  },
];

export interface TechnicalPrompt {
  id: string;
  topic:
    | 'Python'
    | 'Java'
    | 'DSA'
    | 'OOP'
    | 'DBMS'
    | 'Operating Systems'
    | 'Computer Networks'
    | 'Projects'
    | 'Coding Challenge';
  mentorTopic: string;
  language: 'python' | 'java' | 'cpp' | 'c' | 'javascript';
  question: string;
  hint: string;
  keywords: string[];
  idealAnswer: string;
  followUpQuestion: string;
  codeExample: string;
}

export const TECHNICAL_PROMPTS: TechnicalPrompt[] = [
  {
    id: 'tech-py-inh',
    topic: 'Python',
    mentorTopic: 'OOP',
    language: 'python',
    question: 'Explain inheritance in Python, how `super()` works, and what Method Resolution Order (MRO) solves.',
    hint: 'Mention single vs multiple inheritance, reusing parent __init__, and C3 linearization.',
    keywords: ['super', 'parent', 'child', 'mro', 'override', 'reuse', 'multiple', 'class', 'init'],
    idealAnswer:
      'Inheritance lets a subclass reuse and extend attributes/methods of a parent class. `super()` delegates calls to the next class in the Method Resolution Order (MRO), which Python computes using C3 linearization to resolve diamond/multiple inheritance consistently.',
    followUpQuestion: 'What problem occurs if two parent classes define the same method name, and how can you inspect Python’s MRO?',
    codeExample: `class Animal:\n    def __init__(self, name):\n        self.name = name\n\n    def speak(self):\n        return f"{self.name} makes a sound"\n\nclass Dog(Animal):\n    def __init__(self, name, breed):\n        super().__init__(name)\n        self.breed = breed\n\n    def speak(self):\n        return f"{self.name} barks!"\n\nprint(Dog("Lumi", "Husky").speak())\nprint(Dog.__mro__)`,
  },
  {
    id: 'tech-java',
    topic: 'Java',
    mentorTopic: 'OOP',
    language: 'java',
    question: 'Compare an abstract class vs. an interface in Java. When would you choose one over the other?',
    hint: 'Think about state (fields), constructors, multiple inheritance of type, and default methods.',
    keywords: ['abstract', 'interface', 'multiple', 'constructor', 'state', 'default', 'extends', 'implements'],
    idealAnswer:
      'An abstract class shares state, constructors, and partial implementation across closely related classes (single inheritance via `extends`). An interface defines a behavioral contract supporting multiple inheritance of type (`implements`), with default/static methods since Java 8.',
    followUpQuestion: 'Can an abstract class implement an interface in Java without implementing all of its methods?',
    codeExample: `interface Flyable {\n    void fly();\n}\n\nabstract class Bird {\n    String name;\n    Bird(String name) { this.name = name; }\n}\n\nclass Eagle extends Bird implements Flyable {\n    Eagle(String name) { super(name); }\n    public void fly() { System.out.println(name + " soars!"); }\n}`,
  },
  {
    id: 'tech-1',
    topic: 'DSA',
    mentorTopic: 'Hash Maps',
    language: 'python',
    question: 'Explain the difference between Hash Map collision handling via chaining vs. open addressing.',
    hint: 'Think about memory layout, cache locality, and what happens under high load factors.',
    keywords: ['bucket', 'linked list', 'probing', 'load factor', 'cache', 'resize', 'o(1)', 'collision'],
    idealAnswer:
      'Separate chaining stores a linked list or tree at each bucket, tolerating high load factors gracefully with extra pointer allocations. Open addressing keeps all entries inside one flat array using linear/quadratic probing or double hashing, yielding superior CPU cache locality but degrading sharply past ~0.7 load factor, requiring resizing and tombstone markers on deletes.',
    followUpQuestion: 'Why does deleting a key in linear probing require a tombstone marker instead of simply clearing the slot?',
    codeExample: `# Python dict uses open addressing under the hood\nseen = {}\nnums = [2, 7, 11, 15]\ntarget = 9\nfor i, n in enumerate(nums):\n    if target - n in seen:\n        print([seen[target - n], i])\n    seen[n] = i`,
  },
  {
    id: 'tech-5',
    topic: 'OOP',
    mentorTopic: 'OOP',
    language: 'python',
    question: 'Why do senior engineers favor composition over inheritance?',
    hint: 'Think about tight coupling, fragile base class problems, and runtime flexibility.',
    keywords: ['coupling', 'flexible', 'interface', 'reuse', 'fragile', 'dependency', 'test', 'behavior'],
    idealAnswer:
      'Deep inheritance hierarchies create tight coupling and the fragile base class problem where parent changes break subclasses unexpectedly. Composition assembles small, single-responsibility interfaces via dependency injection, allowing behavior swaps at runtime and cleaner unit testing.',
    followUpQuestion: 'Give a concrete example where inheritance genuinely makes more sense than composition.',
    codeExample: `class Engine:\n    def start(self): return "Engine started"\n\nclass Car:\n    def __init__(self, engine):\n        self.engine = engine  # Composition\n    def drive(self): return self.engine.start() + " -> Driving!"\n\nprint(Car(Engine()).drive())`,
  },
  {
    id: 'tech-3',
    topic: 'DBMS',
    mentorTopic: 'SQL & Indexing',
    language: 'python',
    question: 'What are ACID properties in relational databases and why is Isolation nuanced?',
    hint: 'Name all four letters and mention phantom reads or isolation levels like Read Committed vs Serializable.',
    keywords: ['atomicity', 'consistency', 'isolation', 'durability', 'transaction', 'dirty read', 'serializable', 'wal'],
    idealAnswer:
      'Atomicity guarantees all-or-nothing transactions, Consistency enforces schema/business invariants, Isolation prevents concurrent transactions from corrupting each other, and Durability persists committed writes (e.g., via Write-Ahead Logs). Isolation involves performance tradeoffs across Read Uncommitted, Read Committed, Repeatable Read, and Serializable.',
    followUpQuestion: 'Which isolation anomaly can still occur under Read Committed, and how do databases fix it?',
    codeExample: `-- Example transaction pattern\nBEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1;\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\nCOMMIT;`,
  },
  {
    id: 'tech-os',
    topic: 'Operating Systems',
    mentorTopic: 'Processes & Threads',
    language: 'cpp',
    question: 'Explain the difference between a process and a thread, and name the four Coffman conditions for deadlock.',
    hint: 'Compare memory isolation, context switching cost, and mutual exclusion/hold-and-wait/no-preemption/circular wait.',
    keywords: ['memory', 'address space', 'context switch', 'deadlock', 'mutual exclusion', 'circular', 'hold and wait', 'preemption'],
    idealAnswer:
      'Processes have isolated virtual address spaces, making them safer but heavier to context-switch. Threads share the same heap and resources within a process, enabling fast communication but requiring synchronization. Deadlocks require Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
    followUpQuestion: 'If you could break just one deadlock condition in production code, which one is easiest to enforce?',
    codeExample: `// Lock ordering prevents Circular Wait\n// Always acquire mutex A before mutex B in every thread.`,
  },
  {
    id: 'tech-cn',
    topic: 'Computer Networks',
    mentorTopic: 'HTTP & TCP',
    language: 'javascript',
    question: 'Walk through what happens from the moment you type a URL into a browser until the page renders.',
    hint: 'Cover DNS lookup, TCP 3-way handshake, TLS handshake, HTTP request/response, and DOM rendering.',
    keywords: ['dns', 'tcp', 'handshake', 'tls', 'http', 'response', 'dom', 'cache', 'syn'],
    idealAnswer:
      'The browser checks caches, resolves the hostname via DNS to an IP, opens a TCP connection (SYN, SYN-ACK, ACK), negotiates TLS encryption for HTTPS, sends an HTTP request, receives the response, and parses HTML/CSS/JS to build the DOM, CSSOM, and render tree.',
    followUpQuestion: 'Why does HTTP/3 switch from TCP to QUIC (UDP) for faster page loads?',
    codeExample: `// Checking response timing in JS\nconst t0 = performance.now();\nawait fetch('/api/health');\nconsole.log('RTT ms:', Math.round(performance.now() - t0));`,
  },
  {
    id: 'tech-proj',
    topic: 'Projects',
    mentorTopic: 'Architecture',
    language: 'python',
    question: 'Pick your strongest technical project: what architectural decision are you most proud of, and what bottleneck did you solve?',
    hint: 'Describe the constraint, alternatives considered, why you chose your design, and a measurable outcome.',
    keywords: ['architecture', 'tradeoff', 'bottleneck', 'latency', 'users', 'scale', 'metric', 'testing'],
    idealAnswer:
      'A strong answer names the exact problem constraint, compares two architectural options, explains the tradeoff chosen, quantifies the impact (e.g., latency reduced, reliability raised), and mentions what you would improve next.',
    followUpQuestion: 'If traffic suddenly grew 10x tomorrow, which component of your project would break first?',
    codeExample: `# Tip: Measure before optimizing\nimport time\nstart = time.perf_counter()\n# run target function\nelapsed_ms = (time.perf_counter() - start) * 1000\nprint(f"Took {elapsed_ms:.2f} ms")`,
  },
  {
    id: 'tech-code',
    topic: 'Coding Challenge',
    mentorTopic: 'Arrays & Hashing',
    language: 'python',
    question: 'Describe how you would write a function that returns True if a list contains duplicates, and analyze both time & space complexity.',
    hint: 'Compare sorting vs. using a hash set.',
    keywords: ['set', 'o(n)', 'sort', 'o(n log n)', 'space', 'hash', 'duplicate', 'early exit'],
    idealAnswer:
      'Iterate once using a `set` to track seen items; return True immediately on collision. Time is O(n) and extra space is O(n). Alternatively, sort in-place and scan adjacent elements for O(n log n) time and O(1) extra space.',
    followUpQuestion: 'How would your solution change if the input were a huge stream that does not fit in memory?',
    codeExample: `def has_duplicate(nums):\n    seen = set()\n    for n in nums:\n        if n in seen:\n            return True\n        seen.add(n)\n    return False\n\nprint(has_duplicate([1, 2, 3, 2]))  # True`,
  },
];

export const BEHAVIORAL_PROMPTS = [
  {
    id: 'beh-1',
    title: 'Handling a Tight Deadline',
    prompt: 'Tell me about a time you faced an aggressive deadline with incomplete requirements. How did you deliver?',
    competency: 'Ownership & Prioritization',
  },
  {
    id: 'beh-2',
    title: 'Resolving Team Conflict',
    prompt: 'Describe a technical disagreement with a teammate or stakeholder and how you reached consensus.',
    competency: 'Collaboration & Empathy',
  },
  {
    id: 'beh-3',
    title: 'Recovering from a Mistake',
    prompt: 'Share a bug, outage, or decision you got wrong. What did you own and change afterward?',
    competency: 'Accountability & Growth',
  },
  {
    id: 'beh-4',
    title: 'Leading Without Authority',
    prompt: 'Give an example of improving a process or unblocking a project even though it was not officially your job.',
    competency: 'Leadership Initiative',
  },
  {
    id: 'beh-5',
    title: 'High-Stakes Decision Making',
    prompt: 'Describe a tough decision you made with limited data. How did you evaluate options and measure the outcome?',
    competency: 'Decision Making & Problem Solving',
  },
];

export const HR_PROMPTS = [
  {
    id: 'hr-1',
    question: 'Tell me about yourself and why software engineering excites you.',
    targetKeywords: ['built', 'project', 'impact', 'learning', 'team', 'goal', 'experience'],
    sample:
      'I am a final-year CS student specializing in full-stack engineering and AI developer tools. Last summer I built a React and Node analytics dashboard serving 18,000 monthly users and cut API latency by 42%. I love turning messy problems into clean, intuitive software and am excited to contribute to a product-driven engineering team.',
  },
  {
    id: 'hr-2',
    question: 'Why should we hire you for this role?',
    targetKeywords: ['value', 'build', 'learn', 'team', 'impact', 'ownership', 'skill'],
    sample:
      'I combine strong CS fundamentals with practical product execution—shipping end-to-end features quickly while caring about reliability, clean code, and user feedback. I ramp up fast on new stacks and collaborate openly across teams.',
  },
  {
    id: 'hr-3',
    question: 'Why do you want to join our company?',
    targetKeywords: ['mission', 'product', 'users', 'impact', 'culture', 'learn', 'team'],
    sample:
      'Your mission to build thoughtful, reliable AI tools closely matches the kind of software I enjoy engineering. I’m excited by your focus on real user outcomes, rapid iteration, and strong engineering mentorship.',
  },
  {
    id: 'hr-4',
    question: 'What are your greatest strengths and one weakness you are actively improving?',
    targetKeywords: ['strength', 'improve', 'feedback', 'practice', 'now', 'result', 'progress'],
    sample:
      'My biggest strength is breaking ambiguous technical problems into clear, testable steps. One weakness I’ve been improving is sharing drafts earlier rather than over-polishing solo—I now post small RFCs early, which cut rework significantly.',
  },
  {
    id: 'hr-5',
    question: 'What are your short-term and long-term career goals?',
    targetKeywords: ['grow', 'scale', 'ownership', 'mentor', 'product', 'impact', 'learn'],
    sample:
      'In the short term, I want to become a dependable engineer owning features end to end and mastering production systems. Over three to five years, I aim to grow into a technical lead who shapes architecture and mentors newer engineers.',
  },
  {
    id: 'hr-6',
    question: 'How do you approach relocation flexibility and salary expectations?',
    targetKeywords: ['research', 'market', 'range', 'flexible', 'relocate', 'total', 'growth'],
    sample:
      'I am open to discussing relocation or hybrid arrangements depending on team needs. For compensation, based on market research and the scope of this role, I am looking for a competitive package within your engineering band and value long-term growth and fit.',
  },
];

export interface LiveInterviewQuestion {
  id: string;
  track: 'Technical' | 'Behavioral' | 'HR';
  topic: string;
  language?: 'python' | 'java' | 'cpp' | 'c' | 'javascript';
  question: string;
  keywords: string[];
  tip: string;
  followUp: string;
  codeExample?: string;
}

export const LIVE_ROOM_QUESTIONS: LiveInterviewQuestion[] = [
  {
    id: 'lr-1',
    track: 'HR',
    topic: 'Introduction',
    question: 'Welcome! I’m Lumi, your AI interviewer today. To kick things off, tell me about yourself and one project you’re most proud of.',
    keywords: ['built', 'users', 'impact', 'stack', 'team', 'result', 'learned', 'performance'],
    tip: 'Use Present → Past → Future in under 90 seconds with one measurable metric.',
    followUp: 'What was the single hardest bug or design tradeoff you hit during that project?',
  },
  {
    id: 'lr-py-inh',
    track: 'Technical',
    topic: 'Python Inheritance',
    language: 'python',
    question: 'How does inheritance work in Python, and why is `super()` important when overriding `__init__`?',
    keywords: ['super', 'parent', 'child', 'class', 'mro', 'override', 'reuse', 'init'],
    tip: 'Explain parent/child class reuse, calling `super().__init__()`, and multiple inheritance/MRO.',
    followUp: 'How would you decide between using inheritance vs. composition for a Vehicle and Engine class?',
    codeExample: `class Animal:\n    def __init__(self, name):\n        self.name = name\n    def speak(self):\n        return f"{self.name} makes a sound"\n\nclass Dog(Animal):\n    def __init__(self, name, breed):\n        super().__init__(name)\n        self.breed = breed\n    def speak(self):\n        return f"{self.name} barks!"\n\nprint(Dog("Lumi", "Husky").speak())`,
  },
  {
    id: 'lr-2',
    track: 'Technical',
    topic: 'API Performance',
    language: 'python',
    question: 'Suppose our dashboard API takes 3 seconds to load. How would you diagnose and optimize it end to end?',
    keywords: ['index', 'cache', 'redis', 'query', 'latency', 'profile', 'pagination', 'cdn', 'n+1'],
    tip: 'Measure first (APM/tracing), check DB queries & indexes, add caching, and optimize payloads.',
    followUp: 'How would you ensure your Redis cache never serves stale user data after an update?',
    codeExample: `# Simple in-memory cache illustration\ncache = {}\ndef get_user_stats(user_id):\n    if user_id in cache:\n        return cache[user_id]\n    data = {"score": 92}  # imagine slow DB query\n    cache[user_id] = data\n    return data`,
  },
  {
    id: 'lr-3',
    track: 'Behavioral',
    topic: 'Team Conflict',
    question: 'Tell me about a time you disagreed with a teammate about a technical approach. How did you resolve it?',
    keywords: ['situation', 'listened', 'data', 'tradeoff', 'prototype', 'agreed', 'outcome', 'team'],
    tip: 'Keep it blame-free, emphasize objective tradeoffs and shared team outcomes.',
    followUp: 'Looking back, is there anything you would do earlier to align the team faster?',
  },
  {
    id: 'lr-4',
    track: 'Technical',
    topic: 'SQL vs NoSQL',
    language: 'python',
    question: 'Explain how you decide between a SQL relational database and a NoSQL document store for a new product.',
    keywords: ['acid', 'schema', 'joins', 'scale', 'transactions', 'consistency', 'flexibility', 'query'],
    tip: 'Highlight structured relations/transactions (SQL) vs. flexible schema/horizontal write scale (NoSQL).',
    followUp: 'How do database indexes speed up reads, and what cost do they add to writes?',
    codeExample: `-- Index speeds up lookups on email\nCREATE INDEX idx_users_email ON users(email);\nSELECT id, name FROM users WHERE email = 'lumi@example.com';`,
  },
  {
    id: 'lr-5',
    track: 'HR',
    topic: 'Company Fit',
    question: 'Why are you excited to join a fast-moving AI product team, and what questions do you have for us?',
    keywords: ['mission', 'users', 'ship', 'feedback', 'learn', 'culture', 'impact', 'roadmap'],
    tip: 'Tie your excitement to specific engineering challenges and close with thoughtful questions.',
    followUp: 'How do you handle shifting priorities when product requirements evolve mid-sprint?',
  },
];
