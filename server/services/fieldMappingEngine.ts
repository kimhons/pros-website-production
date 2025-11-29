import { getJobMappingRules } from "../db";

/**
 * Field Mapping Engine
 * Transforms imported job data to match internal taxonomy
 */
class FieldMappingEngine {
  private rules: any[] = [];
  private lastRulesUpdate: Date | null = null;
  private readonly CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

  /**
   * Load or refresh mapping rules from database
   */
  private async loadRules() {
    const now = new Date();
    
    // Use cached rules if still fresh
    if (
      this.lastRulesUpdate &&
      now.getTime() - this.lastRulesUpdate.getTime() < this.CACHE_DURATION_MS
    ) {
      return;
    }

    try {
      this.rules = await getJobMappingRules();
      // Sort by priority (higher first)
      this.rules.sort((a, b) => (b.priority || 0) - (a.priority || 0));
      this.lastRulesUpdate = now;
      console.log(`[FieldMappingEngine] Loaded ${this.rules.length} mapping rules`);
    } catch (error) {
      console.error("[FieldMappingEngine] Error loading rules:", error);
    }
  }

  /**
   * Apply mapping rules to a job object
   */
  async applyMappings(job: any): Promise<any> {
    await this.loadRules();

    const mappedJob = { ...job };

    // Apply title transformations
    if (mappedJob.title) {
      mappedJob.title = this.applyRulesByType(mappedJob.title, "title");
    }

    // Apply department/category mappings
    if (mappedJob.department) {
      mappedJob.department = this.applyRulesByType(mappedJob.department, "department");
    }

    // Apply location normalization
    if (mappedJob.location) {
      mappedJob.location = this.applyRulesByType(mappedJob.location, "location");
    }

    // Apply clearance level mappings
    if (mappedJob.clearanceRequired) {
      mappedJob.clearanceRequired = this.applyRulesByType(
        mappedJob.clearanceRequired,
        "clearance"
      );
    }

    return mappedJob;
  }

  /**
   * Apply rules of a specific type to a value
   */
  private applyRulesByType(value: string, ruleType: string): string {
    let result = value;

    const typeRules = this.rules.filter(
      r => r.ruleType === ruleType && r.isActive
    );

    for (const rule of typeRules) {
      try {
        // Check if pattern is a regex (starts with / and ends with /)
        if (rule.pattern.startsWith("/") && rule.pattern.endsWith("/")) {
          // Extract regex pattern and flags
          const match = rule.pattern.match(/^\/(.+)\/([gimuy]*)$/);
          if (match) {
            const pattern = match[1];
            const flags = match[2];
            const regex = new RegExp(pattern, flags);
            result = result.replace(regex, rule.replacement);
          }
        } else {
          // Exact match (case-insensitive)
          if (result.toLowerCase() === rule.pattern.toLowerCase()) {
            result = rule.replacement;
          }
        }
      } catch (error) {
        console.error(`[FieldMappingEngine] Error applying rule ${rule.id}:`, error);
      }
    }

    return result;
  }

  /**
   * Test a rule against sample input
   */
  async testRule(pattern: string, replacement: string, testInput: string): Promise<string> {
    try {
      if (pattern.startsWith("/") && pattern.endsWith("/")) {
        const match = pattern.match(/^\/(.+)\/([gimuy]*)$/);
        if (match) {
          const regexPattern = match[1];
          const flags = match[2];
          const regex = new RegExp(regexPattern, flags);
          return testInput.replace(regex, replacement);
        }
      } else {
        if (testInput.toLowerCase() === pattern.toLowerCase()) {
          return replacement;
        }
      }
      return testInput;
    } catch (error) {
      throw new Error(`Invalid pattern: ${error}`);
    }
  }

  /**
   * Get list of rules that would be applied to a job
   */
  async getAppliedRules(job: any): Promise<{
    field: string;
    ruleName: string;
    pattern: string;
    replacement: string;
  }[]> {
    await this.loadRules();
    const appliedRules: {
      field: string;
      ruleName: string;
      pattern: string;
      replacement: string;
    }[] = [];

    // Check title rules
    if (job.title) {
      const titleRules = this.rules.filter(r => r.ruleType === "title" && r.isActive);
      for (const rule of titleRules) {
        if (this.ruleMatches(job.title, rule.pattern)) {
          appliedRules.push({
            field: "title",
            ruleName: rule.name,
            pattern: rule.pattern,
            replacement: rule.replacement,
          });
        }
      }
    }

    // Check department rules
    if (job.department) {
      const deptRules = this.rules.filter(r => r.ruleType === "department" && r.isActive);
      for (const rule of deptRules) {
        if (this.ruleMatches(job.department, rule.pattern)) {
          appliedRules.push({
            field: "department",
            ruleName: rule.name,
            pattern: rule.pattern,
            replacement: rule.replacement,
          });
        }
      }
    }

    // Check location rules
    if (job.location) {
      const locRules = this.rules.filter(r => r.ruleType === "location" && r.isActive);
      for (const rule of locRules) {
        if (this.ruleMatches(job.location, rule.pattern)) {
          appliedRules.push({
            field: "location",
            ruleName: rule.name,
            pattern: rule.pattern,
            replacement: rule.replacement,
          });
        }
      }
    }

    // Check clearance rules
    if (job.clearanceRequired) {
      const clearRules = this.rules.filter(r => r.ruleType === "clearance" && r.isActive);
      for (const rule of clearRules) {
        if (this.ruleMatches(job.clearanceRequired, rule.pattern)) {
          appliedRules.push({
            field: "clearanceRequired",
            ruleName: rule.name,
            pattern: rule.pattern,
            replacement: rule.replacement,
          });
        }
      }
    }

    return appliedRules;
  }

  /**
   * Check if a value matches a rule pattern
   */
  private ruleMatches(value: string, pattern: string): boolean {
    try {
      if (pattern.startsWith("/") && pattern.endsWith("/")) {
        const match = pattern.match(/^\/(.+)\/([gimuy]*)$/);
        if (match) {
          const regexPattern = match[1];
          const flags = match[2];
          const regex = new RegExp(regexPattern, flags);
          return regex.test(value);
        }
      } else {
        return value.toLowerCase() === pattern.toLowerCase();
      }
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Clear rules cache (force reload on next use)
   */
  clearCache() {
    this.lastRulesUpdate = null;
    this.rules = [];
  }
}

// Export singleton instance
export const fieldMappingEngine = new FieldMappingEngine();
