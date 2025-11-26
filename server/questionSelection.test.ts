import { describe, it, expect } from "vitest";
import { selectRandomQuestions, validateQuestionSet, getQuestionBankStats } from "./utils/questionSelection";

describe("Question Selection System", () => {
  it("should select exactly 60 questions", () => {
    const selected = selectRandomQuestions();
    expect(selected.length).toBe(60);
  });

  it("should select 6 questions from each dimension", () => {
    const selected = selectRandomQuestions();
    const dimensionCounts: Record<string, number> = {};
    
    selected.forEach(q => {
      dimensionCounts[q.dimension] = (dimensionCounts[q.dimension] || 0) + 1;
    });
    
    // Should have 10 dimensions
    expect(Object.keys(dimensionCounts).length).toBe(10);
    
    // Each dimension should have exactly 6 questions
    Object.values(dimensionCounts).forEach(count => {
      expect(count).toBe(6);
    });
  });

  it("should select different questions on multiple calls", () => {
    const set1 = selectRandomQuestions();
    const set2 = selectRandomQuestions();
    
    // Convert to question numbers for comparison
    const numbers1 = set1.map(q => q.number).sort();
    const numbers2 = set2.map(q => q.number).sort();
    
    // Should be different (with very high probability)
    const differences = numbers1.filter((n, i) => n !== numbers2[i]);
    expect(differences.length).toBeGreaterThan(0);
  });

  it("should validate correct question sets", () => {
    const selected = selectRandomQuestions();
    expect(validateQuestionSet(selected)).toBe(true);
  });

  it("should reject invalid question sets", () => {
    const selected = selectRandomQuestions();
    
    // Too few questions
    expect(validateQuestionSet(selected.slice(0, 50))).toBe(false);
    
    // Too many questions
    expect(validateQuestionSet([...selected, ...selected.slice(0, 10)])).toBe(false);
  });

  it("should return correct question bank stats", () => {
    const stats = getQuestionBankStats();
    
    // Should have around 300 questions (301 with the extra one)
    expect(stats.totalQuestions).toBeGreaterThanOrEqual(300);
    expect(stats.totalQuestions).toBeLessThanOrEqual(310);
    
    // Should have 10 dimensions
    expect(stats.dimensions).toBe(10);
    
    // Each dimension should have around 30 questions
    Object.values(stats.dimensionCounts).forEach(count => {
      expect(count).toBeGreaterThanOrEqual(28);
      expect(count).toBeLessThanOrEqual(32);
    });
  });

  it("should select questions with valid structure", () => {
    const selected = selectRandomQuestions();
    
    selected.forEach(question => {
      expect(question).toHaveProperty("number");
      expect(question).toHaveProperty("scenario");
      expect(question).toHaveProperty("question");
      expect(question).toHaveProperty("options");
      expect(question).toHaveProperty("dimension");
      expect(question.options.length).toBe(5);
    });
  });

  it("should maintain question ordering by number", () => {
    const selected = selectRandomQuestions();
    
    for (let i = 1; i < selected.length; i++) {
      expect(selected[i].number).toBeGreaterThan(selected[i-1].number);
    }
  });
});
