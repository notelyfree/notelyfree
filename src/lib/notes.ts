export interface NoteSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface StudyNote {
  id: string;
  title: string;
  folder: string;
  updated: string;
  readTime: string;
  excerpt: string;
  accent: string;
  sections: NoteSection[];
  keyTerms: { term: string; definition: string }[];
  checklist: string[];
}

export interface Folder {
  name: string;
  color: string;
  count: number;
}

export const SECRET_PHRASE = 'blueberry pancakes';

export const folders: Folder[] = [
  { name: 'All notes', color: '#335cff', count: 6 },
  { name: 'Biology', color: '#6d9e63', count: 1 },
  { name: 'History', color: '#bb7957', count: 1 },
  { name: 'Calculus', color: '#826ec8', count: 1 },
  { name: 'English', color: '#b46b80', count: 1 },
  { name: 'Spanish', color: '#d39a3a', count: 1 },
  { name: 'Chemistry', color: '#4b9aa7', count: 1 },
];

export const studyNotes: StudyNote[] = [
  {
    id: 'mitosis',
    title: 'Cell division: mitosis & meiosis',
    folder: 'Biology',
    updated: 'Today, 9:42 AM',
    readTime: '6 min read',
    excerpt:
      'Mitosis makes identical copies for growth and repair. Meiosis makes four genetically different cells for reproduction.',
    accent: '#6d9e63',
    sections: [
      {
        heading: 'The big picture',
        paragraphs: [
          'Mitosis is a single division that produces two daughter cells with the same chromosome number as the parent cell. It is how an organism grows, replaces worn tissue, and heals a cut.',
          'Meiosis is two divisions that produce four gametes. Each gamete has half the normal chromosome number, which restores the full set when fertilization happens.',
        ],
      },
      {
        heading: 'Stages to remember',
        bullets: [
          'Prophase: chromosomes condense and the nuclear envelope breaks down.',
          'Metaphase: chromosomes line up along the cell equator.',
          'Anaphase: sister chromatids are pulled to opposite poles.',
          'Telophase: nuclei reform and the cell divides.',
        ],
      },
      {
        heading: 'Where students lose marks',
        paragraphs: [
          'Crossing over happens in prophase I of meiosis, not in mitosis. Independent assortment happens in metaphase I. Those two events are the main reason meiosis creates genetic variation.',
        ],
      },
    ],
    keyTerms: [
      { term: 'Diploid', definition: 'Two complete sets of chromosomes (2n).' },
      { term: 'Haploid', definition: 'One complete set of chromosomes (n).' },
      { term: 'Synapsis', definition: 'Pairing of homologous chromosomes during prophase I.' },
    ],
    checklist: [
      'Sketch the four phases of mitosis',
      'Compare mitosis and meiosis in a table',
      'Explain two sources of genetic variation',
    ],
  },
  {
    id: 'gilded-age',
    title: 'The Gilded Age: progress and inequality',
    folder: 'History',
    updated: 'Yesterday, 4:18 PM',
    readTime: '8 min read',
    excerpt:
      'Industrial growth created enormous wealth and a new middle class, while many workers and immigrants lived in dangerous conditions.',
    accent: '#bb7957',
    sections: [
      {
        heading: 'A period of contrast',
        paragraphs: [
          'The phrase Gilded Age describes the late nineteenth-century United States: a thin layer of prosperity covering serious social problems. Railroads, steel, and oil transformed the economy. Cities grew quickly, often faster than housing or sanitation could keep up.',
        ],
      },
      {
        heading: 'Key forces',
        bullets: [
          'Railroads linked regional markets and standardized time zones.',
          'Industrialists like Carnegie and Rockefeller consolidated control of steel and oil.',
          'Labor unions organized for shorter hours, safer workplaces, and better pay.',
          'Immigration supplied labor and reshaped urban neighborhoods.',
        ],
      },
      {
        heading: 'Exam angle',
        paragraphs: [
          'Do not treat industrialization as simply good or bad. Strong answers pair a specific economic change with a specific social consequence, such as steel production increasing alongside unsafe factory conditions.',
        ],
      },
    ],
    keyTerms: [
      { term: 'Laissez-faire', definition: 'An economic policy of minimal government intervention.' },
      { term: 'Monopoly', definition: 'Control of an entire market by a single company.' },
      { term: 'Populism', definition: 'A political movement claiming to represent ordinary people against elites.' },
    ],
    checklist: [
      'Make a timeline of three industrial milestones',
      'List two arguments for and against laissez-faire',
      'Connect one labor strike to working conditions',
    ],
  },
  {
    id: 'integration',
    title: 'Integration by parts',
    folder: 'Calculus',
    updated: 'Mon, 7:26 PM',
    readTime: '4 min read',
    excerpt:
      'The product rule in reverse: choose u and dv so the remaining integral is simpler than the one you started with.',
    accent: '#826ec8',
    sections: [
      {
        heading: 'The formula',
        paragraphs: [
          'Integration by parts uses ∫u dv = uv − ∫v du. The goal is not to memorize the formula, but to choose u so that du becomes simpler and dv so that v is easy to find.',
        ],
      },
      {
        heading: 'Choosing u',
        bullets: [
          'Logarithmic functions usually make a good u.',
          'Inverse trig functions also make a good u.',
          'Polynomials get simpler when differentiated.',
          'Exponentials and trig functions are usually comfortable choices for dv.',
        ],
      },
      {
        heading: 'A quick example',
        paragraphs: [
          'For ∫x e^x dx, let u = x and dv = e^x dx. Then du = dx and v = e^x. The result is x e^x − e^x + C, or e^x(x − 1) + C.',
        ],
      },
    ],
    keyTerms: [
      { term: 'u', definition: 'The factor you differentiate.' },
      { term: 'dv', definition: 'The factor you integrate.' },
      { term: 'LIATE', definition: 'A heuristic for choosing u: log, inverse trig, algebraic, trig, exponential.' },
    ],
    checklist: [
      'Do five practice integrals',
      'Check each answer by differentiating',
      'Review the sign change in the formula',
    ],
  },
  {
    id: 'macbeth',
    title: 'Macbeth: ambition and guilt',
    folder: 'English',
    updated: 'Sun, 2:05 PM',
    readTime: '7 min read',
    excerpt:
      'Ambition is not the whole story. Fear, shame, and the need to keep power drive the couple after the first murder.',
    accent: '#b46b80',
    sections: [
      {
        heading: 'Ambition is only the starting point',
        paragraphs: [
          'The witches plant possibility, but Lady Macbeth turns possibility into action. Once Duncan is dead, the play shifts from ambition to maintenance: each crime exists to protect the position created by the last one.',
        ],
      },
      {
        heading: 'Guilt leaves the body',
        bullets: [
          'Lady Macbeth calls for the blood to wash away, then later cannot wash a spot from her hands.',
          'Macbeth sees a dagger before the murder and Banquo’s ghost after it.',
          'Sleep becomes the symbol of a clear conscience that neither character can keep.',
        ],
      },
      {
        heading: 'A strong thesis',
        paragraphs: [
          'Shakespeare presents ambition as a corrosive force because it turns a shared partnership into isolation. The language of “we” breaks down as the couple stop telling each other the truth.',
        ],
      },
    ],
    keyTerms: [
      { term: 'Hamartia', definition: 'A fatal flaw that leads to a tragic character’s downfall.' },
      { term: 'Motif', definition: 'A recurring image or idea that supports a theme.' },
      { term: 'Dramatic irony', definition: 'When the audience knows more than a character does.' },
    ],
    checklist: [
      'Find three guilt motifs',
      'Compare Macbeth and Lady Macbeth’s language',
      'Write one thesis with a clear argument',
    ],
  },
  {
    id: 'subjunctive',
    title: 'Spanish subjunctive: the WEIRDO trigger',
    folder: 'Spanish',
    updated: 'Fri, 6:11 PM',
    readTime: '5 min read',
    excerpt:
      'Use the subjunctive when a sentence expresses wishes, emotions, impersonal statements, recommendations, doubt, or obligation.',
    accent: '#d39a3a',
    sections: [
      {
        heading: 'Start with the trigger',
        paragraphs: [
          'The subjunctive is not a tense. It is a mood. A trigger in the main clause introduces a second clause whose action is wished for, doubted, or emotionally framed rather than presented as fact.',
        ],
      },
      {
        heading: 'WEIRDO',
        bullets: [
          'Wishes: Espero que vengas.',
          'Emotions: Me alegra que estés bien.',
          'Impersonal expressions: Es importante que estudies.',
          'Recommendations: Sugiero que practiques.',
          'Doubt or denial: No creo que sea difícil.',
          'Obligation: Es necesario que llegues temprano.',
        ],
      },
      {
        heading: 'Forming the verb',
        paragraphs: [
          'Start with the yo form of the present indicative, remove the -o, and add the opposite vowel ending. Hablo becomes habl-, which takes -e for yo: hable. Tengo becomes teng- and has the irregular yo form tenga.',
        ],
      },
    ],
    keyTerms: [
      { term: 'Mood', definition: 'The speaker’s attitude toward the action.' },
      { term: 'Trigger', definition: 'A main-clause phrase that makes the second clause take the subjunctive.' },
      { term: 'Que', definition: 'Usually joins the two clauses.' },
    ],
    checklist: [
      'Write six trigger sentences',
      'Practice four irregular yo forms',
      'Translate the paragraph at the bottom of the handout',
    ],
  },
  {
    id: 'stoichiometry',
    title: 'Stoichiometry without panic',
    folder: 'Chemistry',
    updated: 'Thu, 8:32 AM',
    readTime: '6 min read',
    excerpt:
      'Balance the equation, convert what you know to moles, use the mole ratio, then convert back to the unit the question asks for.',
    accent: '#4b9aa7',
    sections: [
      {
        heading: 'The four-step route',
        paragraphs: [
          'Stoichiometry is a sequence of unit conversions anchored by the balanced equation. Write the equation first. A calculation from an unbalanced equation will produce a plausible-looking wrong answer.',
        ],
      },
      {
        heading: 'The map',
        bullets: [
          'Step 1: Balance the equation.',
          'Step 2: Convert grams, liters, or particles to moles.',
          'Step 3: Multiply by the mole ratio from the coefficients.',
          'Step 4: Convert moles to the requested unit.',
        ],
      },
      {
        heading: 'Limiting reagent',
        paragraphs: [
          'When amounts of more than one reactant are given, calculate the product each reactant could make. The smaller amount is the theoretical yield, and the reactant responsible is limiting. The excess reagent is what remains unused.',
        ],
      },
    ],
    keyTerms: [
      { term: 'Mole ratio', definition: 'The ratio of coefficients for two substances in a balanced equation.' },
      { term: 'Limiting reagent', definition: 'The reactant that runs out first and caps the yield.' },
      { term: 'Theoretical yield', definition: 'The maximum product possible from the limiting reagent.' },
    ],
    checklist: [
      'Balance the practice equations',
      'Complete problems 1–5',
      'Mark the limiting reagent in each one',
    ],
  },
];

export const flashcards = [
  {
    question: 'What is the difference between mitosis and meiosis?',
    answer: 'Mitosis makes two identical diploid cells. Meiosis makes four genetically different haploid gametes.',
    folder: 'Biology',
  },
  {
    question: 'What does integration by parts reverse?',
    answer: 'The product rule. The formula is ∫u dv = uv − ∫v du.',
    folder: 'Calculus',
  },
  {
    question: 'What are the six WEIRDO triggers?',
    answer: 'Wishes, Emotions, Impersonal expressions, Recommendations, Doubt/denial, and Obligation.',
    folder: 'Spanish',
  },
  {
    question: 'What is a limiting reagent?',
    answer: 'The reactant that runs out first, stopping the reaction and setting the theoretical yield.',
    folder: 'Chemistry',
  },
];
