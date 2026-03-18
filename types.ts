
export interface PlantIdentificationResult {
  analysisType: 'botanical' | 'clinical_diagnosis';
  scientificName: string;
  persianName: string;
  commonNames: string[];
  description: string;
  medicinalProperties: string[];
  therapeuticUses: string[];
  precautions: string;
  preparationMethods: string[];
  confidence: number;
  molecularProfile: {
    alkaloids: string[];
    flavonoids: string[];
    terpenoids: string[];
    otherMetabolites: string[];
    descriptions: {
      alkaloids?: string;
      flavonoids?: string;
      terpenoids?: string;
      otherMetabolites?: string;
    };
  };
  pharmacodynamics: {
    mechanismOfAction: string;
    affectedSystems: string[];
  };
  clinicalSafety: {
    toxicityLevel: 'Low' | 'Moderate' | 'High' | 'Toxic';
    drugInteractions: string[];
    contraindications: string[];
    toxicLookAlikes?: {
      name: string;
      difference: string;
      dangerLevel: string;
    }[];
  };
  clinicalIndications: {
    symptoms: string[];
    primaryDiagnosis: string;
    targetAilments: string[];
    clinicalContext?: string;
    physiologicalProcesses?: string; // فیلد جدید برای فرآیندهای فیزیولوژیک
    scientificCitations?: {
      title: string;
      source: string;
      url?: string;
    }[];
  };
  recommendedFormulations: {
    name: string;
    dosage: string;
    preparation: string;
  }[];
  conservationAssessment?: {
    iucnStatus: 'CR' | 'EN' | 'VU' | 'NT' | 'LC' | 'Not Evaluated';
    citesAppendix: 'I' | 'II' | 'III' | 'Not Listed';
    economicScarcityIndex: 'Low' | 'Moderate' | 'High' | 'Critical';
    marketValueEstimate?: string;
    riskScore: number;
    conservationNotes: string;
  };
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface HistoryItem {
  id: string;
  imageUrl: string;
  result: PlantIdentificationResult;
  timestamp: number;
}
