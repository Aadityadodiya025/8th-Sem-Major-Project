// ===== MOCK DATA FOR AI SMART NOTES =====

export interface Note {
  id: string;
  title: string;
  content: string;
  concepts: string[];
  createdAt: string;
  updatedAt: string;
  category: string;
}

export interface Concept {
  id: string;
  name: string;
  category: string;
  mastery: number; // 0-100
  noteCount: number;
  relatedConcepts: string[];
  description: string;
}

export interface GraphNode {
  id: string;
  label: string;
  category: string;
  size: number;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  explanation: string;
  strength: number;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  concept: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export const CATEGORIES = {
  'machine-learning': { color: '#8b5cf6', label: 'Machine Learning' },
  'neural-networks': { color: '#00e5ff', label: 'Neural Networks' },
  'mathematics': { color: '#a855f7', label: 'Mathematics' },
  'programming': { color: '#06b6d4', label: 'Programming' },
  'data-science': { color: '#c084fc', label: 'Data Science' },
  'nlp': { color: '#22d3ee', label: 'NLP' },
  'computer-vision': { color: '#7c3aed', label: 'Computer Vision' },
} as const;

export const mockNotes: Note[] = [
  {
    id: 'n1',
    title: 'Introduction to Neural Networks',
    content: 'Neural networks are computing systems inspired by biological neural networks. They consist of layers of interconnected nodes (neurons) that process information using connectionist approaches. Key concepts include backpropagation, activation functions, and gradient descent.',
    concepts: ['Neural Networks', 'Backpropagation', 'Activation Functions', 'Gradient Descent'],
    createdAt: '2025-03-28T10:00:00Z',
    updatedAt: '2025-03-29T15:30:00Z',
    category: 'neural-networks',
  },
  {
    id: 'n2',
    title: 'Supervised Learning Fundamentals',
    content: 'Supervised learning uses labeled training data to learn a mapping function. Common algorithms include linear regression, decision trees, and support vector machines. Loss functions measure prediction error.',
    concepts: ['Supervised Learning', 'Linear Regression', 'Decision Trees', 'Loss Functions'],
    createdAt: '2025-03-25T08:00:00Z',
    updatedAt: '2025-03-26T12:00:00Z',
    category: 'machine-learning',
  },
  {
    id: 'n3',
    title: 'Natural Language Processing Basics',
    content: 'NLP enables computers to understand human language. Key techniques include tokenization, word embeddings, and transformers. BERT and GPT are landmark models in the field.',
    concepts: ['NLP', 'Tokenization', 'Word Embeddings', 'Transformers', 'BERT'],
    createdAt: '2025-03-20T09:00:00Z',
    updatedAt: '2025-03-21T14:00:00Z',
    category: 'nlp',
  },
  {
    id: 'n4',
    title: 'Convolutional Neural Networks',
    content: 'CNNs are specialized for processing grid-like data such as images. They use convolutional layers to detect features like edges and textures. Pooling layers reduce dimensionality.',
    concepts: ['CNN', 'Convolutional Layers', 'Pooling', 'Feature Detection', 'Image Classification'],
    createdAt: '2025-03-18T11:00:00Z',
    updatedAt: '2025-03-19T16:00:00Z',
    category: 'computer-vision',
  },
  {
    id: 'n5',
    title: 'Data Preprocessing Techniques',
    content: 'Data preprocessing transforms raw data into a clean dataset. Steps include normalization, handling missing values, feature scaling, and encoding categorical variables.',
    concepts: ['Data Preprocessing', 'Normalization', 'Feature Scaling', 'Missing Values'],
    createdAt: '2025-03-15T07:00:00Z',
    updatedAt: '2025-03-16T10:00:00Z',
    category: 'data-science',
  },
  {
    id: 'n6',
    title: 'Gradient Descent Optimization',
    content: 'Gradient descent is an iterative optimization algorithm. Variants include SGD, Adam, and RMSProp. Learning rate scheduling improves convergence. Momentum helps escape local minima.',
    concepts: ['Gradient Descent', 'SGD', 'Adam Optimizer', 'Learning Rate', 'Momentum'],
    createdAt: '2025-03-12T13:00:00Z',
    updatedAt: '2025-03-13T17:00:00Z',
    category: 'mathematics',
  },
];

export const mockConcepts: Concept[] = [
  { id: 'c1', name: 'Neural Networks', category: 'neural-networks', mastery: 85, noteCount: 5, relatedConcepts: ['Backpropagation', 'Activation Functions', 'Deep Learning'], description: 'Computing systems inspired by biological neural networks' },
  { id: 'c2', name: 'Backpropagation', category: 'neural-networks', mastery: 72, noteCount: 3, relatedConcepts: ['Neural Networks', 'Gradient Descent', 'Loss Functions'], description: 'Algorithm for training neural networks using error propagation' },
  { id: 'c3', name: 'Gradient Descent', category: 'mathematics', mastery: 90, noteCount: 4, relatedConcepts: ['Backpropagation', 'Learning Rate', 'SGD', 'Adam Optimizer'], description: 'Iterative optimization algorithm for finding function minima' },
  { id: 'c4', name: 'Transformers', category: 'nlp', mastery: 65, noteCount: 2, relatedConcepts: ['Attention Mechanism', 'BERT', 'NLP', 'Word Embeddings'], description: 'Architecture using self-attention mechanisms' },
  { id: 'c5', name: 'CNN', category: 'computer-vision', mastery: 78, noteCount: 3, relatedConcepts: ['Convolutional Layers', 'Pooling', 'Feature Detection'], description: 'Neural networks specialized for image processing' },
  { id: 'c6', name: 'Supervised Learning', category: 'machine-learning', mastery: 92, noteCount: 6, relatedConcepts: ['Linear Regression', 'Decision Trees', 'Loss Functions'], description: 'Learning from labeled training data' },
  { id: 'c7', name: 'Activation Functions', category: 'neural-networks', mastery: 88, noteCount: 3, relatedConcepts: ['Neural Networks', 'ReLU', 'Sigmoid'], description: 'Functions that determine neuron output' },
  { id: 'c8', name: 'Loss Functions', category: 'mathematics', mastery: 75, noteCount: 4, relatedConcepts: ['Gradient Descent', 'Backpropagation', 'MSE'], description: 'Functions measuring prediction error' },
  { id: 'c9', name: 'Word Embeddings', category: 'nlp', mastery: 60, noteCount: 2, relatedConcepts: ['NLP', 'Transformers', 'Word2Vec'], description: 'Dense vector representations of words' },
  { id: 'c10', name: 'Data Preprocessing', category: 'data-science', mastery: 95, noteCount: 5, relatedConcepts: ['Normalization', 'Feature Scaling', 'Missing Values'], description: 'Transforming raw data into clean datasets' },
  { id: 'c11', name: 'Deep Learning', category: 'neural-networks', mastery: 70, noteCount: 4, relatedConcepts: ['Neural Networks', 'CNN', 'RNN', 'Transformers'], description: 'Multi-layer neural network architectures' },
  { id: 'c12', name: 'Attention Mechanism', category: 'nlp', mastery: 55, noteCount: 2, relatedConcepts: ['Transformers', 'BERT', 'Self-Attention'], description: 'Mechanism allowing models to focus on relevant parts' },
  { id: 'c13', name: 'Feature Detection', category: 'computer-vision', mastery: 80, noteCount: 3, relatedConcepts: ['CNN', 'Convolutional Layers', 'Edge Detection'], description: 'Identifying meaningful patterns in data' },
  { id: 'c14', name: 'Learning Rate', category: 'mathematics', mastery: 82, noteCount: 3, relatedConcepts: ['Gradient Descent', 'Adam Optimizer', 'SGD'], description: 'Step size in optimization algorithms' },
  { id: 'c15', name: 'BERT', category: 'nlp', mastery: 50, noteCount: 1, relatedConcepts: ['Transformers', 'Attention Mechanism', 'NLP'], description: 'Pre-trained language understanding model' },
  { id: 'c16', name: 'Normalization', category: 'data-science', mastery: 88, noteCount: 4, relatedConcepts: ['Data Preprocessing', 'Feature Scaling', 'Batch Normalization'], description: 'Scaling data to standard ranges' },
];

export const mockGraphNodes: GraphNode[] = [
  { id: 'gn1', label: 'Neural Networks', category: 'neural-networks', size: 50 },
  { id: 'gn2', label: 'Backpropagation', category: 'neural-networks', size: 35 },
  { id: 'gn3', label: 'Gradient Descent', category: 'mathematics', size: 45 },
  { id: 'gn4', label: 'Transformers', category: 'nlp', size: 42 },
  { id: 'gn5', label: 'CNN', category: 'computer-vision', size: 40 },
  { id: 'gn6', label: 'Supervised Learning', category: 'machine-learning', size: 48 },
  { id: 'gn7', label: 'Activation Functions', category: 'neural-networks', size: 32 },
  { id: 'gn8', label: 'Loss Functions', category: 'mathematics', size: 35 },
  { id: 'gn9', label: 'Word Embeddings', category: 'nlp', size: 30 },
  { id: 'gn10', label: 'Data Preprocessing', category: 'data-science', size: 38 },
  { id: 'gn11', label: 'Deep Learning', category: 'neural-networks', size: 46 },
  { id: 'gn12', label: 'Attention Mechanism', category: 'nlp', size: 36 },
  { id: 'gn13', label: 'Feature Detection', category: 'computer-vision', size: 28 },
  { id: 'gn14', label: 'Learning Rate', category: 'mathematics', size: 28 },
  { id: 'gn15', label: 'BERT', category: 'nlp', size: 34 },
  { id: 'gn16', label: 'Normalization', category: 'data-science', size: 30 },
];

export const mockGraphEdges: GraphEdge[] = [
  { id: 'ge1', source: 'gn1', target: 'gn2', label: 'uses', explanation: 'Neural networks use backpropagation as their primary training algorithm to compute gradients and update weights across layers.', strength: 0.95 },
  { id: 'ge2', source: 'gn2', target: 'gn3', label: 'relies on', explanation: 'Backpropagation relies on gradient descent to iteratively minimize the loss function by computing partial derivatives.', strength: 0.9 },
  { id: 'ge3', source: 'gn1', target: 'gn7', label: 'contains', explanation: 'Neural networks contain activation functions in each neuron to introduce non-linearity into the model.', strength: 0.85 },
  { id: 'ge4', source: 'gn1', target: 'gn11', label: 'evolved into', explanation: 'Deep learning evolved from neural networks by stacking many hidden layers, enabling hierarchical feature learning.', strength: 0.92 },
  { id: 'ge5', source: 'gn4', target: 'gn12', label: 'introduces', explanation: 'The Transformer architecture introduced the self-attention mechanism, allowing models to weigh the importance of different input tokens.', strength: 0.95 },
  { id: 'ge6', source: 'gn4', target: 'gn9', label: 'processes', explanation: 'Transformers process word embeddings as input, applying attention to capture contextual relationships between words.', strength: 0.8 },
  { id: 'ge7', source: 'gn4', target: 'gn15', label: 'inspired', explanation: 'BERT was built upon the Transformer architecture, specifically using its encoder component for bidirectional language understanding.', strength: 0.9 },
  { id: 'ge8', source: 'gn5', target: 'gn13', label: 'performs', explanation: 'CNNs perform feature detection by applying learned convolutional filters that recognize patterns like edges, textures, and objects.', strength: 0.88 },
  { id: 'ge9', source: 'gn5', target: 'gn11', label: 'is type of', explanation: 'CNNs are a specialized type of deep learning architecture designed specifically for processing grid-structured data like images.', strength: 0.85 },
  { id: 'ge10', source: 'gn6', target: 'gn8', label: 'optimizes', explanation: 'Supervised learning optimizes loss functions to minimize the difference between predicted and actual labels in training data.', strength: 0.87 },
  { id: 'ge11', source: 'gn3', target: 'gn14', label: 'controlled by', explanation: 'Gradient descent is controlled by the learning rate, which determines the step size during parameter updates.', strength: 0.9 },
  { id: 'ge12', source: 'gn3', target: 'gn8', label: 'minimizes', explanation: 'Gradient descent minimizes loss functions by iteratively adjusting parameters in the direction of steepest descent.', strength: 0.93 },
  { id: 'ge13', source: 'gn10', target: 'gn16', label: 'includes', explanation: 'Data preprocessing includes normalization as a key step to scale features to comparable ranges for better model performance.', strength: 0.85 },
  { id: 'ge14', source: 'gn11', target: 'gn4', label: 'includes', explanation: 'Deep learning includes Transformers as one of its most powerful architecture families, revolutionizing NLP and beyond.', strength: 0.88 },
  { id: 'ge15', source: 'gn6', target: 'gn1', label: 'uses', explanation: 'Supervised learning commonly uses neural networks as function approximators to learn complex input-output mappings.', strength: 0.82 },
];

export const mockFlashcards: Flashcard[] = [
  { id: 'f1', question: 'What is the primary purpose of backpropagation in neural networks?', answer: 'Backpropagation computes the gradient of the loss function with respect to each weight by propagating errors backward through the network, enabling efficient weight updates via gradient descent.', concept: 'Backpropagation', difficulty: 'medium' },
  { id: 'f2', question: 'How does the attention mechanism work in Transformers?', answer: 'The attention mechanism computes a weighted sum of values (V) based on the compatibility of queries (Q) and keys (K). It uses the formula: Attention(Q,K,V) = softmax(QK^T / √d_k)V, allowing the model to focus on relevant parts of the input sequence.', concept: 'Attention Mechanism', difficulty: 'hard' },
  { id: 'f3', question: 'What is the difference between supervised and unsupervised learning?', answer: 'Supervised learning trains on labeled data with known input-output pairs, while unsupervised learning discovers hidden patterns in unlabeled data without predefined outcomes.', concept: 'Supervised Learning', difficulty: 'easy' },
  { id: 'f4', question: 'Why is ReLU preferred over Sigmoid as an activation function?', answer: 'ReLU (Rectified Linear Unit) is preferred because it mitigates the vanishing gradient problem, is computationally efficient (simple thresholding), and promotes sparse activation. Sigmoid saturates at extreme values, causing gradients to approach zero.', concept: 'Activation Functions', difficulty: 'medium' },
  { id: 'f5', question: 'What makes Convolutional Neural Networks effective for image processing?', answer: 'CNNs exploit local spatial correlations through convolutional filters (parameter sharing), use pooling for translation invariance and dimensionality reduction, and learn hierarchical feature representations from edges to complex objects.', concept: 'CNN', difficulty: 'medium' },
  { id: 'f6', question: 'What is the purpose of feature scaling in data preprocessing?', answer: 'Feature scaling normalizes the range of independent variables so that each feature contributes proportionally to the distance calculations and gradient updates, preventing features with larger scales from dominating the learning process.', concept: 'Data Preprocessing', difficulty: 'easy' },
  { id: 'f7', question: 'Explain the concept of learning rate in gradient descent.', answer: 'The learning rate controls the step size of parameter updates. Too high causes overshooting and divergence; too low leads to slow convergence and potential local minima trapping. Techniques like learning rate scheduling and adaptive methods (Adam) help balance this.', concept: 'Learning Rate', difficulty: 'medium' },
  { id: 'f8', question: 'What is BERT and how does it differ from GPT?', answer: 'BERT (Bidirectional Encoder Representations from Transformers) uses bidirectional context by masking tokens and predicting them. GPT uses autoregressive (left-to-right) generation. BERT excels at understanding tasks; GPT excels at generation tasks.', concept: 'BERT', difficulty: 'hard' },
];

export const mockLearningPath = [
  { id: 'lp1', name: 'Data Preprocessing', status: 'completed' as const, mastery: 95 },
  { id: 'lp2', name: 'Supervised Learning', status: 'completed' as const, mastery: 92 },
  { id: 'lp3', name: 'Neural Networks', status: 'completed' as const, mastery: 85 },
  { id: 'lp4', name: 'Gradient Descent', status: 'completed' as const, mastery: 90 },
  { id: 'lp5', name: 'Deep Learning', status: 'in-progress' as const, mastery: 70 },
  { id: 'lp6', name: 'CNN', status: 'in-progress' as const, mastery: 78 },
  { id: 'lp7', name: 'Transformers', status: 'upcoming' as const, mastery: 65 },
  { id: 'lp8', name: 'Attention Mechanism', status: 'upcoming' as const, mastery: 55 },
  { id: 'lp9', name: 'BERT', status: 'locked' as const, mastery: 50 },
];

export const mockWeakTopics = [
  { name: 'BERT', mastery: 50, suggestion: 'Review transformer encoder architecture' },
  { name: 'Attention Mechanism', mastery: 55, suggestion: 'Practice computing attention scores' },
  { name: 'Word Embeddings', mastery: 60, suggestion: 'Study Word2Vec and GloVe models' },
  { name: 'Transformers', mastery: 65, suggestion: 'Build a simple transformer from scratch' },
];

export const mockStats = {
  totalNotes: 24,
  totalConcepts: 67,
  weakTopics: 8,
  studyStreak: 12,
  avgMastery: 76,
  notesThisWeek: 5,
  conceptsLinked: 142,
  flashcardsReviewed: 38,
};

// ===== CHART DATA =====

export const mockWeeklyActivity = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  notes: [3, 5, 2, 7, 4, 6, 3],
  concepts: [8, 12, 6, 18, 10, 15, 9],
  flashcards: [5, 8, 3, 12, 7, 10, 6],
};

export const mockMasteryHistory = {
  labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
  overall: [42, 48, 55, 58, 63, 68, 72, 76],
  ml: [50, 55, 60, 65, 72, 78, 82, 85],
  nlp: [30, 35, 40, 45, 48, 52, 58, 62],
};

export const mockSparklines = {
  notes: [2, 3, 1, 5, 4, 6, 3],
  concepts: [5, 8, 6, 12, 9, 15, 11],
  mastery: [70, 71, 72, 73, 74, 75, 76],
  streak: [6, 7, 8, 9, 10, 11, 12],
};

export const mockStudyHeatmap = [
  // 4 weeks × 7 days = 28 cells, intensity 0–4
  0, 1, 2, 0, 3, 1, 0,
  1, 2, 3, 1, 4, 2, 1,
  0, 3, 2, 4, 3, 1, 2,
  2, 4, 3, 2, 4, 3, 1,
];

export const mockCategoryDistribution = Object.entries(CATEGORIES).map(([key, val]) => ({
  category: key,
  label: val.label,
  color: val.color,
  count: mockConcepts.filter((c) => c.category === key).length,
}));

