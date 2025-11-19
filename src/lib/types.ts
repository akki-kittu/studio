export interface Hospital {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  equipmentScore: number;
  doctorAvailabilityScore: number;
  flaggedSituation?: string | null;
}

export interface RankedHospital extends Hospital {
  distanceKm: number;
  overallScore: number;
}

export type PatientCondition = 'mild' | 'moderate' | 'critical';
