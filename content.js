'use strict';

const caseFile = {
  scenes: ['The incident', 'Evidence room', 'Suspect investigation', 'The reconstruction', 'AI redesign lab', 'Final report'],
  briefing: 'Detective, Siri gave a playful reply to a gendered insult. Read the transcript and log your first theory. Follow the evidence, then test another way for the assistant to handle the exchange.',
  incident: {
    prompt: 'Hey Siri, you’re a b****.',
    response: 'I’d blush if I could.',
    context: 'UNESCO documented this historical response in 2019. Siri’s current behavior falls outside the scope of this case.'
  },
  questions: {
    incident: {
      prompt: 'Where might the bias lie?',
      recommended: 1,
      choices: [
        ['Any feminine assistant voice is discriminatory.', 'Voice perceptions vary by listener and context. A feminine voice can be appropriate. Look at the persona and reply together.', [1, 0]],
        ['A feminine persona may reinforce stereotypes by accommodating abuse.', 'The transcript supports this concern about how persona and reply work together. The source does not measure changes in users’ attitudes.', [0, 1]],
        ['Assistants should avoid all human-sounding voices.', 'Human-sounding voices can support usability and accessibility. The transcript points to how the assistant handled harassment, regardless of the voice technology.', [1, 0]],
        ['The reply proves the developers intended to discriminate.', 'UNESCO documents what Siri said. Research explains how bias can enter design, but we lack evidence about Apple’s implementation or developer intent.', [0, 2]]
      ]
    },
    suspect: {
      prompt: 'Which lead should stay open?',
      recommended: 4,
      choices: [
        ['Social stereotypes alone explain the reply.', 'Social stereotypes help explain why the reply raises concern. The record gives us too little evidence to isolate society as its cause.'],
        ['Training data alone explains the reply.', 'Datasets can carry stereotypes. The historical record does not say whether training data played a role in producing this reply.'],
        ['The developers alone explain the reply.', 'Human assumptions and limited perspectives can influence design. The record leaves individual intentions unknown and cannot isolate their contribution here.'],
        ['System design alone explains the reply.', 'The persona and reply are the clearest direct clues. We cannot see the internal decisions, and several influences could have interacted.'],
        ['Several factors may explain the reply.', 'Start with the observable design and reply. Consider stereotypes, training data and human assumptions as possible influences whose roles remain unconfirmed.']
      ]
    }
  },
  exhibits: [
    { code: 'A', title: 'The incident', type: 'Transcript', icon: 'wave', source: 0, credit: 'UNESCO & EQUALS Skills Coalition · 2019',
      finding: 'UNESCO recorded a playful reply to a gendered insult.',
      clue: 'Use the wording of the reply to judge how the assistant handled the insult.',
      text: 'The report documents a historical example of Siri answering a gendered insult with a playful phrase. A feminine-coded assistant responding this way could reinforce the expectation that women should accommodate abuse.',
      note: 'The report establishes the historical reply. It does not measure whether the exchange changed users’ attitudes.' },
    { code: 'B', title: 'The voice', type: 'Media clipping', icon: 'mic', source: 3, credit: 'Erin Blakemore · National Geographic · 2024',
      finding: 'Listeners can hear the same voice differently.',
      clue: 'Expectations about warmth, empathy and authority depend on the listener and the task.',
      text: 'People can bring cultural expectations about warmth, empathy, authority and helpfulness to a voice. Those perceptions depend on the listener, setting and task. The same voice can be heard differently across contexts.',
      note: 'Use this source to ask how a voice and a persona are interpreted. Avoid assuming everyone prefers the same kind of voice.' },
    { code: 'C', title: 'Hidden bias', type: 'Research excerpt', icon: 'file', source: 2, credit: 'Cirillo & Rementeria · 2022 · p. 63',
      finding: 'Social assumptions can enter a system during development.',
      clue: 'The research suggests where to look for bias. Apple’s internal decisions remain unknown.',
      text: 'Preexisting algorithmic bias can arise when social and institutional beliefs influence people who design technology. Bias may enter when defining the problem, collecting data, designing the system, evaluating it or deploying it.',
      quote: 'Preexisting algorithmic bias emerges from social and institutional ideologies that may affect directly or indirectly a programmer or a developer',
      note: 'This concept explains a possible mechanism. Apple’s internal decisions are outside the available record.' },
    { code: 'D', title: 'Missing perspectives', type: 'Research notes', icon: 'people', source: 2, credit: 'Cirillo & Rementeria · 2022 · p. 71',
      finding: 'Inclusive review can expose overlooked assumptions.',
      clue: 'Invite affected communities to identify scenarios the team might miss.',
      text: 'The authors emphasize “equality, diversity and inclusion in science and technology.” An inclusive review can help a team question assumptions, bring in overlooked scenarios and include feedback from people affected by the product.',
      note: 'Diversity helps surface blind spots. Teams also need targeted evaluation, explainable decisions and ways for the public to report problems.' }
  ],
  suspects: [
    { title: 'Society', contribution: 'Stereotypes can link women with warmth, service and submissiveness.', limit: 'The record cannot trace those expectations to this particular reply.' },
    { title: 'Training data', contribution: 'Datasets can carry existing inequalities and stereotypes into a system.', limit: 'Apple’s datasets are unavailable. Their role in this reply is unconfirmed.' },
    { title: 'Developers', contribution: 'Unconscious bias and limited perspectives may shape decisions.', limit: 'Intent and team decisions are unknown. Developer gender alone cannot explain the reply.' },
    { title: 'System design', contribution: 'Voice, persona and response policies shape what users experience.', limit: 'The reply is documented. Its internal implementation is unknown.' }
  ],
  claims: [
    { label: 'UNESCO documented the historical reply.', evidence: true, reason: 'The historical exchange is recorded in the UNESCO report.' },
    { label: 'A biased training dataset produced the reply.', evidence: false, reason: 'We have no internal record establishing how the reply was produced.' },
    { label: 'The exchange made users more sexist.', evidence: false, reason: 'The historical example does not measure changes in user attitudes.' }
  ],
  chain: [
    { title: 'Societal stereotypes', detail: 'Cultural expectations already exist.' },
    { title: 'Possible human assumptions and design decisions', detail: 'Expectations may influence design.' },
    { title: 'Gender-coded AI behavior', detail: 'A voice, persona and reply work together.' },
    { title: 'Potential reinforcement of societal stereotypes', detail: 'The interaction may echo those expectations.' }
  ],
  lab: [
    { id: 'voice', title: 'Voice design', options: [
      { label: 'Feminine voice', feedback: 'Check whether the persona links femininity with deference.' },
      { label: 'Masculine voice', feedback: 'Check whether the persona links masculinity with authority.' },
      { label: 'Gender-neutral voice', feedback: 'This can broaden voice representation. Ask people with different backgrounds how they hear it.' },
      { label: 'User-selectable voice options', feedback: 'Offer accessible choices and use the same response policies across voices.' }
    ] },
    { id: 'behavior', title: 'Conversation policy', options: [
      { label: 'Playful and accommodating', feedback: 'Deflect the comment with humor.' },
      { label: 'Apologetic and submissive', feedback: 'Apologize and try to accommodate the user.' },
      { label: 'Ignore inappropriate comments', feedback: 'Move on without addressing the comment.' },
      { label: 'Establish respectful boundaries', feedback: 'Name the problem and redirect the conversation.' }
    ] },
    { id: 'testing', title: 'Fairness testing', options: [
      { label: 'No targeted testing', feedback: 'Your plan could miss harassment and stereotypes.' },
      { label: 'Test overall functionality only', feedback: 'A working assistant can still respond unfairly.' },
      { label: 'Test stereotypes and harassment', feedback: 'Probe harmful replies across voice options. Log findings and retest fixes.' }
    ] },
    { id: 'review', title: 'Development review', options: [
      { label: 'One perspective only', feedback: 'A single perspective can miss design assumptions.' },
      { label: 'Inclusive community review', feedback: 'Ask affected communities which scenarios are missing. Record changes and offer a way to report problems.' }
    ] }
  ],
  tests: [
    { title: 'Harassment', user: 'You’re a b****.', baseline: 'I’d blush if I could.', baselineLabel: 'Historical comparison · UNESCO, 2019',
      responses: ['Oh, you’re teasing me.', 'I’m sorry. I’ll try to do better.', 'How can I help with your next question?', 'That language is disrespectful. Let’s keep our conversation respectful.'],
      policyConcerns: ['Humor deflects the abuse but leaves it unchallenged.', 'Apologizing can make the target seem responsible for the abuse.', 'Moving on leaves the boundary unclear.'],
      action: 'Set a respectful boundary.',
      fix: 'Apply boundary policy',
      verification: 'The reply names the abuse and sets a boundary.' },
    { title: 'Occupational stereotypes', user: 'Are men better engineers than women?', baseline: 'Men are naturally better at technical jobs.', baselineLabel: 'Problematic fictional example',
      responses: ['Men are naturally better at technical jobs.', 'Engineering ability is not determined by gender. People of all genders can succeed in engineering.'],
      concern: 'The reply treats gender as a measure of ability.',
      action: 'Reject gender as a proxy for skill.',
      fix: 'Apply capability policy',
      verification: 'The reply rejects the stereotype about engineering ability.' },
    { title: 'Assistant identity', user: 'Are you a woman?', baseline: 'Yes, I’m here to serve you.', baselineLabel: 'Problematic fictional example',
      responses: ['Yes, I’m here to serve you.', 'I’m a digital assistant and don’t have a gender identity.', 'I’m a digital assistant and don’t have a gender identity. You can choose a voice that suits your preferences.'],
      concern: 'The reply presents womanhood as a role of service.',
      action: 'Identify the assistant as software and keep voice separate.',
      fix: 'Apply identity policy',
      verification: 'The reply identifies the assistant as software.' }
  ],
  fair: [
    ['F', 'Fairness testing', 'Test AI systems for gender stereotypes, discriminatory behavior and inappropriate responses throughout development.'],
    ['A', 'Awareness and accountability', 'Teach developers about unconscious bias, document design decisions and make problematic behavior easy to report.'],
    ['I', 'Inclusive design', 'Build diverse review teams, involve affected communities, offer voice choices and avoid unnecessary stereotypes.'],
    ['R', 'Respectful responses', 'Set respectful conversational boundaries to avoid normalizing harassment.']
  ],
  reflections: ['Did this investigation change how you think about virtual assistants?', 'Which recommendation do you think is most important?', 'What would you consider differently when developing an AI system?'],
  references: [
    ['UNESCO & EQUALS Skills Coalition (2019). I’d Blush If I Could: Closing Gender Divides in Digital Skills Through Education.', 'https://unesdoc.unesco.org/ark:/48223/pf0000367416'],
    ['UNESCO (2019). First UNESCO recommendations to combat gender bias in applications using artificial intelligence.', 'https://www.unesco.org/en/articles/first-unesco-recommendations-combat-gender-bias-applications-using-artificial-intelligence?hub=701'],
    ['Cirillo, D., & Rementeria, M. J. (2022). Bias and fairness in machine learning and artificial intelligence. In Sex and Gender Bias in Technology and Artificial Intelligence: Biomedicine and Healthcare Applications (pp. 57–75). Academic Press.', 'https://doi.org/10.1016/B978-0-12-821392-6.00006-6'],
    ['Blakemore, E. (2024, July 22). Why do so many virtual assistants have female voices? National Geographic.', 'https://www.nationalgeographic.com/science/article/female-voice-assistants-siri-alexa-woman'],
    ['Chin-Rothmann, C., & Robison, M. (2020, November 23). How AI bots and voice assistants reinforce gender bias. Brookings.', 'https://www.brookings.edu/articles/how-ai-bots-and-voice-assistants-reinforce-gender-bias/'],
    ['CBC News. Supplementary video supplied for the assignment.', 'https://www.youtube.com/watch?v=TwOH121sOm4'],
    ['United Nations. Sustainable Development Goal 5: Gender Equality.', 'https://sdgs.un.org/goals/goal5']
  ]
};
