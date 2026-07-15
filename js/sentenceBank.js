export const sentenceBank = [
  { id: 1, sentence: 'Are there any apples in the refrigerator?', category: 'There is / There are', difficulty: 'easy' },
  { id: 2, sentence: 'How much butter do we need?', category: 'Food', difficulty: 'easy' },
  { id: 3, sentence: "What's your favorite food?", category: 'Conversation', difficulty: 'easy' },
  { id: 4, sentence: 'My brother is twenty-one years old.', category: 'Family', difficulty: 'easy' },
  { id: 5, sentence: 'Could you open the window, please?', category: 'Classroom English', difficulty: 'medium' },
  { id: 6, sentence: 'We are going to visit the science museum tomorrow.', category: 'Future plans', difficulty: 'medium' },
  { id: 7, sentence: 'She usually finishes her homework before dinner.', category: 'Daily routines', difficulty: 'medium' },
  { id: 8, sentence: 'The little puppy jumped over the yellow box!', category: 'Past tense', difficulty: 'medium' }
];

export function customSentenceBank(text) {
  return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map((sentence, index) => ({
    id: `custom-${index + 1}`, sentence, category: 'Teacher bank', difficulty: 'custom'
  }));
}
