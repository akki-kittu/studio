'use server';

import { rankHospitals } from '@/ai/flows/hospital-ranking-algorithm';
import hospitalData from '@/lib/hospitals-data.json';
import type { PatientCondition, Hospital, RankedHospital } from '@/lib/types';

interface FindHospitalsInput {
    patientCondition: PatientCondition;
    ambulanceLatitude: number;
    ambulanceLongitude: number;
}

export async function findTopHospitals(input: FindHospitalsInput): Promise<RankedHospital[]> {
    try {
        const hospitals: Hospital[] = hospitalData.hospitals.map(h => ({
            ...h,
            flaggedSituation: h.flaggedSituation || undefined
        }));

        const rankedHospitals = await rankHospitals({
            ...input,
            hospitals: hospitals,
        });

        // The AI flow already sorts, so we just take the top 3
        return rankedHospitals.slice(0, 3);
    } catch (error) {
        console.error('Error ranking hospitals:', error);
        throw new Error('Failed to rank hospitals. Please try again.');
    }
}
