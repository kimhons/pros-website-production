/**
 * Comprehensive 50-question personality/behavioral assessment
 * for radiation oncology professionals
 * 
 * Based on research in healthcare psychology, high-reliability organizations,
 * and radiation oncology culture
 */

export type AssessmentDimension =
  | "Clinical Precision"
  | "Safety Culture"
  | "Teamwork"
  | "Stress Management"
  | "Ethical Decision-Making"
  | "Continuous Learning"
  | "Leadership"
  | "Technical Problem-Solving"
  | "Cultural Sensitivity"
  | "Organizational Commitment";

export interface AssessmentOption {
  letter: "A" | "B" | "C" | "D" | "E";
  text: string;
  score: number; // 1-5 scale
}

export interface AssessmentQuestion {
  number: number;
  dimension: AssessmentDimension;
  scenario: string;
  question: string;
  options: AssessmentOption[];
}

/**
 * All 50 assessment questions with detailed clinical scenarios
 */
export const assessmentQuestions: AssessmentQuestion[] = [
  // CLINICAL PRECISION & ATTENTION TO DETAIL (Questions 1-5)
  {
    number: 1,
    dimension: "Clinical Precision",
    scenario: "You're reviewing a treatment plan for a head and neck cancer patient. The plan appears technically sound, but you notice the PTV margin is 3mm instead of the standard 5mm specified in your department protocol. The treating physician approved it verbally yesterday, citing the proximity to critical structures, but there's no written justification in the chart.",
    question: "What is your most likely course of action?",
    options: [
      {
        letter: "A",
        text: "Proceed with the 3mm margin since the physician verbally approved it and the clinical rationale makes sense",
        score: 2
      },
      {
        letter: "B",
        text: "Document the deviation in your physics notes and proceed, assuming the physician knows best",
        score: 3
      },
      {
        letter: "C",
        text: "Contact the physician to request written documentation of the margin reduction rationale before proceeding",
        score: 5
      },
      {
        letter: "D",
        text: "Change the margin back to 5mm to match protocol, then notify the physician of the correction",
        score: 1
      },
      {
        letter: "E",
        text: "Escalate to the chief physicist immediately for a decision before proceeding",
        score: 4
      }
    ]
  },
  {
    number: 2,
    dimension: "Clinical Precision",
    scenario: "During your morning routine, you discover that yesterday's patient chart shows a delivered dose of 2.5 Gy when the prescription was 2.0 Gy. The treatment was delivered by an experienced therapist, and the patient tolerated it well with no immediate adverse effects. The next fraction is scheduled in 3 hours.",
    question: "How do you prioritize your response?",
    options: [
      {
        letter: "A",
        text: "Immediately halt all treatments and convene the safety committee before any other patients are treated",
        score: 2
      },
      {
        letter: "B",
        text: "Complete a full investigation of the error, notify the physician and patient, adjust the treatment plan, and file an incident report",
        score: 5
      },
      {
        letter: "C",
        text: "Reduce today's dose to 1.5 Gy to compensate, document the adjustment, and mention it to the physician when convenient",
        score: 1
      },
      {
        letter: "D",
        text: "Document the discrepancy and discuss with the therapist to understand what happened before taking further action",
        score: 3
      },
      {
        letter: "E",
        text: "Since the patient tolerated it well, adjust the remaining fractions to account for the overdose and monitor closely",
        score: 2
      }
    ]
  },
  {
    number: 3,
    dimension: "Clinical Precision",
    scenario: "You're working on a complex IMRT plan late Friday afternoon. You notice your optimization is converging slower than usual, and you're getting slightly higher than typical dose to one OAR. You could spend another 2-3 hours fine-tuning, or approve the current plan which meets all hard constraints but not your personal quality standards. The patient is scheduled to start Monday, and the physician is already gone for the weekend.",
    question: "What reflects your typical approach?",
    options: [
      {
        letter: "A",
        text: "Approve the plan since it meets all required constraints - perfect is the enemy of good",
        score: 2
      },
      {
        letter: "B",
        text: "Stay late to optimize further, even if it means working into the evening",
        score: 5
      },
      {
        letter: "C",
        text: "Approve it but add a note about the suboptimal OAR dose for the physician to review Monday",
        score: 3
      },
      {
        letter: "D",
        text: "Save the current version and come in early Monday to finish optimization before the patient arrives",
        score: 4
      },
      {
        letter: "E",
        text: "Approve it now but plan to reoptimize after the first fraction if time permits",
        score: 1
      }
    ]
  },
  {
    number: 4,
    dimension: "Clinical Precision",
    scenario: "During daily QA, you notice the output of one treatment machine is reading 0.8% higher than yesterday. This is within the ±2% action level specified in your QA protocol, but it's unusual to see this much day-to-day variation. You have 6 patients scheduled on this machine today, and the backup machine is already fully booked.",
    question: "What is your response?",
    options: [
      {
        letter: "A",
        text: "Treat as scheduled since it's within tolerance, but recheck the output again tomorrow",
        score: 3
      },
      {
        letter: "B",
        text: "Perform additional QA tests immediately to investigate the cause before treating any patients",
        score: 5
      },
      {
        letter: "C",
        text: "Treat the patients but reduce each dose by 0.8% to compensate for the higher output",
        score: 1
      },
      {
        letter: "D",
        text: "Move all patients to the backup machine even though it will cause significant delays",
        score: 2
      },
      {
        letter: "E",
        text: "Document the reading, treat as scheduled, and schedule a full calibration check for next week",
        score: 2
      }
    ]
  },
  {
    number: 5,
    dimension: "Clinical Precision",
    scenario: "You're training a new dosimetrist who has just completed a prostate IMRT plan. The plan meets all DVH objectives and looks clinically acceptable. However, you notice they used a slightly unconventional beam arrangement that differs from your department's standard approach, though it achieves similar results. The physician hasn't seen it yet.",
    question: "How do you handle this situation?",
    options: [
      {
        letter: "A",
        text: "Approve the plan since it meets all clinical objectives - there's more than one way to solve a problem",
        score: 3
      },
      {
        letter: "B",
        text: "Ask them to redo it using the standard beam arrangement to maintain consistency across the department",
        score: 2
      },
      {
        letter: "C",
        text: "Discuss the differences with them, understand their rationale, and decide together whether to proceed or revise",
        score: 5
      },
      {
        letter: "D",
        text: "Present both approaches to the physician and let them decide which to use",
        score: 4
      },
      {
        letter: "E",
        text: "Approve it this time but remind them to follow standard protocols in the future",
        score: 2
      }
    ]
  },

  // SAFETY CULTURE & ERROR PREVENTION (Questions 6-10)
  {
    number: 6,
    dimension: "Safety Culture",
    scenario: "You witness a colleague skip a required safety check because they're running behind schedule and 'know the machine is working fine.' No harm occurred, but this violates your department's safety protocols. This colleague is well-respected, has 15 years of experience, and is generally very competent.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Privately mention it to them later - they probably just had a bad day and don't need to be reported",
        score: 3
      },
      {
        letter: "B",
        text: "Report it immediately through the proper channels regardless of their experience level",
        score: 5
      },
      {
        letter: "C",
        text: "Nothing - they're experienced enough to know when checks can be safely skipped",
        score: 1
      },
      {
        letter: "D",
        text: "Discuss it with them first, and only report if you see it happen again",
        score: 2
      },
      {
        letter: "E",
        text: "Bring it up anonymously at the next safety meeting without naming individuals",
        score: 4
      }
    ]
  },
  {
    number: 7,
    dimension: "Safety Culture",
    scenario: "Your department is implementing a new safety checklist that adds 5 minutes to each patient setup. After two weeks, you notice several therapists are completing the checklist but skipping certain steps to save time. Patients are still being treated safely, and no errors have occurred. However, the checklist was designed based on incident analysis from other centers.",
    question: "What is your perspective on this situation?",
    options: [
      {
        letter: "A",
        text: "The checklist is clearly too burdensome if experienced staff are skipping steps - it needs to be revised",
        score: 2
      },
      {
        letter: "B",
        text: "Raise the issue immediately and insist on full compliance while working with management to address workflow concerns",
        score: 5
      },
      {
        letter: "C",
        text: "Monitor for a few more weeks to see if any problems emerge before taking action",
        score: 1
      },
      {
        letter: "D",
        text: "Identify which steps are being skipped and evaluate whether those specific items are truly necessary",
        score: 3
      },
      {
        letter: "E",
        text: "Document the non-compliance and report it to management to handle",
        score: 4
      }
    ]
  },
  {
    number: 8,
    dimension: "Safety Culture",
    scenario: "During a busy clinic day, you realize you may have made an error in a calculation for a patient treated 3 hours ago. You're about 70% sure it's wrong, but checking thoroughly will take 30 minutes and delay the 4 patients waiting. The potential error would result in a 3% dose deviation - clinically insignificant according to most standards.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Finish the waiting patients first, then check the calculation at the end of the day",
        score: 2
      },
      {
        letter: "B",
        text: "Stop immediately and verify the calculation before treating anyone else",
        score: 5
      },
      {
        letter: "C",
        text: "Make a note to check it later - 3% is within clinical tolerance anyway",
        score: 1
      },
      {
        letter: "D",
        text: "Ask a colleague to verify it while you continue with waiting patients",
        score: 4
      },
      {
        letter: "E",
        text: "Do a quick 5-minute check now, and if still uncertain, investigate more thoroughly later",
        score: 3
      }
    ]
  },
  {
    number: 9,
    dimension: "Safety Culture",
    scenario: "Your facility is considering eliminating weekly chart checks to reduce physicist workload, instead relying on automated plan checking software that has caught 95% of errors in validation testing. This would free up significant time for other duties. Some physicists support this change while others are concerned.",
    question: "What is your position?",
    options: [
      {
        letter: "A",
        text: "Support the change - 95% detection is excellent and the time savings are substantial",
        score: 2
      },
      {
        letter: "B",
        text: "Oppose it - human oversight is essential regardless of automation capabilities",
        score: 4
      },
      {
        letter: "C",
        text: "Support it conditionally - implement with enhanced monitoring and a plan to reinstate checks if issues arise",
        score: 3
      },
      {
        letter: "D",
        text: "Propose a hybrid approach with automated checks plus monthly physicist sampling",
        score: 5
      },
      {
        letter: "E",
        text: "Defer to whatever the chief physicist decides - they have the most experience",
        score: 1
      }
    ]
  },
  {
    number: 10,
    dimension: "Safety Culture",
    scenario: "You discover that a systematic error in your treatment planning system has been present for 6 months, affecting approximately 40 patients. The error resulted in a 2% dose deviation - below the threshold for regulatory reporting but above your internal quality standards. Correcting it retroactively would require extensive work and patient notifications.",
    question: "What should be done?",
    options: [
      {
        letter: "A",
        text: "Fix the error going forward but don't notify past patients since the deviation was clinically insignificant",
        score: 1
      },
      {
        letter: "B",
        text: "Conduct a full review of all affected patients, notify them and their physicians, and file appropriate reports",
        score: 5
      },
      {
        letter: "C",
        text: "Review the cases internally, only notify patients if the deviation could have clinical impact",
        score: 3
      },
      {
        letter: "D",
        text: "Fix it immediately, document everything, and let administration decide about patient notification",
        score: 4
      },
      {
        letter: "E",
        text: "Consult with legal counsel before taking any action to protect the institution",
        score: 2
      }
    ]
  },

  // TEAMWORK & INTERPERSONAL COMMUNICATION (Questions 11-15)
  {
    number: 11,
    dimension: "Teamwork",
    scenario: "During a treatment planning conference, a physician insists on a treatment approach that you believe is technically suboptimal based on recent literature. They're dismissive of your concerns, saying 'I've been treating patients for 20 years.' The approach isn't dangerous, just not what you consider best practice.",
    question: "How do you respond?",
    options: [
      {
        letter: "A",
        text: "Defer to their experience and proceed with their preferred approach",
        score: 2
      },
      {
        letter: "B",
        text: "Respectfully share the recent literature and offer to create comparison plans for their review",
        score: 5
      },
      {
        letter: "C",
        text: "Escalate to the chief of physics to mediate the disagreement",
        score: 3
      },
      {
        letter: "D",
        text: "Create the plan they requested but document your concerns in the physics notes",
        score: 2
      },
      {
        letter: "E",
        text: "Push back firmly - evidence-based practice should override experience-based preferences",
        score: 1
      }
    ]
  },
  {
    number: 12,
    dimension: "Teamwork",
    scenario: "A radiation therapist approaches you frustrated because they feel the dosimetry team consistently delivers plans that are difficult to set up clinically. They believe the planning team doesn't understand the practical challenges of daily treatment delivery. This is the third time they've raised this concern.",
    question: "What's your approach?",
    options: [
      {
        letter: "A",
        text: "Defend the dosimetry team - their job is optimal plans, not easy setups",
        score: 1
      },
      {
        letter: "B",
        text: "Listen to their concerns and arrange a joint meeting between therapists and dosimetrists to improve communication",
        score: 5
      },
      {
        letter: "C",
        text: "Suggest they document specific examples and submit them through formal channels",
        score: 3
      },
      {
        letter: "D",
        text: "Acknowledge their frustration but explain that plan quality must be the priority",
        score: 2
      },
      {
        letter: "E",
        text: "Propose that therapists shadow dosimetrists and vice versa to build mutual understanding",
        score: 4
      }
    ]
  },
  {
    number: 13,
    dimension: "Teamwork",
    scenario: "You're working on a complex case with a tight deadline. A colleague offers to help, but you know their approach differs significantly from yours, and explaining your methodology would take almost as long as finishing it yourself. You're already stressed about the timeline.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Politely decline and finish it yourself to maintain consistency",
        score: 2
      },
      {
        letter: "B",
        text: "Accept their help, take time to explain your approach, and work collaboratively despite the time pressure",
        score: 5
      },
      {
        letter: "C",
        text: "Give them a smaller, less critical portion that doesn't require detailed explanation",
        score: 3
      },
      {
        letter: "D",
        text: "Accept their help but let them use their own approach for their portion",
        score: 4
      },
      {
        letter: "E",
        text: "Ask them to help with other tasks so you can focus on this case",
        score: 3
      }
    ]
  },
  {
    number: 14,
    dimension: "Teamwork",
    scenario: "During a department meeting, a junior colleague presents an idea that you immediately recognize has a significant flaw they haven't considered. They seem excited and have clearly put effort into the proposal. Several other team members are nodding along, apparently not seeing the issue.",
    question: "How do you handle this?",
    options: [
      {
        letter: "A",
        text: "Point out the flaw immediately so the team doesn't waste time on an unworkable idea",
        score: 2
      },
      {
        letter: "B",
        text: "Ask probing questions that guide them to discover the flaw themselves",
        score: 5
      },
      {
        letter: "C",
        text: "Stay quiet during the meeting and discuss the flaw with them privately afterward",
        score: 4
      },
      {
        letter: "D",
        text: "Let the discussion play out - they'll figure it out eventually or someone else will mention it",
        score: 1
      },
      {
        letter: "E",
        text: "Acknowledge the good aspects of their idea before gently raising the concern",
        score: 4
      }
    ]
  },
  {
    number: 15,
    dimension: "Teamwork",
    scenario: "Your department is implementing a new workflow that you believe is inefficient based on your experience at a previous institution. However, you're new to this facility (3 months), and the workflow was developed collaboratively by the existing team over several months before your arrival.",
    question: "What's your approach?",
    options: [
      {
        letter: "A",
        text: "Adapt to their workflow - you're new and should learn their way of doing things first",
        score: 3
      },
      {
        letter: "B",
        text: "Immediately propose changes based on your previous experience",
        score: 1
      },
      {
        letter: "C",
        text: "Give it 6 months, then suggest improvements once you've fully understood their rationale",
        score: 4
      },
      {
        letter: "D",
        text: "Ask questions to understand why they chose this approach, sharing your experience as context rather than criticism",
        score: 5
      },
      {
        letter: "E",
        text: "Follow the workflow but document your concerns for future discussion",
        score: 2
      }
    ]
  },

  // STRESS MANAGEMENT & EMOTIONAL RESILIENCE (Questions 16-20)
  {
    number: 16,
    dimension: "Stress Management",
    scenario: "It's been an extremely difficult week - you've had three equipment failures, two complex cases with tight deadlines, and a patient complaint about wait times. You're scheduled to work late tonight to catch up, but you're mentally exhausted and making small mistakes. Your spouse has also expressed concern about your recent work hours.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Push through and finish everything tonight - the work needs to get done",
        score: 2
      },
      {
        letter: "B",
        text: "Recognize you're not functioning optimally, delegate what you can, and go home at a reasonable hour",
        score: 5
      },
      {
        letter: "C",
        text: "Take a short break, then work as late as necessary to complete everything",
        score: 3
      },
      {
        letter: "D",
        text: "Finish only the most critical items tonight and come in early tomorrow refreshed",
        score: 4
      },
      {
        letter: "E",
        text: "Call in sick tomorrow to recover and catch up when you're feeling better",
        score: 1
      }
    ]
  },
  {
    number: 17,
    dimension: "Stress Management",
    scenario: "A patient you've worked with for 8 weeks of treatment has just been told their cancer has progressed significantly despite therapy. They're devastated, and you happened to be present when they received the news. You have three more patients scheduled this afternoon and a treatment planning meeting.",
    question: "How do you process this?",
    options: [
      {
        letter: "A",
        text: "Compartmentalize your emotions and continue with your scheduled work - you can't let it affect other patients",
        score: 3
      },
      {
        letter: "B",
        text: "Take a 15-minute break to process your feelings before continuing with your day",
        score: 5
      },
      {
        letter: "C",
        text: "Push through the day and deal with your emotions at home later",
        score: 2
      },
      {
        letter: "D",
        text: "Talk to a colleague about it briefly, then return to work",
        score: 4
      },
      {
        letter: "E",
        text: "You don't get emotionally involved with patients - it's important to maintain professional distance",
        score: 1
      }
    ]
  },
  {
    number: 18,
    dimension: "Stress Management",
    scenario: "Your department is chronically understaffed, and you've been working 50-60 hour weeks for the past 3 months. Management acknowledges the problem but says hiring takes time. You're starting to feel burned out, and your work quality is beginning to suffer. Your colleagues are in the same situation.",
    question: "What's your response?",
    options: [
      {
        letter: "A",
        text: "Continue as you are - healthcare is demanding and this is part of the job",
        score: 1
      },
      {
        letter: "B",
        text: "Formally document your concerns about patient safety due to fatigue and request immediate action",
        score: 5
      },
      {
        letter: "C",
        text: "Start looking for a new job - this situation isn't going to improve",
        score: 2
      },
      {
        letter: "D",
        text: "Work with colleagues to propose temporary workflow modifications to reduce workload",
        score: 4
      },
      {
        letter: "E",
        text: "Set firm boundaries on your hours even if it means some work doesn't get done",
        score: 3
      }
    ]
  },
  {
    number: 19,
    dimension: "Stress Management",
    scenario: "You made a significant error that was caught before reaching the patient, but it was a mistake you shouldn't have made given your experience level. You're feeling shaken and questioning your competence. You have to continue treating patients for the rest of the day.",
    question: "How do you handle this emotionally?",
    options: [
      {
        letter: "A",
        text: "Acknowledge it was a mistake, learn from it, and move forward with your day",
        score: 5
      },
      {
        letter: "B",
        text: "Minimize it - everyone makes mistakes and no harm was done",
        score: 2
      },
      {
        letter: "C",
        text: "Feel anxious about it all day and triple-check everything, which slows you down significantly",
        score: 1
      },
      {
        letter: "D",
        text: "Discuss it with a trusted colleague to process what happened before continuing",
        score: 4
      },
      {
        letter: "E",
        text: "Push through the day but plan to reflect on it more deeply later",
        score: 3
      }
    ]
  },
  {
    number: 20,
    dimension: "Stress Management",
    scenario: "You're facing a perfect storm: a major equipment failure during a busy week, a difficult interaction with a physician, and personal stress at home. You notice you're becoming irritable with colleagues and less patient than usual. You have two more days before a scheduled day off.",
    question: "What's your approach?",
    options: [
      {
        letter: "A",
        text: "Recognize your stress level, inform your supervisor, and ask for support or modified duties",
        score: 5
      },
      {
        letter: "B",
        text: "Push through - only two more days and you can decompress on your day off",
        score: 2
      },
      {
        letter: "C",
        text: "Take a mental health day tomorrow to reset before finishing the week",
        score: 4
      },
      {
        letter: "D",
        text: "Apologize to colleagues for your irritability and try to be more mindful",
        score: 3
      },
      {
        letter: "E",
        text: "Work from home if possible to minimize interpersonal interactions",
        score: 3
      }
    ]
  },

  // ETHICAL DECISION-MAKING & PATIENT ADVOCACY (Questions 21-25)
  {
    number: 21,
    dimension: "Ethical Decision-Making",
    scenario: "A physician wants to treat an elderly patient with significant comorbidities using an aggressive regimen that you believe has minimal chance of benefit and high risk of toxicity. The patient's family is pushing for treatment, but the patient seems ambivalent. The physician asks you to proceed with planning.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Proceed with planning - treatment decisions are the physician's responsibility, not yours",
        score: 2
      },
      {
        letter: "B",
        text: "Privately discuss your concerns with the physician and suggest a palliative approach",
        score: 5
      },
      {
        letter: "C",
        text: "Plan the treatment but document your concerns in the physics notes",
        score: 3
      },
      {
        letter: "D",
        text: "Refuse to plan it and escalate to the chief physicist",
        score: 2
      },
      {
        letter: "E",
        text: "Suggest the physician consult with palliative care before proceeding",
        score: 4
      }
    ]
  },
  {
    number: 22,
    dimension: "Ethical Decision-Making",
    scenario: "A patient asks you directly about their prognosis and treatment options. You know their prognosis is poor, but the physician hasn't had that conversation with them yet. The patient says 'The doctor is always so busy, but you seem to have time to talk. What do you really think about my chances?'",
    question: "How do you respond?",
    options: [
      {
        letter: "A",
        text: "Answer honestly - patients have a right to know about their own condition",
        score: 2
      },
      {
        letter: "B",
        text: "Redirect them to their physician while acknowledging their concerns and offering to help facilitate that conversation",
        score: 5
      },
      {
        letter: "C",
        text: "Give a vague, optimistic response to avoid the uncomfortable conversation",
        score: 1
      },
      {
        letter: "D",
        text: "Provide general information about their treatment type without discussing prognosis",
        score: 3
      },
      {
        letter: "E",
        text: "Immediately notify the physician that the patient has questions about prognosis",
        score: 4
      }
    ]
  },
  {
    number: 23,
    dimension: "Ethical Decision-Making",
    scenario: "You discover that a colleague has been consistently cutting corners on QA procedures to save time. When you confront them, they explain they're overwhelmed with work and nothing bad has happened. They ask you not to report it, promising to improve. You've worked together for 5 years and have a good relationship.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Give them a chance to improve and only report if you see it continue",
        score: 3
      },
      {
        letter: "B",
        text: "Report it immediately through proper channels regardless of your relationship",
        score: 5
      },
      {
        letter: "C",
        text: "Help them find ways to manage their workload better without reporting",
        score: 2
      },
      {
        letter: "D",
        text: "Report it anonymously to protect your relationship",
        score: 4
      },
      {
        letter: "E",
        text: "Discuss it with your supervisor informally before deciding whether to file a formal report",
        score: 4
      }
    ]
  },
  {
    number: 24,
    dimension: "Ethical Decision-Making",
    scenario: "Your facility is considering adopting a new treatment technique that could benefit patients but requires significant additional physicist time. Administration is pressuring the physics team to implement it without additional staffing, which would mean less time for existing QA activities. The physicians strongly support adoption.",
    question: "What's your position?",
    options: [
      {
        letter: "A",
        text: "Support implementation - patient care advances should be the priority",
        score: 2
      },
      {
        letter: "B",
        text: "Oppose it unless adequate resources are provided to maintain current QA standards",
        score: 5
      },
      {
        letter: "C",
        text: "Propose a pilot program with limited patient volume to assess feasibility",
        score: 4
      },
      {
        letter: "D",
        text: "Support it but document your concerns about resource allocation",
        score: 3
      },
      {
        letter: "E",
        text: "Defer to whatever the chief physicist decides",
        score: 1
      }
    ]
  },
  {
    number: 25,
    dimension: "Ethical Decision-Making",
    scenario: "A patient is being treated on a clinical trial. You notice a protocol deviation that doesn't affect patient safety but could invalidate their data for the study. Reporting it would likely remove them from the trial, which is their only treatment option. The principal investigator hasn't noticed the deviation.",
    question: "What should you do?",
    options: [
      {
        letter: "A",
        text: "Report it immediately - protocol integrity is essential for research ethics",
        score: 5
      },
      {
        letter: "B",
        text: "Don't report it - the patient's treatment is more important than study data",
        score: 1
      },
      {
        letter: "C",
        text: "Discuss it with the PI and let them decide how to handle it",
        score: 4
      },
      {
        letter: "D",
        text: "Correct the deviation going forward but don't report the past occurrence",
        score: 2
      },
      {
        letter: "E",
        text: "Report it to the IRB and let them determine the appropriate action",
        score: 5
      }
    ]
  },

  // CONTINUOUS LEARNING & ADAPTABILITY (Questions 26-30)
  {
    number: 26,
    dimension: "Continuous Learning",
    scenario: "Your department is implementing a new treatment planning system. The training is scheduled during your normal work hours over 3 days, which means your clinical work will need to be covered by colleagues. You're already comfortable with the current system and could probably figure out the new one on your own.",
    question: "What's your approach to the training?",
    options: [
      {
        letter: "A",
        text: "Attend all training sessions even though it inconveniences colleagues",
        score: 5
      },
      {
        letter: "B",
        text: "Skip the training and learn the system on your own time to avoid burdening others",
        score: 2
      },
      {
        letter: "C",
        text: "Attend the first day to get basics, then self-teach the rest",
        score: 3
      },
      {
        letter: "D",
        text: "Attend the training but work evenings to keep up with clinical duties",
        score: 3
      },
      {
        letter: "E",
        text: "Attend all training and view it as an opportunity to also learn from colleagues' questions",
        score: 4
      }
    ]
  },
  {
    number: 27,
    dimension: "Continuous Learning",
    scenario: "You read a paper describing a new optimization technique that could improve plan quality. Implementing it would require learning new software skills and changing your established workflow. You're currently meeting all clinical objectives with your existing approach.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Stick with your current approach - if it's not broken, don't fix it",
        score: 1
      },
      {
        letter: "B",
        text: "Immediately start learning the new technique and implement it as soon as possible",
        score: 4
      },
      {
        letter: "C",
        text: "Wait to see if the technique becomes widely adopted before investing time in it",
        score: 2
      },
      {
        letter: "D",
        text: "Learn it on your own time and test it on a few cases before deciding whether to adopt it",
        score: 5
      },
      {
        letter: "E",
        text: "Suggest someone else in the department explore it and report back",
        score: 2
      }
    ]
  },
  {
    number: 28,
    dimension: "Continuous Learning",
    scenario: "A junior colleague asks you to explain a complex physics concept that you actually don't fully understand yourself, though you've been working with it practically for years. They assume you're an expert because of your experience level.",
    question: "How do you respond?",
    options: [
      {
        letter: "A",
        text: "Give them a practical explanation based on your experience without admitting the theoretical gaps",
        score: 2
      },
      {
        letter: "B",
        text: "Admit you don't fully understand the theory and suggest you learn it together",
        score: 5
      },
      {
        letter: "C",
        text: "Direct them to a textbook or paper rather than trying to explain it yourself",
        score: 3
      },
      {
        letter: "D",
        text: "Give a brief explanation and suggest they consult with someone more knowledgeable",
        score: 4
      },
      {
        letter: "E",
        text: "Deflect by saying it's not really important to understand the theory for clinical work",
        score: 1
      }
    ]
  },
  {
    number: 29,
    dimension: "Continuous Learning",
    scenario: "You attend a conference presentation on a technique that contradicts something you've been teaching residents for years. The presenter shows compelling data, but it goes against your clinical experience and established practice at your institution.",
    question: "What's your reaction?",
    options: [
      {
        letter: "A",
        text: "Dismiss it - your years of clinical experience are more valuable than one study",
        score: 1
      },
      {
        letter: "B",
        text: "Immediately change your teaching and practice based on the new evidence",
        score: 3
      },
      {
        letter: "C",
        text: "Critically evaluate the data, discuss with colleagues, and be willing to change your approach if warranted",
        score: 5
      },
      {
        letter: "D",
        text: "Present both approaches to residents and let them decide which to follow",
        score: 2
      },
      {
        letter: "E",
        text: "Wait to see if the findings are replicated before considering changes",
        score: 4
      }
    ]
  },
  {
    number: 30,
    dimension: "Continuous Learning",
    scenario: "Your department is considering sending someone to a week-long advanced training course. You're interested, but so is a junior colleague who would probably benefit more from it. However, you'd enjoy the learning opportunity and it would look good on your CV. Only one person can attend.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Apply for it - you've earned opportunities through your seniority",
        score: 2
      },
      {
        letter: "B",
        text: "Recommend the junior colleague go and offer to mentor them on the material afterward",
        score: 5
      },
      {
        letter: "C",
        text: "Propose that you both apply and let management decide",
        score: 3
      },
      {
        letter: "D",
        text: "Suggest alternating - they go this year, you go next year",
        score: 4
      },
      {
        letter: "E",
        text: "Apply but mention that the junior colleague is also interested",
        score: 3
      }
    ]
  },

  // LEADERSHIP & INITIATIVE (Questions 31-35)
  {
    number: 31,
    dimension: "Leadership",
    scenario: "Your department has an ongoing problem with inconsistent documentation practices. No one has been assigned to fix it, and it's not technically your responsibility, but you have ideas about how to improve it. Taking this on would add to your workload.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Wait for management to assign someone to handle it",
        score: 1
      },
      {
        letter: "B",
        text: "Volunteer to lead an initiative to standardize documentation",
        score: 5
      },
      {
        letter: "C",
        text: "Mention your ideas at a meeting but don't volunteer to implement them",
        score: 2
      },
      {
        letter: "D",
        text: "Implement better practices in your own work and hope others follow your example",
        score: 3
      },
      {
        letter: "E",
        text: "Suggest forming a committee to address it",
        score: 4
      }
    ]
  },
  {
    number: 32,
    dimension: "Leadership",
    scenario: "During a crisis situation (equipment failure affecting multiple patients), no clear leader has emerged and people are starting to work at cross-purposes. You're not the most senior person present, but you have relevant experience and can see what needs to be done.",
    question: "What's your response?",
    options: [
      {
        letter: "A",
        text: "Wait for the senior person to take charge",
        score: 2
      },
      {
        letter: "B",
        text: "Step up and start coordinating the response regardless of hierarchy",
        score: 5
      },
      {
        letter: "C",
        text: "Suggest to the senior person that someone should coordinate efforts",
        score: 3
      },
      {
        letter: "D",
        text: "Focus on your specific area of responsibility and let others handle theirs",
        score: 1
      },
      {
        letter: "E",
        text: "Propose a quick huddle to assign roles and responsibilities",
        score: 4
      }
    ]
  },
  {
    number: 33,
    dimension: "Leadership",
    scenario: "You're leading a project team that includes a difficult team member who consistently misses deadlines and doesn't respond to emails. They're technically competent but unreliable. The project is important, and you need their contribution.",
    question: "How do you handle this?",
    options: [
      {
        letter: "A",
        text: "Work around them and complete their portions yourself",
        score: 2
      },
      {
        letter: "B",
        text: "Have a direct conversation about expectations and consequences",
        score: 5
      },
      {
        letter: "C",
        text: "Complain to their supervisor and ask them to intervene",
        score: 2
      },
      {
        letter: "D",
        text: "Assign them smaller, less critical tasks to minimize impact",
        score: 3
      },
      {
        letter: "E",
        text: "Try to understand what's causing their behavior and address underlying issues",
        score: 4
      }
    ]
  },
  {
    number: 34,
    dimension: "Leadership",
    scenario: "You're mentoring a resident who is struggling with a particular skill. They're becoming discouraged and you're concerned they might not meet competency requirements. You could either spend significant extra time helping them or recommend remediation through formal channels.",
    question: "What's your approach?",
    options: [
      {
        letter: "A",
        text: "Invest the extra time to help them succeed before considering formal remediation",
        score: 5
      },
      {
        letter: "B",
        text: "Recommend formal remediation immediately - it's not your job to provide extra training",
        score: 1
      },
      {
        letter: "C",
        text: "Give them a few more weeks to improve on their own before deciding",
        score: 2
      },
      {
        letter: "D",
        text: "Discuss the situation with the program director to determine the best approach",
        score: 4
      },
      {
        letter: "E",
        text: "Provide some extra help but set clear expectations about the timeline for improvement",
        score: 4
      }
    ]
  },
  {
    number: 35,
    dimension: "Leadership",
    scenario: "Your department is facing a controversial decision about resource allocation. You have a strong opinion, but you're aware that several colleagues disagree. As someone others look to for guidance, your position will likely influence the outcome.",
    question: "How do you approach this?",
    options: [
      {
        letter: "A",
        text: "State your opinion strongly and advocate for your position",
        score: 3
      },
      {
        letter: "B",
        text: "Facilitate discussion to ensure all perspectives are heard before sharing your view",
        score: 5
      },
      {
        letter: "C",
        text: "Keep your opinion to yourself to avoid influencing others",
        score: 1
      },
      {
        letter: "D",
        text: "Present both sides objectively even though you have a preference",
        score: 4
      },
      {
        letter: "E",
        text: "Share your opinion but emphasize that others should decide for themselves",
        score: 4
      }
    ]
  },

  // TECHNICAL PROBLEM-SOLVING (Questions 36-40)
  {
    number: 36,
    dimension: "Technical Problem-Solving",
    scenario: "A treatment plan is failing QA measurements consistently, but the planning system shows everything should be correct. You've already spent 2 hours troubleshooting. You could escalate to the vendor, try more tests yourself, or move to a different planning approach.",
    question: "What's your next step?",
    options: [
      {
        letter: "A",
        text: "Keep troubleshooting - you should be able to figure this out yourself",
        score: 3
      },
      {
        letter: "B",
        text: "Systematically document what you've tried, then consult with colleagues and vendor",
        score: 5
      },
      {
        letter: "C",
        text: "Switch to a different planning approach that you know works",
        score: 2
      },
      {
        letter: "D",
        text: "Take a break and come back to it with fresh eyes",
        score: 4
      },
      {
        letter: "E",
        text: "Escalate to the vendor immediately - this is their software",
        score: 2
      }
    ]
  },
  {
    number: 37,
    dimension: "Technical Problem-Solving",
    scenario: "You're implementing a new procedure and encounter an unexpected technical challenge that's not addressed in the literature or vendor documentation. You could try several different approaches, but each would take significant time to test.",
    question: "How do you proceed?",
    options: [
      {
        letter: "A",
        text: "Try the most obvious solution first and iterate from there",
        score: 3
      },
      {
        letter: "B",
        text: "Develop a systematic testing plan to efficiently evaluate multiple approaches",
        score: 5
      },
      {
        letter: "C",
        text: "Reach out to colleagues at other institutions who might have encountered this",
        score: 4
      },
      {
        letter: "D",
        text: "Modify your procedure to avoid the technical challenge",
        score: 2
      },
      {
        letter: "E",
        text: "Document the problem and escalate to someone more experienced",
        score: 2
      }
    ]
  },
  {
    number: 38,
    dimension: "Technical Problem-Solving",
    scenario: "You discover what appears to be a bug in your treatment planning system that could affect dose calculations. However, you're not certain if it's a real bug or a misunderstanding of how the system works. Investigating thoroughly will take significant time.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Investigate immediately and thoroughly before using the system further",
        score: 5
      },
      {
        letter: "B",
        text: "Document it and report to the vendor, but continue using the system",
        score: 2
      },
      {
        letter: "C",
        text: "Test it on a few cases to see if it's a consistent issue",
        score: 3
      },
      {
        letter: "D",
        text: "Consult with colleagues to see if they've noticed the same thing",
        score: 4
      },
      {
        letter: "E",
        text: "Assume it's a misunderstanding and review the documentation more carefully",
        score: 2
      }
    ]
  },
  {
    number: 39,
    dimension: "Technical Problem-Solving",
    scenario: "You're trying to optimize a complex treatment plan and have reached a point where you're not sure if further improvements are possible or if you're just not finding the right approach. You've already spent significant time on it.",
    question: "What's your strategy?",
    options: [
      {
        letter: "A",
        text: "Accept the current result - you've put in reasonable effort",
        score: 2
      },
      {
        letter: "B",
        text: "Try a completely different optimization strategy from scratch",
        score: 4
      },
      {
        letter: "C",
        text: "Ask a colleague to review it and suggest improvements",
        score: 5
      },
      {
        letter: "D",
        text: "Take a break and return to it later with fresh perspective",
        score: 3
      },
      {
        letter: "E",
        text: "Research literature to see if there are techniques you haven't tried",
        score: 4
      }
    ]
  },
  {
    number: 40,
    dimension: "Technical Problem-Solving",
    scenario: "A piece of equipment is behaving erratically - sometimes it works fine, sometimes it fails. You can't identify a consistent pattern. You could take it out of service for thorough investigation, but that would significantly impact patient scheduling.",
    question: "How do you handle this?",
    options: [
      {
        letter: "A",
        text: "Keep using it but monitor closely and document all issues",
        score: 2
      },
      {
        letter: "B",
        text: "Take it out of service immediately until the problem is fully resolved",
        score: 5
      },
      {
        letter: "C",
        text: "Use it only for less critical cases while investigating",
        score: 3
      },
      {
        letter: "D",
        text: "Schedule dedicated investigation time during off-hours",
        score: 4
      },
      {
        letter: "E",
        text: "Call the service engineer immediately",
        score: 4
      }
    ]
  },

  // CULTURAL SENSITIVITY & PATIENT-CENTERED CARE (Questions 41-45)
  {
    number: 41,
    dimension: "Cultural Sensitivity",
    scenario: "A patient from a different cultural background seems uncomfortable with the standard treatment setup, which requires removing certain clothing items. They haven't explicitly refused, but their body language suggests distress. You're running behind schedule.",
    question: "How do you respond?",
    options: [
      {
        letter: "A",
        text: "Proceed with the standard setup - medical necessity overrides cultural preferences",
        score: 1
      },
      {
        letter: "B",
        text: "Take time to understand their concerns and explore alternative setup approaches that maintain treatment quality",
        score: 5
      },
      {
        letter: "C",
        text: "Offer to have a same-gender staff member perform the setup",
        score: 4
      },
      {
        letter: "D",
        text: "Briefly explain why the setup is necessary and proceed",
        score: 2
      },
      {
        letter: "E",
        text: "Ask if they would be more comfortable with additional draping",
        score: 3
      }
    ]
  },
  {
    number: 42,
    dimension: "Cultural Sensitivity",
    scenario: "You're working with a patient who has limited English proficiency. A family member is translating, but you suspect they're filtering information rather than translating directly. The patient seems confused about their treatment. A professional interpreter is available but would delay treatment by 30 minutes.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Continue with the family member translating to stay on schedule",
        score: 1
      },
      {
        letter: "B",
        text: "Insist on using the professional interpreter regardless of the delay",
        score: 5
      },
      {
        letter: "C",
        text: "Use simple language and gestures to supplement the family translation",
        score: 2
      },
      {
        letter: "D",
        text: "Proceed today but arrange for a professional interpreter for future visits",
        score: 3
      },
      {
        letter: "E",
        text: "Ask the family member to translate more literally",
        score: 2
      }
    ]
  },
  {
    number: 43,
    dimension: "Cultural Sensitivity",
    scenario: "A patient expresses that they want to use alternative medicine alongside their radiation therapy. Some of their planned supplements could potentially interact with treatment. They're adamant that their cultural healing practices are important to them.",
    question: "How do you handle this?",
    options: [
      {
        letter: "A",
        text: "Firmly tell them they cannot use supplements during radiation therapy",
        score: 1
      },
      {
        letter: "B",
        text: "Work with them and their physician to identify which practices are safe and which should be modified",
        score: 5
      },
      {
        letter: "C",
        text: "Refer them to their physician and don't get involved",
        score: 2
      },
      {
        letter: "D",
        text: "Educate them about potential interactions and let them make the final decision",
        score: 4
      },
      {
        letter: "E",
        text: "Suggest they wait until after treatment to resume their practices",
        score: 2
      }
    ]
  },
  {
    number: 44,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's family wants to perform a religious ceremony in the treatment room before the first treatment. This is not standard practice and would require schedule adjustments. The patient seems to want this but is hesitant to ask.",
    question: "What's your response?",
    options: [
      {
        letter: "A",
        text: "Explain that it's not possible due to scheduling and infection control policies",
        score: 1
      },
      {
        letter: "B",
        text: "Work with the team to accommodate the request in a way that respects both their needs and facility requirements",
        score: 5
      },
      {
        letter: "C",
        text: "Offer to let them perform the ceremony in a private room nearby instead",
        score: 3
      },
      {
        letter: "D",
        text: "Allow a brief ceremony but set clear time limits",
        score: 4
      },
      {
        letter: "E",
        text: "Refer the request to administration to decide",
        score: 2
      }
    ]
  },
  {
    number: 45,
    dimension: "Cultural Sensitivity",
    scenario: "You notice that patients from certain cultural backgrounds seem less likely to ask questions or express concerns, even when they appear confused. This makes it harder to ensure they understand their treatment.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Treat all patients the same way - it's not your job to account for cultural differences",
        score: 1
      },
      {
        letter: "B",
        text: "Adapt your communication style to be more proactive in checking understanding with these patients",
        score: 5
      },
      {
        letter: "C",
        text: "Mention it to the physician and let them handle it",
        score: 2
      },
      {
        letter: "D",
        text: "Provide written materials in their language",
        score: 4
      },
      {
        letter: "E",
        text: "Ask more yes/no questions to make it easier for them to respond",
        score: 3
      }
    ]
  },

  // ORGANIZATIONAL COMMITMENT & PROFESSIONALISM (Questions 46-50)
  {
    number: 46,
    dimension: "Organizational Commitment",
    scenario: "Your department is implementing a new policy that you personally disagree with, but it was decided through proper channels after considering multiple perspectives. Colleagues are asking your opinion, and some are considering not following the policy.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Voice your disagreement and support colleagues who don't want to follow it",
        score: 1
      },
      {
        letter: "B",
        text: "Implement the policy professionally while working through proper channels to advocate for changes",
        score: 5
      },
      {
        letter: "C",
        text: "Follow it yourself but don't discourage others from dissenting",
        score: 2
      },
      {
        letter: "D",
        text: "Request to be excluded from situations where you'd have to enforce it",
        score: 1
      },
      {
        letter: "E",
        text: "Follow it but make your disagreement known to leadership",
        score: 3
      }
    ]
  },
  {
    number: 47,
    dimension: "Organizational Commitment",
    scenario: "You're offered a leadership position that would advance your career but require significant administrative time, reducing your clinical work which you enjoy more. The department needs someone to take this role.",
    question: "What factors most influence your decision?",
    options: [
      {
        letter: "A",
        text: "Personal career advancement and compensation",
        score: 2
      },
      {
        letter: "B",
        text: "What's best for the department and patients, even if it's not your preference",
        score: 5
      },
      {
        letter: "C",
        text: "Whether you can delegate enough to maintain clinical work",
        score: 3
      },
      {
        letter: "D",
        text: "Work-life balance implications",
        score: 3
      },
      {
        letter: "E",
        text: "Whether someone else might be better suited for the role",
        score: 4
      }
    ]
  },
  {
    number: 48,
    dimension: "Organizational Commitment",
    scenario: "You discover that your facility's outcomes for a particular treatment site are below national benchmarks. Addressing this would require significant effort and might reflect poorly on the department. You could raise the issue or stay quiet since no one else has noticed.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Stay quiet - bringing up problems could harm the department's reputation",
        score: 1
      },
      {
        letter: "B",
        text: "Immediately bring it to leadership's attention with suggestions for improvement",
        score: 5
      },
      {
        letter: "C",
        text: "Investigate further before deciding whether to raise it",
        score: 3
      },
      {
        letter: "D",
        text: "Mention it informally to see if others are concerned",
        score: 2
      },
      {
        letter: "E",
        text: "Present it as an opportunity for quality improvement rather than a problem",
        score: 4
      }
    ]
  },
  {
    number: 49,
    dimension: "Organizational Commitment",
    scenario: "You're asked to serve on a hospital committee that meets during your normal work hours. This would benefit the organization but add to your workload without additional compensation. You're already busy with clinical duties.",
    question: "How do you respond?",
    options: [
      {
        letter: "A",
        text: "Decline - you're not compensated for additional responsibilities",
        score: 1
      },
      {
        letter: "B",
        text: "Accept if you can contribute meaningfully, viewing it as part of professional responsibility",
        score: 5
      },
      {
        letter: "C",
        text: "Accept but negotiate for reduced clinical duties",
        score: 4
      },
      {
        letter: "D",
        text: "Agree to serve but set clear boundaries on time commitment",
        score: 3
      },
      {
        letter: "E",
        text: "Suggest someone else who might be more available",
        score: 2
      }
    ]
  },
  {
    number: 50,
    dimension: "Organizational Commitment",
    scenario: "Your institution is going through a difficult period with budget cuts and low morale. You're approached by a recruiter about a position at a competing facility with better compensation. You're happy with your current work but concerned about the institution's direction.",
    question: "What do you do?",
    options: [
      {
        letter: "A",
        text: "Immediately pursue the other opportunity - you need to look out for yourself",
        score: 2
      },
      {
        letter: "B",
        text: "Stay committed to your current institution and work to improve the situation",
        score: 4
      },
      {
        letter: "C",
        text: "Explore the opportunity while remaining professional and committed to current duties",
        score: 3
      },
      {
        letter: "D",
        text: "Use the offer as leverage to negotiate better conditions at your current institution",
        score: 1
      },
      {
        letter: "E",
        text: "Discuss your concerns with leadership before making any decisions",
        score: 5
      }
    ]
  }
];

