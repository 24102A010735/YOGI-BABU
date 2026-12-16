// MOCK TOPIC CONTENT, keyed by "<subjectId>/<topicId>". Topics with no entry here show a
// "notes coming soon" page. Phase 5 moves this into the database.
//
// Diagram format (drawn by components/DiagramView.jsx):
//   nodes: { id, label ("\n" = new line), x, y (centre), w?, h?, tone?, note? }
//   edges: { from, to, label?, plain? (dashed, no arrow), lx?, ly?, anchor? }
// Formulas use _ for subscript and ^ for superscript, e.g. "x_i" and "s^2".

const osLayer = (n, name, tone, note) => ({ id: `l${n}`, label: `${n}. ${name}`, x: 110, y: 30 + (7 - n) * 52, w: 190, tone, note })

export const topicContent = {
  // ---------------------------------------------------------------- Operating Systems
  'operating-systems/process-states': {
    objective: 'Describe the states a process passes through during its life and the events that cause each transition.',
    explanation: [
      'A process is a program in execution. From creation to termination it moves between several states, and the operating system records the current state of every process in its Process Control Block (PCB).',
      'A new process starts in the New state while the OS sets it up. Once admitted it waits in the Ready state for the CPU. When the scheduler dispatches it, it enters Running. From there it can finish (Terminated), be pre-empted by a timer interrupt and sent back to Ready, or request I/O and move to Waiting (also called Blocked) until the I/O completes.',
      'Only one process per CPU core can be in the Running state at a time, but many processes can be Ready or Waiting.',
    ],
    diagram: {
      title: 'Process state transition diagram', width: 720, height: 260,
      nodes: [
        { id: 'new', label: 'New', x: 65, y: 60, tone: 'slate' },
        { id: 'ready', label: 'Ready', x: 255, y: 60, tone: 'sky' },
        { id: 'running', label: 'Running', x: 455, y: 60, tone: 'green' },
        { id: 'terminated', label: 'Terminated', x: 650, y: 60, tone: 'rose' },
        { id: 'waiting', label: 'Waiting', x: 355, y: 200, tone: 'orange' },
      ],
      edges: [
        { from: 'new', to: 'ready', label: 'admit' },
        { from: 'ready', to: 'running', label: 'dispatch' },
        { from: 'running', to: 'ready', label: 'time-out' },
        { from: 'running', to: 'terminated', label: 'exit' },
        { from: 'running', to: 'waiting', label: 'I/O wait' },
        { from: 'waiting', to: 'ready', label: 'I/O done' },
      ],
    },
    keyPoints: [
      'Five states: New, Ready, Running, Waiting (Blocked) and Terminated.',
      'Only Ready → Running is decided by the CPU scheduler (dispatch).',
      'A Waiting process never goes straight to Running; it returns to Ready first.',
      'A time-out interrupt moves Running → Ready; an I/O request moves Running → Waiting.',
      'The PCB stores the state, program counter, CPU registers and scheduling information.',
    ],
    formulas: [],
    examples: [
      { title: 'A text editor', text: 'While you type, the editor mostly sits in Waiting for keyboard input. Each key press completes the I/O event, so it moves to Ready, the scheduler dispatches it to Running for a few microseconds to handle the key, and it goes back to Waiting.' },
    ],
  },

  'operating-systems/round-robin-scheduling': {
    objective: 'Apply Round Robin scheduling and compute the waiting and turnaround times for a set of processes.',
    explanation: [
      'Round Robin (RR) is a pre-emptive scheduling algorithm designed for time-sharing systems. The ready queue is treated as a circular FIFO queue and each process gets the CPU for at most one fixed time slice called the time quantum.',
      'If a process finishes before its quantum expires, it releases the CPU voluntarily. If not, a timer interrupt pre-empts it and it goes to the back of the ready queue. The scheduler then picks the process at the front.',
      'The quantum size controls the behaviour. A very large quantum makes RR behave like FCFS, while a very small quantum causes too many context switches and wastes CPU time.',
    ],
    diagram: {
      title: 'Round Robin: the CPU serves the ready queue one quantum at a time', width: 650, height: 160,
      nodes: [
        { id: 'queue', label: 'Ready Queue', x: 95, y: 80, w: 140, tone: 'sky' },
        { id: 'cpu', label: 'CPU\n(one quantum)', x: 335, y: 80, w: 150, h: 52, tone: 'green' },
        { id: 'done', label: 'Terminated', x: 570, y: 80, tone: 'rose' },
      ],
      edges: [
        { from: 'queue', to: 'cpu', label: 'dispatch' },
        { from: 'cpu', to: 'queue', label: 'time-out' },
        { from: 'cpu', to: 'done', label: 'finished' },
      ],
    },
    keyPoints: [
      'Pre-emptive and fair: every process gets an equal share of CPU time.',
      'With n processes and quantum q, no process waits more than (n − 1) × q for its next turn.',
      'Quantum too large → behaves like FCFS; too small → high context-switch overhead.',
      'Rule of thumb: about 80% of CPU bursts should be shorter than the quantum.',
      'Gives better response time than SJF, but usually a higher average turnaround time.',
    ],
    formulas: [
      { name: 'Turnaround time', expr: 'TAT = Completion time − Arrival time' },
      { name: 'Waiting time', expr: 'WT = TAT − Burst time' },
      { name: 'Longest wait for the next turn', expr: '(n − 1) × q' },
    ],
    examples: [
      { title: 'Three processes, q = 2', text: 'P1, P2 and P3 arrive at time 0 with burst times 5, 3 and 2. Gantt chart: P1 (0–2), P2 (2–4), P3 (4–6), P1 (6–8), P2 (8–9), P1 (9–10). Completion times are P1 = 10, P2 = 9, P3 = 6, so the waiting times are P1 = 5, P2 = 6, P3 = 4. Average waiting time = 15 / 3 = 5 units.' },
    ],
  },

  'operating-systems/deadlock-characterization': {
    objective: 'State the four necessary conditions for deadlock and read a resource-allocation graph to spot one.',
    explanation: [
      'A deadlock is a situation in which a set of processes are blocked forever because each process holds at least one resource and waits for a resource held by another process in the set.',
      'Deadlock can occur only if all four Coffman conditions hold at the same time. Preventing any one of them prevents deadlock.',
      'A resource-allocation graph (RAG) shows processes and resources as nodes. An edge from a resource to a process means the resource is assigned to it; an edge from a process to a resource means the process is requesting it. If every resource has a single instance, a cycle in the graph means deadlock. With multiple instances, a cycle is necessary but not sufficient.',
    ],
    diagram: {
      title: 'Resource-allocation graph with a cycle (deadlock)', width: 540, height: 260,
      nodes: [
        { id: 'r1', label: 'Resource R1', x: 120, y: 60, tone: 'orange' },
        { id: 'p1', label: 'Process P1', x: 420, y: 60, tone: 'sky' },
        { id: 'r2', label: 'Resource R2', x: 420, y: 200, tone: 'orange' },
        { id: 'p2', label: 'Process P2', x: 120, y: 200, tone: 'sky' },
      ],
      edges: [
        { from: 'r1', to: 'p1', label: 'held by' },
        { from: 'p1', to: 'r2', label: 'requests' },
        { from: 'r2', to: 'p2', label: 'held by' },
        { from: 'p2', to: 'r1', label: 'requests' },
      ],
    },
    keyPoints: [
      'Mutual exclusion: at least one resource cannot be shared.',
      'Hold and wait: a process holds resources while waiting for more.',
      'No pre-emption: resources cannot be forcibly taken from a process.',
      'Circular wait: a closed chain of processes each waits for the next one’s resource.',
      'All four conditions must hold together; remove any one to prevent deadlock.',
      'Single-instance resources: cycle ⇒ deadlock. Multiple instances: cycle ⇒ possible deadlock.',
    ],
    formulas: [],
    examples: [
      { title: 'Two processes, two resources', text: 'P1 holds R1 and requests R2, while P2 holds R2 and requests R1. Neither can proceed, so the graph R1 → P1 → R2 → P2 → R1 forms a cycle and the system is deadlocked.' },
    ],
  },

  // ---------------------------------------------------------------- Machine Learning
  'machine-learning/linear-regression': {
    objective: 'Explain how simple linear regression fits a line to data, and compute its slope, intercept and predictions.',
    explanation: [
      'Linear regression is a supervised learning method that predicts a continuous output y from one or more input features x by fitting a straight line (or hyperplane) through the training data.',
      'For one feature the model is ŷ = w·x + b, where w is the slope (weight) and b is the intercept (bias). Training means finding the values of w and b that make the predictions as close as possible to the real outputs.',
      'Closeness is measured by a loss function, most often the Mean Squared Error (MSE): the average of the squared differences between predictions and actual values. The best-fit line minimises this loss, either with the closed-form least-squares formula or iteratively with gradient descent.',
    ],
    diagram: {
      title: 'Training loop of linear regression', width: 620, height: 220,
      nodes: [
        { id: 'data', label: 'Training data\n(x, y)', x: 95, y: 50, h: 52, tone: 'slate' },
        { id: 'model', label: 'Model\ny = wx + b', x: 305, y: 50, h: 52, tone: 'primary' },
        { id: 'loss', label: 'Loss\n(MSE)', x: 515, y: 50, h: 52, tone: 'orange' },
        { id: 'update', label: 'Adjust w, b', x: 515, y: 165, tone: 'sky' },
        { id: 'predict', label: 'Predict\nnew y', x: 95, y: 165, h: 52, tone: 'green' },
      ],
      edges: [
        { from: 'data', to: 'model', label: 'fit' },
        { from: 'model', to: 'loss', label: 'compare' },
        { from: 'loss', to: 'update', label: 'minimise' },
        { from: 'update', to: 'model', label: 'new w, b' },
        { from: 'model', to: 'predict', label: 'trained' },
      ],
    },
    keyPoints: [
      'Predicts continuous values such as price, marks or temperature.',
      'Model: ŷ = w·x + b, with w = slope and b = intercept.',
      'Loss function: Mean Squared Error (MSE).',
      'Least squares gives the exact solution; gradient descent scales to big data.',
      'Assumes a roughly linear relationship and is sensitive to outliers.',
      'R² tells what fraction of the variance in y the model explains.',
    ],
    formulas: [
      { name: 'Hypothesis', expr: 'ŷ = w·x + b' },
      { name: 'Mean Squared Error', expr: 'MSE = (1/n) · Σ (y_i − ŷ_i)^2' },
      { name: 'Least-squares slope and intercept', expr: 'w = Σ (x_i − x̄)(y_i − ȳ) / Σ (x_i − x̄)^2', note: 'b = ȳ − w·x̄' },
    ],
    examples: [
      { title: 'Fitting five points', text: 'For the points (1, 2), (2, 4), (3, 5), (4, 4), (5, 5): x̄ = 3 and ȳ = 4. The numerator is 6 and the denominator is 10, so w = 0.6 and b = 4 − 0.6 × 3 = 2.2. The fitted line is ŷ = 0.6x + 2.2, so for x = 6 the prediction is 5.8.' },
    ],
  },

  'machine-learning/gradient-descent': {
    objective: 'Describe the gradient descent update rule and the effect of the learning rate.',
    explanation: [
      'Gradient descent is an optimisation algorithm that minimises a loss function by repeatedly moving the model parameters in the direction in which the loss falls fastest. That direction is the negative of the gradient, the vector of partial derivatives of the loss.',
      'Start with random or zero parameters, compute the gradient of the loss at the current point, and update every parameter by a small step opposite to the gradient. The step size is controlled by the learning rate α. Repeat until the loss stops decreasing noticeably (convergence) or a maximum number of iterations is reached.',
      'If α is too small, learning is very slow. If α is too large, the updates overshoot the minimum and the loss may oscillate or even diverge.',
      'Variants differ in how much data is used for each update: batch (all samples), stochastic (one sample) and mini-batch (a small group).',
    ],
    diagram: {
      title: 'Gradient descent loop', width: 620, height: 220,
      nodes: [
        { id: 'init', label: 'Initialise\nw, b', x: 95, y: 50, h: 52, tone: 'slate' },
        { id: 'grad', label: 'Compute\ngradient', x: 305, y: 50, h: 52, tone: 'primary' },
        { id: 'upd', label: 'Update\nweights', x: 515, y: 50, h: 52, tone: 'sky' },
        { id: 'check', label: 'Converged?', x: 515, y: 165, tone: 'orange' },
        { id: 'stop', label: 'Stop', x: 305, y: 165, tone: 'green' },
      ],
      edges: [
        { from: 'init', to: 'grad' },
        { from: 'grad', to: 'upd', label: 'step' },
        { from: 'upd', to: 'check' },
        { from: 'check', to: 'grad', label: 'no' },
        { from: 'check', to: 'stop', label: 'yes' },
      ],
    },
    keyPoints: [
      'The update moves against the gradient: θ ← θ − α·∇J(θ).',
      'The learning rate α is the most important hyperparameter.',
      'Batch GD is stable but slow; SGD is fast but noisy; mini-batch is the usual compromise.',
      'Convex loss (e.g. MSE) has one global minimum; non-convex loss may trap you in a local minimum.',
      'Scaling the features makes convergence much faster.',
    ],
    formulas: [
      { name: 'General update rule', expr: 'θ_j := θ_j − α · ∂J/∂θ_j' },
      { name: 'Linear regression (MSE) updates', expr: 'w := w − α · (2/n) Σ (ŷ_i − y_i) · x_i', note: 'b := b − α · (2/n) Σ (ŷ_i − y_i)' },
    ],
    examples: [
      { title: 'Minimising J(θ) = θ²', text: 'The gradient is 2θ. Take α = 0.1 and start at θ = 4. Step 1: 4 − 0.1 × 8 = 3.2. Step 2: 3.2 − 0.1 × 6.4 = 2.56. Step 3: 2.56 − 0.1 × 5.12 = 2.048. Each step multiplies θ by 0.8, so it shrinks steadily towards the minimum at 0.' },
    ],
  },

  'machine-learning/confusion-matrix-and-metrics': {
    objective: 'Build a confusion matrix for a binary classifier and calculate accuracy, precision, recall and F1-score.',
    explanation: [
      'A confusion matrix is a table that compares the actual classes with the classes predicted by a classifier. For binary classification it has four cells: true positives (TP), false positives (FP), false negatives (FN) and true negatives (TN).',
      'The standard evaluation metrics come from these four counts. Accuracy is the overall fraction of correct predictions, but it can mislead when classes are imbalanced. Precision tells how many predicted positives were truly positive, and recall tells how many actual positives were found. The F1-score is the harmonic mean of precision and recall and balances the two.',
    ],
    diagram: {
      title: 'Confusion matrix for a binary classifier', width: 510, height: 220,
      nodes: [
        { id: 'h1', label: 'Predicted Positive', x: 210, y: 30, w: 170, h: 34, tone: 'slate' },
        { id: 'h2', label: 'Predicted Negative', x: 400, y: 30, w: 170, h: 34, tone: 'slate' },
        { id: 'r1', label: 'Actual\nPositive', x: 60, y: 100, w: 100, h: 52, tone: 'slate' },
        { id: 'r2', label: 'Actual\nNegative', x: 60, y: 175, w: 100, h: 52, tone: 'slate' },
        { id: 'tp', label: 'True Positive\n(TP)', x: 210, y: 100, w: 170, h: 56, tone: 'green' },
        { id: 'fn', label: 'False Negative\n(FN)', x: 400, y: 100, w: 170, h: 56, tone: 'rose' },
        { id: 'fp', label: 'False Positive\n(FP)', x: 210, y: 175, w: 170, h: 56, tone: 'orange' },
        { id: 'tn', label: 'True Negative\n(TN)', x: 400, y: 175, w: 170, h: 56, tone: 'sky' },
      ],
      edges: [],
    },
    keyPoints: [
      'TP and TN are correct predictions; FP (Type I error) and FN (Type II error) are mistakes.',
      'High precision means few false alarms; high recall means few missed positives.',
      'Accuracy misleads on imbalanced data (for example 99% negatives).',
      'F1 is high only when both precision and recall are high.',
      'Spam filter: favour precision. Disease screening: favour recall.',
    ],
    formulas: [
      { name: 'Accuracy', expr: '(TP + TN) / (TP + TN + FP + FN)' },
      { name: 'Precision', expr: 'TP / (TP + FP)' },
      { name: 'Recall (sensitivity)', expr: 'TP / (TP + FN)' },
      { name: 'F1-score', expr: 'F1 = 2 · P · R / (P + R)' },
    ],
    examples: [
      { title: 'Screening 100 patients', text: 'TP = 40, FP = 10, FN = 5, TN = 45. Accuracy = 85 / 100 = 0.85. Precision = 40 / 50 = 0.80. Recall = 40 / 45 ≈ 0.889. F1 = 2 × 0.80 × 0.889 / (0.80 + 0.889) ≈ 0.842.' },
    ],
  },

  // ---------------------------------------------------------------- Computer Networks
  'computer-networks/osi-reference-model': {
    objective: 'List the seven layers of the OSI model in order and state the function and data unit of each.',
    explanation: [
      'The Open Systems Interconnection (OSI) model, defined by ISO, splits network communication into seven layers. Each layer offers services to the layer above it and uses the services of the layer below, so protocols can be designed, tested and replaced independently.',
      'On the sender, data moves down the stack and each layer adds its own header (encapsulation). At the receiver, each layer removes its header as the data moves up (decapsulation).',
      'The upper three layers (Application, Presentation, Session) deal with user data and software, the Transport layer provides end-to-end delivery, and the lower three layers (Network, Data Link, Physical) handle delivery across the network hardware.',
    ],
    diagram: {
      title: 'The seven OSI layers', width: 470, height: 376,
      nodes: [
        osLayer(7, 'Application', 'primary', 'HTTP, FTP, SMTP, DNS · Data'),
        osLayer(6, 'Presentation', 'primary', 'Encryption, compression, encoding'),
        osLayer(5, 'Session', 'primary', 'Sessions, dialogs, sync'),
        osLayer(4, 'Transport', 'sky', 'TCP, UDP · Segment'),
        osLayer(3, 'Network', 'green', 'IP, ICMP, routers · Packet'),
        osLayer(2, 'Data Link', 'green', 'Ethernet, MAC, switches · Frame'),
        osLayer(1, 'Physical', 'green', 'Cables, hubs, signals · Bits'),
      ],
      edges: [],
    },
    keyPoints: [
      'Order from top to bottom: Application, Presentation, Session, Transport, Network, Data Link, Physical.',
      'Memory aid (top to bottom): “All People Seem To Need Data Processing”.',
      'Data units: Data → Segment → Packet → Frame → Bits.',
      'Transport layer: end-to-end reliability. Network layer: logical (IP) addressing and routing.',
      'Data Link layer: physical (MAC) addressing and error detection on each hop. Physical layer: raw bit transmission.',
      'OSI is a reference model; the Internet actually runs on TCP/IP.',
    ],
    formulas: [],
    examples: [
      { title: 'Sending an email', text: 'The Application layer (SMTP) creates the message, Presentation can encrypt or encode it, Session manages the connection, Transport (TCP) splits it into segments, Network (IP) adds source and destination IP addresses, Data Link (Ethernet) adds MAC addresses to form frames, and the Physical layer sends the bits over cable or Wi-Fi.' },
    ],
  },

  'computer-networks/tcp-three-way-handshake': {
    objective: 'Explain how TCP establishes a reliable connection using the three-way handshake.',
    explanation: [
      'TCP is connection-oriented, so the two hosts must agree on initial sequence numbers before any data is exchanged. They do this with a three-way handshake in which three segments are exchanged.',
      'Step 1 (SYN): the client sends a segment with the SYN flag set and its initial sequence number x. Step 2 (SYN + ACK): the server replies with its own SYN and initial sequence number y, and acknowledges the client with ACK = x + 1. Step 3 (ACK): the client acknowledges the server with ACK = y + 1. Both sides are now in the ESTABLISHED state and data transfer can begin.',
      'Closing a connection is a separate process that normally uses four segments (FIN, ACK, FIN, ACK).',
    ],
    diagram: {
      title: 'TCP three-way handshake', width: 580, height: 380,
      nodes: [
        { id: 'hc', label: 'Client', x: 110, y: 30, w: 110, h: 36, tone: 'slate' },
        { id: 'hs', label: 'Server', x: 450, y: 30, w: 110, h: 36, tone: 'slate' },
        { id: 'c1', label: 'CLOSED', x: 110, y: 100, tone: 'sky' },
        { id: 's1', label: 'LISTEN', x: 450, y: 100, tone: 'primary' },
        { id: 'c2', label: 'SYN-SENT', x: 110, y: 170, tone: 'sky' },
        { id: 's2', label: 'SYN-RECEIVED', x: 450, y: 240, tone: 'primary' },
        { id: 'c3', label: 'ESTABLISHED', x: 110, y: 340, tone: 'green' },
        { id: 's3', label: 'ESTABLISHED', x: 450, y: 340, tone: 'green' },
      ],
      edges: [
        { from: 'hc', to: 'c1', plain: true },
        { from: 'c1', to: 'c2', plain: true },
        { from: 'c2', to: 'c3', plain: true },
        { from: 'hs', to: 's1', plain: true },
        { from: 's1', to: 's2', plain: true },
        { from: 's2', to: 's3', plain: true },
        { from: 'c2', to: 's2', label: '1. SYN (seq = x)' },
        { from: 's2', to: 'c3', label: '2. SYN + ACK (seq = y, ack = x+1)' },
        { from: 'c3', to: 's3', label: '3. ACK (ack = y+1)', lx: 280, ly: 322 },
      ],
    },
    keyPoints: [
      'Three segments are exchanged: SYN, SYN + ACK, ACK.',
      'It synchronises sequence numbers in both directions.',
      'The ACK number is the next byte expected; a SYN consumes one sequence number.',
      'Client states: CLOSED → SYN-SENT → ESTABLISHED. Server states: LISTEN → SYN-RECEIVED → ESTABLISHED.',
      'SYN flood attacks exploit half-open connections on the server.',
      'Closing a connection takes four segments (FIN, ACK, FIN, ACK).',
    ],
    formulas: [],
    examples: [
      { title: 'With real numbers', text: 'The client picks x = 100 and sends SYN (seq = 100). The server picks y = 300 and replies SYN + ACK (seq = 300, ack = 101). The client answers ACK (seq = 101, ack = 301) and the connection is established.' },
    ],
  },

  'computer-networks/subnetting': {
    objective: 'Divide a network into equal subnets and find the subnet mask, number of hosts and address ranges.',
    explanation: [
      'Subnetting splits one large IP network into smaller networks (subnets) by borrowing bits from the host part of the address and using them as extra network bits. It reduces broadcast traffic, improves security and uses address space more efficiently.',
      'In 192.168.1.0/24, the /24 prefix means the first 24 bits are the network part and 8 bits are left for hosts. Borrowing 2 host bits gives 2^2 = 4 subnets with prefix /26. Each subnet has 32 − 26 = 6 host bits, so 2^6 = 64 addresses, of which 62 are usable because the first address is the network address and the last is the broadcast address.',
      'The mask for /26 is 255.255.255.192. Subnets start at multiples of the block size (256 − 192 = 64): .0, .64, .128 and .192.',
    ],
    diagram: {
      title: '192.168.1.0/24 split into four /26 subnets', width: 580, height: 160,
      nodes: [
        { id: 'net', label: 'Network\n192.168.1.0/24', x: 290, y: 38, h: 52, tone: 'primary' },
        { id: 's1', label: 'Subnet 1\n.0 – .63', x: 80, y: 125, h: 52, tone: 'sky' },
        { id: 's2', label: 'Subnet 2\n.64 – .127', x: 220, y: 125, h: 52, tone: 'green' },
        { id: 's3', label: 'Subnet 3\n.128 – .191', x: 360, y: 125, h: 52, tone: 'orange' },
        { id: 's4', label: 'Subnet 4\n.192 – .255', x: 500, y: 125, h: 52, tone: 'rose' },
      ],
      edges: [
        { from: 'net', to: 's1' }, { from: 'net', to: 's2' }, { from: 'net', to: 's3' }, { from: 'net', to: 's4' },
      ],
    },
    keyPoints: [
      'Number of subnets = 2^(borrowed bits).',
      'Usable hosts per subnet = 2^(host bits) − 2.',
      'Block size = 256 − (value of the last non-255 mask octet).',
      'The first address is the network ID and the last is the broadcast address; neither can be assigned to a host.',
      'CIDR notation /n gives the number of network bits.',
      'VLSM lets one network use subnets of different sizes.',
    ],
    formulas: [
      { name: 'Number of subnets', expr: 'Subnets = 2^n   (n = borrowed bits)' },
      { name: 'Usable hosts per subnet', expr: 'Hosts = 2^h − 2   (h = remaining host bits)' },
      { name: 'Block size', expr: 'Block size = 256 − mask octet value' },
    ],
    examples: [
      { title: 'Four subnets from 192.168.1.0/24', text: 'Borrow 2 bits: the prefix becomes /26, the mask is 255.255.255.192 and each subnet has 62 usable hosts. Subnet 1: 192.168.1.0 – 192.168.1.63 (usable .1 – .62). Subnet 2: .64 – .127 (usable .65 – .126). Subnet 3: .128 – .191. Subnet 4: .192 – .255.' },
    ],
  },

  // ---------------------------------------------------------------- DBMS
  'database-management/transactions-and-acid-properties': {
    objective: 'Define a transaction, list its ACID properties and trace the states a transaction passes through.',
    explanation: [
      'A transaction is a logical unit of work made up of one or more database operations that must run as a whole. A bank transfer, which debits one account and credits another, is the classic example.',
      'To keep the database correct despite failures and concurrent users, a DBMS guarantees the ACID properties: Atomicity (all or nothing), Consistency (the database moves from one valid state to another), Isolation (concurrent transactions do not interfere) and Durability (committed changes survive crashes).',
      'During its life a transaction is Active while executing, Partially Committed after its last statement, Committed once its changes are safely stored, Failed if an error occurs, and Aborted after it has been rolled back.',
    ],
    diagram: {
      title: 'Transaction state diagram', width: 600, height: 235,
      nodes: [
        { id: 'active', label: 'Active', x: 70, y: 70, tone: 'sky' },
        { id: 'partial', label: 'Partially\nCommitted', x: 290, y: 70, h: 52, tone: 'primary' },
        { id: 'committed', label: 'Committed', x: 520, y: 70, tone: 'green' },
        { id: 'failed', label: 'Failed', x: 290, y: 185, tone: 'orange' },
        { id: 'aborted', label: 'Aborted', x: 520, y: 185, tone: 'rose' },
      ],
      edges: [
        { from: 'active', to: 'partial', label: 'finish' },
        { from: 'partial', to: 'committed', label: 'commit' },
        { from: 'active', to: 'failed', label: 'error' },
        { from: 'partial', to: 'failed', label: 'failure' },
        { from: 'failed', to: 'aborted', label: 'rollback' },
      ],
    },
    keyPoints: [
      'Atomicity is ensured by the recovery manager (undo / rollback).',
      'Consistency is maintained by integrity constraints and correct transaction logic.',
      'Isolation is ensured by the concurrency-control manager (locks, timestamps).',
      'Durability is ensured by logging and recovery (redo).',
      'States: Active → Partially Committed → Committed, or → Failed → Aborted.',
      'After an abort, the transaction can be restarted or killed.',
    ],
    formulas: [],
    examples: [
      { title: 'Transfer ₹500 from account A to B', text: 'Read A, A = A − 500, write A, read B, B = B + 500, write B. If the system crashes after writing A but before writing B, atomicity requires the debit to be rolled back so that money is neither lost nor created.' },
    ],
  },

  'database-management/first-second-and-third-normal-form': {
    objective: 'Normalise a relation step by step into 1NF, 2NF and 3NF by removing repeating groups, partial dependencies and transitive dependencies.',
    explanation: [
      'Normalisation organises tables to reduce redundancy and avoid insertion, update and deletion anomalies. It uses functional dependencies (X → Y: the value of X determines the value of Y) to decide how to split a table.',
      '1NF: every attribute holds only atomic (indivisible) values and there are no repeating groups. 2NF: the table is in 1NF and no non-prime attribute depends on only part of a composite candidate key (no partial dependency). 3NF: the table is in 2NF and no non-prime attribute depends on another non-prime attribute (no transitive dependency).',
      'Each step splits the table into smaller tables that can be joined back together without losing information (a lossless join).',
    ],
    diagram: {
      title: 'Steps of normalisation up to 3NF', width: 480, height: 350,
      nodes: [
        { id: 'unf', label: 'Unnormalised (UNF)', x: 130, y: 40, w: 200, tone: 'slate', note: 'Repeating groups, multi-valued cells' },
        { id: 'nf1', label: '1NF', x: 130, y: 130, w: 200, tone: 'sky', note: 'Atomic values only' },
        { id: 'nf2', label: '2NF', x: 130, y: 220, w: 200, tone: 'primary', note: 'No partial dependency' },
        { id: 'nf3', label: '3NF', x: 130, y: 310, w: 200, tone: 'green', note: 'No transitive dependency' },
      ],
      edges: [
        { from: 'unf', to: 'nf1', label: 'remove repeating groups', lx: 140, ly: 85, anchor: 'start' },
        { from: 'nf1', to: 'nf2', label: 'remove partial dependencies', lx: 140, ly: 175, anchor: 'start' },
        { from: 'nf2', to: 'nf3', label: 'remove transitive dependencies', lx: 140, ly: 265, anchor: 'start' },
      ],
    },
    keyPoints: [
      '1NF → atomic values and no repeating groups.',
      '2NF → 1NF plus no partial dependency (only matters for composite keys).',
      '3NF → 2NF plus no transitive dependency (A → B → C).',
      'A 1NF relation whose key is a single attribute is automatically in 2NF.',
      'Decompositions must be lossless and, preferably, dependency-preserving.',
      'BCNF is stricter than 3NF: every determinant must be a candidate key.',
    ],
    formulas: [
      { name: 'Functional dependency', expr: 'X → Y   (X determines Y)' },
      { name: 'Transitive dependency', expr: 'A → B and B → C  ⇒  A → C' },
    ],
    examples: [
      { title: 'Reaching 2NF', text: 'ORDER(OrderID, ProductID, ProductName, Qty) has the key (OrderID, ProductID). Since ProductID → ProductName depends on only part of the key, split it into ORDER_ITEM(OrderID, ProductID, Qty) and PRODUCT(ProductID, ProductName).' },
      { title: 'Reaching 3NF', text: 'EMP(EmpID, DeptID, DeptName) has EmpID → DeptID and DeptID → DeptName, so DeptName depends on EmpID transitively. Split it into EMP(EmpID, DeptID) and DEPT(DeptID, DeptName).' },
    ],
  },

  // ---------------------------------------------------------------- Compiler Design
  'compiler-design/phases-of-a-compiler': {
    objective: 'Name the phases of a compiler in order and describe the input and output of each phase.',
    explanation: [
      'A compiler translates a program written in a high-level source language into equivalent target (machine) code. The translation happens in a sequence of phases, each of which turns one representation of the program into another.',
      'The analysis (front-end) phases are lexical analysis, syntax analysis and semantic analysis. They break the source into tokens, build a parse tree and check its meaning, for example type correctness. The synthesis (back-end) phases are intermediate code generation, code optimisation and code generation, which produce efficient target code.',
      'Two components work with every phase: the symbol table, which stores information about identifiers, and the error handler, which reports and recovers from errors.',
    ],
    diagram: {
      title: 'Phases of a compiler', width: 700, height: 290,
      nodes: [
        { id: 'src', label: 'Source\nprogram', x: 70, y: 50, h: 52, tone: 'slate' },
        { id: 'lex', label: 'Lexical\nAnalysis', x: 250, y: 50, h: 52, tone: 'primary' },
        { id: 'syn', label: 'Syntax\nAnalysis', x: 430, y: 50, h: 52, tone: 'primary' },
        { id: 'sem', label: 'Semantic\nAnalysis', x: 610, y: 50, h: 52, tone: 'primary' },
        { id: 'icg', label: 'Intermediate\nCode Gen.', x: 610, y: 170, h: 52, tone: 'sky' },
        { id: 'opt', label: 'Code\nOptimisation', x: 430, y: 170, h: 52, tone: 'sky' },
        { id: 'cg', label: 'Code\nGeneration', x: 250, y: 170, h: 52, tone: 'sky' },
        { id: 'tgt', label: 'Target\nprogram', x: 70, y: 170, h: 52, tone: 'green' },
        { id: 'st', label: 'Symbol Table  +  Error Handler', x: 340, y: 255, w: 330, h: 40, tone: 'orange' },
      ],
      edges: [
        { from: 'src', to: 'lex' },
        { from: 'lex', to: 'syn', label: 'tokens' },
        { from: 'syn', to: 'sem', label: 'tree' },
        { from: 'sem', to: 'icg', label: 'annotated tree' },
        { from: 'icg', to: 'opt', label: 'IR' },
        { from: 'opt', to: 'cg', label: 'IR' },
        { from: 'cg', to: 'tgt' },
      ],
    },
    keyPoints: [
      'Lexical analysis: characters → tokens (for example id, number, +).',
      'Syntax analysis (parsing): tokens → parse tree using a grammar.',
      'Semantic analysis: type checking, scope checking and declarations.',
      'Intermediate code: a machine-independent form such as three-address code.',
      'Optimisation improves speed or size without changing the meaning.',
      'Code generation: intermediate code → target code, including register allocation.',
    ],
    formulas: [],
    examples: [
      { title: 'position = initial + rate * 60', text: 'Lexical analysis gives id1 = id2 + id3 * 60. The parser builds a tree with * below +. Semantic analysis converts 60 to a real number (inttofloat). Intermediate code: t1 = inttofloat(60), t2 = id3 * t1, t3 = id2 + t2, id1 = t3. The optimiser folds the constant: t1 = id3 * 60.0, id1 = id2 + t1. The code generator then emits the machine instructions.' },
    ],
  },

  // ---------------------------------------------------------------- Software Engineering
  'software-engineering/waterfall-model': {
    objective: 'Describe the phases of the Waterfall model and judge when it is a suitable choice.',
    explanation: [
      'The Waterfall model is the classic linear-sequential software process. Work flows downward through requirements, design, implementation, testing, and deployment and maintenance, and each phase must be completed and signed off before the next one begins.',
      'Every phase produces documents (such as the SRS and the design document) that become the input of the next phase, so the model is easy to understand, manage and audit.',
      'Its main weakness is rigidity. Customers see a working product only at the end, so changes in requirements are expensive, and mistakes made early are often found late, during testing.',
    ],
    diagram: {
      title: 'Waterfall model', width: 700, height: 345,
      nodes: [
        { id: 'req', label: 'Requirements', x: 80, y: 35, tone: 'primary' },
        { id: 'des', label: 'Design', x: 210, y: 100, tone: 'sky' },
        { id: 'imp', label: 'Implementation', x: 340, y: 165, tone: 'green' },
        { id: 'tst', label: 'Testing', x: 470, y: 230, tone: 'orange' },
        { id: 'dep', label: 'Deployment &\nMaintenance', x: 600, y: 295, h: 52, tone: 'slate' },
      ],
      edges: [
        { from: 'req', to: 'des' }, { from: 'des', to: 'imp' }, { from: 'imp', to: 'tst' }, { from: 'tst', to: 'dep' },
      ],
    },
    keyPoints: [
      'Phases: Requirements → Design → Implementation → Testing → Deployment and Maintenance.',
      'Phases do not overlap, and each one ends with documentation and sign-off.',
      'Best for small projects with stable, well-understood requirements.',
      'Poor fit when requirements change or the customer needs early feedback.',
      'Risk is found late because testing starts only after coding is complete.',
      'The iterative Waterfall variant adds feedback loops to earlier phases.',
    ],
    formulas: [],
    examples: [
      { title: 'A payroll system', text: 'For a payroll system governed by fixed legal rules, the requirements are stable and can be fully documented in advance, so building it phase by phase with formal sign-offs works well.' },
    ],
  },

  // ---------------------------------------------------------------- Robotics
  'robotics/pid-control': {
    objective: 'Explain how the proportional, integral and derivative terms combine to control a robot joint.',
    explanation: [
      'A PID controller is the most widely used feedback controller in robotics. It continuously computes the error e(t), the difference between the desired setpoint and the measured output, and produces a control signal u(t), for example a motor voltage, that drives the error to zero.',
      'The proportional term reacts to the present error, the integral term accumulates past error to remove any steady-state offset, and the derivative term predicts future error from its rate of change and damps oscillations.',
      'Tuning the three gains Kp, Ki and Kd is a trade-off between speed of response, overshoot and stability.',
    ],
    diagram: {
      title: 'PID feedback control loop', width: 750, height: 230,
      nodes: [
        { id: 'sp', label: 'Setpoint\nr(t)', x: 60, y: 70, h: 52, tone: 'slate' },
        { id: 'err', label: 'Error\ne(t)', x: 210, y: 70, h: 52, tone: 'orange' },
        { id: 'pid', label: 'PID\nController', x: 360, y: 70, h: 52, tone: 'primary' },
        { id: 'plant', label: 'Plant\n(robot joint)', x: 545, y: 70, h: 52, tone: 'sky' },
        { id: 'out', label: 'Output\ny(t)', x: 690, y: 70, h: 52, tone: 'green' },
        { id: 'sensor', label: 'Sensor\n(encoder)', x: 545, y: 170, h: 52, tone: 'slate' },
      ],
      edges: [
        { from: 'sp', to: 'err' },
        { from: 'err', to: 'pid' },
        { from: 'pid', to: 'plant', label: 'u(t)' },
        { from: 'plant', to: 'out' },
        { from: 'plant', to: 'sensor', label: 'measure' },
        { from: 'sensor', to: 'err', label: 'feedback y(t)' },
      ],
    },
    keyPoints: [
      'P: a larger Kp gives a faster response but more overshoot.',
      'I: removes steady-state error but can cause integral windup and oscillation.',
      'D: reduces overshoot and improves stability but amplifies sensor noise.',
      'Needs a sensor (such as an encoder) to measure the output for feedback.',
      'Ziegler–Nichols is a common tuning method.',
      'Used for joint position, wheel speed and drone attitude control.',
    ],
    formulas: [
      { name: 'Error', expr: 'e(t) = r(t) − y(t)' },
      { name: 'PID control law', expr: 'u(t) = K_p · e(t) + K_i · ∫ e(t) dt + K_d · de(t)/dt' },
    ],
    examples: [
      { title: 'Holding a robot arm at 90°', text: 'If the joint sits at 80°, e = 10° and the P term pushes the motor harder. If a 1° error remains because of the load, the I term slowly builds up until the error is zero. As the joint nears 90° quickly, the D term reduces the motor drive to avoid overshoot.' },
    ],
  },

  // ---------------------------------------------------------------- Data Analytics
  'data-analytics/descriptive-statistics': {
    objective: 'Calculate the mean, median, mode, variance and standard deviation of a data set.',
    explanation: [
      'Descriptive statistics summarise a data set with a few numbers instead of listing every value. They fall into two main groups: measures of central tendency, which describe the typical value, and measures of dispersion, which describe how spread out the values are.',
      'The mean is the average, the median is the middle value of the sorted data and the mode is the most frequent value. The mean is sensitive to outliers, so the median is often preferred for skewed data such as incomes.',
      'Variance is the average squared distance from the mean, and the standard deviation is its square root, which brings the spread back to the original units. Shape measures such as skewness describe how asymmetric the data is.',
    ],
    diagram: {
      title: 'Groups of descriptive statistics', width: 640, height: 200,
      nodes: [
        { id: 'root', label: 'Descriptive\nStatistics', x: 320, y: 40, h: 52, tone: 'primary' },
        { id: 'ct', label: 'Central Tendency\nmean · median · mode', x: 105, y: 150, h: 52, tone: 'sky' },
        { id: 'dp', label: 'Dispersion\nrange · variance · SD', x: 320, y: 150, h: 52, tone: 'green' },
        { id: 'sh', label: 'Shape\nskewness · kurtosis', x: 535, y: 150, h: 52, tone: 'orange' },
      ],
      edges: [
        { from: 'root', to: 'ct' }, { from: 'root', to: 'dp' }, { from: 'root', to: 'sh' },
      ],
    },
    keyPoints: [
      'Mean: the balance point of the data; affected by outliers.',
      'Median: the middle value; robust to outliers.',
      'Mode: the most frequent value; the only measure that works for categorical data.',
      'Range = maximum − minimum; quick but crude.',
      'Use n − 1 (not n) in the denominator for a sample variance.',
      'About 68% of normally distributed data lies within one standard deviation of the mean.',
    ],
    formulas: [
      { name: 'Mean', expr: 'x̄ = (Σ x_i) / n' },
      { name: 'Population variance', expr: 'σ^2 = Σ (x_i − μ)^2 / N' },
      { name: 'Sample variance', expr: 's^2 = Σ (x_i − x̄)^2 / (n − 1)', note: 'Standard deviation = √variance' },
    ],
    examples: [
      { title: 'Eight values', text: 'Data: 2, 4, 4, 4, 5, 5, 7, 9. Mean = 40 / 8 = 5. Median = (4 + 5) / 2 = 4.5. Mode = 4. The squared deviations sum to 32, so the population variance = 32 / 8 = 4 and σ = 2. The sample variance = 32 / 7 ≈ 4.57, so s ≈ 2.14.' },
    ],
  },
}
