// MOCK CURRICULUM: [module title, [topic titles]] per subject, in order.
// Topic ids are generated from the titles (see lib/curriculum.js).
// Phase 5 replaces this with the "modules" and "topics" tables.
export const rawCurriculum = {
  'compiler-design': [
    ['Introduction to Compilers', ['Phases of a Compiler', 'Compiler Construction Tools', 'Bootstrapping']],
    ['Lexical Analysis', ['Role of the Lexical Analyzer', 'Regular Expressions and Finite Automata', 'The Lex Tool']],
    ['Syntax Analysis', ['Context-Free Grammars', 'Top-Down Parsing', 'LL(1) Parsing', 'Bottom-Up Parsing']],
    ['Semantic Analysis and Intermediate Code', ['Syntax-Directed Translation', 'Three-Address Code', 'Type Checking']],
    ['Optimization and Code Generation', ['Basic Blocks and Flow Graphs', 'Code Optimization', 'Code Generation']],
  ],
  'machine-learning': [
    ['Introduction to Machine Learning', ['What is Machine Learning?', 'Types of Learning', 'Training, Validation and Test Sets']],
    ['Regression', ['Linear Regression', 'Gradient Descent', 'Logistic Regression']],
    ['Classification', ['Decision Trees', 'k-Nearest Neighbours', 'Support Vector Machines', 'Naive Bayes']],
    ['Model Evaluation', ['Overfitting and Underfitting', 'Bias-Variance Tradeoff', 'Confusion Matrix and Metrics', 'Cross-Validation']],
    ['Unsupervised Learning', ['k-Means Clustering', 'Hierarchical Clustering', 'Principal Component Analysis']],
  ],
  'software-engineering': [
    ['Software Process Models', ['Software Engineering Overview', 'Waterfall Model', 'Incremental and Spiral Models', 'Agile Development and Scrum']],
    ['Requirements Engineering', ['Requirements Elicitation', 'SRS Document', 'Use Case Modelling']],
    ['Software Design', ['Design Principles', 'Coupling and Cohesion', 'UML Diagrams']],
    ['Software Testing', ['Levels of Testing', 'Black Box and White Box Testing', 'Test Case Design']],
    ['Maintenance and Project Management', ['Software Maintenance', 'Project Estimation (COCOMO)', 'Risk Management']],
  ],
  'computer-networks': [
    ['Introduction and Reference Models', ['Network Types and Topologies', 'OSI Reference Model', 'TCP/IP Model']],
    ['Physical and Data Link Layer', ['Transmission Media', 'Framing and Error Detection', 'Flow Control Protocols', 'Multiple Access Protocols']],
    ['Network Layer', ['IPv4 Addressing', 'Subnetting', 'Routing Algorithms', 'IPv6']],
    ['Transport Layer', ['TCP and UDP', 'TCP Three-Way Handshake', 'Congestion Control']],
    ['Application Layer', ['DNS', 'HTTP', 'Email Protocols (SMTP, POP3, IMAP)']],
  ],
  'database-management': [
    ['Introduction to Databases', ['Database System Concepts', 'Three-Schema Architecture', 'ER Model']],
    ['Relational Model and SQL', ['Relational Model and Keys', 'Relational Algebra', 'SQL Basics']],
    ['Normalization', ['Functional Dependencies', 'First, Second and Third Normal Form', 'BCNF']],
    ['Transaction Management', ['Transactions and ACID Properties', 'Serializability', 'Concurrency Control']],
    ['Storage and Recovery', ['Indexing and B+ Trees', 'Query Processing', 'Recovery Techniques']],
  ],
  'operating-systems': [
    ['Introduction and Process Concept', ['Operating System Functions', 'System Calls', 'Process Concept', 'Process States']],
    ['CPU Scheduling', ['Scheduling Criteria', 'FCFS and SJF Scheduling', 'Round Robin Scheduling', 'Multilevel Queue Scheduling']],
    ['Process Synchronization', ['Critical Section Problem', 'Semaphores', 'Classical Problems of Synchronization']],
    ['Deadlocks', ['Deadlock Characterization', 'Deadlock Prevention and Avoidance', "Banker's Algorithm", 'Deadlock Detection and Recovery']],
    ['Memory Management', ['Paging', 'Segmentation', 'Virtual Memory and Demand Paging', 'Page Replacement Algorithms']],
  ],
  robotics: [
    ['Introduction to Robotics', ['Robot Anatomy and Classification', 'Robot Joints and Degrees of Freedom', 'Robot Applications']],
    ['Robot Kinematics', ['Coordinate Frames', 'Forward Kinematics', 'Inverse Kinematics']],
    ['Sensors and Actuators', ['Proximity and Range Sensors', 'Encoders and Vision Sensors', 'DC, Servo and Stepper Motors']],
    ['Robot Control', ['Robot Control Systems', 'PID Control', 'Trajectory Planning']],
    ['Navigation and Path Planning', ['Path Planning', 'Mobile Robot Navigation', 'Obstacle Avoidance']],
  ],
  'data-analytics': [
    ['Introduction to Data Analytics', ['What is Data Analytics?', 'Data Analytics Lifecycle', 'Types of Data and Data Sources']],
    ['Data Preparation', ['Data Cleaning', 'Data Transformation', 'Exploratory Data Analysis']],
    ['Statistics for Analytics', ['Descriptive Statistics', 'Probability Distributions', 'Hypothesis Testing']],
    ['Data Visualization', ['Data Visualization Principles', 'Charts and Dashboards', 'Storytelling with Data']],
    ['Big Data and Predictive Analytics', ['Big Data Fundamentals', 'MapReduce', 'Predictive Analytics']],
  ],
}
