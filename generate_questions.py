#!/usr/bin/env python3
"""
Generate additional assessment questions for radiation oncology professionals
Expands from 50 to 300 questions (30 per dimension)
"""

import json
import sys

# The 10 dimensions we need to expand
dimensions = [
    "Clinical Precision",
    "Safety Culture", 
    "Teamwork",
    "Stress Management",
    "Ethical Decision-Making",
    "Continuous Learning",
    "Leadership",
    "Technical Problem-Solving",
    "Cultural Sensitivity",
    "Organizational Commitment"
]

# We need 25 additional questions per dimension (currently have 5 each)
# Starting from question 51

def generate_question_template(number, dimension):
    """Generate a question template that will be filled with LLM-generated content"""
    return {
        "number": number,
        "dimension": dimension,
        "scenario": f"[LLM will generate scenario for {dimension}]",
        "question": "What is your most likely course of action?",
        "options": [
            {"letter": "A", "text": "[Option A]", "score": 2},
            {"letter": "B", "text": "[Option B]", "score": 3},
            {"letter": "C", "text": "[Option C]", "score": 5},
            {"letter": "D", "text": "[Option D]", "score": 1},
            {"letter": "E", "text": "[Option E]", "score": 4}
        ]
    }

# Generate templates for questions 51-300
question_number = 51
all_questions = []

for dimension in dimensions:
    # Generate 25 questions per dimension
    for i in range(25):
        q = generate_question_template(question_number, dimension)
        all_questions.append(q)
        question_number += 1

print(f"Generated {len(all_questions)} question templates")
print(json.dumps(all_questions[:2], indent=2))