/**
 * Ideal score profiles for different radiation oncology roles
 * Used to calculate compatibility scores
 */
export const idealProfiles: Record<string, Record<AssessmentDimension, number>> = {
  "Medical Physicist": {
    "Clinical Precision": 4.8,
    "Safety Culture": 4.9,
    "Teamwork": 4.3,
    "Stress Management": 4.2,
    "Ethical Decision-Making": 4.6,
    "Continuous Learning": 4.7,
    "Leadership": 4.0,
    "Technical Problem-Solving": 4.9,
    "Cultural Sensitivity": 4.0,
    "Organizational Commitment": 4.3
  },
  "Dosimetrist": {
    "Clinical Precision": 4.9,
    "Safety Culture": 4.7,
    "Teamwork": 4.6,
    "Stress Management": 4.0,
    "Ethical Decision-Making": 4.3,
    "Continuous Learning": 4.4,
    "Leadership": 3.5,
    "Technical Problem-Solving": 4.7,
    "Cultural Sensitivity": 3.8,
    "Organizational Commitment": 4.2
  },
  "Radiation Therapist": {
    "Clinical Precision": 4.7,
    "Safety Culture": 4.8,
    "Teamwork": 4.8,
    "Stress Management": 4.3,
    "Ethical Decision-Making": 4.5,
    "Continuous Learning": 4.0,
    "Leadership": 3.7,
    "Technical Problem-Solving": 4.2,
    "Cultural Sensitivity": 4.7,
    "Organizational Commitment": 4.4
  },
  "Clinical Coordinator": {
    "Clinical Precision": 4.3,
    "Safety Culture": 4.6,
    "Teamwork": 4.9,
    "Stress Management": 4.5,
    "Ethical Decision-Making": 4.7,
    "Continuous Learning": 4.2,
    "Leadership": 4.8,
    "Technical Problem-Solving": 3.8,
    "Cultural Sensitivity": 4.6,
    "Organizational Commitment": 4.8
  },
  "Default": {
    "Clinical Precision": 4.5,
    "Safety Culture": 4.7,
    "Teamwork": 4.5,
    "Stress Management": 4.2,
    "Ethical Decision-Making": 4.5,
    "Continuous Learning": 4.3,
    "Leadership": 4.0,
    "Technical Problem-Solving": 4.4,
    "Cultural Sensitivity": 4.3,
    "Organizational Commitment": 4.4
  }
};

/**
 * Dimension weights for overall score calculation
 * Reflects relative importance in radiation oncology
 */
export const dimensionWeights: Record<AssessmentDimension, number> = {
  "Clinical Precision": 0.15,
  "Safety Culture": 0.15,
  "Teamwork": 0.12,
  "Stress Management": 0.08,
  "Ethical Decision-Making": 0.12,
  "Continuous Learning": 0.10,
  "Leadership": 0.08,
  "Technical Problem-Solving": 0.12,
  "Cultural Sensitivity": 0.04,
  "Organizational Commitment": 0.04
};

/**
 * Red flag thresholds (scores below these indicate concerns)
 */
export const redFlagThresholds: Record<AssessmentDimension, number> = {
  "Clinical Precision": 3.0,
  "Safety Culture": 3.5,
  "Teamwork": 3.0,
  "Stress Management": 2.5,
  "Ethical Decision-Making": 3.5,
  "Continuous Learning": 2.8,
  "Leadership": 2.5,
  "Technical Problem-Solving": 3.0,
  "Cultural Sensitivity": 2.8,
  "Organizational Commitment": 2.8
};
