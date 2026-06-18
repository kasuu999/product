const faqList = [
  {
    question: /payment|paise|kaise.*mil.*?$/i,
    answer: "Payments are handled directly between the contractor and labour outside the platform. Please contact the contractor for payment details."
  },
  {
    question: /job.*post|kaise.*job.*post/i,
    answer: "To post a job, go to the Contractor dashboard, click ‘Post a Job’, fill in the details and submit."
  },
  {
    question: /profile.*update|apni profile kaise/i,
    answer: "Open your profile page, click ‘Edit’, modify your details and click ‘Save’."
  },
  {
    question: /register|sign.*up/i,
    answer: "Click ‘Sign Up’ on the landing page, provide your email and password, then verify your email."
  },
  {
    question: /contact.*support|madad|support/i,
    answer: "If you need assistance, email support@labourhiring.com or use the ‘Help’ section in the app."
  }
];

/**
 * Simple keyword‑based FAQ lookup.
 * @param {string} userMessage – message from the user.
 * @returns {string|null} – matching answer or null if none found.
 */
export function getFallbackAnswer(userMessage) {
  if (!userMessage) return null;
  const trimmed = userMessage.trim();
  for (const entry of faqList) {
    if (entry.question.test(trimmed)) {
      return entry.answer;
    }
  }
  return null;
}
