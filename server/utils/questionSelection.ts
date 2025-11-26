/**
 * Question Selection Utility
 * Handles random selection of 60 questions from 300-question bank
 */

import { assessmentQuestions, type AssessmentQuestion } from "../../shared/assessmentQuestions";

/**
 * Selects 60 random questions (6 per dimension) from the 300-question bank
 * Ensures balanced representation across all 10 dimensions
 */
export function selectRandomQuestions(): AssessmentQuestion[] {
  // Group questions by dimension
  const questionsByDimension: Record<string, AssessmentQuestion[]> = {};
  
  for (const question of assessmentQuestions) {
    if (!questionsByDimension[question.dimension]) {
      questionsByDimension[question.dimension] = [];
    }
    questionsByDimension[question.dimension].push(question);
  }
  
  const selectedQuestions: AssessmentQuestion[] = [];
  
  // Select 6 random questions from each dimension
  for (const dimension in questionsByDimension) {
    const dimensionQuestions = questionsByDimension[dimension];
    const selected = selectRandomFromArray(dimensionQuestions, 6);
    selectedQuestions.push(...selected);
  }
  
  // Sort by question number for consistent ordering
  selectedQuestions.sort((a, b) => a.number - b.number);
  
  return selectedQuestions;
}

/**
 * Randomly selects N items from an array without replacement
 * Uses Fisher-Yates shuffle algorithm
 */
function selectRandomFromArray<T>(array: T[], count: number): T[] {
  if (count >= array.length) {
    return [...array];
  }
  
  // Create a copy to avoid mutating original
  const shuffled = [...array];
  
  // Fisher-Yates shuffle (partial - only shuffle what we need)
  for (let i = 0; i < count; i++) {
    const randomIndex = i + Math.floor(Math.random() * (shuffled.length - i));
    [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
  }
  
  return shuffled.slice(0, count);
}

/**
 * Validates that a question set has the correct structure
 */
export function validateQuestionSet(questions: AssessmentQuestion[]): boolean {
  if (questions.length !== 60) {
    return false;
  }
  
  // Count questions per dimension
  const dimensionCounts: Record<string, number> = {};
  for (const question of questions) {
    dimensionCounts[question.dimension] = (dimensionCounts[question.dimension] || 0) + 1;
  }
  
  // Each dimension should have exactly 6 questions
  for (const count of Object.values(dimensionCounts)) {
    if (count !== 6) {
      return false;
    }
  }
  
  return true;
}

/**
 * Gets statistics about the question bank
 */
export function getQuestionBankStats() {
  const dimensionCounts: Record<string, number> = {};
  
  for (const question of assessmentQuestions) {
    dimensionCounts[question.dimension] = (dimensionCounts[question.dimension] || 0) + 1;
  }
  
  return {
    totalQuestions: assessmentQuestions.length,
    dimensionCounts,
    dimensions: Object.keys(dimensionCounts).length
  };
}
