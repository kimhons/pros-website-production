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
,
  // CLINICAL PRECISION & ATTENTION TO DETAIL (Questions 6-30) - 25 additional questions
  {
    number: 51,
    dimension: "Clinical Precision",
    scenario: "You're performing weekly chart checks and notice that a lung SBRT patient's treatment has been delivered for 3 fractions, but the daily imaging shows a 4mm shift that wasn't corrected. The shifts were documented but no action was taken. The patient is scheduled for fraction 4 tomorrow.",
    question: "What is your most appropriate response?",
    options: [
      { letter: "A", text: "Continue treatment as planned since the shifts are within tolerance and were documented", score: 1 },
      { letter: "B", text: "Immediately notify the physician, halt treatment, review all delivered fractions, and determine if re-planning is needed", score: 5 },
      { letter: "C", text: "Adjust the couch position for tomorrow's treatment to compensate for the shift", score: 2 },
      { letter: "D", text: "Document your findings and discuss with the physics team at the next weekly meeting", score: 1 },
      { letter: "E", text: "Contact the treating therapist to understand why corrections weren't applied, then decide next steps", score: 3 }
    ]
  },
  {
    number: 52,
    dimension: "Clinical Precision",
    scenario: "During plan review, you notice the dose calculation algorithm was changed from AAA to Acuros for a lung patient mid-treatment without re-normalization. The patient has received 30 Gy of a 60 Gy prescription. The dose difference is approximately 3%.",
    question: "How do you proceed?",
    options: [
      { letter: "A", text: "Continue with Acuros since it's more accurate and the difference is clinically insignificant", score: 2 },
      { letter: "B", text: "Immediately stop treatment, recalculate all delivered doses, consult with physician on plan adjustment", score: 5 },
      { letter: "C", text: "Switch back to AAA for consistency and document the temporary algorithm change", score: 3 },
      { letter: "D", text: "Complete the treatment as planned since the patient is already halfway through", score: 1 },
      { letter: "E", text: "Calculate the cumulative dose impact and present options to the physician before the next fraction", score: 4 }
    ]
  },
  {
    number: 53,
    dimension: "Clinical Precision",
    scenario: "You're reviewing a prostate IMRT plan and notice the rectum V70 constraint is 18% when your protocol specifies <15%. The planner notes indicate multiple optimization attempts, and the physician verbally accepted the plan during rounds last week.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Proceed with treatment since the physician verbally approved the plan", score: 2 },
      { letter: "B", text: "Request written physician approval documenting acceptance of the constraint violation before treatment", score: 5 },
      { letter: "C", text: "Ask the planner to make one more optimization attempt to meet the constraint", score: 4 },
      { letter: "D", text: "Document the deviation in your physics notes and approve the plan", score: 3 },
      { letter: "E", text: "Reject the plan and require it meet all constraints before approval", score: 1 }
    ]
  },
  {
    number: 54,
    dimension: "Clinical Precision",
    scenario: "During morning QA, you discover yesterday's patient received their treatment with the wrong energy (6MV instead of 10MV). The dose difference is approximately 2%. The patient is a palliative brain met case receiving 30 Gy in 10 fractions.",
    question: "What is your immediate priority?",
    options: [
      { letter: "A", text: "Document the incident and continue with correct energy for remaining fractions", score: 2 },
      { letter: "B", text: "Immediately notify physician and patient, file incident report, calculate clinical impact, and determine if plan adjustment is needed", score: 5 },
      { letter: "C", text: "Recalculate the plan with 6MV to see if the dose distribution is still acceptable", score: 3 },
      { letter: "D", text: "Since it's palliative and the difference is small, document and continue treatment", score: 1 },
      { letter: "E", text: "Convene the physics team to review the incident before notifying the physician", score: 4 }
    ]
  },
  {
    number: 55,
    dimension: "Clinical Precision",
    scenario: "You're performing annual linac QA and find the beam flatness is 102.8% when your tolerance is 103%. However, you notice this has been gradually trending upward over the past 3 months from 101.2% to the current value.",
    question: "How do you respond to this finding?",
    options: [
      { letter: "A", text: "Document as passing since it's within tolerance and continue routine QA schedule", score: 2 },
      { letter: "B", text: "Immediately take the machine out of service until the trend is investigated and corrected", score: 1 },
      { letter: "C", text: "Document the trend, schedule preventive maintenance, and increase monitoring frequency", score: 5 },
      { letter: "D", text: "Wait until the next scheduled QA to see if the trend continues", score: 1 },
      { letter: "E", text: "Notify the service engineer and request a site visit within the next month", score: 4 }
    ]
  },
  {
    number: 56,
    dimension: "Clinical Precision",
    scenario: "A dosimetrist brings you a complex VMAT plan that meets all dose constraints but required 4 arcs instead of the typical 2. The treatment time will be 12 minutes instead of 6 minutes. The patient is elderly with difficulty holding still.",
    question: "What is your recommendation?",
    options: [
      { letter: "A", text: "Approve the plan since it meets all clinical objectives", score: 3 },
      { letter: "B", text: "Request replanning with 2 arcs even if some minor constraint violations occur", score: 1 },
      { letter: "C", text: "Discuss with physician the trade-off between plan quality and treatment delivery feasibility", score: 5 },
      { letter: "D", text: "Approve but recommend motion management strategies during treatment", score: 4 },
      { letter: "E", text: "Suggest a 3-arc compromise to balance plan quality and treatment time", score: 2 }
    ]
  },
  {
    number: 57,
    dimension: "Clinical Precision",
    scenario: "During weekly physics rounds, you notice a breast patient's tangent fields have been treating with a 0.5cm flash when the simulation notes specifically requested \"no flash, skin-sparing technique.\" The patient has completed 15 of 25 fractions.",
    question: "What is your course of action?",
    options: [
      { letter: "A", text: "Continue as is since changing mid-treatment could cause more issues", score: 1 },
      { letter: "B", text: "Immediately stop treatment, notify physician, replan without flash, and document the deviation", score: 5 },
      { letter: "C", text: "Remove the flash for remaining fractions and document the change", score: 3 },
      { letter: "D", text: "Calculate the skin dose impact and present options to the physician", score: 4 },
      { letter: "E", text: "Document the discrepancy and discuss at the next weekly chart check meeting", score: 2 }
    ]
  },
  {
    number: 58,
    dimension: "Clinical Precision",
    scenario: "You're reviewing a pediatric medulloblastoma CSI plan. All dose constraints are met, but you notice the plan uses a 5mm leaf margin when your pediatric protocol specifies 7mm for extra margin of safety. The physicist who created the plan is on vacation.",
    question: "How do you handle this situation?",
    options: [
      { letter: "A", text: "Approve the plan since 5mm is still clinically adequate and all constraints are met", score: 2 },
      { letter: "B", text: "Contact the physician to discuss the margin discrepancy and request guidance before approval", score: 5 },
      { letter: "C", text: "Replan with 7mm margins yourself to match protocol", score: 4 },
      { letter: "D", text: "Wait for the original physicist to return to discuss the rationale", score: 1 },
      { letter: "E", text: "Approve with a note documenting the protocol deviation", score: 3 }
    ]
  },
  {
    number: 59,
    dimension: "Clinical Precision",
    scenario: "During patient-specific IMRT QA, you measure a 4.2% dose difference in a high-gradient region. Your action level is 5% local or 3% global. The global gamma pass rate is 97% (criterion: >95%). The treatment is scheduled to start tomorrow.",
    question: "What is your decision?",
    options: [
      { letter: "A", text: "Approve for treatment since both criteria pass", score: 3 },
      { letter: "B", text: "Investigate the 4.2% difference despite passing criteria, verify calculation accuracy, and document findings before approval", score: 5 },
      { letter: "C", text: "Repeat the measurement to confirm the result", score: 4 },
      { letter: "D", text: "Approve but flag for extra attention during first fraction delivery", score: 2 },
      { letter: "E", text: "Reject and request replanning since any measurement over 4% is concerning", score: 1 }
    ]
  },
  {
    number: 60,
    dimension: "Clinical Precision",
    scenario: "You discover that a stereotactic brain case was simulated with a 1mm slice thickness instead of the required 1.25mm per your SRS protocol. The patient is already contoured and planned. Treatment is scheduled in 3 days.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Proceed with treatment since 1mm provides better resolution than 1.25mm", score: 2 },
      { letter: "B", text: "Require complete re-simulation, re-contouring, and re-planning per protocol", score: 4 },
      { letter: "C", text: "Evaluate if the slice thickness difference impacts target definition or dose calculation, then decide", score: 5 },
      { letter: "D", text: "Document the deviation and proceed since the plan meets all dose objectives", score: 1 },
      { letter: "E", text: "Consult with the physician and medical physics team before making a decision", score: 3 }
    ]
  },
  {
    number: 61,
    dimension: "Clinical Precision",
    scenario: "A therapist reports that during treatment delivery, the patient moved and the beam was paused at 87 MU of a planned 200 MU field. After repositioning, should they restart from 0 MU or continue from 87 MU? The record-and-verify system allows either option.",
    question: "What is your guidance?",
    options: [
      { letter: "A", text: "Continue from 87 MU to avoid over-dosing the patient", score: 3 },
      { letter: "B", text: "Restart from 0 MU to ensure full dose delivery per the plan", score: 1 },
      { letter: "C", text: "Review the specific clinical situation, beam type, and dose per fraction before providing guidance", score: 5 },
      { letter: "D", text: "Deliver the remaining 113 MU and document the interruption", score: 4 },
      { letter: "E", text: "Consult the treating physician for guidance on this specific patient", score: 2 }
    ]
  },
  {
    number: 62,
    dimension: "Clinical Precision",
    scenario: "During chart review, you notice a patient's prescription says \"60 Gy in 30 fractions\" but the plan normalization delivers 60.6 Gy (101% of prescription). The patient has completed 10 fractions. This is within your department's 102% tolerance.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Continue treatment as planned since it's within tolerance", score: 3 },
      { letter: "B", text: "Renormalize the plan to exactly 60 Gy and adjust remaining fractions", score: 4 },
      { letter: "C", text: "Document the finding, calculate cumulative dose impact, and discuss with physician", score: 5 },
      { letter: "D", text: "Reduce the remaining fractions slightly to achieve exactly 60 Gy total", score: 2 },
      { letter: "E", text: "File an incident report for the normalization discrepancy", score: 1 }
    ]
  },
  {
    number: 63,
    dimension: "Clinical Precision",
    scenario: "You're reviewing a lung SBRT plan and notice the PTV coverage is 93% when your protocol requires 95%. The planner notes indicate this was the best achievable while meeting OAR constraints. The physician hasn't seen the plan yet.",
    question: "How do you proceed?",
    options: [
      { letter: "A", text: "Approve the plan since OAR constraints take priority over target coverage", score: 2 },
      { letter: "B", text: "Present the plan to the physician with clear documentation of the coverage vs. OAR trade-off for their decision", score: 5 },
      { letter: "C", text: "Request the planner try additional optimization strategies to achieve 95% coverage", score: 4 },
      { letter: "D", text: "Reject the plan and require it meet the 95% coverage requirement", score: 1 },
      { letter: "E", text: "Approve with a note that coverage is slightly below protocol", score: 3 }
    ]
  },
  {
    number: 64,
    dimension: "Clinical Precision",
    scenario: "During monthly dosimetry audit, you discover that your TPS has been calculating monitor units 1.5% higher than measured values for the past 6 weeks. Approximately 30 patients have been treated during this period.",
    question: "What is your immediate response?",
    options: [
      { letter: "A", text: "Correct the TPS calibration and continue with normal operations", score: 1 },
      { letter: "B", text: "Immediately halt all treatments, investigate root cause, notify all affected patients and physicians, file incident reports, and determine clinical impact", score: 5 },
      { letter: "C", text: "Correct the TPS and review the 30 affected patients to determine if any require intervention", score: 4 },
      { letter: "D", text: "Since the difference is small, correct it and document in the QA records", score: 1 },
      { letter: "E", text: "Convene the physics team to assess the clinical significance before taking action", score: 3 }
    ]
  },
  {
    number: 65,
    dimension: "Clinical Precision",
    scenario: "A physician requests you approve a plan that violates your spinal cord constraint (48 Gy max instead of 45 Gy) for a re-irradiation case. They argue the patient's prior treatment was 10 years ago and cord tolerance has recovered. No formal re-irradiation protocol exists.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Approve based on the physician's clinical judgment and experience", score: 2 },
      { letter: "B", text: "Refuse to approve any plan that violates established constraints", score: 1 },
      { letter: "C", text: "Research cord tolerance recovery literature, document findings, discuss risk-benefit with physician and patient, and require written informed consent before approval", score: 5 },
      { letter: "D", text: "Request a second physician opinion before making a decision", score: 4 },
      { letter: "E", text: "Approve with documentation of the physician's rationale and your concerns", score: 3 }
    ]
  },
  {
    number: 66,
    dimension: "Clinical Precision",
    scenario: "During daily warm-up QA, the output check shows 1.8% deviation from baseline. Your tolerance is 2%. However, yesterday it was 0.2% and last week it was 0.5%. The trend is clearly increasing.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Proceed with treatments since it's within tolerance", score: 1 },
      { letter: "B", text: "Immediately take the machine out of service and investigate", score: 4 },
      { letter: "C", text: "Perform additional QA measurements, document the trend, and if confirmed, hold treatments pending investigation", score: 5 },
      { letter: "D", text: "Treat patients but perform output checks between each patient", score: 2 },
      { letter: "E", text: "Document the finding and discuss with the chief physicist before deciding", score: 3 }
    ]
  },
  {
    number: 67,
    dimension: "Clinical Precision",
    scenario: "You're reviewing a total body irradiation (TBI) plan. The dose uniformity across the patient is ±8% when your protocol specifies ±10%. However, you notice the lung blocks reduce lung dose to 60% of prescription when the protocol calls for 50%.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Approve the plan since dose uniformity is better than required", score: 2 },
      { letter: "B", text: "Reject the plan and require the lung blocks be adjusted to achieve 50% lung dose", score: 3 },
      { letter: "C", text: "Contact the physician to discuss the lung dose discrepancy, provide options (adjust blocks vs. accept 60%), and document their decision", score: 5 },
      { letter: "D", text: "Approve with a note documenting the lung dose deviation", score: 1 },
      { letter: "E", text: "Request the dosimetrist adjust the blocks and re-verify uniformity", score: 4 }
    ]
  },
  {
    number: 68,
    dimension: "Clinical Precision",
    scenario: "A patient's weekly port film shows a 3mm systematic shift that has been present for all 5 fractions delivered so far. The shifts were documented but no action was taken. The patient is receiving prostate IMRT to 78 Gy in 39 fractions.",
    question: "What is your course of action?",
    options: [
      { letter: "A", text: "Continue treatment since 3mm is within typical PTV margins", score: 1 },
      { letter: "B", text: "Immediately notify physician, apply shift correction for remaining fractions, and document the systematic error", score: 5 },
      { letter: "C", text: "Wait until the next weekly check to see if the shift persists", score: 1 },
      { letter: "D", text: "Investigate why the shift wasn't corrected and implement corrective actions", score: 4 },
      { letter: "E", text: "Document the finding and discuss at the next physics meeting", score: 2 }
    ]
  },
  {
    number: 69,
    dimension: "Clinical Precision",
    scenario: "During plan review, you notice a head and neck IMRT plan uses a 3mm dose grid when your protocol specifies 2mm for high-gradient regions. The plan meets all dose constraints and has already been through physician approval.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Approve the plan since it meets all clinical objectives and was physician-approved", score: 2 },
      { letter: "B", text: "Require recalculation with 2mm grid per protocol before final approval", score: 4 },
      { letter: "C", text: "Evaluate if the 3mm grid adequately samples the high-gradient regions, document findings, and decide based on clinical impact", score: 5 },
      { letter: "D", text: "Approve with a note documenting the protocol deviation", score: 3 },
      { letter: "E", text: "Recalculate with 2mm grid yourself to verify no significant differences", score: 1 }
    ]
  },
  {
    number: 70,
    dimension: "Clinical Precision",
    scenario: "A therapist calls you during treatment to report that a patient's CBCT shows a 6mm shift, but the couch only moved 4mm due to a mechanical limitation. The patient is receiving a palliative spine treatment (20 Gy in 5 fractions). This is fraction 3.",
    question: "What is your immediate guidance?",
    options: [
      { letter: "A", text: "Proceed with treatment since it's palliative and the difference is small", score: 1 },
      { letter: "B", text: "Do not treat, investigate the couch limitation, correct if possible, or reschedule after repair", score: 5 },
      { letter: "C", text: "Treat with the 4mm correction and document the 2mm residual error", score: 2 },
      { letter: "D", text: "Contact the physician to determine if the 2mm residual error is acceptable", score: 4 },
      { letter: "E", text: "Attempt manual positioning to achieve the full 6mm correction", score: 3 }
    ]
  },
  {
    number: 71,
    dimension: "Clinical Precision",
    scenario: "You're performing annual TG-51 calibration and measure a 1.2% difference from last year's value. Your ion chamber was just calibrated by ADCL 2 months ago. The linac has been stable on daily QA.",
    question: "How do you proceed?",
    options: [
      { letter: "A", text: "Update the calibration factor and continue normal operations", score: 2 },
      { letter: "B", text: "Repeat the measurement with a backup chamber and investigate any discrepancies before implementing changes", score: 5 },
      { letter: "C", text: "Use the old calibration factor since the linac has been stable", score: 1 },
      { letter: "D", text: "Average the new and old values to minimize the change impact", score: 1 },
      { letter: "E", text: "Implement the new value but increase daily QA monitoring frequency", score: 4 }
    ]
  },
  {
    number: 72,
    dimension: "Clinical Precision",
    scenario: "A dosimetrist completed a complex re-plan for a patient mid-treatment due to significant weight loss. You notice the new plan uses a different isocenter location (5cm shift) but the setup instructions weren't updated. Treatment is scheduled in 2 hours.",
    question: "What is your immediate action?",
    options: [
      { letter: "A", text: "Update the setup instructions yourself and notify the treatment team", score: 4 },
      { letter: "B", text: "Do not approve the plan until setup instructions are corrected, verified, and communicated to all treatment staff", score: 5 },
      { letter: "C", text: "Approve the plan and trust the therapists will notice the isocenter change", score: 1 },
      { letter: "D", text: "Call the treatment team to verbally inform them of the isocenter change", score: 2 },
      { letter: "E", text: "Delay treatment until the next day to ensure proper setup instruction updates", score: 3 }
    ]
  },
  {
    number: 73,
    dimension: "Clinical Precision",
    scenario: "During weekly chart checks, you discover a patient has been receiving 2.2 Gy per fraction instead of the prescribed 2.0 Gy due to a plan normalization error. The patient has completed 8 of 30 fractions. The cumulative extra dose is 1.6 Gy.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Adjust remaining fractions to compensate and achieve the correct total dose", score: 3 },
      { letter: "B", text: "Immediately notify physician and patient, file incident report, assess clinical impact, and develop a corrective action plan", score: 5 },
      { letter: "C", text: "Continue with 2.0 Gy per fraction and accept the slightly higher total dose", score: 2 },
      { letter: "D", text: "Reduce remaining fractions to 1.9 Gy to achieve exactly 60 Gy total", score: 4 },
      { letter: "E", text: "Document the error and discuss at the next M&M conference", score: 1 }
    ]
  },
  {
    number: 74,
    dimension: "Clinical Precision",
    scenario: "You're reviewing a brachytherapy plan and notice the dwell times were optimized to achieve target coverage, but this resulted in a hotspot of 180% (your protocol limit is 150%). The physician verbally approved the plan during the procedure.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Approve since the physician verbally approved during the procedure", score: 2 },
      { letter: "B", text: "Require re-optimization to meet the 150% hotspot limit before final approval", score: 3 },
      { letter: "C", text: "Document the hotspot location and dose, discuss clinical significance with physician, and require written approval if proceeding", score: 5 },
      { letter: "D", text: "Approve with documentation of the protocol deviation", score: 1 },
      { letter: "E", text: "Consult with other physicists before making a decision", score: 4 }
    ]
  },
  {
    number: 75,
    dimension: "Clinical Precision",
    scenario: "During commissioning of a new TPS version, you discover that electron dose calculations differ by 3-5% from the previous version in certain geometries. The vendor confirms this is expected due to algorithm improvements. You have 15 active electron patients.",
    question: "How do you handle this situation?",
    options: [
      { letter: "A", text: "Implement the new version since the vendor confirms it's more accurate", score: 2 },
      { letter: "B", text: "Review all active electron plans, recalculate with new version, assess clinical impact, notify physicians of any significant changes, and document the transition process", score: 5 },
      { letter: "C", text: "Complete current patients on the old version, then switch to the new version", score: 4 },
      { letter: "D", text: "Use the new version only for new patients", score: 3 },
      { letter: "E", text: "Delay implementation until you can perform more extensive validation", score: 1 }
    ]
  },
  // SAFETY CULTURE & ERROR PREVENTION (Questions 31-55) - 25 additional questions
  {
    number: 76,
    dimension: "Safety Culture",
    scenario: "You witness a colleague skip the daily morning QA check because they're running late and patients are waiting. The machine has been stable for months. When you mention it, they say \"it'll be fine, I'll do it at lunch.\"",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Let it go since the machine has been stable and patients are waiting", score: 1 },
      { letter: "B", text: "Immediately stop all treatments, perform the QA yourself, and report the incident to management", score: 5 },
      { letter: "C", text: "Offer to perform the QA yourself while they start treating patients", score: 3 },
      { letter: "D", text: "Document the incident and discuss with them privately after the day ends", score: 2 },
      { letter: "E", text: "Insist they complete QA before any treatments, even if it delays the schedule", score: 4 }
    ]
  },
  {
    number: 77,
    dimension: "Safety Culture",
    scenario: "During a busy Friday afternoon, you notice a therapist is about to treat a patient without performing the required pre-treatment image guidance. When questioned, they say the patient was just imaged yesterday and positioning looks good.",
    question: "What is your immediate action?",
    options: [
      { letter: "A", text: "Allow treatment since imaging was done recently", score: 1 },
      { letter: "B", text: "Stop the treatment, require imaging per protocol, and document the near-miss incident", score: 5 },
      { letter: "C", text: "Let them proceed but mention it should be done next time", score: 1 },
      { letter: "D", text: "Perform a quick setup check yourself before allowing treatment", score: 3 },
      { letter: "E", text: "Stop treatment and discuss the importance of following imaging protocols", score: 4 }
    ]
  },
  {
    number: 78,
    dimension: "Safety Culture",
    scenario: "You discover that for the past week, a therapist has been documenting daily QA as complete when they've only been performing partial checks to save time. No issues have occurred with patient treatments.",
    question: "How do you handle this situation?",
    options: [
      { letter: "A", text: "Remind them to do complete checks going forward", score: 2 },
      { letter: "B", text: "Immediately report to management, review all treatments from that week, implement corrective actions, and provide retraining", score: 5 },
      { letter: "C", text: "Discuss with them privately about the importance of complete QA", score: 3 },
      { letter: "D", text: "Implement a peer-review system to prevent future occurrences", score: 4 },
      { letter: "E", text: "Document the finding and monitor their QA performance going forward", score: 1 }
    ]
  },
  {
    number: 79,
    dimension: "Safety Culture",
    scenario: "A physician pressures you to approve a plan that doesn't meet safety constraints because the patient's surgery is scheduled next week and delays would be problematic. They emphasize the urgency and their clinical experience.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Approve the plan given the clinical urgency and physician's judgment", score: 1 },
      { letter: "B", text: "Refuse to approve any plan that doesn't meet safety standards, regardless of external pressures, and escalate if needed", score: 5 },
      { letter: "C", text: "Approve with extensive documentation of the physician's rationale", score: 2 },
      { letter: "D", text: "Work with the dosimetrist to find a solution that meets both timeline and safety requirements", score: 4 },
      { letter: "E", text: "Seek a second opinion from another physicist before deciding", score: 3 }
    ]
  },
  {
    number: 80,
    dimension: "Safety Culture",
    scenario: "You notice that incident reports in your department are rarely filed, even though you've personally witnessed several near-miss events. Colleagues say \"nothing bad happened, so why create paperwork?\"",
    question: "How do you address this culture?",
    options: [
      { letter: "A", text: "Adapt to the department culture to maintain good relationships", score: 1 },
      { letter: "B", text: "Initiate a department-wide safety culture change by presenting data on the value of near-miss reporting, implementing a non-punitive reporting system, and leading by example", score: 5 },
      { letter: "C", text: "File your own incident reports but don't push others to change", score: 3 },
      { letter: "D", text: "Discuss concerns with management privately", score: 4 },
      { letter: "E", text: "Start filing reports and encourage others to do the same", score: 2 }
    ]
  },
  {
    number: 81,
    dimension: "Safety Culture",
    scenario: "During a busy Monday morning, you're asked to approve three complex plans simultaneously because all patients are scheduled to start treatment today. Thorough review of each plan would take 45 minutes.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Perform quick reviews to avoid delaying patient care", score: 1 },
      { letter: "B", text: "Refuse to rush safety-critical reviews, reschedule patients if necessary, and address scheduling practices with management", score: 5 },
      { letter: "C", text: "Review the most complex plan thoroughly and do quick checks on the others", score: 2 },
      { letter: "D", text: "Ask a colleague to help review so all can be done thoroughly and on time", score: 4 },
      { letter: "E", text: "Review all three but extend your work hours to ensure thoroughness", score: 3 }
    ]
  },
  {
    number: 82,
    dimension: "Safety Culture",
    scenario: "A new dosimetrist consistently makes small errors that you catch during plan review. They become defensive when you provide feedback, saying you're being too picky and slowing down workflow.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Reduce your scrutiny to maintain a good working relationship", score: 1 },
      { letter: "B", text: "Document all errors, provide structured feedback and additional training, involve management if defensive behavior continues, and maintain review standards", score: 5 },
      { letter: "C", text: "Continue catching errors but stop providing detailed feedback", score: 2 },
      { letter: "D", text: "Have a private conversation about the importance of quality and safety", score: 4 },
      { letter: "E", text: "Ask another physicist to review their plans for a second opinion", score: 3 }
    ]
  },
  {
    number: 83,
    dimension: "Safety Culture",
    scenario: "You discover that your department's emergency procedures haven't been practiced in over 2 years, and several new staff members have never participated in a drill. Management says drills are disruptive to patient care.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Accept management's decision and focus on other priorities", score: 1 },
      { letter: "B", text: "Advocate strongly for regular emergency drills, present regulatory requirements and safety data, and volunteer to organize minimally disruptive drill schedules", score: 5 },
      { letter: "C", text: "Conduct informal training with new staff during downtime", score: 3 },
      { letter: "D", text: "Document your concerns in writing to management", score: 4 },
      { letter: "E", text: "Review emergency procedures at staff meetings instead of doing drills", score: 2 }
    ]
  },
  {
    number: 84,
    dimension: "Safety Culture",
    scenario: "A therapist tells you they're uncomfortable with a physician's verbal order to deviate from the treatment plan, but they're afraid to question the physician. The deviation seems clinically questionable to you as well.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Tell the therapist to follow the physician's order since they have more authority", score: 1 },
      { letter: "B", text: "Support the therapist, contact the physician yourself to clarify and document the order, and reinforce that anyone can speak up about safety concerns", score: 5 },
      { letter: "C", text: "Suggest the therapist ask the physician to put the order in writing", score: 3 },
      { letter: "D", text: "Review the clinical rationale with the therapist and physician together", score: 4 },
      { letter: "E", text: "Document the verbal order yourself and proceed with treatment", score: 2 }
    ]
  },
  {
    number: 85,
    dimension: "Safety Culture",
    scenario: "You notice that safety checklists are being completed at the end of the day as a batch rather than in real-time during procedures. This saves time but defeats the purpose of the checklist.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Ignore it since all items are eventually checked", score: 1 },
      { letter: "B", text: "Immediately address the practice, retrain staff on proper checklist use, monitor compliance, and investigate why shortcuts are being taken", score: 5 },
      { letter: "C", text: "Mention it casually and hope behavior changes", score: 2 },
      { letter: "D", text: "Implement a system that requires real-time checklist completion", score: 4 },
      { letter: "E", text: "Discuss the issue at the next staff meeting", score: 3 }
    ]
  },
  {
    number: 86,
    dimension: "Safety Culture",
    scenario: "After a minor incident, you propose implementing a new safety check. Senior staff members resist, saying \"we've never needed that before\" and \"you're overreacting to one small mistake.\"",
    question: "How do you proceed?",
    options: [
      { letter: "A", text: "Drop the proposal to avoid conflict with senior staff", score: 1 },
      { letter: "B", text: "Present evidence-based rationale for the safety check, demonstrate how it prevents future incidents, and seek leadership support for implementation", score: 5 },
      { letter: "C", text: "Implement the check for your own patients only", score: 2 },
      { letter: "D", text: "Pilot the safety check and demonstrate its value before full implementation", score: 4 },
      { letter: "E", text: "Compromise by implementing a simplified version of the check", score: 3 }
    ]
  },
  {
    number: 87,
    dimension: "Safety Culture",
    scenario: "You're asked to train a new physicist who has excellent technical skills but frequently takes shortcuts and seems impatient with safety protocols. They say their previous institution was \"less bureaucratic.\"",
    question: "How do you approach their training?",
    options: [
      { letter: "A", text: "Focus on technical skills since that's their strength", score: 1 },
      { letter: "B", text: "Clearly establish that safety protocols are non-negotiable, provide rationale for each protocol, document training, and monitor compliance closely before granting independence", score: 5 },
      { letter: "C", text: "Gradually introduce them to your department's safety culture", score: 3 },
      { letter: "D", text: "Have them shadow experienced staff who model good safety practices", score: 4 },
      { letter: "E", text: "Explain that they need to adapt to your department's standards", score: 2 }
    ]
  },
  {
    number: 88,
    dimension: "Safety Culture",
    scenario: "During a power outage, backup systems activate but some safety interlocks are temporarily bypassed. Management wants to resume treatments quickly to avoid delays. Some safety features are still offline.",
    question: "What is your recommendation?",
    options: [
      { letter: "A", text: "Resume treatments since backup power is working", score: 1 },
      { letter: "B", text: "Do not resume treatments until all safety systems are fully functional and verified, regardless of schedule impact", score: 5 },
      { letter: "C", text: "Resume treatments for simple cases only", score: 2 },
      { letter: "D", text: "Implement additional manual safety checks to compensate for offline systems", score: 3 },
      { letter: "E", text: "Verify critical safety systems only and resume with enhanced monitoring", score: 4 }
    ]
  },
  {
    number: 89,
    dimension: "Safety Culture",
    scenario: "You discover that a colleague has been approving plans without performing the required independent dose calculations because they \"trust the TPS.\" No errors have been detected so far.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Mention it to them privately and move on", score: 2 },
      { letter: "B", text: "Immediately report to management, review all affected plans, implement corrective actions, and ensure proper training on QA requirements", score: 5 },
      { letter: "C", text: "Start performing the calculations yourself for their plans", score: 1 },
      { letter: "D", text: "Discuss the regulatory requirements and importance of independent checks", score: 4 },
      { letter: "E", text: "Document your concerns and monitor their future work", score: 3 }
    ]
  },
  {
    number: 90,
    dimension: "Safety Culture",
    scenario: "A vendor representative suggests you can skip certain QA tests for their new equipment because \"it's all automated and self-checking.\" This would save significant time.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Follow the vendor's recommendations since they know their equipment best", score: 1 },
      { letter: "B", text: "Perform all required QA tests per regulatory guidelines and professional standards, regardless of vendor claims about automation", score: 5 },
      { letter: "C", text: "Reduce QA frequency but not eliminate any tests", score: 2 },
      { letter: "D", text: "Pilot the reduced QA approach and monitor for issues", score: 3 },
      { letter: "E", text: "Consult with other institutions using the same equipment before deciding", score: 4 }
    ]
  },
  {
    number: 91,
    dimension: "Safety Culture",
    scenario: "You notice that timeout procedures before treatment are being rushed, with team members sometimes talking over each other or checking phones. No errors have occurred, but the process seems pro forma.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Don't intervene since no errors have occurred", score: 1 },
      { letter: "B", text: "Reinforce the importance of focused timeout procedures, retrain staff on proper execution, and monitor compliance to ensure timeouts are meaningful safety checks", score: 5 },
      { letter: "C", text: "Mention your observations at the next staff meeting", score: 3 },
      { letter: "D", text: "Implement a structured timeout checklist to improve focus", score: 4 },
      { letter: "E", text: "Lead by example during your own timeouts", score: 2 }
    ]
  },
  {
    number: 92,
    dimension: "Safety Culture",
    scenario: "After a serious incident at another institution, you want to review whether similar vulnerabilities exist in your department. Management says you're being paranoid and it won't happen here.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Accept management's assessment and drop the issue", score: 1 },
      { letter: "B", text: "Conduct a thorough vulnerability assessment anyway, present findings to leadership with recommendations, and advocate for preventive measures", score: 5 },
      { letter: "C", text: "Informally review your own procedures without formal assessment", score: 3 },
      { letter: "D", text: "Present the case at a department meeting for discussion", score: 4 },
      { letter: "E", text: "Document your concerns in writing to management", score: 2 }
    ]
  },
  {
    number: 93,
    dimension: "Safety Culture",
    scenario: "You're understaffed and management asks you to take on additional patients beyond your comfortable workload. You're concerned this increases error risk, but refusing might impact patient access to care.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Accept the additional workload to help patients", score: 2 },
      { letter: "B", text: "Clearly communicate your capacity limits, provide data on safe workload levels, and refuse to compromise patient safety even if it means limiting patient volume", score: 5 },
      { letter: "C", text: "Accept temporarily but request additional staff", score: 3 },
      { letter: "D", text: "Propose workflow efficiencies to handle more patients safely", score: 4 },
      { letter: "E", text: "Accept but document your concerns about safety", score: 1 }
    ]
  },
  {
    number: 94,
    dimension: "Safety Culture",
    scenario: "A therapist reports feeling pressured by physicians to treat patients even when they have concerns about setup accuracy. They're afraid speaking up will damage relationships and their reputation.",
    question: "How do you address this?",
    options: [
      { letter: "A", text: "Advise them to go along to maintain good working relationships", score: 1 },
      { letter: "B", text: "Work with leadership to create a culture where safety concerns are welcomed, implement anonymous reporting options, and ensure staff know they're supported when speaking up", score: 5 },
      { letter: "C", text: "Tell them to document their concerns but proceed with treatment", score: 2 },
      { letter: "D", text: "Offer to be present when they need to raise concerns with physicians", score: 4 },
      { letter: "E", text: "Suggest they discuss concerns with their supervisor first", score: 3 }
    ]
  },
  {
    number: 95,
    dimension: "Safety Culture",
    scenario: "You discover that error logs are being edited to remove \"embarrassing\" near-misses before quality meetings. Management says they want to focus on \"real issues, not minor things.\"",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Accept this practice since management has made the decision", score: 1 },
      { letter: "B", text: "Strongly object to log editing, explain that near-miss data is critical for preventing serious incidents, and escalate to higher leadership or regulatory bodies if necessary", score: 5 },
      { letter: "C", text: "Keep your own complete records separately", score: 3 },
      { letter: "D", text: "Present data on the value of near-miss analysis to management", score: 4 },
      { letter: "E", text: "Document your concerns in writing", score: 2 }
    ]
  },
  {
    number: 96,
    dimension: "Safety Culture",
    scenario: "A new electronic system is implemented that's supposed to prevent wrong-patient errors, but you notice it has a workaround that staff are using to save time. The workaround defeats the safety feature.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Use the workaround yourself since everyone else does", score: 1 },
      { letter: "B", text: "Immediately stop the workaround practice, retrain staff, investigate why the system is cumbersome, and work with IT to improve usability without compromising safety", score: 5 },
      { letter: "C", text: "Mention the issue to your supervisor", score: 3 },
      { letter: "D", text: "Document the workaround and propose system improvements", score: 4 },
      { letter: "E", text: "Discuss the safety implications at the next staff meeting", score: 2 }
    ]
  },
  {
    number: 97,
    dimension: "Safety Culture",
    scenario: "You're asked to participate in an investigation of an incident where you witnessed the error but the person responsible is a close friend and colleague. They ask you to downplay what you saw.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Minimize the details to protect your friend", score: 1 },
      { letter: "B", text: "Provide complete and accurate information to the investigation, regardless of personal relationships, because honest reporting is essential for preventing future incidents", score: 5 },
      { letter: "C", text: "Provide facts but avoid volunteering additional details", score: 2 },
      { letter: "D", text: "Recuse yourself from the investigation due to conflict of interest", score: 3 },
      { letter: "E", text: "Be honest but advocate for non-punitive treatment of your friend", score: 4 }
    ]
  },
  {
    number: 98,
    dimension: "Safety Culture",
    scenario: "You notice that your department's incident reporting system is so cumbersome that it takes 30 minutes to file a report. As a result, reporting rates are very low.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Stop filing reports yourself since it's too time-consuming", score: 1 },
      { letter: "B", text: "Continue filing reports while advocating for system improvements, propose streamlined reporting tools, and emphasize that ease of reporting is critical for safety culture", score: 5 },
      { letter: "C", text: "File reports only for serious incidents", score: 2 },
      { letter: "D", text: "Create a simplified internal reporting form for your department", score: 4 },
      { letter: "E", text: "Discuss the issue with management", score: 3 }
    ]
  },
  {
    number: 99,
    dimension: "Safety Culture",
    scenario: "A physician becomes angry when you question a treatment plan, saying you're overstepping your role and should just \"do the physics.\" Your concern is legitimate and safety-related.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Back down to avoid conflict", score: 1 },
      { letter: "B", text: "Maintain your professional responsibility to ensure safe treatment, document your concerns, escalate if necessary, and work with leadership to clarify roles and establish respectful collaboration", score: 5 },
      { letter: "C", text: "Approve the plan but document your concerns", score: 2 },
      { letter: "D", text: "Request a peer review from another physicist", score: 4 },
      { letter: "E", text: "Discuss the interaction with your supervisor", score: 3 }
    ]
  },
  {
    number: 100,
    dimension: "Safety Culture",
    scenario: "You're offered a financial bonus for increasing patient throughput. You're concerned this creates an incentive that could compromise the time needed for thorough safety checks.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Accept the bonus and work faster", score: 1 },
      { letter: "B", text: "Decline the bonus or request it be restructured to reward safety metrics rather than speed, and raise concerns about incentives that could compromise safety", score: 5 },
      { letter: "C", text: "Accept the bonus but maintain your current pace", score: 3 },
      { letter: "D", text: "Propose alternative efficiency improvements that don't compromise safety", score: 4 },
      { letter: "E", text: "Discuss your concerns with management before deciding", score: 2 }
    ]
  },
  // TEAMWORK & INTERPERSONAL COMMUNICATION (Questions 56-80) - 25 additional questions
  {
    number: 101,
    dimension: "Teamwork",
    scenario: "A dosimetrist and physicist disagree on the best approach for a complex plan. The dosimetrist has tried their method and it's not working well. The physicist suggests a different technique, but the dosimetrist insists on continuing their approach.",
    question: "How do you facilitate resolution?",
    options: [
      { letter: "A", text: "Let the dosimetrist continue since it's their plan", score: 2 },
      { letter: "B", text: "Facilitate a collaborative discussion where both approaches are evaluated objectively, encourage mutual learning, and reach consensus on the best patient-centered solution", score: 5 },
      { letter: "C", text: "Tell the dosimetrist to use the physicist's method", score: 1 },
      { letter: "D", text: "Suggest they try both approaches and compare results", score: 4 },
      { letter: "E", text: "Ask a third team member to decide", score: 3 }
    ]
  },
  {
    number: 102,
    dimension: "Teamwork",
    scenario: "During a busy clinic day, a therapist makes a mistake that you catch. They become defensive and say you're always criticizing them. Other team members are present.",
    question: "How do you handle this situation?",
    options: [
      { letter: "A", text: "Apologize and let the issue go to avoid conflict", score: 1 },
      { letter: "B", text: "Address the immediate safety issue professionally, then have a private conversation later about communication and feedback, focusing on patient safety rather than blame", score: 5 },
      { letter: "C", text: "Defend your criticism publicly since you were right", score: 1 },
      { letter: "D", text: "Ask to speak privately right away to resolve the tension", score: 4 },
      { letter: "E", text: "Ignore the defensive response and continue with the correction", score: 2 }
    ]
  },
  {
    number: 103,
    dimension: "Teamwork",
    scenario: "You're leading a weekly planning meeting and one team member consistently dominates the discussion, while quieter members rarely contribute. You suspect the quiet members have valuable input.",
    question: "How do you improve team dynamics?",
    options: [
      { letter: "A", text: "Let the meeting continue naturally since some people are just more talkative", score: 1 },
      { letter: "B", text: "Actively facilitate balanced participation by directly inviting input from quieter members, setting discussion guidelines, and ensuring all voices are heard", score: 5 },
      { letter: "C", text: "Ask the dominant person privately to talk less", score: 3 },
      { letter: "D", text: "Use round-robin format to ensure everyone speaks", score: 4 },
      { letter: "E", text: "Send a pre-meeting email asking for everyone's input", score: 2 }
    ]
  },
  {
    number: 104,
    dimension: "Teamwork",
    scenario: "A new physician joins your team and has very different communication preferences than your established workflow. They want detailed daily updates via email, while your team typically communicates in person during rounds.",
    question: "How do you adapt?",
    options: [
      { letter: "A", text: "Tell them they need to adapt to the existing team workflow", score: 1 },
      { letter: "B", text: "Work with the physician and team to find a communication approach that meets everyone's needs while maintaining efficiency and patient safety", score: 5 },
      { letter: "C", text: "Personally provide them email updates while others continue as usual", score: 3 },
      { letter: "D", text: "Suggest a trial period of their preferred method with the whole team", score: 4 },
      { letter: "E", text: "Accommodate their preference without discussing with the team", score: 2 }
    ]
  },
  {
    number: 105,
    dimension: "Teamwork",
    scenario: "Two therapists on your team have a personal conflict that's affecting their professional collaboration. They avoid working together, which creates scheduling difficulties and impacts patient care continuity.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Adjust schedules to keep them apart", score: 2 },
      { letter: "B", text: "Address the situation directly with both individuals, facilitate professional conflict resolution, set clear expectations for workplace behavior, and involve HR if needed", score: 5 },
      { letter: "C", text: "Ignore it and hope they work it out themselves", score: 1 },
      { letter: "D", text: "Speak to each person individually about professionalism", score: 4 },
      { letter: "E", text: "Assign them to work together more to force resolution", score: 1 }
    ]
  },
  {
    number: 106,
    dimension: "Teamwork",
    scenario: "You notice that your team's morning huddles have become rushed and perfunctory. People are checking phones and seem disengaged. Important information is being missed.",
    question: "How do you revitalize team engagement?",
    options: [
      { letter: "A", text: "Cancel huddles since they're not effective", score: 1 },
      { letter: "B", text: "Restructure huddles with clear agenda, time limits, no-phone policy, and rotating leadership to increase engagement and ensure critical information is communicated", score: 5 },
      { letter: "C", text: "Make huddles shorter", score: 2 },
      { letter: "D", text: "Send a reminder email about huddle importance", score: 1 },
      { letter: "E", text: "Implement a structured checklist for huddles", score: 4 }
    ]
  },
  {
    number: 107,
    dimension: "Teamwork",
    scenario: "A dosimetrist comes to you frustrated because they feel physicians don't value their clinical input during planning discussions. They're considering leaving the department.",
    question: "How do you address this?",
    options: [
      { letter: "A", text: "Tell them that's just how the hierarchy works", score: 1 },
      { letter: "B", text: "Work to create opportunities for dosimetrists to contribute clinically, facilitate discussions with physicians about team collaboration, and advocate for recognizing all team members' expertise", score: 5 },
      { letter: "C", text: "Sympathize but don't take action", score: 1 },
      { letter: "D", text: "Speak to physicians about valuing dosimetrist input", score: 4 },
      { letter: "E", text: "Encourage the dosimetrist to speak up more assertively", score: 2 }
    ]
  },
  {
    number: 108,
    dimension: "Teamwork",
    scenario: "Your team is implementing a new treatment planning system. Some members are excited and adapt quickly, while others are resistant and struggling. The division is creating tension.",
    question: "How do you manage this transition?",
    options: [
      { letter: "A", text: "Let early adopters move forward and others catch up eventually", score: 2 },
      { letter: "B", text: "Implement structured training with peer mentoring, acknowledge concerns, celebrate small wins, and ensure no one is left behind during the transition", score: 5 },
      { letter: "C", text: "Require everyone to use the new system immediately", score: 1 },
      { letter: "D", text: "Pair struggling members with quick adopters for support", score: 4 },
      { letter: "E", text: "Provide additional training sessions for those struggling", score: 3 }
    ]
  },
  {
    number: 109,
    dimension: "Teamwork",
    scenario: "During a complex case discussion, you realize you made an error in your initial recommendation. Admitting it now might undermine your credibility with the team.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Stay quiet and hope no one notices", score: 1 },
      { letter: "B", text: "Immediately acknowledge the error, provide the correct information, and model that admitting mistakes strengthens rather than undermines professional credibility", score: 5 },
      { letter: "C", text: "Subtly correct your recommendation without explicitly admitting the error", score: 2 },
      { letter: "D", text: "Acknowledge the error and explain your reasoning", score: 4 },
      { letter: "E", text: "Wait until after the meeting to send a correction", score: 3 }
    ]
  },
  {
    number: 110,
    dimension: "Teamwork",
    scenario: "A team member consistently takes credit for collaborative work in meetings with leadership, while minimizing others' contributions. This is affecting team morale.",
    question: "How do you address this behavior?",
    options: [
      { letter: "A", text: "Ignore it to avoid creating conflict", score: 1 },
      { letter: "B", text: "Address the behavior directly with the individual, provide specific examples, and work with leadership to ensure collaborative contributions are properly recognized", score: 5 },
      { letter: "C", text: "Start doing the same thing to protect your own recognition", score: 1 },
      { letter: "D", text: "Speak to leadership about the issue", score: 4 },
      { letter: "E", text: "Make a point to publicly credit team members in future meetings", score: 3 }
    ]
  },
  {
    number: 111,
    dimension: "Teamwork",
    scenario: "Your department is short-staffed and everyone is overworked. Team members are becoming short-tempered with each other, and the usual collegial atmosphere is deteriorating.",
    question: "What steps do you take?",
    options: [
      { letter: "A", text: "Tell everyone to be more professional despite the stress", score: 2 },
      { letter: "B", text: "Acknowledge the stress, facilitate team discussion about coping strategies, advocate for staffing solutions, and implement stress-reduction measures while maintaining professionalism", score: 5 },
      { letter: "C", text: "Ignore the interpersonal issues and focus on getting work done", score: 1 },
      { letter: "D", text: "Organize a team-building activity to improve morale", score: 3 },
      { letter: "E", text: "Work with management to address staffing issues", score: 4 }
    ]
  },
  {
    number: 112,
    dimension: "Teamwork",
    scenario: "A physician asks you to explain a complex physics concept during a multidisciplinary tumor board. You can tell they didn't understand your explanation, but they nod and move on. Others are waiting.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Move on since they nodded", score: 1 },
      { letter: "B", text: "Offer to explain differently or provide a visual aid, and follow up after the meeting to ensure understanding, recognizing that clear communication is essential for patient care", score: 5 },
      { letter: "C", text: "Send them a detailed email explanation later", score: 3 },
      { letter: "D", text: "Ask if they'd like you to explain it another way", score: 4 },
      { letter: "E", text: "Provide a brief summary and offer to discuss in detail later", score: 2 }
    ]
  },
  {
    number: 113,
    dimension: "Teamwork",
    scenario: "You're asked to mentor a student who has strong technical skills but poor interpersonal communication. They've already received complaints from team members about being abrasive.",
    question: "How do you approach mentoring?",
    options: [
      { letter: "A", text: "Focus only on technical skills since that's your expertise", score: 1 },
      { letter: "B", text: "Provide direct feedback about communication issues, model effective interpersonal skills, create opportunities for them to practice, and emphasize that technical excellence requires teamwork", score: 5 },
      { letter: "C", text: "Suggest they take a communication course", score: 2 },
      { letter: "D", text: "Have them shadow team members with good interpersonal skills", score: 4 },
      { letter: "E", text: "Mention the complaints and tell them to improve", score: 3 }
    ]
  },
  {
    number: 114,
    dimension: "Teamwork",
    scenario: "During a departmental meeting, a junior team member proposes an idea that you know was tried unsuccessfully years ago. Senior staff members are dismissive and the junior member looks embarrassed.",
    question: "How do you handle this moment?",
    options: [
      { letter: "A", text: "Stay silent to avoid embarrassing them further", score: 2 },
      { letter: "B", text: "Acknowledge the thoughtfulness of the idea, explain the previous experience constructively, and encourage continued contribution of ideas, fostering a culture where all input is valued", score: 5 },
      { letter: "C", text: "Quickly explain why it won't work and move on", score: 1 },
      { letter: "D", text: "Suggest discussing the idea further after the meeting", score: 3 },
      { letter: "E", text: "Ask if there's a new angle that might make the idea work now", score: 4 }
    ]
  },
  {
    number: 115,
    dimension: "Teamwork",
    scenario: "You notice that certain team members are consistently excluded from social activities (lunches, coffee breaks) by a clique within the department. While work relationships seem professional, the social division is noticeable.",
    question: "What, if anything, do you do?",
    options: [
      { letter: "A", text: "Nothing, since social activities are personal choice", score: 2 },
      { letter: "B", text: "Organize inclusive team activities, model inclusive behavior, and if the exclusion impacts work dynamics, address it as a professional concern", score: 5 },
      { letter: "C", text: "Personally invite the excluded members to join activities", score: 4 },
      { letter: "D", text: "Mention the observation to team leadership", score: 3 },
      { letter: "E", text: "Talk to the clique about being more inclusive", score: 1 }
    ]
  },
  {
    number: 116,
    dimension: "Teamwork",
    scenario: "A team member confides in you that they're struggling with personal issues affecting their work performance. They ask you not to tell anyone, but you're concerned about patient safety implications.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Keep their confidence and say nothing", score: 1 },
      { letter: "B", text: "Express empathy, explain your obligation to ensure patient safety, encourage them to seek appropriate support, and work together to determine if temporary accommodations or leadership notification is needed", score: 5 },
      { letter: "C", text: "Immediately report to management without telling them", score: 1 },
      { letter: "D", text: "Suggest they speak to their supervisor themselves", score: 3 },
      { letter: "E", text: "Offer to help cover their workload while they sort things out", score: 2 }
    ]
  },
  {
    number: 117,
    dimension: "Teamwork",
    scenario: "Your team is debating two different approaches to solve a workflow problem. The discussion is becoming heated and personal. You have the authority to make the final decision.",
    question: "How do you proceed?",
    options: [
      { letter: "A", text: "Make a quick decision to end the conflict", score: 2 },
      { letter: "B", text: "Pause the discussion, refocus on objective criteria and patient impact, facilitate respectful dialogue, and reach a decision based on evidence rather than emotion", score: 5 },
      { letter: "C", text: "Let them continue debating until they reach consensus", score: 1 },
      { letter: "D", text: "Table the discussion and revisit when emotions have cooled", score: 4 },
      { letter: "E", text: "Take a vote to democratically decide", score: 3 }
    ]
  },
  {
    number: 118,
    dimension: "Teamwork",
    scenario: "A colleague from another department publicly criticizes your team's work in a meeting with hospital leadership. Some of the criticism is valid, but the tone is unprofessional and blindsiding.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Defend your team and counter-criticize their department", score: 1 },
      { letter: "B", text: "Acknowledge valid points professionally, address inaccuracies with data, and later have a private conversation about constructive collaboration rather than public criticism", score: 5 },
      { letter: "C", text: "Stay silent during the meeting and complain to your team later", score: 1 },
      { letter: "D", text: "Request a follow-up meeting to address concerns properly", score: 4 },
      { letter: "E", text: "Acknowledge the criticism and commit to improvements", score: 3 }
    ]
  },
  {
    number: 119,
    dimension: "Teamwork",
    scenario: "You're facilitating a quality improvement project. One team member has great ideas but consistently misses deadlines and doesn't complete assigned tasks, slowing the entire project.",
    question: "How do you address this?",
    options: [
      { letter: "A", text: "Complete their tasks yourself to keep the project moving", score: 2 },
      { letter: "B", text: "Have a direct conversation about accountability, understand any barriers they're facing, provide support if needed, but make clear that follow-through is essential for team success", score: 5 },
      { letter: "C", text: "Stop assigning them tasks", score: 1 },
      { letter: "D", text: "Redistribute their tasks to more reliable team members", score: 3 },
      { letter: "E", text: "Set more frequent check-ins to monitor their progress", score: 4 }
    ]
  },
  {
    number: 120,
    dimension: "Teamwork",
    scenario: "A senior physician has a habit of interrupting and talking over other team members during case conferences. This is particularly affecting junior staff who hesitate to contribute.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Nothing, since they're senior and probably have important input", score: 1 },
      { letter: "B", text: "Speak privately with the physician about the impact of interruptions, facilitate more structured discussions, and ensure all team members have opportunity to contribute", score: 5 },
      { letter: "C", text: "Interrupt them back to make space for others", score: 2 },
      { letter: "D", text: "Implement a structured format where everyone gets designated speaking time", score: 4 },
      { letter: "E", text: "Encourage junior staff to speak up more assertively", score: 3 }
    ]
  },
  {
    number: 121,
    dimension: "Teamwork",
    scenario: "Your team is celebrating a successful outcome for a complex case. You know that one team member made a significant contribution that others aren't aware of because it happened behind the scenes.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Nothing, since they know their own contribution", score: 1 },
      { letter: "B", text: "Publicly acknowledge their specific contribution so the team understands the full picture and the individual receives deserved recognition", score: 5 },
      { letter: "C", text: "Thank them privately later", score: 3 },
      { letter: "D", text: "Mention it to leadership in their performance review", score: 2 },
      { letter: "E", text: "Send a team email highlighting their contribution", score: 4 }
    ]
  },
  {
    number: 122,
    dimension: "Teamwork",
    scenario: "You're working with a team member who has a very different working style than you - they prefer detailed planning while you prefer flexibility. The difference is causing friction on a shared project.",
    question: "How do you navigate this?",
    options: [
      { letter: "A", text: "Insist on your preferred approach since you have more experience", score: 1 },
      { letter: "B", text: "Discuss working style differences openly, find a hybrid approach that leverages both strengths, and establish clear agreements about process", score: 5 },
      { letter: "C", text: "Divide the project so you each work independently", score: 2 },
      { letter: "D", text: "Try to adapt completely to their style to avoid conflict", score: 3 },
      { letter: "E", text: "Alternate between approaches for different project phases", score: 4 }
    ]
  },
  {
    number: 123,
    dimension: "Teamwork",
    scenario: "During a stressful situation, you lose your temper and speak harshly to a team member in front of others. You immediately regret it, but the damage is done.",
    question: "What is your next step?",
    options: [
      { letter: "A", text: "Apologize privately later when things calm down", score: 3 },
      { letter: "B", text: "Immediately apologize publicly, take full responsibility, and commit to better stress management, modeling accountability and professional behavior recovery", score: 5 },
      { letter: "C", text: "Move on and act normally, hoping everyone forgets", score: 1 },
      { letter: "D", text: "Apologize and explain that you were stressed", score: 2 },
      { letter: "E", text: "Send an apology email to the team", score: 4 }
    ]
  },
  {
    number: 124,
    dimension: "Teamwork",
    scenario: "Your department is merging with another facility's radiation oncology program. The other team has very different protocols and culture. There's mutual suspicion and resistance to change.",
    question: "How do you facilitate integration?",
    options: [
      { letter: "A", text: "Insist your protocols are superior and should be adopted", score: 1 },
      { letter: "B", text: "Create opportunities for teams to work together, objectively evaluate all protocols, build hybrid approaches that incorporate best practices from both, and foster a unified culture", score: 5 },
      { letter: "C", text: "Keep teams separate to avoid conflict", score: 1 },
      { letter: "D", text: "Organize social events to help teams get to know each other", score: 3 },
      { letter: "E", text: "Form working groups to harmonize protocols systematically", score: 4 }
    ]
  },
  {
    number: 125,
    dimension: "Teamwork",
    scenario: "A team member approaches you with concerns about another colleague's clinical competence. They're hesitant to report it formally because they don't want to \"get anyone in trouble.\"",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Tell them to report it themselves or say nothing", score: 1 },
      { letter: "B", text: "Take the concern seriously, gather specific information, explain the importance of addressing competence issues for patient safety, and help them navigate appropriate reporting channels", score: 5 },
      { letter: "C", text: "Observe the colleague yourself before taking action", score: 3 },
      { letter: "D", text: "Report the concern to management on their behalf", score: 2 },
      { letter: "E", text: "Suggest they discuss concerns directly with the colleague first", score: 4 }
    ]
  },
  // STRESS MANAGEMENT & EMOTIONAL RESILIENCE (Questions 81-105) - 25 additional questions
  {
    number: 126,
    dimension: "Stress Management",
    scenario: "You're working on your third consecutive weekend due to staffing shortages. You're exhausted and starting to make small errors. Your family is frustrated with your absence.",
    question: "How do you handle this situation?",
    options: [
      { letter: "A", text: "Push through and continue working since patients need care", score: 2 },
      { letter: "B", text: "Recognize the safety risk of fatigue, communicate your limits to management, refuse unsafe working conditions, and advocate for sustainable staffing solutions", score: 5 },
      { letter: "C", text: "Take stimulants to stay alert and continue working", score: 1 },
      { letter: "D", text: "Request the next weekend off to recover", score: 4 },
      { letter: "E", text: "Complete this weekend but tell management you can't continue this pattern", score: 3 }
    ]
  },
  {
    number: 127,
    dimension: "Stress Management",
    scenario: "A patient you've been treating for months passes away unexpectedly. You find yourself thinking about them constantly and feeling emotionally drained. You have a full schedule of patients tomorrow.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Suppress your emotions and focus on work", score: 1 },
      { letter: "B", text: "Acknowledge your grief, utilize available support resources (EAP, colleagues, debriefing), and assess whether you need time to process before returning to full clinical duties", score: 5 },
      { letter: "C", text: "Call in sick tomorrow to avoid dealing with it", score: 2 },
      { letter: "D", text: "Talk to a trusted colleague about your feelings", score: 4 },
      { letter: "E", text: "Keep your regular schedule but take breaks as needed", score: 3 }
    ]
  },
  {
    number: 128,
    dimension: "Stress Management",
    scenario: "Your department is implementing major changes (new equipment, new protocols, new leadership) simultaneously. You're feeling overwhelmed and anxious about keeping up.",
    question: "How do you cope?",
    options: [
      { letter: "A", text: "Hide your anxiety and pretend everything is fine", score: 1 },
      { letter: "B", text: "Break changes into manageable pieces, communicate openly about challenges, seek support and training, and practice stress-management techniques while adapting", score: 5 },
      { letter: "C", text: "Focus on one change at a time and ignore the others", score: 2 },
      { letter: "D", text: "Ask for extended training time to feel more prepared", score: 4 },
      { letter: "E", text: "Talk to colleagues about shared concerns", score: 3 }
    ]
  },
  {
    number: 129,
    dimension: "Stress Management",
    scenario: "You notice you've been irritable with colleagues, having trouble sleeping, and dreading coming to work. These are new feelings for you.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Ignore it and hope it passes", score: 1 },
      { letter: "B", text: "Recognize these as signs of burnout, seek professional support, evaluate work-life balance, and make necessary changes to protect your well-being and professional effectiveness", score: 5 },
      { letter: "C", text: "Take a vacation to reset", score: 3 },
      { letter: "D", text: "Talk to your supervisor about workload", score: 4 },
      { letter: "E", text: "Start exercising more to manage stress", score: 2 }
    ]
  },
  {
    number: 130,
    dimension: "Stress Management",
    scenario: "During a particularly complex case, you make a calculation error that's caught before treatment. You're usually very accurate and this mistake shakes your confidence.",
    question: "How do you process this?",
    options: [
      { letter: "A", text: "Dwell on the error and question your competence", score: 1 },
      { letter: "B", text: "Analyze what led to the error objectively, implement preventive measures, recognize that errors happen to everyone, and use it as a learning opportunity without excessive self-criticism", score: 5 },
      { letter: "C", text: "Try to forget about it and move on quickly", score: 2 },
      { letter: "D", text: "Discuss the error with a mentor for perspective", score: 4 },
      { letter: "E", text: "Double-check all your work excessively going forward", score: 3 }
    ]
  },
  {
    number: 131,
    dimension: "Stress Management",
    scenario: "Your workload has increased 30% due to a colleague's extended medical leave. You're managing, but you've stopped exercising, eating poorly, and your personal relationships are suffering.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Continue sacrificing personal health since it's temporary", score: 1 },
      { letter: "B", text: "Set boundaries to protect essential self-care time, communicate sustainability concerns to management, and recognize that maintaining personal health is necessary for professional performance", score: 5 },
      { letter: "C", text: "Try to squeeze in exercise whenever possible", score: 3 },
      { letter: "D", text: "Request temporary reduction in responsibilities", score: 4 },
      { letter: "E", text: "Ask family to be patient until the colleague returns", score: 2 }
    ]
  },
  {
    number: 132,
    dimension: "Stress Management",
    scenario: "You're in the middle of a difficult treatment planning session when you receive news of a family emergency. You need to leave, but the plan is due today and no one else can complete it.",
    question: "How do you handle this conflict?",
    options: [
      { letter: "A", text: "Stay and finish the plan, dealing with family issues later", score: 1 },
      { letter: "B", text: "Prioritize the family emergency, communicate clearly with the team about the situation, work together to find coverage or reschedule, recognizing that personal crises require attention", score: 5 },
      { letter: "C", text: "Rush through the plan to finish quickly", score: 1 },
      { letter: "D", text: "Ask if the plan deadline can be extended to tomorrow", score: 4 },
      { letter: "E", text: "Handle the family issue remotely while continuing to work", score: 2 }
    ]
  },
  {
    number: 133,
    dimension: "Stress Management",
    scenario: "A colleague confides that they're experiencing significant stress and anxiety but are afraid to seek help because they think it will affect their career and reputation.",
    question: "What advice do you offer?",
    options: [
      { letter: "A", text: "Agree that seeking help could hurt their career", score: 1 },
      { letter: "B", text: "Encourage them to seek confidential professional support, normalize mental health care, share information about available resources, and emphasize that addressing issues early protects both career and wellbeing", score: 5 },
      { letter: "C", text: "Suggest they just tough it out", score: 1 },
      { letter: "D", text: "Offer to listen and provide peer support", score: 3 },
      { letter: "E", text: "Recommend they take some vacation time", score: 2 }
    ]
  },
  {
    number: 134,
    dimension: "Stress Management",
    scenario: "You've been assigned to work with a physician who is notoriously difficult and demanding. Previous colleagues have warned you that interactions with them are very stressful.",
    question: "How do you prepare mentally?",
    options: [
      { letter: "A", text: "Approach with anxiety and defensive attitude", score: 1 },
      { letter: "B", text: "Set professional boundaries, prepare thoroughly, focus on patient care rather than personality conflicts, and develop strategies for managing difficult interactions constructively", score: 5 },
      { letter: "C", text: "Avoid interacting with them as much as possible", score: 1 },
      { letter: "D", text: "Form your own opinion rather than accepting others' warnings", score: 4 },
      { letter: "E", text: "Always have a colleague present during interactions", score: 2 }
    ]
  },
  {
    number: 135,
    dimension: "Stress Management",
    scenario: "You're experiencing physical symptoms of stress (headaches, stomach issues, muscle tension) that are affecting your work performance. You've been ignoring them for months.",
    question: "What do you do now?",
    options: [
      { letter: "A", text: "Continue ignoring them and take over-the-counter medication", score: 1 },
      { letter: "B", text: "Seek medical evaluation, honestly discuss stress levels with healthcare provider, implement recommended stress management strategies, and address work factors contributing to symptoms", score: 5 },
      { letter: "C", text: "Take a few days off to rest", score: 2 },
      { letter: "D", text: "Start stress management techniques like meditation", score: 3 },
      { letter: "E", text: "Reduce workload temporarily until symptoms improve", score: 4 }
    ]
  },
  {
    number: 136,
    dimension: "Stress Management",
    scenario: "Your department is chronically understaffed and management keeps promising to hire but nothing changes. The stress is affecting everyone's morale and patient care quality.",
    question: "How do you address this systemic issue?",
    options: [
      { letter: "A", text: "Accept it as the reality of healthcare", score: 1 },
      { letter: "B", text: "Document impact on patient care and staff wellbeing, present data to leadership, escalate concerns through appropriate channels, and advocate persistently for necessary staffing", score: 5 },
      { letter: "C", text: "Complain to colleagues but don't take action", score: 1 },
      { letter: "D", text: "Look for a job elsewhere", score: 2 },
      { letter: "E", text: "Request a meeting with senior leadership to discuss the issue", score: 4 }
    ]
  },
  {
    number: 137,
    dimension: "Stress Management",
    scenario: "You're mentoring a resident who is showing signs of severe stress and burnout. They're making concerning comments about not being sure they can continue in the field.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Tell them they need to toughen up", score: 1 },
      { letter: "B", text: "Take their concerns seriously, provide immediate support, connect them with professional resources, involve appropriate program leadership, and follow up to ensure they receive help", score: 5 },
      { letter: "C", text: "Share your own struggles to normalize their experience", score: 3 },
      { letter: "D", text: "Suggest they talk to the program director", score: 4 },
      { letter: "E", text: "Recommend they take time off to reconsider their career choice", score: 2 }
    ]
  },
  {
    number: 138,
    dimension: "Stress Management",
    scenario: "You're dealing with a personal crisis (divorce, illness, family death) while trying to maintain professional responsibilities. You're barely holding it together.",
    question: "What is the most appropriate course of action?",
    options: [
      { letter: "A", text: "Keep personal issues completely separate from work", score: 2 },
      { letter: "B", text: "Communicate appropriately with supervisor about your situation, utilize available leave and support resources, and recognize that taking time to address personal crises is necessary and professional", score: 5 },
      { letter: "C", text: "Push through without telling anyone", score: 1 },
      { letter: "D", text: "Reduce work hours temporarily while dealing with the crisis", score: 4 },
      { letter: "E", text: "Confide in close colleagues for support", score: 3 }
    ]
  },
  {
    number: 139,
    dimension: "Stress Management",
    scenario: "After a particularly stressful week, you find yourself snapping at your family and unable to relax even on your day off. You keep thinking about work.",
    question: "How do you address this pattern?",
    options: [
      { letter: "A", text: "Apologize to family but continue the pattern", score: 2 },
      { letter: "B", text: "Recognize the need for better work-life boundaries, implement strategies to mentally disconnect from work, seek stress management support, and prioritize recovery time", score: 5 },
      { letter: "C", text: "Take sleeping medication to help you rest", score: 1 },
      { letter: "D", text: "Plan a vacation to fully disconnect", score: 3 },
      { letter: "E", text: "Start a mindfulness practice to help with mental separation", score: 4 }
    ]
  },
  {
    number: 140,
    dimension: "Stress Management",
    scenario: "You're asked to present at a major conference, which is a great career opportunity. However, you have severe public speaking anxiety that causes physical symptoms.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Decline the opportunity to avoid the anxiety", score: 1 },
      { letter: "B", text: "Accept the opportunity, seek support for managing presentation anxiety (coaching, practice, possibly medication), and use it as a chance to develop coping strategies for professional growth", score: 5 },
      { letter: "C", text: "Accept but ask if you can present remotely instead", score: 3 },
      { letter: "D", text: "Accept and over-prepare to reduce anxiety", score: 4 },
      { letter: "E", text: "Ask if a colleague can co-present to share the burden", score: 2 }
    ]
  },
  {
    number: 141,
    dimension: "Stress Management",
    scenario: "Your department is implementing a new quality metric that you believe is unrealistic and will create unnecessary stress without improving patient care.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Comply without comment to avoid conflict", score: 1 },
      { letter: "B", text: "Voice concerns constructively with data and alternative proposals, advocate for metrics that genuinely improve care without creating harmful stress, and engage in the decision-making process", score: 5 },
      { letter: "C", text: "Complain to colleagues but implement the metric", score: 2 },
      { letter: "D", text: "Request a trial period to evaluate the metric's impact", score: 4 },
      { letter: "E", text: "Document concerns in writing to leadership", score: 3 }
    ]
  },
  {
    number: 142,
    dimension: "Stress Management",
    scenario: "You notice a pattern where you're increasingly using alcohol in the evenings to \"decompress\" from work stress. It's becoming a regular habit.",
    question: "How do you address this?",
    options: [
      { letter: "A", text: "Continue since it helps you relax", score: 1 },
      { letter: "B", text: "Recognize this as a concerning coping mechanism, seek professional evaluation and support, develop healthier stress management strategies, and address underlying work stressors", score: 5 },
      { letter: "C", text: "Try to cut back on your own", score: 3 },
      { letter: "D", text: "Switch to other relaxation methods like exercise", score: 4 },
      { letter: "E", text: "Set rules about when and how much you drink", score: 2 }
    ]
  },
  {
    number: 143,
    dimension: "Stress Management",
    scenario: "You're experiencing compassion fatigue - you find yourself becoming emotionally numb to patients' suffering and going through the motions without genuine connection.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Accept this as normal after years in the field", score: 1 },
      { letter: "B", text: "Recognize compassion fatigue as a serious issue requiring intervention, seek professional support, implement self-care strategies, and consider whether temporary leave or role adjustment is needed", score: 5 },
      { letter: "C", text: "Try to fake empathy with patients", score: 1 },
      { letter: "D", text: "Take a vacation to recharge", score: 3 },
      { letter: "E", text: "Join a peer support group for healthcare workers", score: 4 }
    ]
  },
  {
    number: 144,
    dimension: "Stress Management",
    scenario: "A major equipment failure creates a backlog of patients needing treatment. Everyone is working extended hours under high pressure. Tempers are short and stress is visible.",
    question: "How do you help manage team stress during this crisis?",
    options: [
      { letter: "A", text: "Just focus on getting through the backlog", score: 2 },
      { letter: "B", text: "Acknowledge the stress, ensure adequate breaks and support, maintain open communication, watch for signs of dangerous fatigue, and implement recovery time after the crisis resolves", score: 5 },
      { letter: "C", text: "Bring in food and coffee to keep everyone going", score: 3 },
      { letter: "D", text: "Rotate staff to prevent any one person from burning out", score: 4 },
      { letter: "E", text: "Promise time off after the crisis is over", score: 1 }
    ]
  },
  {
    number: 145,
    dimension: "Stress Management",
    scenario: "You're consistently working through lunch, staying late, and taking work home. You justify it as necessary, but your health and relationships are deteriorating.",
    question: "What needs to change?",
    options: [
      { letter: "A", text: "Nothing, this is what the job requires", score: 1 },
      { letter: "B", text: "Recognize this pattern is unsustainable, set firm boundaries around work hours, delegate appropriately, and address whether workload expectations are realistic", score: 5 },
      { letter: "C", text: "Try to be more efficient so you can finish during work hours", score: 3 },
      { letter: "D", text: "Talk to management about workload", score: 4 },
      { letter: "E", text: "Set a goal to leave on time at least twice a week", score: 2 }
    ]
  },
  {
    number: 146,
    dimension: "Stress Management",
    scenario: "You're leading a team through a stressful period. You notice team members are struggling but trying to hide it to appear professional and capable.",
    question: "How do you create a healthier environment?",
    options: [
      { letter: "A", text: "Let them maintain their professional facade", score: 1 },
      { letter: "B", text: "Model vulnerability by acknowledging your own stress appropriately, normalize discussion of challenges, provide resources and support, and create culture where seeking help is seen as strength", score: 5 },
      { letter: "C", text: "Send an email with stress management resources", score: 2 },
      { letter: "D", text: "Check in individually with team members", score: 4 },
      { letter: "E", text: "Organize a team discussion about managing stress", score: 3 }
    ]
  },
  {
    number: 147,
    dimension: "Stress Management",
    scenario: "You're experiencing imposter syndrome - despite your qualifications and experience, you constantly feel like you don't belong and will be \"found out\" as incompetent.",
    question: "How do you address these feelings?",
    options: [
      { letter: "A", text: "Keep these feelings secret and try to prove yourself", score: 2 },
      { letter: "B", text: "Recognize imposter syndrome as common among high achievers, seek support from mentors or counseling, objectively evaluate your qualifications, and develop healthier self-assessment", score: 5 },
      { letter: "C", text: "Work harder to prove you're competent", score: 1 },
      { letter: "D", text: "Talk to trusted colleagues about these feelings", score: 4 },
      { letter: "E", text: "Focus on your achievements and qualifications", score: 3 }
    ]
  },
  {
    number: 148,
    dimension: "Stress Management",
    scenario: "Your organization is going through major restructuring with layoffs and uncertainty. You're worried about job security while trying to maintain performance.",
    question: "How do you manage this stress?",
    options: [
      { letter: "A", text: "Worry constantly and let it affect your work", score: 1 },
      { letter: "B", text: "Focus on factors within your control, maintain professional performance, seek accurate information rather than rumors, and develop contingency plans while managing anxiety productively", score: 5 },
      { letter: "C", text: "Start looking for other jobs immediately", score: 2 },
      { letter: "D", text: "Talk to leadership about your concerns and the situation", score: 4 },
      { letter: "E", text: "Support colleagues who are also stressed", score: 3 }
    ]
  },
  {
    number: 149,
    dimension: "Stress Management",
    scenario: "You're asked to work on a project with a colleague who previously undermined you. The thought of working together again causes significant anxiety.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Refuse to work with them", score: 1 },
      { letter: "B", text: "Accept the assignment, set clear professional boundaries, address past issues directly if needed, focus on project goals, and seek support if conflict recurs", score: 5 },
      { letter: "C", text: "Accept but maintain minimal interaction", score: 2 },
      { letter: "D", text: "Request a different project assignment", score: 3 },
      { letter: "E", text: "Accept and use it as an opportunity to reset the relationship", score: 4 }
    ]
  },
  {
    number: 150,
    dimension: "Stress Management",
    scenario: "You realize you've been neglecting your own health (skipping medical appointments, ignoring symptoms) because you're too busy taking care of patients.",
    question: "What action do you take?",
    options: [
      { letter: "A", text: "Continue prioritizing patient care over personal health", score: 1 },
      { letter: "B", text: "Schedule and attend necessary medical appointments, recognize that maintaining your own health is essential for providing patient care, and model healthy behavior for colleagues", score: 5 },
      { letter: "C", text: "Promise yourself you'll address it when things slow down", score: 1 },
      { letter: "D", text: "Schedule appointments but cancel if work conflicts arise", score: 2 },
      { letter: "E", text: "Make one important appointment as a start", score: 4 }
    ]
  },
  // ETHICAL DECISION-MAKING & PATIENT ADVOCACY (Questions 106-130) - 25 additional questions
  {
    number: 151,
    dimension: "Ethical Decision-Making",
    scenario: "A patient with limited English proficiency is about to sign consent for treatment. The family member translating is clearly not explaining everything accurately and is pressuring the patient to agree.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Proceed since the family member is translating", score: 1 },
      { letter: "B", text: "Stop the consent process, obtain a qualified medical interpreter, ensure the patient fully understands, and document proper informed consent", score: 5 },
      { letter: "C", text: "Ask the family member to translate more carefully", score: 2 },
      { letter: "D", text: "Use a translation app to supplement the family member", score: 3 },
      { letter: "E", text: "Request a professional interpreter for the consent discussion", score: 4 }
    ]
  },
  {
    number: 152,
    dimension: "Ethical Decision-Making",
    scenario: "A physician orders aggressive treatment for an elderly patient with advanced disease. The patient's family privately tells you they don't think the patient would want this, but they're afraid to contradict the doctor.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Stay out of it since it's between the family and physician", score: 1 },
      { letter: "B", text: "Advocate for a family meeting to discuss goals of care, ensure the patient's wishes are central to decision-making, and facilitate communication between family and physician", score: 5 },
      { letter: "C", text: "Tell the family they need to speak up to the physician", score: 2 },
      { letter: "D", text: "Suggest the family request a palliative care consultation", score: 4 },
      { letter: "E", text: "Privately mention the family's concerns to the physician", score: 3 }
    ]
  },
  {
    number: 153,
    dimension: "Ethical Decision-Making",
    scenario: "You discover that a patient's insurance has denied coverage for the optimal treatment plan. A less effective but covered alternative exists. The patient doesn't know about the denial yet.",
    question: "What is your responsibility?",
    options: [
      { letter: "A", text: "Just proceed with the covered treatment without explanation", score: 1 },
      { letter: "B", text: "Fully inform the patient about both options, assist with insurance appeals, explore financial assistance programs, and ensure the patient can make an informed decision", score: 5 },
      { letter: "C", text: "Tell the physician to handle the insurance issue", score: 2 },
      { letter: "D", text: "Inform the patient and help them understand their options", score: 4 },
      { letter: "E", text: "Contact the insurance company to appeal the denial", score: 3 }
    ]
  },
  {
    number: 154,
    dimension: "Ethical Decision-Making",
    scenario: "A patient asks you not to tell their spouse about their cancer diagnosis. You know the spouse and understand this will significantly impact family dynamics and caregiving.",
    question: "How do you handle this request?",
    options: [
      { letter: "A", text: "Tell the spouse anyway since they need to know", score: 1 },
      { letter: "B", text: "Respect patient confidentiality while exploring the patient's concerns, offer support in disclosure, and help the patient understand implications while honoring their autonomy", score: 5 },
      { letter: "C", text: "Agree to keep the secret without further discussion", score: 2 },
      { letter: "D", text: "Encourage the patient to tell their spouse and explain why it's important", score: 4 },
      { letter: "E", text: "Suggest involving a social worker or counselor to help with disclosure", score: 3 }
    ]
  },
  {
    number: 155,
    dimension: "Ethical Decision-Making",
    scenario: "You're treating a patient who you discover is undocumented. Your institution has policies about verifying insurance and immigration status. The patient needs treatment.",
    question: "What is your ethical obligation?",
    options: [
      { letter: "A", text: "Report the patient's status to authorities", score: 1 },
      { letter: "B", text: "Provide necessary medical care regardless of immigration status, work within institutional policies to ensure access to treatment, and advocate for equitable care for all patients", score: 5 },
      { letter: "C", text: "Refer them to a public hospital", score: 2 },
      { letter: "D", text: "Provide treatment and help them navigate available resources", score: 4 },
      { letter: "E", text: "Consult with administration about how to proceed", score: 3 }
    ]
  },
  {
    number: 156,
    dimension: "Ethical Decision-Making",
    scenario: "A pharmaceutical company offers to sponsor your attendance at a prestigious conference if you agree to use their product preferentially. The product is comparable to alternatives you currently use.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Accept since the product is comparable anyway", score: 1 },
      { letter: "B", text: "Decline the conditional sponsorship, maintain independence in clinical decision-making, and seek conference funding through appropriate channels without conflicts of interest", score: 5 },
      { letter: "C", text: "Accept but don't actually change your practice", score: 1 },
      { letter: "D", text: "Ask if they'll sponsor without conditions", score: 4 },
      { letter: "E", text: "Disclose the sponsorship to your institution before accepting", score: 3 }
    ]
  },
  {
    number: 157,
    dimension: "Ethical Decision-Making",
    scenario: "A patient's adult children are fighting over treatment decisions. The patient is cognitively intact but exhausted by the conflict and asks you to \"just decide.\"",
    question: "What is the appropriate response?",
    options: [
      { letter: "A", text: "Make the decision yourself to relieve the patient's burden", score: 2 },
      { letter: "B", text: "Support the patient in making their own decision, facilitate family communication, potentially involve ethics consultation, and ensure the patient's voice is heard above family conflict", score: 5 },
      { letter: "C", text: "Tell the family to stop fighting and let the patient decide", score: 3 },
      { letter: "D", text: "Recommend what you think is best and ask the patient to agree", score: 1 },
      { letter: "E", text: "Suggest a family meeting with a mediator present", score: 4 }
    ]
  },
  {
    number: 158,
    dimension: "Ethical Decision-Making",
    scenario: "You're asked to participate in a clinical trial. The research would benefit your career, but you're not convinced it's in the best interest of your patients compared to standard treatment.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Participate since it will advance your career", score: 1 },
      { letter: "B", text: "Decline participation if you have genuine concerns about patient benefit, prioritize patient welfare over career advancement, and only participate in research you believe has merit", score: 5 },
      { letter: "C", text: "Participate but only enroll patients who specifically request it", score: 3 },
      { letter: "D", text: "Discuss your concerns with the research team before deciding", score: 4 },
      { letter: "E", text: "Participate but be very selective about which patients you enroll", score: 2 }
    ]
  },
  {
    number: 159,
    dimension: "Ethical Decision-Making",
    scenario: "A patient refuses recommended treatment based on information from an unreliable internet source. You're frustrated because the treatment would likely be beneficial.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Dismiss their concerns and insist they follow your recommendation", score: 1 },
      { letter: "B", text: "Respect their autonomy while providing evidence-based information, address their concerns respectfully, ensure they understand consequences, and document informed refusal", score: 5 },
      { letter: "C", text: "Tell them their internet source is wrong and they're making a mistake", score: 1 },
      { letter: "D", text: "Take time to understand their concerns and provide reliable information", score: 4 },
      { letter: "E", text: "Ask them to bring their source so you can review it together", score: 3 }
    ]
  },
  {
    number: 160,
    dimension: "Ethical Decision-Making",
    scenario: "You're treating a patient who is a healthcare worker at your institution. They ask you to keep their diagnosis confidential from colleagues, but you know this may impact workplace safety.",
    question: "How do you navigate this?",
    options: [
      { letter: "A", text: "Tell their supervisor immediately", score: 1 },
      { letter: "B", text: "Maintain confidentiality while discussing what information must be shared for workplace safety, involve occupational health appropriately, and balance privacy with safety obligations", score: 5 },
      { letter: "C", text: "Keep complete confidentiality regardless of safety concerns", score: 2 },
      { letter: "D", text: "Discuss with the patient what needs to be disclosed and why", score: 4 },
      { letter: "E", text: "Consult with your institution's ethics committee", score: 3 }
    ]
  },
  {
    number: 161,
    dimension: "Ethical Decision-Making",
    scenario: "A patient's family offers you an expensive gift as thanks for your care. Your institution has a gifts policy limiting value to $25. The gift is clearly more valuable.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Accept it since refusing would offend them", score: 1 },
      { letter: "B", text: "Politely decline while explaining policy, express appreciation for the sentiment, and suggest alternative ways they can express gratitude (donation, thank you note)", score: 5 },
      { letter: "C", text: "Accept it but don't tell anyone", score: 1 },
      { letter: "D", text: "Accept it and donate it to the department", score: 3 },
      { letter: "E", text: "Suggest they make a donation to the cancer center instead", score: 4 }
    ]
  },
  {
    number: 162,
    dimension: "Ethical Decision-Making",
    scenario: "You're asked to provide treatment to a patient who was abusive to staff during previous visits. Staff members are uncomfortable and don't want to work with this patient.",
    question: "How do you handle this situation?",
    options: [
      { letter: "A", text: "Refuse to treat the patient", score: 1 },
      { letter: "B", text: "Develop a care plan that ensures staff safety, set clear behavioral expectations with the patient, provide treatment while protecting staff, and involve security if needed", score: 5 },
      { letter: "C", text: "Treat the patient but assign only staff who volunteer", score: 3 },
      { letter: "D", text: "Require the patient to apologize before continuing treatment", score: 2 },
      { letter: "E", text: "Establish a behavioral contract with consequences before proceeding", score: 4 }
    ]
  },
  {
    number: 163,
    dimension: "Ethical Decision-Making",
    scenario: "A patient asks you to falsify documentation to help them qualify for disability benefits. They're genuinely struggling financially but don't meet the medical criteria.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Provide the documentation they need since they're struggling", score: 1 },
      { letter: "B", text: "Refuse to falsify records, explain your ethical and legal obligations, provide accurate documentation, and connect them with social services for legitimate assistance", score: 5 },
      { letter: "C", text: "Write the documentation in a way that's technically true but misleading", score: 1 },
      { letter: "D", text: "Refer them to social work for help with their financial situation", score: 4 },
      { letter: "E", text: "Explain why you can't help but express sympathy for their situation", score: 3 }
    ]
  },
  {
    number: 164,
    dimension: "Ethical Decision-Making",
    scenario: "You're treating a minor whose parents refuse recommended treatment based on religious beliefs. The treatment would significantly improve the child's prognosis.",
    question: "What is your ethical obligation?",
    options: [
      { letter: "A", text: "Respect parental rights and don't treat", score: 2 },
      { letter: "B", text: "Engage ethics consultation, explore the family's beliefs respectfully, seek compromise if possible, and involve legal/child protective services if the child's welfare is seriously threatened", score: 5 },
      { letter: "C", text: "Treat the child anyway since it's in their best interest", score: 1 },
      { letter: "D", text: "Try to convince the parents to change their mind", score: 3 },
      { letter: "E", text: "Consult with ethics and legal teams before proceeding", score: 4 }
    ]
  },
  {
    number: 165,
    dimension: "Ethical Decision-Making",
    scenario: "A colleague asks you to cover for them by backdating documentation for a patient they forgot to see yesterday. They promise it won't happen again.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Help them out this one time", score: 1 },
      { letter: "B", text: "Refuse to falsify records, explain the ethical and legal implications, and encourage them to handle the situation honestly through proper channels", score: 5 },
      { letter: "C", text: "Agree but tell them this is the last time", score: 1 },
      { letter: "D", text: "Suggest they document honestly and explain the delay", score: 4 },
      { letter: "E", text: "Refuse and report the request to management", score: 3 }
    ]
  },
  {
    number: 166,
    dimension: "Ethical Decision-Making",
    scenario: "You discover that a patient is being treated based on a diagnosis that you believe is incorrect. Correcting it would mean restarting the treatment planning process and delaying care.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Continue with current plan to avoid delays", score: 1 },
      { letter: "B", text: "Immediately raise concerns about the diagnosis, advocate for proper workup even if it causes delays, and ensure treatment is based on accurate information", score: 5 },
      { letter: "C", text: "Mention your concern but defer to the physician's judgment", score: 2 },
      { letter: "D", text: "Request a second opinion on the diagnosis", score: 4 },
      { letter: "E", text: "Discuss your concerns with the treatment team", score: 3 }
    ]
  },
  {
    number: 167,
    dimension: "Ethical Decision-Making",
    scenario: "A patient with decision-making capacity chooses to stop treatment, which will likely result in their death. Their family is pressuring you to continue treatment against the patient's wishes.",
    question: "What is your ethical obligation?",
    options: [
      { letter: "A", text: "Continue treatment since the family wants it", score: 1 },
      { letter: "B", text: "Support the patient's autonomous decision, ensure it's fully informed, facilitate family understanding, and provide palliative care while respecting the patient's choice", score: 5 },
      { letter: "C", text: "Try to convince the patient to continue for their family's sake", score: 2 },
      { letter: "D", text: "Facilitate a family meeting to discuss the patient's decision", score: 4 },
      { letter: "E", text: "Respect the patient's decision and explain it to the family", score: 3 }
    ]
  },
  {
    number: 168,
    dimension: "Ethical Decision-Making",
    scenario: "You're asked to participate in teaching that involves practicing procedures on recently deceased patients without explicit consent. This is common practice at your institution.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Participate since it's standard practice", score: 2 },
      { letter: "B", text: "Question the ethical appropriateness, advocate for obtaining proper consent, and participate only in teaching that respects deceased patients and family wishes", score: 5 },
      { letter: "C", text: "Participate but feel uncomfortable about it", score: 1 },
      { letter: "D", text: "Suggest implementing a consent process for this practice", score: 4 },
      { letter: "E", text: "Decline to participate personally", score: 3 }
    ]
  },
  {
    number: 169,
    dimension: "Ethical Decision-Making",
    scenario: "A patient's employer calls asking about their treatment status and when they can return to work. The patient hasn't authorized release of information.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Provide general information since the employer has legitimate interest", score: 1 },
      { letter: "B", text: "Refuse to provide any information without patient authorization, explain HIPAA requirements, and contact the patient about the inquiry", score: 5 },
      { letter: "C", text: "Tell them to contact the patient directly", score: 3 },
      { letter: "D", text: "Confirm the patient is receiving treatment but provide no details", score: 2 },
      { letter: "E", text: "Ask the patient for permission to speak with the employer", score: 4 }
    ]
  },
  {
    number: 170,
    dimension: "Ethical Decision-Making",
    scenario: "You're treating a patient who is incarcerated. Security officers want to be present in the treatment room, which would compromise privacy and potentially intimidate the patient.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Allow security in the room since it's their policy", score: 2 },
      { letter: "B", text: "Advocate for patient privacy and dignity, negotiate appropriate security measures that don't compromise care, and ensure the patient receives respectful treatment", score: 5 },
      { letter: "C", text: "Refuse to treat the patient under these conditions", score: 1 },
      { letter: "D", text: "Request security wait outside with the door open", score: 4 },
      { letter: "E", text: "Discuss the situation with the patient and security to find compromise", score: 3 }
    ]
  },
  {
    number: 171,
    dimension: "Ethical Decision-Making",
    scenario: "A patient tells you they're being abused by their caregiver but begs you not to report it because they're dependent on this person and have nowhere else to go.",
    question: "What is your responsibility?",
    options: [
      { letter: "A", text: "Respect their wishes and don't report", score: 1 },
      { letter: "B", text: "Follow mandatory reporting requirements while being sensitive to the patient's concerns, connect them with protective services and resources, and ensure their safety", score: 5 },
      { letter: "C", text: "Report anonymously without telling the patient", score: 2 },
      { letter: "D", text: "Help them develop a safety plan before reporting", score: 3 },
      { letter: "E", text: "Consult with social services about the best approach", score: 4 }
    ]
  },
  {
    number: 172,
    dimension: "Ethical Decision-Making",
    scenario: "You're treating a patient who is a celebrity. Media and unauthorized individuals are trying to access their information. Staff members are curious and asking questions.",
    question: "How do you protect the patient's privacy?",
    options: [
      { letter: "A", text: "Share general information since it's exciting", score: 1 },
      { letter: "B", text: "Implement strict privacy protections, remind staff of HIPAA obligations, limit access to need-to-know only, and treat the patient with the same confidentiality as any other patient", score: 5 },
      { letter: "C", text: "Tell staff not to discuss the patient but don't take other measures", score: 2 },
      { letter: "D", text: "Flag the patient's chart for extra privacy protections", score: 4 },
      { letter: "E", text: "Have a conversation with the team about privacy expectations", score: 3 }
    ]
  },
  {
    number: 173,
    dimension: "Ethical Decision-Making",
    scenario: "A patient's advance directive states they don't want CPR, but in an emergency their family demands you \"do everything.\" The patient is unconscious and cannot confirm their wishes.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Follow the family's wishes since they're present", score: 1 },
      { letter: "B", text: "Honor the patient's documented advance directive, explain to the family that you're following the patient's wishes, and provide support while respecting patient autonomy", score: 5 },
      { letter: "C", text: "Provide CPR to avoid conflict with the family", score: 1 },
      { letter: "D", text: "Try to contact the patient's healthcare proxy for guidance", score: 3 },
      { letter: "E", text: "Follow the advance directive and document the family's objection", score: 4 }
    ]
  },
  {
    number: 174,
    dimension: "Ethical Decision-Making",
    scenario: "You're asked to provide a reference for a former colleague who was competent technically but had significant professionalism issues that led to their departure. They've listed you as a reference.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Give a positive reference to help them out", score: 1 },
      { letter: "B", text: "Provide an honest, balanced reference that addresses both strengths and concerns, recognizing your obligation to future employers and patients", score: 5 },
      { letter: "C", text: "Decline to provide a reference", score: 3 },
      { letter: "D", text: "Provide only factual information (dates of employment, title)", score: 4 },
      { letter: "E", text: "Contact them to discuss what you'll say before providing the reference", score: 2 }
    ]
  },
  {
    number: 175,
    dimension: "Ethical Decision-Making",
    scenario: "You discover that your institution is billing for services that weren't actually provided. When you raise concerns, you're told \"everyone does it\" and \"that's how healthcare billing works.\"",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Drop the issue to avoid being labeled a troublemaker", score: 1 },
      { letter: "B", text: "Report the billing fraud through appropriate channels, document your concerns, and escalate to regulatory authorities if internal reporting doesn't result in correction", score: 5 },
      { letter: "C", text: "Distance yourself from billing decisions", score: 2 },
      { letter: "D", text: "Consult with legal or compliance department", score: 4 },
      { letter: "E", text: "Document your concerns in writing to leadership", score: 3 }
    ]
  },
  // CONTINUOUS LEARNING & ADAPTABILITY (Questions 131-155) - 25 additional questions
  {
    number: 176,
    dimension: "Continuous Learning",
    scenario: "A new treatment technique is published that could benefit your patients, but it would require significant time investment to learn and implement. Your current methods are adequate.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Stick with current methods since they work fine", score: 1 },
      { letter: "B", text: "Invest time in learning the new technique, evaluate its applicability to your practice, and implement if it offers patient benefit", score: 5 },
      { letter: "C", text: "Wait to see if others adopt it first", score: 2 },
      { letter: "D", text: "Read about it but don't actively pursue implementation", score: 1 },
      { letter: "E", text: "Attend a workshop or training on the technique", score: 4 }
    ]
  },
  {
    number: 177,
    dimension: "Continuous Learning",
    scenario: "You attend a conference and learn that some of your current practices are outdated based on new evidence. Changing would require admitting your previous approach wasn't optimal.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Defend your current practice since it's worked for years", score: 1 },
      { letter: "B", text: "Embrace the new evidence, update your practice, share learnings with colleagues, and view this as professional growth rather than past failure", score: 5 },
      { letter: "C", text: "Gradually transition to new methods without announcing the change", score: 3 },
      { letter: "D", text: "Evaluate the new evidence carefully before changing", score: 4 },
      { letter: "E", text: "Continue current practice but acknowledge the new evidence exists", score: 2 }
    ]
  },
  {
    number: 178,
    dimension: "Continuous Learning",
    scenario: "A younger colleague with less experience suggests a different approach to a problem you've solved the same way for years. Their suggestion actually has merit.",
    question: "How do you react?",
    options: [
      { letter: "A", text: "Dismiss it because you have more experience", score: 1 },
      { letter: "B", text: "Evaluate the suggestion objectively, implement it if it's better, and recognize that good ideas can come from anyone regardless of experience level", score: 5 },
      { letter: "C", text: "Thank them but continue your established method", score: 2 },
      { letter: "D", text: "Try their approach alongside yours to compare", score: 4 },
      { letter: "E", text: "Acknowledge the idea and consider implementing it", score: 3 }
    ]
  },
  {
    number: 179,
    dimension: "Continuous Learning",
    scenario: "Your department is transitioning to a new technology that you find intimidating. Younger staff members are adapting quickly while you're struggling.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Avoid using the new technology as much as possible", score: 1 },
      { letter: "B", text: "Acknowledge the learning curve, seek additional training, ask for help from colleagues, and persist until you achieve competence", score: 5 },
      { letter: "C", text: "Rely on others to handle the new technology", score: 1 },
      { letter: "D", text: "Practice extensively on your own time", score: 4 },
      { letter: "E", text: "Request peer mentoring from staff who've mastered it", score: 3 }
    ]
  },
  {
    number: 180,
    dimension: "Continuous Learning",
    scenario: "You make an error because you didn't know about a recent guideline change. You realize you've fallen behind on keeping up with professional literature.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Blame the system for not notifying you", score: 1 },
      { letter: "B", text: "Take responsibility, implement a systematic approach to staying current (journal alerts, professional society updates), and schedule regular time for professional reading", score: 5 },
      { letter: "C", text: "Promise yourself to do better but don't change habits", score: 2 },
      { letter: "D", text: "Subscribe to key journals and set aside reading time", score: 4 },
      { letter: "E", text: "Ask colleagues to alert you to important changes", score: 3 }
    ]
  },
  {
    number: 181,
    dimension: "Continuous Learning",
    scenario: "You're offered an opportunity to learn a new skill that's outside your comfort zone but would benefit your department. It would require attending training on your own time.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Decline because it's outside work hours", score: 1 },
      { letter: "B", text: "Accept the opportunity, invest personal time in professional development, and recognize that expanding skills benefits both career and patient care", score: 5 },
      { letter: "C", text: "Accept only if you can attend during work hours", score: 3 },
      { letter: "D", text: "Negotiate for some work time to be allocated to the training", score: 4 },
      { letter: "E", text: "Suggest someone else who might be more interested", score: 2 }
    ]
  },
  {
    number: 182,
    dimension: "Continuous Learning",
    scenario: "A regulatory change requires you to learn new documentation procedures that seem bureaucratic and time-consuming. You don't see how they improve patient care.",
    question: "How do you approach this?",
    options: [
      { letter: "A", text: "Resist compliance and complain about bureaucracy", score: 1 },
      { letter: "B", text: "Learn the new requirements thoroughly, implement them correctly, and seek to understand the rationale while maintaining compliance", score: 5 },
      { letter: "C", text: "Do minimal compliance to avoid penalties", score: 2 },
      { letter: "D", text: "Learn the requirements and look for efficient ways to implement them", score: 4 },
      { letter: "E", text: "Comply but continue to question the value", score: 3 }
    ]
  },
  {
    number: 183,
    dimension: "Continuous Learning",
    scenario: "You receive feedback that your communication style isn't working well with a particular group of colleagues. You've always communicated this way and it's natural for you.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Ignore the feedback since this is just who you are", score: 1 },
      { letter: "B", text: "Reflect on the feedback, seek to understand different communication preferences, and adapt your style to work more effectively with diverse colleagues", score: 5 },
      { letter: "C", text: "Acknowledge the feedback but don't change", score: 2 },
      { letter: "D", text: "Ask for specific examples and suggestions for improvement", score: 4 },
      { letter: "E", text: "Try to modify your approach slightly", score: 3 }
    ]
  },
  {
    number: 184,
    dimension: "Continuous Learning",
    scenario: "Your institution is implementing evidence-based protocols that differ from your preferred practice patterns. You believe your individualized approach is better.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Continue your own approach regardless of protocols", score: 1 },
      { letter: "B", text: "Implement the evidence-based protocols, objectively evaluate outcomes, and contribute to protocol refinement through proper channels if you have concerns", score: 5 },
      { letter: "C", text: "Follow protocols but believe they're inferior", score: 2 },
      { letter: "D", text: "Review the evidence behind the protocols before fully adopting them", score: 4 },
      { letter: "E", text: "Discuss your concerns with leadership while implementing the protocols", score: 3 }
    ]
  },
  {
    number: 185,
    dimension: "Continuous Learning",
    scenario: "You're asked to mentor a student who has a very different learning style than you. Your usual teaching methods aren't working well with them.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Continue your standard teaching approach", score: 1 },
      { letter: "B", text: "Adapt your teaching methods to match their learning style, seek resources on diverse teaching approaches, and view this as an opportunity to develop your mentoring skills", score: 5 },
      { letter: "C", text: "Tell them they need to adapt to your teaching style", score: 1 },
      { letter: "D", text: "Ask them what teaching methods work best for them", score: 4 },
      { letter: "E", text: "Try a few different approaches to see what works", score: 3 }
    ]
  },
  {
    number: 186,
    dimension: "Continuous Learning",
    scenario: "A new clinical guideline contradicts what you were taught in training and have practiced for years. The evidence supporting the change is strong.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Stick with what you were taught since it's proven to work", score: 1 },
      { letter: "B", text: "Update your practice based on current evidence, recognize that medicine evolves, and share the updated approach with colleagues", score: 5 },
      { letter: "C", text: "Gradually transition over several months", score: 3 },
      { letter: "D", text: "Review the evidence thoroughly before changing practice", score: 4 },
      { letter: "E", text: "Wait to see if the guideline is widely adopted", score: 2 }
    ]
  },
  {
    number: 187,
    dimension: "Continuous Learning",
    scenario: "You're struggling with a complex case and realize you need expertise you don't have. Asking for help might reveal your knowledge gap to colleagues.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Try to figure it out yourself to avoid looking incompetent", score: 1 },
      { letter: "B", text: "Seek consultation from experts, recognize that asking for help demonstrates professional judgment, and use this as a learning opportunity", score: 5 },
      { letter: "C", text: "Research extensively on your own first", score: 3 },
      { letter: "D", text: "Present the case at a tumor board for input", score: 4 },
      { letter: "E", text: "Ask for help privately from a trusted colleague", score: 2 }
    ]
  },
  {
    number: 188,
    dimension: "Continuous Learning",
    scenario: "Your department is adopting a new quality improvement methodology that requires learning new tools and frameworks. You're already busy and this feels like extra work.",
    question: "How do you approach this?",
    options: [
      { letter: "A", text: "Participate minimally to avoid extra work", score: 1 },
      { letter: "B", text: "Engage fully in learning the methodology, recognize its potential to improve care and efficiency, and apply it systematically", score: 5 },
      { letter: "C", text: "Wait to see if it's actually implemented before investing time", score: 2 },
      { letter: "D", text: "Learn the basics and apply them where they seem most useful", score: 3 },
      { letter: "E", text: "Participate actively and look for ways it can improve your workflow", score: 4 }
    ]
  },
  {
    number: 189,
    dimension: "Continuous Learning",
    scenario: "You attend a workshop on a topic where you consider yourself expert. The instructor presents information that contradicts your understanding.",
    question: "How do you react?",
    options: [
      { letter: "A", text: "Dismiss the instructor as wrong", score: 1 },
      { letter: "B", text: "Listen with an open mind, review the evidence presented, and be willing to update your understanding if the new information is valid", score: 5 },
      { letter: "C", text: "Argue with the instructor during the session", score: 1 },
      { letter: "D", text: "Research the topic further after the workshop", score: 4 },
      { letter: "E", text: "Ask questions to understand their perspective", score: 3 }
    ]
  },
  {
    number: 190,
    dimension: "Continuous Learning",
    scenario: "You're assigned to work with a new piece of equipment. The training provided seems inadequate, but you're expected to start using it immediately.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Start using it and learn as you go", score: 1 },
      { letter: "B", text: "Advocate for adequate training, seek additional resources, and don't use the equipment clinically until you're confident in your competence", score: 5 },
      { letter: "C", text: "Use it only for simple cases initially", score: 3 },
      { letter: "D", text: "Request additional training or supervision", score: 4 },
      { letter: "E", text: "Practice extensively before clinical use", score: 2 }
    ]
  },
  {
    number: 191,
    dimension: "Continuous Learning",
    scenario: "A patient asks you about a new treatment they read about online. You're not familiar with it and don't know if it's legitimate or pseudoscience.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Dismiss it as probably not legitimate", score: 1 },
      { letter: "B", text: "Acknowledge you're not familiar with it, commit to researching it, and follow up with evidence-based information", score: 5 },
      { letter: "C", text: "Tell them to discuss it with their physician", score: 2 },
      { letter: "D", text: "Look it up quickly online before responding", score: 3 },
      { letter: "E", text: "Promise to research it and discuss at their next visit", score: 4 }
    ]
  },
  {
    number: 192,
    dimension: "Continuous Learning",
    scenario: "You're offered a leadership role that would require developing management skills you don't currently have. The role would mean less direct clinical work.",
    question: "How do you decide?",
    options: [
      { letter: "A", text: "Decline because you lack the necessary skills", score: 2 },
      { letter: "B", text: "Accept the challenge, commit to developing leadership skills, and recognize that career growth often requires moving outside your comfort zone", score: 5 },
      { letter: "C", text: "Decline because you prefer clinical work", score: 3 },
      { letter: "D", text: "Accept with the condition that you receive leadership training", score: 4 },
      { letter: "E", text: "Ask for time to consider whether you want to develop in this direction", score: 1 }
    ]
  },
  {
    number: 193,
    dimension: "Continuous Learning",
    scenario: "Your annual performance review identifies areas for improvement that you weren't aware were issues. You're surprised and somewhat defensive.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Argue that the feedback is unfair or inaccurate", score: 1 },
      { letter: "B", text: "Listen to the feedback non-defensively, seek specific examples and suggestions, and develop an action plan for improvement", score: 5 },
      { letter: "C", text: "Accept the feedback but feel resentful", score: 1 },
      { letter: "D", text: "Ask for clarification and examples to understand better", score: 4 },
      { letter: "E", text: "Acknowledge the feedback and commit to working on it", score: 3 }
    ]
  },
  {
    number: 194,
    dimension: "Continuous Learning",
    scenario: "You're asked to implement a new workflow that was designed by people who don't do your job. It seems impractical and poorly thought out.",
    question: "What is your approach?",
    options: [
      { letter: "A", text: "Refuse to implement it", score: 1 },
      { letter: "B", text: "Try to implement it as designed, document practical issues, and provide constructive feedback based on actual experience", score: 5 },
      { letter: "C", text: "Implement it but modify it to be more practical", score: 3 },
      { letter: "D", text: "Voice concerns before implementation and suggest modifications", score: 4 },
      { letter: "E", text: "Implement it but complain about how impractical it is", score: 2 }
    ]
  },
  {
    number: 195,
    dimension: "Continuous Learning",
    scenario: "A professional certification you hold requires continuing education credits. You're busy and tempted to just do the minimum online courses to maintain certification.",
    question: "How do you approach continuing education?",
    options: [
      { letter: "A", text: "Do the minimum required to maintain certification", score: 2 },
      { letter: "B", text: "Select continuing education that genuinely enhances your knowledge and skills, viewing it as professional development rather than just a requirement", score: 5 },
      { letter: "C", text: "Choose the easiest/quickest options available", score: 1 },
      { letter: "D", text: "Select topics relevant to your current practice needs", score: 4 },
      { letter: "E", text: "Mix required courses with some topics of personal interest", score: 3 }
    ]
  },
  {
    number: 196,
    dimension: "Continuous Learning",
    scenario: "You discover that a technique you've been teaching residents is outdated. This means you've been passing on suboptimal practice.",
    question: "How do you handle this realization?",
    options: [
      { letter: "A", text: "Continue teaching the same way to avoid embarrassment", score: 1 },
      { letter: "B", text: "Immediately update your teaching, inform residents about the change, model that continuous learning applies to everyone, and use it as a teaching moment about staying current", score: 5 },
      { letter: "C", text: "Quietly change your teaching without acknowledging the error", score: 2 },
      { letter: "D", text: "Update your teaching and explain the evolution of the practice", score: 4 },
      { letter: "E", text: "Research the current best practice before changing your teaching", score: 3 }
    ]
  },
  {
    number: 197,
    dimension: "Continuous Learning",
    scenario: "Your institution is implementing a new electronic health record system. You found the old system frustrating and are skeptical that the new one will be better.",
    question: "How do you approach the transition?",
    options: [
      { letter: "A", text: "Resist the change and complain about the new system", score: 1 },
      { letter: "B", text: "Engage actively in training, approach with an open mind, provide constructive feedback, and help identify ways to optimize the new system", score: 5 },
      { letter: "C", text: "Learn the minimum necessary to function", score: 2 },
      { letter: "D", text: "Participate in training and give it a fair chance", score: 4 },
      { letter: "E", text: "Learn the basics and figure out the rest as you go", score: 3 }
    ]
  },
  {
    number: 198,
    dimension: "Continuous Learning",
    scenario: "You're invited to participate in a research project outside your area of expertise. It would require learning new skills but could lead to publication.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Decline because it's outside your expertise", score: 2 },
      { letter: "B", text: "Accept the opportunity, commit to learning the necessary skills, and view it as a chance to expand your capabilities and contributions", score: 5 },
      { letter: "C", text: "Accept but rely heavily on collaborators for the new skills", score: 3 },
      { letter: "D", text: "Accept and actively work to develop the needed expertise", score: 4 },
      { letter: "E", text: "Suggest someone more qualified but offer to assist", score: 1 }
    ]
  },
  {
    number: 199,
    dimension: "Continuous Learning",
    scenario: "You attend a conference session that challenges fundamental assumptions in your field. The presenter's arguments are compelling but accepting them would mean rethinking your approach.",
    question: "How do you process this?",
    options: [
      { letter: "A", text: "Dismiss it as too radical or theoretical", score: 1 },
      { letter: "B", text: "Engage seriously with the ideas, review the evidence, discuss with colleagues, and be willing to evolve your thinking if the arguments are sound", score: 5 },
      { letter: "C", text: "Find it interesting but don't change your practice", score: 2 },
      { letter: "D", text: "Research the topic further before forming an opinion", score: 4 },
      { letter: "E", text: "Discuss the ideas with colleagues to get their perspectives", score: 3 }
    ]
  },
  {
    number: 200,
    dimension: "Continuous Learning",
    scenario: "A younger colleague is promoted over you to a position you wanted. They have less experience but more current knowledge of new technologies.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Feel resentful and become less engaged", score: 1 },
      { letter: "B", text: "Reflect on what skills you need to develop, support the colleague in their new role, and use this as motivation to update your own expertise", score: 5 },
      { letter: "C", text: "Accept it but feel that experience should matter more", score: 2 },
      { letter: "D", text: "Ask for feedback on how you can develop for future opportunities", score: 4 },
      { letter: "E", text: "Focus on your strengths and continue doing good work", score: 3 }
    ]
  },
  // LEADERSHIP & INITIATIVE (Questions 156-180) - 25 additional questions
  {
    number: 201,
    dimension: "Leadership",
    scenario: "You notice a recurring problem that affects patient care, but it's not technically your responsibility to fix. No one else seems to be addressing it.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Ignore it since it's not your job", score: 1 },
      { letter: "B", text: "Take initiative to address the problem, gather data, propose solutions, and advocate for change even though it's outside your formal role", score: 5 },
      { letter: "C", text: "Mention it to your supervisor and leave it at that", score: 2 },
      { letter: "D", text: "Document the problem and present it at a team meeting", score: 4 },
      { letter: "E", text: "Discuss it with colleagues to see if anyone else is concerned", score: 3 }
    ]
  },
  {
    number: 202,
    dimension: "Leadership",
    scenario: "Your department is understaffed and morale is low. You're not in a formal leadership position, but you have influence with your peers.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Complain along with everyone else", score: 1 },
      { letter: "B", text: "Model positive attitude, support colleagues, advocate to leadership for resources, and help maintain team cohesion during difficult times", score: 5 },
      { letter: "C", text: "Keep your head down and focus on your own work", score: 1 },
      { letter: "D", text: "Try to maintain your own positive attitude", score: 3 },
      { letter: "E", text: "Organize team-building activities to boost morale", score: 4 }
    ]
  },
  {
    number: 203,
    dimension: "Leadership",
    scenario: "A new employee is struggling and making mistakes. No one has been formally assigned to mentor them, and everyone is busy.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Let them figure it out on their own", score: 1 },
      { letter: "B", text: "Take initiative to mentor them, make time to help them succeed, and recognize that investing in new employees benefits the whole team", score: 5 },
      { letter: "C", text: "Help them occasionally when you have time", score: 3 },
      { letter: "D", text: "Suggest to management that they need a mentor", score: 2 },
      { letter: "E", text: "Offer to answer questions when they ask", score: 4 }
    ]
  },
  {
    number: 204,
    dimension: "Leadership",
    scenario: "You have an idea for improving a process, but implementing it would require convincing multiple stakeholders and coordinating across departments.",
    question: "What is your approach?",
    options: [
      { letter: "A", text: "Keep the idea to yourself since it's too complicated", score: 1 },
      { letter: "B", text: "Develop a proposal, build support among stakeholders, coordinate implementation, and persist through obstacles to achieve improvement", score: 5 },
      { letter: "C", text: "Suggest the idea informally but don't push it", score: 2 },
      { letter: "D", text: "Present the idea to leadership and let them decide", score: 3 },
      { letter: "E", text: "Build a coalition of supporters before proposing formally", score: 4 }
    ]
  },
  {
    number: 205,
    dimension: "Leadership",
    scenario: "During a crisis situation, there's confusion about what to do and no clear leader is present. You have relevant expertise but aren't the senior person.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Wait for someone senior to take charge", score: 2 },
      { letter: "B", text: "Step up to provide direction, coordinate the response, and ensure patient safety while being respectful of hierarchy", score: 5 },
      { letter: "C", text: "Offer suggestions but don't take charge", score: 3 },
      { letter: "D", text: "Ask who's in charge and follow their lead", score: 1 },
      { letter: "E", text: "Take charge of your specific area of responsibility", score: 4 }
    ]
  },
  {
    number: 206,
    dimension: "Leadership",
    scenario: "Your team is resistant to a necessary change. You understand their concerns but know the change must happen.",
    question: "How do you facilitate the transition?",
    options: [
      { letter: "A", text: "Force the change and expect compliance", score: 1 },
      { letter: "B", text: "Listen to concerns, address them where possible, explain the rationale, involve the team in implementation planning, and lead by example", score: 5 },
      { letter: "C", text: "Implement the change and let people adjust", score: 2 },
      { letter: "D", text: "Hold meetings to discuss concerns and build buy-in", score: 4 },
      { letter: "E", text: "Acknowledge concerns while explaining why change is necessary", score: 3 }
    ]
  },
  {
    number: 207,
    dimension: "Leadership",
    scenario: "You're asked to lead a project, but you have no formal authority over the team members involved. Some are senior to you.",
    question: "How do you lead effectively?",
    options: [
      { letter: "A", text: "Decline the role since you lack authority", score: 1 },
      { letter: "B", text: "Lead through influence rather than authority, build consensus, leverage each person's strengths, and earn respect through competence and collaboration", score: 5 },
      { letter: "C", text: "Ask management to give you formal authority", score: 2 },
      { letter: "D", text: "Focus on coordinating rather than directing", score: 4 },
      { letter: "E", text: "Build relationships with team members before asserting leadership", score: 3 }
    ]
  },
  {
    number: 208,
    dimension: "Leadership",
    scenario: "A colleague is underperforming and it's affecting the team, but you're not their supervisor. Others are complaining to you about it.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Join in the complaints but take no action", score: 1 },
      { letter: "B", text: "Speak directly with the colleague about concerns, offer support, and escalate to supervision if needed while maintaining professionalism", score: 5 },
      { letter: "C", text: "Tell people to take their complaints to the supervisor", score: 2 },
      { letter: "D", text: "Bring the concerns to the supervisor yourself", score: 3 },
      { letter: "E", text: "Try to help the colleague improve without involving supervision", score: 4 }
    ]
  },
  {
    number: 209,
    dimension: "Leadership",
    scenario: "You see an opportunity to implement a quality improvement project, but it would require significant work beyond your regular duties.",
    question: "How do you decide whether to pursue it?",
    options: [
      { letter: "A", text: "Don't pursue it since it's extra work", score: 1 },
      { letter: "B", text: "Evaluate the potential impact, develop a realistic plan, and pursue it if the benefit to patients and the organization justifies the investment", score: 5 },
      { letter: "C", text: "Suggest the idea to someone else to lead", score: 2 },
      { letter: "D", text: "Pursue it if you can get protected time or resources", score: 4 },
      { letter: "E", text: "Start small and expand if initial results are promising", score: 3 }
    ]
  },
  {
    number: 210,
    dimension: "Leadership",
    scenario: "Your department needs someone to represent them on an institutional committee. It's time-consuming and not particularly glamorous work.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Hope someone else volunteers", score: 1 },
      { letter: "B", text: "Volunteer to serve, recognizing that institutional service is part of professional responsibility and provides opportunity to influence decisions", score: 5 },
      { letter: "C", text: "Volunteer only if no one else does", score: 3 },
      { letter: "D", text: "Agree to serve if asked directly", score: 2 },
      { letter: "E", text: "Volunteer and commit to active participation", score: 4 }
    ]
  },
  {
    number: 211,
    dimension: "Leadership",
    scenario: "You notice that junior staff members aren't speaking up in meetings even when they have valuable input. Senior staff tend to dominate discussions.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Nothing, that's just how meetings work", score: 1 },
      { letter: "B", text: "Actively create space for junior staff input, directly invite their perspectives, and model inclusive meeting practices", score: 5 },
      { letter: "C", text: "Encourage junior staff privately to speak up more", score: 3 },
      { letter: "D", text: "Suggest to meeting leaders that they solicit broader input", score: 2 },
      { letter: "E", text: "Amplify junior staff ideas when they do share them", score: 4 }
    ]
  },
  {
    number: 212,
    dimension: "Leadership",
    scenario: "Your organization is implementing a new initiative that you think is misguided. You're asked to help lead the implementation.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Refuse to participate", score: 1 },
      { letter: "B", text: "Voice concerns through appropriate channels, then commit to implementing it effectively while continuing to provide constructive feedback", score: 5 },
      { letter: "C", text: "Participate but undermine the initiative passively", score: 1 },
      { letter: "D", text: "Participate while continuing to advocate for changes", score: 4 },
      { letter: "E", text: "Participate minimally to avoid being blamed if it fails", score: 2 }
    ]
  },
  {
    number: 213,
    dimension: "Leadership",
    scenario: "You're working on a team project where one member isn't contributing their fair share. The deadline is approaching.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Do their work yourself to meet the deadline", score: 2 },
      { letter: "B", text: "Address the issue directly with the person, clarify expectations, offer support if needed, and escalate if the problem continues", score: 5 },
      { letter: "C", text: "Complain to other team members but don't confront the person", score: 1 },
      { letter: "D", text: "Redistribute their work among other team members", score: 3 },
      { letter: "E", text: "Bring the issue to the team lead or supervisor", score: 4 }
    ]
  },
  {
    number: 214,
    dimension: "Leadership",
    scenario: "You have expertise that could benefit another department, but sharing it would mean taking time away from your own work with no direct benefit to you.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Decline since it doesn't benefit you", score: 1 },
      { letter: "B", text: "Share your expertise, recognizing that organizational success requires collaboration across departments and that helping others strengthens the institution", score: 5 },
      { letter: "C", text: "Offer minimal help to be polite", score: 2 },
      { letter: "D", text: "Help if you can find time without impacting your own work", score: 3 },
      { letter: "E", text: "Offer to help and make time for it", score: 4 }
    ]
  },
  {
    number: 215,
    dimension: "Leadership",
    scenario: "Your team is facing a challenging situation with no clear solution. People are looking to you for direction even though you don't have all the answers.",
    question: "How do you lead?",
    options: [
      { letter: "A", text: "Pretend you have answers to maintain confidence", score: 1 },
      { letter: "B", text: "Acknowledge uncertainty, facilitate collaborative problem-solving, make decisions based on best available information, and adjust as you learn", score: 5 },
      { letter: "C", text: "Defer to someone else who might know better", score: 2 },
      { letter: "D", text: "Gather input from the team before deciding on direction", score: 4 },
      { letter: "E", text: "Admit uncertainty but propose a tentative approach", score: 3 }
    ]
  },
  {
    number: 216,
    dimension: "Leadership",
    scenario: "You're offered an opportunity to present your department's work at a national conference, but it would require significant preparation time.",
    question: "How do you decide?",
    options: [
      { letter: "A", text: "Decline to avoid the extra work", score: 1 },
      { letter: "B", text: "Accept the opportunity, recognize the value of sharing knowledge and raising your institution's profile, and commit to quality preparation", score: 5 },
      { letter: "C", text: "Accept only if you get protected time for preparation", score: 3 },
      { letter: "D", text: "Negotiate for support or resources to help with preparation", score: 4 },
      { letter: "E", text: "Suggest someone else present instead", score: 2 }
    ]
  },
  {
    number: 217,
    dimension: "Leadership",
    scenario: "Your organization is going through difficult changes that are causing anxiety among staff. You're feeling uncertain yourself.",
    question: "How do you lead during this time?",
    options: [
      { letter: "A", text: "Express your own anxiety and uncertainty to staff", score: 2 },
      { letter: "B", text: "Acknowledge challenges while maintaining steady leadership, communicate transparently, support staff through the transition, and model resilience", score: 5 },
      { letter: "C", text: "Pretend everything is fine to avoid spreading anxiety", score: 1 },
      { letter: "D", text: "Focus on maintaining normal operations and routines", score: 3 },
      { letter: "E", text: "Be honest about challenges while emphasizing what you can control", score: 4 }
    ]
  },
  {
    number: 218,
    dimension: "Leadership",
    scenario: "You see a talented colleague being overlooked for opportunities. You're in a position to advocate for them, but it might create competition for resources.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Stay quiet to avoid creating competition", score: 1 },
      { letter: "B", text: "Advocate for the colleague, recognize that developing talent benefits the organization, and trust that supporting others' success doesn't diminish your own", score: 5 },
      { letter: "C", text: "Mention their talents casually but don't actively advocate", score: 2 },
      { letter: "D", text: "Encourage them to advocate for themselves", score: 3 },
      { letter: "E", text: "Recommend them for specific opportunities", score: 4 }
    ]
  },
  {
    number: 219,
    dimension: "Leadership",
    scenario: "You're asked to take on additional responsibilities without additional compensation. The role would be good for your career development.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Refuse unless you get paid more", score: 2 },
      { letter: "B", text: "Evaluate the opportunity based on career growth, learning potential, and impact, and accept if the long-term benefits justify the investment", score: 5 },
      { letter: "C", text: "Accept reluctantly", score: 1 },
      { letter: "D", text: "Negotiate for non-monetary benefits (title, flexibility, resources)", score: 4 },
      { letter: "E", text: "Accept if the responsibilities align with your career goals", score: 3 }
    ]
  },
  {
    number: 220,
    dimension: "Leadership",
    scenario: "Your department is developing new policies. You disagree with the direction but you're in the minority opinion.",
    question: "How do you proceed?",
    options: [
      { letter: "A", text: "Continue arguing your position indefinitely", score: 1 },
      { letter: "B", text: "Voice your concerns clearly, listen to others' perspectives, and support the final decision even if it wasn't your preference", score: 5 },
      { letter: "C", text: "Go along reluctantly while making your disagreement known", score: 2 },
      { letter: "D", text: "Support the decision publicly while reserving private disagreement", score: 4 },
      { letter: "E", text: "Accept the decision and move forward", score: 3 }
    ]
  },
  {
    number: 221,
    dimension: "Leadership",
    scenario: "A student or trainee asks you to be their mentor. It would be a significant time commitment with no direct benefit to you.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Decline because you're too busy", score: 1 },
      { letter: "B", text: "Accept the mentorship, recognizing that developing the next generation is a professional responsibility and personally rewarding", score: 5 },
      { letter: "C", text: "Agree to informal mentoring but not formal commitment", score: 3 },
      { letter: "D", text: "Accept if they're working in an area relevant to your interests", score: 2 },
      { letter: "E", text: "Accept and commit to being an engaged mentor", score: 4 }
    ]
  },
  {
    number: 222,
    dimension: "Leadership",
    scenario: "You notice that your department's processes are inefficient, but changing them would require challenging established practices and senior staff who created them.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Accept that this is how things are done", score: 1 },
      { letter: "B", text: "Tactfully propose improvements, present data supporting change, respect the history while advocating for evolution, and persist diplomatically", score: 5 },
      { letter: "C", text: "Complain about inefficiency but don't propose changes", score: 1 },
      { letter: "D", text: "Gather data on the inefficiency before proposing changes", score: 4 },
      { letter: "E", text: "Discuss concerns informally with colleagues first", score: 3 }
    ]
  },
  {
    number: 223,
    dimension: "Leadership",
    scenario: "Your organization is cutting budgets and you're asked to identify what your department can sacrifice. Any choice will be unpopular with staff.",
    question: "How do you approach this?",
    options: [
      { letter: "A", text: "Refuse to make recommendations", score: 1 },
      { letter: "B", text: "Engage staff in the process, make transparent decisions based on patient care priorities, communicate rationale clearly, and take responsibility for difficult choices", score: 5 },
      { letter: "C", text: "Make cuts quietly without consulting staff", score: 1 },
      { letter: "D", text: "Recommend cuts that affect you least", score: 2 },
      { letter: "E", text: "Present options to staff and let them decide", score: 3 }
    ]
  },
  {
    number: 224,
    dimension: "Leadership",
    scenario: "You have an opportunity to implement an innovative approach that could significantly benefit patients, but it involves some risk and uncertainty.",
    question: "How do you decide?",
    options: [
      { letter: "A", text: "Avoid the risk and stick with established approaches", score: 1 },
      { letter: "B", text: "Carefully evaluate risks and benefits, develop mitigation strategies, build support, and pursue innovation when potential benefits justify calculated risks", score: 5 },
      { letter: "C", text: "Wait for someone else to try it first", score: 2 },
      { letter: "D", text: "Pilot the approach on a small scale before full implementation", score: 4 },
      { letter: "E", text: "Discuss with colleagues and leadership before deciding", score: 3 }
    ]
  },
  {
    number: 225,
    dimension: "Leadership",
    scenario: "You're leading a project that's not going well. It's becoming clear that the original plan needs significant revision.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Continue with the original plan to avoid admitting failure", score: 1 },
      { letter: "B", text: "Acknowledge the need for course correction, engage the team in developing a revised approach, communicate transparently, and model that adaptation is strength not failure", score: 5 },
      { letter: "C", text: "Quietly modify the plan without announcing the change", score: 2 },
      { letter: "D", text: "Revise the plan and explain the reasons for changes", score: 4 },
      { letter: "E", text: "Seek input from stakeholders before revising", score: 3 }
    ]
  },
  // TECHNICAL PROBLEM-SOLVING (Questions 181-205) - 25 additional questions
  {
    number: 226,
    dimension: "Technical Problem-Solving",
    scenario: "A piece of treatment equipment is malfunctioning intermittently. Service says they can't find the problem when they test it, but you've observed the pattern.",
    question: "How do you approach this?",
    options: [
      { letter: "A", text: "Accept that service couldn't find it and hope it doesn't happen again", score: 1 },
      { letter: "B", text: "Systematically document each occurrence with details, identify patterns, work with service to reproduce the issue, and don't use clinically until resolved", score: 5 },
      { letter: "C", text: "Continue using it but watch for the problem", score: 1 },
      { letter: "D", text: "Document the occurrences and report them to service", score: 3 },
      { letter: "E", text: "Try to identify the conditions that trigger the malfunction", score: 4 }
    ]
  },
  {
    number: 227,
    dimension: "Technical Problem-Solving",
    scenario: "You're troubleshooting a complex technical issue. You have a theory about the cause, but testing it would take significant time and might not be correct.",
    question: "What is your approach?",
    options: [
      { letter: "A", text: "Guess at a solution and try it", score: 1 },
      { letter: "B", text: "Develop a systematic troubleshooting plan, test hypotheses methodically, document findings, and use logical elimination to identify root cause", score: 5 },
      { letter: "C", text: "Call service immediately without troubleshooting", score: 2 },
      { letter: "D", text: "Test your theory and move to other possibilities if it's wrong", score: 4 },
      { letter: "E", text: "Consult with colleagues about their theories before testing", score: 3 }
    ]
  },
  {
    number: 228,
    dimension: "Technical Problem-Solving",
    scenario: "A treatment plan isn't working as expected. The calculations are correct, but the clinical outcome suggests something is wrong.",
    question: "How do you investigate?",
    options: [
      { letter: "A", text: "Assume the calculations are right and continue", score: 1 },
      { letter: "B", text: "Systematically review every step, verify assumptions, check for systematic errors, consult with physics, and don't proceed until the discrepancy is explained", score: 5 },
      { letter: "C", text: "Ask physics to double-check the calculations", score: 3 },
      { letter: "D", text: "Review the plan with the treatment team", score: 2 },
      { letter: "E", text: "Independently verify all calculations and measurements", score: 4 }
    ]
  },
  {
    number: 229,
    dimension: "Technical Problem-Solving",
    scenario: "You're implementing a new technique and encountering unexpected challenges that aren't addressed in the literature or training materials.",
    question: "How do you proceed?",
    options: [
      { letter: "A", text: "Give up and revert to old methods", score: 1 },
      { letter: "B", text: "Systematically analyze the challenges, reach out to experts at other institutions, experiment with solutions, and document your findings to help others", score: 5 },
      { letter: "C", text: "Keep trying different approaches until something works", score: 2 },
      { letter: "D", text: "Contact the equipment manufacturer or technique developers for guidance", score: 4 },
      { letter: "E", text: "Collaborate with colleagues to brainstorm solutions", score: 3 }
    ]
  },
  {
    number: 230,
    dimension: "Technical Problem-Solving",
    scenario: "A patient's anatomy makes standard treatment positioning impossible. You need to develop a custom solution quickly.",
    question: "What is your approach?",
    options: [
      { letter: "A", text: "Use the standard approach as close as possible", score: 1 },
      { letter: "B", text: "Analyze the specific challenges, collaborate with physics and physicians, develop and test a custom solution, and document the approach for future similar cases", score: 5 },
      { letter: "C", text: "Ask the physician what they want you to do", score: 2 },
      { letter: "D", text: "Research similar cases in literature or online forums", score: 3 },
      { letter: "E", text: "Develop a custom solution and verify it with physics", score: 4 }
    ]
  },
  {
    number: 231,
    dimension: "Technical Problem-Solving",
    scenario: "You're seeing a pattern of small errors in a particular type of treatment plan. Each individual error is caught and corrected, but the pattern concerns you.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Nothing, since the errors are being caught", score: 1 },
      { letter: "B", text: "Investigate the root cause of the pattern, analyze the workflow, identify system weaknesses, and implement preventive measures", score: 5 },
      { letter: "C", text: "Mention it at a team meeting", score: 2 },
      { letter: "D", text: "Document the pattern and report it to leadership", score: 3 },
      { letter: "E", text: "Analyze the pattern to identify the common cause", score: 4 }
    ]
  },
  {
    number: 232,
    dimension: "Technical Problem-Solving",
    scenario: "A software update has changed the interface you use daily. The new version is confusing and seems to require more steps for common tasks.",
    question: "How do you adapt?",
    options: [
      { letter: "A", text: "Complain about the change and work slowly", score: 1 },
      { letter: "B", text: "Systematically learn the new interface, identify efficient workflows, share tips with colleagues, and provide constructive feedback to IT about usability issues", score: 5 },
      { letter: "C", text: "Figure it out as you go", score: 2 },
      { letter: "D", text: "Attend training and practice to build proficiency", score: 4 },
      { letter: "E", text: "Ask colleagues who've adapted for tips", score: 3 }
    ]
  },
  {
    number: 233,
    dimension: "Technical Problem-Solving",
    scenario: "You're troubleshooting an issue and realize that the \"solution\" you implemented last week may have actually caused this new problem.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Don't mention your previous solution and just fix the new problem", score: 1 },
      { letter: "B", text: "Acknowledge the connection, analyze how your solution created unintended consequences, develop a better approach, and share the learning", score: 5 },
      { letter: "C", text: "Fix the new problem without drawing attention to the cause", score: 1 },
      { letter: "D", text: "Inform your supervisor about the unintended consequence", score: 3 },
      { letter: "E", text: "Revise your original solution to prevent the new problem", score: 4 }
    ]
  },
  {
    number: 234,
    dimension: "Technical Problem-Solving",
    scenario: "A treatment machine is producing inconsistent results. Multiple people have looked at it and can't find the problem. You're asked to investigate.",
    question: "What is your systematic approach?",
    options: [
      { letter: "A", text: "Assume if others couldn't find it, you probably can't either", score: 1 },
      { letter: "B", text: "Start from first principles, review all previous investigations, test systematically, consider unconventional causes, and persist until you find the root cause", score: 5 },
      { letter: "C", text: "Look at the most obvious potential causes", score: 2 },
      { letter: "D", text: "Review what others have already checked and test other possibilities", score: 4 },
      { letter: "E", text: "Bring in external service engineers for a fresh perspective", score: 3 }
    ]
  },
  {
    number: 235,
    dimension: "Technical Problem-Solving",
    scenario: "You're implementing a new quality assurance procedure. The standard protocol doesn't quite fit your equipment configuration.",
    question: "How do you proceed?",
    options: [
      { letter: "A", text: "Skip the parts that don't fit", score: 1 },
      { letter: "B", text: "Understand the intent of each step, adapt the protocol appropriately for your equipment, validate your modifications, and document your approach", score: 5 },
      { letter: "C", text: "Follow the protocol as written even if it doesn't quite fit", score: 2 },
      { letter: "D", text: "Modify the protocol to fit your equipment", score: 3 },
      { letter: "E", text: "Consult with physics about appropriate modifications", score: 4 }
    ]
  },
  {
    number: 236,
    dimension: "Technical Problem-Solving",
    scenario: "A patient's treatment is being delayed because of a technical issue. There's pressure to find a quick workaround, but you're not sure it's safe.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Implement the workaround to avoid delays", score: 1 },
      { letter: "B", text: "Refuse unsafe workarounds, clearly communicate the safety concerns, work to resolve the issue properly, and accept delays if necessary for safety", score: 5 },
      { letter: "C", text: "Try the workaround but monitor closely", score: 2 },
      { letter: "D", text: "Consult with physics and physicians before deciding", score: 4 },
      { letter: "E", text: "Explain the safety concerns and let the physician decide", score: 3 }
    ]
  },
  {
    number: 237,
    dimension: "Technical Problem-Solving",
    scenario: "You notice that a process everyone follows has an unnecessary step that wastes time. When you mention it, you're told \"that's how we've always done it.\"",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Accept that this is the established process", score: 1 },
      { letter: "B", text: "Document the inefficiency, propose a streamlined process, pilot the change, and demonstrate the improvement with data", score: 5 },
      { letter: "C", text: "Skip the step yourself but don't push for broader change", score: 2 },
      { letter: "D", text: "Present the efficiency gains to leadership", score: 3 },
      { letter: "E", text: "Propose eliminating the step and explain the rationale", score: 4 }
    ]
  },
  {
    number: 238,
    dimension: "Technical Problem-Solving",
    scenario: "You're training on new equipment and discover what appears to be a design flaw that could lead to errors. The equipment is already in clinical use.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Assume the manufacturer knows what they're doing", score: 1 },
      { letter: "B", text: "Document the potential flaw, report it to leadership and the manufacturer, develop interim safeguards, and don't dismiss concerns even if you're new to the equipment", score: 5 },
      { letter: "C", text: "Mention it to your supervisor and let them handle it", score: 3 },
      { letter: "D", text: "Research whether others have reported similar issues", score: 2 },
      { letter: "E", text: "Document the issue and develop a workaround", score: 4 }
    ]
  },
  {
    number: 239,
    dimension: "Technical Problem-Solving",
    scenario: "A complex treatment plan requires coordination between multiple systems. You're seeing small discrepancies that might be rounding errors or might indicate a problem.",
    question: "How do you investigate?",
    options: [
      { letter: "A", text: "Assume they're just rounding errors", score: 1 },
      { letter: "B", text: "Systematically trace the data through each system, verify calculations independently, identify where discrepancies arise, and resolve before clinical use", score: 5 },
      { letter: "C", text: "Ask physics if the discrepancies are acceptable", score: 3 },
      { letter: "D", text: "Document the discrepancies and monitor if they're consistent", score: 2 },
      { letter: "E", text: "Verify the calculations independently to check for systematic errors", score: 4 }
    ]
  },
  {
    number: 240,
    dimension: "Technical Problem-Solving",
    scenario: "You're implementing a solution that worked at another institution, but it's not working in your environment. You're not sure why.",
    question: "What is your approach?",
    options: [
      { letter: "A", text: "Conclude that it just doesn't work in your environment", score: 1 },
      { letter: "B", text: "Analyze differences between environments, contact the other institution for details, systematically identify what's different, and adapt the solution appropriately", score: 5 },
      { letter: "C", text: "Keep trying to make it work as described", score: 2 },
      { letter: "D", text: "Contact the other institution to ask about their implementation", score: 4 },
      { letter: "E", text: "Identify key differences and modify the approach", score: 3 }
    ]
  },
  {
    number: 241,
    dimension: "Technical Problem-Solving",
    scenario: "You're seeing unexpected results from a quality assurance test. The equipment passes all other tests, but this one result is outside tolerance.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Assume the test is wrong since everything else passes", score: 1 },
      { letter: "B", text: "Investigate thoroughly, repeat the test, verify the test procedure, and don't dismiss the result even if it's the only anomaly", score: 5 },
      { letter: "C", text: "Repeat the test to see if you get the same result", score: 3 },
      { letter: "D", text: "Report the result and let physics determine if it's significant", score: 2 },
      { letter: "E", text: "Verify the test procedure and repeat with careful attention to detail", score: 4 }
    ]
  },
  {
    number: 242,
    dimension: "Technical Problem-Solving",
    scenario: "A workflow you designed is causing problems you didn't anticipate. Staff are finding workarounds rather than following your process.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Insist that staff follow your process as designed", score: 1 },
      { letter: "B", text: "Listen to why staff are using workarounds, acknowledge the design flaws, revise the workflow based on practical feedback, and view this as iterative improvement", score: 5 },
      { letter: "C", text: "Tell staff to stop using workarounds", score: 1 },
      { letter: "D", text: "Observe the workarounds and incorporate good ideas into the process", score: 4 },
      { letter: "E", text: "Ask staff for suggestions on improving the workflow", score: 3 }
    ]
  },
  {
    number: 243,
    dimension: "Technical Problem-Solving",
    scenario: "You're troubleshooting a problem and realize you need expertise in an area you're not familiar with (IT, physics, engineering).",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Try to figure it out yourself using internet resources", score: 2 },
      { letter: "B", text: "Recognize the limits of your expertise, consult with appropriate specialists, learn from their approach, and build collaborative relationships", score: 5 },
      { letter: "C", text: "Hand the problem off to the specialists", score: 1 },
      { letter: "D", text: "Consult with specialists while staying involved in the troubleshooting", score: 4 },
      { letter: "E", text: "Learn enough about the area to understand the problem better", score: 3 }
    ]
  },
  {
    number: 244,
    dimension: "Technical Problem-Solving",
    scenario: "A vendor is insisting their equipment is working correctly, but you're certain there's a problem based on your clinical observations.",
    question: "How do you proceed?",
    options: [
      { letter: "A", text: "Accept the vendor's assessment", score: 1 },
      { letter: "B", text: "Document your observations systematically, demonstrate the problem to the vendor, persist in advocating for resolution, and escalate if necessary", score: 5 },
      { letter: "C", text: "Work around the problem without pushing the vendor", score: 2 },
      { letter: "D", text: "Gather data to prove the problem exists", score: 4 },
      { letter: "E", text: "Escalate to your supervisor to deal with the vendor", score: 3 }
    ]
  },
  {
    number: 245,
    dimension: "Technical Problem-Solving",
    scenario: "You're implementing a new technique and realize halfway through that your initial approach has a flaw. Continuing would waste time, but starting over is frustrating.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Continue with the flawed approach to avoid wasting what you've done", score: 1 },
      { letter: "B", text: "Acknowledge the flaw, start over with the correct approach, and recognize that catching errors early prevents bigger problems later", score: 5 },
      { letter: "C", text: "Try to modify the approach to fix the flaw", score: 3 },
      { letter: "D", text: "Evaluate whether the flaw is significant enough to require starting over", score: 4 },
      { letter: "E", text: "Consult with colleagues about whether to start over", score: 2 }
    ]
  },
  {
    number: 246,
    dimension: "Technical Problem-Solving",
    scenario: "You're asked to evaluate a new technology for potential adoption. You need to assess its benefits, limitations, and implementation challenges.",
    question: "What is your approach?",
    options: [
      { letter: "A", text: "Base your assessment on the vendor's marketing materials", score: 1 },
      { letter: "B", text: "Conduct systematic evaluation including literature review, site visits to users, hands-on testing, cost-benefit analysis, and implementation planning", score: 5 },
      { letter: "C", text: "Ask colleagues at other institutions about their experience", score: 3 },
      { letter: "D", text: "Review published literature and user experiences", score: 2 },
      { letter: "E", text: "Arrange for a demo and trial period to evaluate thoroughly", score: 4 }
    ]
  },
  {
    number: 247,
    dimension: "Technical Problem-Solving",
    scenario: "A routine procedure is taking longer than it should. You suspect there's a more efficient approach, but you're not sure what it is.",
    question: "How do you investigate?",
    options: [
      { letter: "A", text: "Accept that this is how long it takes", score: 1 },
      { letter: "B", text: "Time and analyze each step, identify bottlenecks, research best practices, experiment with modifications, and measure improvements", score: 5 },
      { letter: "C", text: "Ask more experienced colleagues how they do it", score: 3 },
      { letter: "D", text: "Try different approaches to see if any are faster", score: 2 },
      { letter: "E", text: "Analyze the workflow to identify inefficiencies", score: 4 }
    ]
  },
  {
    number: 248,
    dimension: "Technical Problem-Solving",
    scenario: "You're seeing inconsistent results between two pieces of equipment that should perform identically. Both pass their individual QA tests.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Assume the differences are within acceptable variation", score: 1 },
      { letter: "B", text: "Investigate systematically to identify why identical equipment produces different results, even if both pass QA, and resolve the discrepancy", score: 5 },
      { letter: "C", text: "Report the observation to physics", score: 2 },
      { letter: "D", text: "Document the differences and monitor if they're consistent", score: 3 },
      { letter: "E", text: "Perform additional tests to characterize the differences", score: 4 }
    ]
  },
  {
    number: 249,
    dimension: "Technical Problem-Solving",
    scenario: "You're implementing a solution that requires changing how multiple people work. Some team members are resistant to the change.",
    question: "How do you facilitate adoption?",
    options: [
      { letter: "A", text: "Implement it anyway and expect compliance", score: 1 },
      { letter: "B", text: "Explain the rationale, address concerns, provide training, demonstrate benefits, and involve resisters in refining the implementation", score: 5 },
      { letter: "C", text: "Implement it gradually to reduce resistance", score: 3 },
      { letter: "D", text: "Make the change mandatory and provide support", score: 2 },
      { letter: "E", text: "Pilot the change with willing adopters first", score: 4 }
    ]
  },
  {
    number: 250,
    dimension: "Technical Problem-Solving",
    scenario: "You've been troubleshooting a problem for hours and are no closer to a solution. You're frustrated and running out of ideas.",
    question: "What is your next step?",
    options: [
      { letter: "A", text: "Keep trying the same approaches hoping for different results", score: 1 },
      { letter: "B", text: "Step back, take a break, review your assumptions, consult with fresh perspectives, and approach the problem systematically from a different angle", score: 5 },
      { letter: "C", text: "Give up and call for outside help", score: 2 },
      { letter: "D", text: "Take a break and return with fresh perspective", score: 4 },
      { letter: "E", text: "Ask a colleague to look at it with fresh eyes", score: 3 }
    ]
  },
  // CULTURAL SENSITIVITY & PATIENT-CENTERED CARE (Questions 206-230) - 25 additional questions
  {
    number: 251,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's cultural practices require specific positioning during treatment that makes your standard setup more difficult. The treatment would be easier if they would compromise.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Explain that they need to follow standard positioning", score: 1 },
      { letter: "B", text: "Work to accommodate their cultural needs, modify your setup as needed, and recognize that patient-centered care means adapting to the patient, not vice versa", score: 5 },
      { letter: "C", text: "Try to convince them to compromise", score: 2 },
      { letter: "D", text: "Accommodate their needs while ensuring treatment accuracy", score: 4 },
      { letter: "E", text: "Consult with the physician about how to proceed", score: 3 }
    ]
  },
  {
    number: 252,
    dimension: "Cultural Sensitivity",
    scenario: "A patient from a different culture has communication patterns that seem indirect or evasive to you. You're not sure if they understand the treatment plan.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Assume they understand since you explained it", score: 1 },
      { letter: "B", text: "Recognize that communication styles vary across cultures, use multiple methods to confirm understanding, and adapt your communication approach", score: 5 },
      { letter: "C", text: "Ask them directly if they understand", score: 2 },
      { letter: "D", text: "Use teach-back methods to verify understanding", score: 4 },
      { letter: "E", text: "Provide written materials in their language", score: 3 }
    ]
  },
  {
    number: 253,
    dimension: "Cultural Sensitivity",
    scenario: "A patient requests that only providers of their same gender provide their care. This creates scheduling challenges for your department.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Explain that you can't accommodate gender preferences", score: 1 },
      { letter: "B", text: "Honor the patient's request, work with scheduling to accommodate, and recognize that respecting cultural and personal preferences is part of quality care", score: 5 },
      { letter: "C", text: "Accommodate if possible but explain the challenges", score: 3 },
      { letter: "D", text: "Work with scheduling to honor the request", score: 4 },
      { letter: "E", text: "Ask the patient if they would accept same-gender providers for most but not all care", score: 2 }
    ]
  },
  {
    number: 254,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's family has beliefs about illness causation that conflict with medical understanding. They're pursuing traditional healing alongside radiation therapy.",
    question: "What is your approach?",
    options: [
      { letter: "A", text: "Tell them traditional healing is ineffective", score: 1 },
      { letter: "B", text: "Respect their beliefs, ensure traditional practices don't interfere with treatment, maintain open dialogue, and provide care within their cultural framework", score: 5 },
      { letter: "C", text: "Ignore their traditional healing practices", score: 1 },
      { letter: "D", text: "Ask about their practices to ensure they're safe alongside treatment", score: 4 },
      { letter: "E", text: "Acknowledge their beliefs while explaining the medical treatment", score: 3 }
    ]
  },
  {
    number: 255,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient who doesn't speak English well. Using their child as interpreter would be fastest, but you're concerned about appropriateness.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Use the child as interpreter to save time", score: 1 },
      { letter: "B", text: "Obtain a qualified medical interpreter, recognize that using family members (especially children) for medical interpretation is inappropriate", score: 5 },
      { letter: "C", text: "Use the child only for non-sensitive information", score: 2 },
      { letter: "D", text: "Request a professional interpreter for all clinical communication", score: 4 },
      { letter: "E", text: "Use translation technology instead of the child", score: 3 }
    ]
  },
  {
    number: 256,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's cultural background emphasizes family decision-making over individual autonomy. The patient defers all decisions to family members.",
    question: "How do you navigate this?",
    options: [
      { letter: "A", text: "Insist on speaking with the patient alone", score: 1 },
      { letter: "B", text: "Respect their cultural approach to decision-making, ensure the patient's voice is heard, and work within their family structure while confirming the patient's agreement", score: 5 },
      { letter: "C", text: "Work primarily with the family members", score: 2 },
      { letter: "D", text: "Include the family while ensuring the patient's preferences are considered", score: 4 },
      { letter: "E", text: "Ask the patient privately if they want to be involved in decisions", score: 3 }
    ]
  },
  {
    number: 257,
    dimension: "Cultural Sensitivity",
    scenario: "A patient makes a request based on their cultural practices that seems unnecessary or superstitious to you, but it's important to them.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Explain that it's not necessary", score: 1 },
      { letter: "B", text: "Accommodate the request if it doesn't harm care, recognize that what matters to the patient is valid regardless of your personal views", score: 5 },
      { letter: "C", text: "Accommodate it but explain it's not medically necessary", score: 2 },
      { letter: "D", text: "Honor the request without judgment", score: 4 },
      { letter: "E", text: "Try to understand the significance of the request to them", score: 3 }
    ]
  },
  {
    number: 258,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient whose cultural background has different concepts of personal space and touch than you're accustomed to. You're feeling uncomfortable.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Maintain your usual boundaries regardless", score: 2 },
      { letter: "B", text: "Recognize your discomfort is cultural, adapt to the patient's norms while maintaining professional boundaries, and focus on the patient's comfort", score: 5 },
      { letter: "C", text: "Explain your cultural norms to the patient", score: 1 },
      { letter: "D", text: "Adapt your approach to match their comfort level", score: 4 },
      { letter: "E", text: "Find a middle ground between both cultural norms", score: 3 }
    ]
  },
  {
    number: 259,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's religious practices require prayer at specific times that might conflict with treatment scheduling. They're anxious about missing prayers.",
    question: "What is your response?",
    options: [
      { letter: "A", text: "Explain that treatment times are fixed", score: 1 },
      { letter: "B", text: "Work with scheduling to accommodate prayer times, provide a private space if needed, and recognize that spiritual needs are part of holistic care", score: 5 },
      { letter: "C", text: "Accommodate if possible but explain scheduling constraints", score: 3 },
      { letter: "D", text: "Adjust treatment times to avoid conflict with prayer times", score: 4 },
      { letter: "E", text: "Offer to delay treatment briefly if prayer time occurs during their appointment", score: 2 }
    ]
  },
  {
    number: 260,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient from a culture where direct eye contact is considered disrespectful. They avoid looking at you, which you initially interpreted as disengagement.",
    question: "How do you adapt?",
    options: [
      { letter: "A", text: "Encourage them to make eye contact", score: 1 },
      { letter: "B", text: "Recognize the cultural difference, adapt your communication style, and assess engagement through other cues appropriate to their culture", score: 5 },
      { letter: "C", text: "Continue your usual communication style", score: 1 },
      { letter: "D", text: "Adjust your expectations and communication approach", score: 4 },
      { letter: "E", text: "Ask them about their communication preferences", score: 3 }
    ]
  },
  {
    number: 261,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's cultural practices include dietary restrictions that affect their nutrition during treatment. The dietitian recommends foods they can't eat.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Encourage them to make an exception for medical reasons", score: 2 },
      { letter: "B", text: "Work with the dietitian to develop a nutrition plan that respects their restrictions, find culturally appropriate alternatives, and support their dietary practices", score: 5 },
      { letter: "C", text: "Explain the nutritional recommendations without pushing", score: 1 },
      { letter: "D", text: "Connect them with a dietitian familiar with their cultural dietary practices", score: 4 },
      { letter: "E", text: "Help identify acceptable foods that meet their nutritional needs", score: 3 }
    ]
  },
  {
    number: 262,
    dimension: "Cultural Sensitivity",
    scenario: "A patient brings traditional healing items they want present during treatment. You're not sure if they'll interfere with equipment.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Don't allow any non-medical items in the treatment room", score: 1 },
      { letter: "B", text: "Assess whether items are safe for the treatment environment, accommodate if possible, and work with the patient to honor their practices while ensuring safety", score: 5 },
      { letter: "C", text: "Allow items that clearly won't interfere", score: 3 },
      { letter: "D", text: "Check with physics about whether the items are safe", score: 4 },
      { letter: "E", text: "Explain your concerns and ask if alternative arrangements would work", score: 2 }
    ]
  },
  {
    number: 263,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient whose culture has different views on discussing prognosis and bad news. The family asks you not to tell the patient their diagnosis.",
    question: "What is your ethical approach?",
    options: [
      { letter: "A", text: "Tell the patient anyway since they have a right to know", score: 2 },
      { letter: "B", text: "Navigate the cultural difference carefully, explore the patient's preferences, respect cultural approaches to truth-telling while ensuring the patient's autonomy", score: 5 },
      { letter: "C", text: "Defer to the family's wishes", score: 1 },
      { letter: "D", text: "Discuss with the patient what they want to know", score: 4 },
      { letter: "E", text: "Consult ethics about how to balance cultural practices and patient autonomy", score: 3 }
    ]
  },
  {
    number: 264,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's cultural background includes beliefs about modesty that make standard treatment positioning uncomfortable for them.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Explain that the positioning is medically necessary", score: 2 },
      { letter: "B", text: "Maximize privacy, use additional draping, modify positioning where possible, and ensure the patient feels respected while receiving necessary treatment", score: 5 },
      { letter: "C", text: "Use standard positioning but provide extra draping", score: 3 },
      { letter: "D", text: "Work with the patient to find positioning that balances modesty and treatment needs", score: 4 },
      { letter: "E", text: "Ensure same-gender providers and maximum privacy", score: 1 }
    ]
  },
  {
    number: 265,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient whose first language isn't English. They say they understand, but you're not confident they really do.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Accept their statement that they understand", score: 1 },
      { letter: "B", text: "Use teach-back methods, provide materials in their language, offer interpreter services, and verify understanding through multiple methods", score: 5 },
      { letter: "C", text: "Speak more slowly and simply", score: 2 },
      { letter: "D", text: "Use teach-back to verify understanding", score: 4 },
      { letter: "E", text: "Provide written materials in their language", score: 3 }
    ]
  },
  {
    number: 266,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's cultural practices include having many family members present during appointments. Your treatment rooms are small and this creates logistical challenges.",
    question: "How do you accommodate this?",
    options: [
      { letter: "A", text: "Limit the number of family members allowed", score: 1 },
      { letter: "B", text: "Find creative solutions (larger room, multiple visits, virtual participation), recognize that family support is culturally important and beneficial to care", score: 5 },
      { letter: "C", text: "Allow as many as can fit safely", score: 3 },
      { letter: "D", text: "Work with the patient to identify which family members are most important to have present", score: 2 },
      { letter: "E", text: "Arrange for a larger space when possible", score: 4 }
    ]
  },
  {
    number: 267,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient whose cultural background includes different concepts of time and punctuality. They're frequently late for appointments.",
    question: "How do you address this?",
    options: [
      { letter: "A", text: "Enforce strict punctuality rules", score: 1 },
      { letter: "B", text: "Explore the reasons, educate about scheduling constraints, work to find solutions that respect both cultural differences and operational needs", score: 5 },
      { letter: "C", text: "Schedule them later in the day when delays matter less", score: 3 },
      { letter: "D", text: "Discuss the importance of timeliness while being culturally sensitive", score: 4 },
      { letter: "E", text: "Provide reminder calls and emphasize appointment times", score: 2 }
    ]
  },
  {
    number: 268,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's cultural practices include specific rituals before medical procedures. Accommodating them would delay treatment slightly.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Explain that there isn't time for rituals", score: 1 },
      { letter: "B", text: "Allow time for the rituals, recognize that emotional and spiritual preparation is part of holistic care, and build this into scheduling", score: 5 },
      { letter: "C", text: "Allow it if time permits", score: 3 },
      { letter: "D", text: "Accommodate the rituals and adjust the schedule", score: 4 },
      { letter: "E", text: "Suggest they perform rituals before arriving", score: 2 }
    ]
  },
  {
    number: 269,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient whose culture has hierarchical communication patterns. They're uncomfortable questioning or disagreeing with medical providers.",
    question: "How do you ensure informed participation?",
    options: [
      { letter: "A", text: "Assume they'll speak up if they have concerns", score: 1 },
      { letter: "B", text: "Actively solicit their input, create safe space for questions, use indirect questioning techniques, and adapt your communication to encourage their participation", score: 5 },
      { letter: "C", text: "Explicitly tell them it's okay to ask questions", score: 3 },
      { letter: "D", text: "Use open-ended questions to encourage their input", score: 4 },
      { letter: "E", text: "Check in frequently to see if they have concerns", score: 2 }
    ]
  },
  {
    number: 270,
    dimension: "Cultural Sensitivity",
    scenario: "A patient from a different cultural background has expectations about provider-patient relationships that differ from your usual practice (more formal, more personal, etc.).",
    question: "How do you adapt?",
    options: [
      { letter: "A", text: "Maintain your usual professional style", score: 1 },
      { letter: "B", text: "Adapt your approach to match their cultural expectations while maintaining professional boundaries, recognizing that relationship styles vary across cultures", score: 5 },
      { letter: "C", text: "Explain your usual approach to them", score: 2 },
      { letter: "D", text: "Adjust your style to better match their expectations", score: 4 },
      { letter: "E", text: "Find a middle ground between both styles", score: 3 }
    ]
  },
  {
    number: 271,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient whose cultural practices include specific end-of-life rituals. They're asking about accommodations if their condition worsens.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Avoid discussing end-of-life planning", score: 1 },
      { letter: "B", text: "Engage in culturally sensitive advance care planning, learn about their rituals, work with palliative care to ensure their wishes can be honored", score: 5 },
      { letter: "C", text: "Refer them to palliative care for that discussion", score: 2 },
      { letter: "D", text: "Discuss their wishes and document them for the care team", score: 4 },
      { letter: "E", text: "Assure them you'll do your best to accommodate their practices", score: 3 }
    ]
  },
  {
    number: 272,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's cultural background includes beliefs about illness that lead them to feel shame about their diagnosis. They're reluctant to discuss their condition.",
    question: "How do you provide care?",
    options: [
      { letter: "A", text: "Insist they discuss their condition openly", score: 1 },
      { letter: "B", text: "Provide care with sensitivity to their feelings, reduce stigma, create safe space for discussion, and work within their comfort level while ensuring necessary communication", score: 5 },
      { letter: "C", text: "Avoid discussing the diagnosis if it makes them uncomfortable", score: 2 },
      { letter: "D", text: "Address their feelings about the diagnosis with compassion", score: 4 },
      { letter: "E", text: "Provide education to reduce shame and stigma", score: 3 }
    ]
  },
  {
    number: 273,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient whose culture has different norms around emotional expression. You're having trouble reading whether they're in pain or distress.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Assume they're fine since they're not expressing distress", score: 1 },
      { letter: "B", text: "Learn about cultural differences in pain expression, use multiple assessment methods, ask directly, and don't rely solely on emotional displays", score: 5 },
      { letter: "C", text: "Ask them directly about pain and symptoms", score: 4 },
      { letter: "D", text: "Use standardized pain scales rather than relying on expression", score: 3 },
      { letter: "E", text: "Check with family members about how the patient typically expresses discomfort", score: 2 }
    ]
  },
  {
    number: 274,
    dimension: "Cultural Sensitivity",
    scenario: "A patient's cultural practices include specific gender roles that affect who makes medical decisions. This differs from your usual practice of speaking directly with patients.",
    question: "How do you navigate this?",
    options: [
      { letter: "A", text: "Insist on speaking directly with the patient regardless", score: 1 },
      { letter: "B", text: "Respect their cultural practices while ensuring the patient's voice is heard, work within their family structure, and verify the patient's agreement with decisions", score: 5 },
      { letter: "C", text: "Work primarily with the designated decision-maker", score: 2 },
      { letter: "D", text: "Include all parties while being sensitive to their cultural norms", score: 4 },
      { letter: "E", text: "Privately ask the patient if they're comfortable with the arrangement", score: 3 }
    ]
  },
  {
    number: 275,
    dimension: "Cultural Sensitivity",
    scenario: "You're treating a patient whose cultural background you're unfamiliar with. You're worried about making cultural mistakes or giving offense.",
    question: "What is your approach?",
    options: [
      { letter: "A", text: "Treat them the same as everyone else", score: 2 },
      { letter: "B", text: "Acknowledge your unfamiliarity, ask the patient to help you understand their needs, be open to learning, and recognize that cultural humility means being willing to learn", score: 5 },
      { letter: "C", text: "Research their culture before interacting with them", score: 3 },
      { letter: "D", text: "Ask the patient about their preferences and cultural needs", score: 4 },
      { letter: "E", text: "Consult with colleagues who may have experience with this culture", score: 1 }
    ]
  },
  // ORGANIZATIONAL COMMITMENT & PROFESSIONALISM (Questions 231-255) - 25 additional questions
  {
    number: 276,
    dimension: "Organizational Commitment",
    scenario: "You're asked to work overtime to cover for a sick colleague. You have personal plans that are important to you.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Refuse because you have plans", score: 1 },
      { letter: "B", text: "Assess the urgency, try to find alternatives, help if truly needed, and recognize that professionalism sometimes requires flexibility while maintaining boundaries", score: 5 },
      { letter: "C", text: "Agree to work but resent it", score: 2 },
      { letter: "D", text: "Offer to help if no one else is available", score: 4 },
      { letter: "E", text: "Explain your plans and see if there's a compromise", score: 3 }
    ]
  },
  {
    number: 277,
    dimension: "Organizational Commitment",
    scenario: "You discover that a colleague has been cutting corners on documentation. It doesn't affect patient safety directly, but it violates policy.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Ignore it since it's not affecting patient safety", score: 1 },
      { letter: "B", text: "Address it directly with the colleague, report to leadership if it continues, and recognize that professional standards matter even when violations seem minor", score: 5 },
      { letter: "C", text: "Mention it casually to the colleague", score: 2 },
      { letter: "D", text: "Discuss your concerns with the colleague and give them a chance to correct it", score: 4 },
      { letter: "E", text: "Report it to your supervisor", score: 3 }
    ]
  },
  {
    number: 278,
    dimension: "Organizational Commitment",
    scenario: "You're in a meeting where decisions are being made that you disagree with. Your opinion is in the minority.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Stay silent to avoid conflict", score: 1 },
      { letter: "B", text: "Voice your concerns professionally, accept the decision once made, and implement it fully even though you disagreed", score: 5 },
      { letter: "C", text: "Voice your concerns but undermine the decision later", score: 1 },
      { letter: "D", text: "State your position clearly and then support the group decision", score: 4 },
      { letter: "E", text: "Express your concerns and ask for your objection to be noted", score: 3 }
    ]
  },
  {
    number: 279,
    dimension: "Organizational Commitment",
    scenario: "A patient complains about another staff member to you. The complaint seems legitimate but you weren't present for the incident.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Defend your colleague without knowing the facts", score: 1 },
      { letter: "B", text: "Listen to the patient, apologize for their experience, report the complaint through proper channels, and don't dismiss or defend without investigation", score: 5 },
      { letter: "C", text: "Tell the patient to report it themselves", score: 2 },
      { letter: "D", text: "Listen and report the complaint to appropriate leadership", score: 4 },
      { letter: "E", text: "Talk to the colleague about the complaint", score: 3 }
    ]
  },
  {
    number: 280,
    dimension: "Organizational Commitment",
    scenario: "You're asked to participate in a quality improvement project on top of your regular duties. You're already feeling overworked.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Refuse because you're too busy", score: 1 },
      { letter: "B", text: "Discuss workload concerns honestly, propose solutions, and participate if possible because quality improvement is part of professional responsibility", score: 5 },
      { letter: "C", text: "Agree but do minimal work on the project", score: 2 },
      { letter: "D", text: "Explain your workload and ask if anything can be adjusted to make participation feasible", score: 4 },
      { letter: "E", text: "Agree to participate but express concerns about bandwidth", score: 3 }
    ]
  },
  {
    number: 281,
    dimension: "Organizational Commitment",
    scenario: "Your department is implementing a new policy you think is poorly designed. You're expected to enforce it with your team.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Refuse to enforce a policy you disagree with", score: 1 },
      { letter: "B", text: "Implement the policy professionally, provide feedback through proper channels, and work to improve it while maintaining organizational alignment", score: 5 },
      { letter: "C", text: "Implement it but complain about it to your team", score: 2 },
      { letter: "D", text: "Implement it while providing feedback on improvements", score: 4 },
      { letter: "E", text: "Implement it and explain the rationale to your team", score: 3 }
    ]
  },
  {
    number: 282,
    dimension: "Organizational Commitment",
    scenario: "You're running late for work due to circumstances beyond your control. You'll miss the start of your shift.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Just show up late without notifying anyone", score: 1 },
      { letter: "B", text: "Notify your supervisor immediately, provide an ETA, offer to stay late to make up time, and take responsibility", score: 5 },
      { letter: "C", text: "Text a colleague that you'll be late", score: 2 },
      { letter: "D", text: "Call your supervisor to inform them and provide an ETA", score: 4 },
      { letter: "E", text: "Send a message to your team about the delay", score: 3 }
    ]
  },
  {
    number: 283,
    dimension: "Organizational Commitment",
    scenario: "You made a mistake that you were able to correct before anyone noticed. No one knows about it.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Don't mention it since you fixed it", score: 1 },
      { letter: "B", text: "Report the mistake and your correction, analyze what led to it, and implement measures to prevent recurrence", score: 5 },
      { letter: "C", text: "Mention it casually if it comes up", score: 2 },
      { letter: "D", text: "Document the mistake and correction for your own records", score: 3 },
      { letter: "E", text: "Report it to your supervisor", score: 4 }
    ]
  },
  {
    number: 284,
    dimension: "Organizational Commitment",
    scenario: "A colleague asks you to cover for them while they handle a personal matter during work hours. This would require you to lie to your supervisor.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Agree to cover and lie for them", score: 1 },
      { letter: "B", text: "Refuse to lie, suggest they speak honestly with the supervisor, and recognize that professional integrity means not compromising honesty", score: 5 },
      { letter: "C", text: "Cover for them but feel uncomfortable about it", score: 2 },
      { letter: "D", text: "Suggest they request time off properly", score: 4 },
      { letter: "E", text: "Offer to help without lying about the situation", score: 3 }
    ]
  },
  {
    number: 285,
    dimension: "Organizational Commitment",
    scenario: "You're asked to train a new employee, but you're already behind on your own work. Training them properly will put you further behind.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Rush through training to get back to your work", score: 1 },
      { letter: "B", text: "Provide thorough training, discuss workload concerns with leadership, and recognize that training is an investment in the team's future capability", score: 5 },
      { letter: "C", text: "Ask someone else to train them", score: 2 },
      { letter: "D", text: "Train them properly and work extra to catch up on your tasks", score: 4 },
      { letter: "E", text: "Train them while explaining your time constraints", score: 3 }
    ]
  },
  {
    number: 286,
    dimension: "Organizational Commitment",
    scenario: "Your department is short-staffed and everyone is stressed. Morale is low and people are complaining constantly.",
    question: "What is your approach?",
    options: [
      { letter: "A", text: "Join in the complaining", score: 1 },
      { letter: "B", text: "Acknowledge the challenges, maintain professionalism, support colleagues, and work constructively toward solutions while managing your own stress", score: 5 },
      { letter: "C", text: "Keep your head down and focus on your own work", score: 2 },
      { letter: "D", text: "Maintain a positive attitude and support your colleagues", score: 4 },
      { letter: "E", text: "Bring concerns to leadership while staying professional", score: 3 }
    ]
  },
  {
    number: 287,
    dimension: "Organizational Commitment",
    scenario: "You're offered a position at another institution with better pay. You're in the middle of an important project at your current job.",
    question: "How do you handle this?",
    options: [
      { letter: "A", text: "Accept immediately and leave as soon as possible", score: 1 },
      { letter: "B", text: "Consider timing, provide adequate notice, offer to help with transition, and leave professionally even though you're moving to a competitor", score: 5 },
      { letter: "C", text: "Accept but don't tell anyone until the last minute", score: 1 },
      { letter: "D", text: "Give proper notice and help transition your responsibilities", score: 4 },
      { letter: "E", text: "Discuss the offer with your current employer first", score: 3 }
    ]
  },
  {
    number: 288,
    dimension: "Organizational Commitment",
    scenario: "You witness a colleague behaving unprofessionally with a patient (rude, dismissive, but not abusive). The patient doesn't complain.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Ignore it since the patient didn't complain", score: 1 },
      { letter: "B", text: "Address it with the colleague, report to leadership if it's a pattern, and recognize that professional standards apply even when patients don't complain", score: 5 },
      { letter: "C", text: "Mention it casually to the colleague", score: 2 },
      { letter: "D", text: "Speak with the colleague about their behavior", score: 4 },
      { letter: "E", text: "Report it to your supervisor", score: 3 }
    ]
  },
  {
    number: 289,
    dimension: "Organizational Commitment",
    scenario: "Your department is being audited. You're asked to provide documentation that you know is incomplete or poorly organized.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Provide what you have and hope they don't notice the gaps", score: 1 },
      { letter: "B", text: "Provide honest documentation, acknowledge gaps, explain circumstances, and commit to improvement", score: 5 },
      { letter: "C", text: "Quickly try to fill in the gaps before submitting", score: 2 },
      { letter: "D", text: "Provide what you have and explain the limitations", score: 4 },
      { letter: "E", text: "Work with your team to compile the best documentation possible", score: 3 }
    ]
  },
  {
    number: 290,
    dimension: "Organizational Commitment",
    scenario: "You're asked to participate in a research study during work hours. It's voluntary but your supervisor is the principal investigator.",
    question: "How do you decide?",
    options: [
      { letter: "A", text: "Participate to please your supervisor", score: 2 },
      { letter: "B", text: "Make a decision based on genuine interest and workload, recognize that voluntary means you can decline, and don't feel pressured by the supervisor relationship", score: 5 },
      { letter: "C", text: "Decline because you're too busy", score: 1 },
      { letter: "D", text: "Participate if you're genuinely interested and have capacity", score: 4 },
      { letter: "E", text: "Ask your supervisor if participation is really optional", score: 3 }
    ]
  },
  {
    number: 291,
    dimension: "Organizational Commitment",
    scenario: "A patient offers you a gift as thanks for your care. Your institution has a policy against accepting gifts, but refusing might offend them.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Accept the gift to avoid offending them", score: 2 },
      { letter: "B", text: "Politely decline while explaining policy, suggest alternatives like donations, and maintain professional boundaries while appreciating their gratitude", score: 5 },
      { letter: "C", text: "Accept it but don't tell anyone", score: 1 },
      { letter: "D", text: "Decline and explain the policy", score: 4 },
      { letter: "E", text: "Suggest they donate to the department instead", score: 3 }
    ]
  },
  {
    number: 292,
    dimension: "Organizational Commitment",
    scenario: "You're asked to work on a holiday. You'll receive extra pay, but you value the time with family.",
    question: "How do you approach this?",
    options: [
      { letter: "A", text: "Refuse because it's a holiday", score: 1 },
      { letter: "B", text: "Consider the staffing need, share holiday coverage fairly with colleagues, and balance professional responsibility with personal needs", score: 5 },
      { letter: "C", text: "Agree but resent having to work", score: 2 },
      { letter: "D", text: "Offer to work if others have already covered previous holidays", score: 4 },
      { letter: "E", text: "Discuss with your family before deciding", score: 3 }
    ]
  },
  {
    number: 293,
    dimension: "Organizational Commitment",
    scenario: "Your institution is going through difficult changes (merger, layoffs, restructuring). There's uncertainty about the future.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Start looking for another job immediately", score: 2 },
      { letter: "B", text: "Maintain professionalism, continue quality work, support colleagues, and adapt to changes while planning for various outcomes", score: 5 },
      { letter: "C", text: "Do minimal work until things settle", score: 1 },
      { letter: "D", text: "Stay committed while preparing for potential changes", score: 4 },
      { letter: "E", text: "Focus on your work and avoid the drama", score: 3 }
    ]
  },
  {
    number: 294,
    dimension: "Organizational Commitment",
    scenario: "You're asked to mentor a struggling colleague. You don't particularly like this person and mentoring will take significant time.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Decline because you don't like them", score: 1 },
      { letter: "B", text: "Set aside personal feelings, provide professional mentorship, and recognize that helping colleagues succeed benefits the entire team", score: 5 },
      { letter: "C", text: "Agree but provide minimal mentoring", score: 2 },
      { letter: "D", text: "Mentor them professionally regardless of personal feelings", score: 4 },
      { letter: "E", text: "Suggest someone else might be a better mentor", score: 3 }
    ]
  },
  {
    number: 295,
    dimension: "Organizational Commitment",
    scenario: "You're in a meeting where leadership is making a decision you think is wrong. Speaking up might damage your relationship with leadership.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Stay silent to protect your career", score: 1 },
      { letter: "B", text: "Voice your concerns professionally and respectfully, provide evidence for your position, and accept that professional integrity sometimes requires taking risks", score: 5 },
      { letter: "C", text: "Complain about the decision privately later", score: 1 },
      { letter: "D", text: "Share your concerns diplomatically", score: 4 },
      { letter: "E", text: "Ask questions that highlight the issues without directly opposing", score: 3 }
    ]
  },
  {
    number: 296,
    dimension: "Organizational Commitment",
    scenario: "A patient asks for your personal phone number so they can contact you directly with questions. This violates professional boundaries.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Give them your number to be helpful", score: 1 },
      { letter: "B", text: "Politely decline, explain professional boundaries, provide appropriate contact channels, and maintain boundaries while ensuring they have access to care", score: 5 },
      { letter: "C", text: "Give them the department number instead", score: 3 },
      { letter: "D", text: "Explain why you can't share personal contact information", score: 4 },
      { letter: "E", text: "Offer to give them your work email instead", score: 2 }
    ]
  },
  {
    number: 297,
    dimension: "Organizational Commitment",
    scenario: "You're asked to participate in a social media campaign for your institution. You're uncomfortable with public visibility.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Refuse because you value privacy", score: 2 },
      { letter: "B", text: "Consider the request fairly, discuss concerns, find compromise if possible, and recognize that some institutional support is part of employment while respecting boundaries", score: 5 },
      { letter: "C", text: "Participate reluctantly", score: 1 },
      { letter: "D", text: "Explain your concerns and see if there's a compromise", score: 4 },
      { letter: "E", text: "Participate in a limited way that you're comfortable with", score: 3 }
    ]
  },
  {
    number: 298,
    dimension: "Organizational Commitment",
    scenario: "Your institution is implementing a new electronic health record system. You find it frustrating and inefficient compared to the old system.",
    question: "How do you adapt?",
    options: [
      { letter: "A", text: "Complain constantly and resist using it", score: 1 },
      { letter: "B", text: "Learn the new system thoroughly, provide constructive feedback, help colleagues adapt, and recognize that technology changes are inevitable", score: 5 },
      { letter: "C", text: "Use it minimally and find workarounds", score: 1 },
      { letter: "D", text: "Adapt to the new system while providing feedback on improvements", score: 4 },
      { letter: "E", text: "Focus on learning it efficiently", score: 3 }
    ]
  },
  {
    number: 299,
    dimension: "Organizational Commitment",
    scenario: "You're asked to take on additional responsibilities without additional compensation. The work is important but you feel undervalued.",
    question: "How do you respond?",
    options: [
      { letter: "A", text: "Refuse because you're not being paid more", score: 1 },
      { letter: "B", text: "Discuss the request professionally, negotiate if appropriate, and make a decision based on career development, workload, and organizational needs", score: 5 },
      { letter: "C", text: "Accept but do the minimum required", score: 2 },
      { letter: "D", text: "Discuss compensation or workload adjustments before accepting", score: 4 },
      { letter: "E", text: "Accept if it provides valuable experience or career growth", score: 3 }
    ]
  },
  {
    number: 300,
    dimension: "Organizational Commitment",
    scenario: "Your institution is facing public criticism in the media. Reporters are contacting staff for comments.",
    question: "What do you do?",
    options: [
      { letter: "A", text: "Share your personal opinions with reporters", score: 1 },
      { letter: "B", text: "Refer reporters to official channels, don't comment publicly without authorization, and support your institution while maintaining professional integrity", score: 5 },
      { letter: "C", text: "Ignore the reporters", score: 3 },
      { letter: "D", text: "Refer them to your institution's communications department", score: 4 },
      { letter: "E", text: "Decline to comment", score: 2 }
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
