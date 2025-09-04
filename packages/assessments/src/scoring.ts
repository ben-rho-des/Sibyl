import { AssessmentAnswers, ScoringResult } from './types';

// Base scoring interface
export interface ScoringAlgorithm {
  calculate(answers: AssessmentAnswers): ScoringResult;
}

// MEQ-30 Scoring
export class MEQ30Scoring implements ScoringAlgorithm {
  calculate(answers: AssessmentAnswers): ScoringResult {
    // MEQ-30 has 4 dimensions: Mystical, Positive Mood, Transcendence, Ineffability
    const dimensions = {
      mystical: 0,
      positiveMood: 0,
      transcendence: 0,
      ineffability: 0,
    };

    // Calculate dimension scores (simplified - would need actual item mapping)
    Object.entries(answers).forEach(([key, value]) => {
      if (typeof value === 'number') {
        // This is a simplified scoring - real implementation would map specific items
        dimensions.mystical += value * 0.25;
        dimensions.positiveMood += value * 0.25;
        dimensions.transcendence += value * 0.25;
        dimensions.ineffability += value * 0.25;
      }
    });

    const total = Object.values(dimensions).reduce((sum, score) => sum + score, 0);

    return {
      total,
      dimensions,
      interpretation: this.interpretScores(dimensions),
      recommendations: this.generateRecommendations(dimensions),
    };
  }

  private interpretScores(dimensions: Record<string, number>): string {
    const avgScore = Object.values(dimensions).reduce((sum, score) => sum + score, 0) / 4;
    
    if (avgScore >= 4.5) return "Very high mystical experience";
    if (avgScore >= 3.5) return "High mystical experience";
    if (avgScore >= 2.5) return "Moderate mystical experience";
    if (avgScore >= 1.5) return "Low mystical experience";
    return "Minimal mystical experience";
  }

  private generateRecommendations(dimensions: Record<string, number>): string[] {
    const recommendations = [];
    
    if (dimensions.mystical < 2) {
      recommendations.push("Consider exploring different preparation techniques");
    }
    if (dimensions.positiveMood < 2) {
      recommendations.push("Focus on set and setting for future experiences");
    }
    if (dimensions.transcendence < 2) {
      recommendations.push("Consider working with a guide or therapist");
    }
    
    return recommendations;
  }
}

// 5D-ASC Scoring
export class FiveDASCScoring implements ScoringAlgorithm {
  calculate(answers: AssessmentAnswers): ScoringResult {
    const dimensions = {
      oceanicBoundlessness: 0,
      anxiousEgoDissolution: 0,
      visionaryRestructuralization: 0,
      auditoryAlterations: 0,
      reductionOfVigilance: 0,
    };

    // Simplified scoring - would need actual item mapping
    Object.entries(answers).forEach(([key, value]) => {
      if (typeof value === 'number') {
        dimensions.oceanicBoundlessness += value * 0.2;
        dimensions.anxiousEgoDissolution += value * 0.2;
        dimensions.visionaryRestructuralization += value * 0.2;
        dimensions.auditoryAlterations += value * 0.2;
        dimensions.reductionOfVigilance += value * 0.2;
      }
    });

    const total = Object.values(dimensions).reduce((sum, score) => sum + score, 0);

    return {
      total,
      dimensions,
      interpretation: this.interpretScores(dimensions),
    };
  }

  private interpretScores(dimensions: Record<string, number>): string {
    const avgScore = Object.values(dimensions).reduce((sum, score) => sum + score, 0) / 5;
    
    if (avgScore >= 4) return "Very high altered state of consciousness";
    if (avgScore >= 3) return "High altered state of consciousness";
    if (avgScore >= 2) return "Moderate altered state of consciousness";
    if (avgScore >= 1) return "Low altered state of consciousness";
    return "Minimal altered state of consciousness";
  }
}

// K-10 Scoring
export class K10Scoring implements ScoringAlgorithm {
  calculate(answers: AssessmentAnswers): ScoringResult {
    const scores = Object.values(answers).filter(v => typeof v === 'number') as number[];
    const total = scores.reduce((sum, score) => sum + score, 0);

    return {
      total,
      dimensions: { psychologicalDistress: total },
      interpretation: this.interpretScore(total),
      recommendations: this.generateRecommendations(total),
    };
  }

  private interpretScore(total: number): string {
    if (total <= 19) return "Low psychological distress";
    if (total <= 24) return "Moderate psychological distress";
    if (total <= 29) return "High psychological distress";
    return "Very high psychological distress";
  }

  private generateRecommendations(total: number): string[] {
    const recommendations = [];
    
    if (total >= 20) {
      recommendations.push("Consider speaking with a mental health professional");
      recommendations.push("Practice stress management techniques");
    }
    if (total >= 25) {
      recommendations.push("Seek professional mental health support");
    }
    
    return recommendations;
  }
}

// PANAS Scoring
export class PANASScoring implements ScoringAlgorithm {
  calculate(answers: AssessmentAnswers): ScoringResult {
    // PANAS has positive and negative affect scales
    const positiveItems = [1, 3, 5, 9, 10, 12, 14, 16, 17, 19]; // Example item numbers
    const negativeItems = [2, 4, 6, 7, 8, 11, 13, 15, 18, 20];

    let positiveAffect = 0;
    let negativeAffect = 0;

    Object.entries(answers).forEach(([key, value]) => {
      const itemNumber = parseInt(key.replace('q', ''));
      if (typeof value === 'number') {
        if (positiveItems.includes(itemNumber)) {
          positiveAffect += value;
        } else if (negativeItems.includes(itemNumber)) {
          negativeAffect += value;
        }
      }
    });

    return {
      total: positiveAffect + negativeAffect,
      dimensions: {
        positiveAffect,
        negativeAffect,
      },
      interpretation: this.interpretScores(positiveAffect, negativeAffect),
    };
  }

  private interpretScores(positive: number, negative: number): string {
    if (positive > negative) return "Higher positive affect than negative affect";
    if (negative > positive) return "Higher negative affect than positive affect";
    return "Balanced positive and negative affect";
  }
}

// Scoring factory
export function getScoringAlgorithm(assessmentKind: string): ScoringAlgorithm {
  switch (assessmentKind) {
    case 'meq30':
      return new MEQ30Scoring();
    case '5d-asc':
      return new FiveDASCScoring();
    case 'k10':
      return new K10Scoring();
    case 'panas':
      return new PANASScoring();
    default:
      throw new Error(`Unknown assessment kind: ${assessmentKind}`);
  }
}
