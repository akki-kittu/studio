'use server';
/**
 * @fileOverview Ranks hospitals based on equipment, doctor availability, distance, and real-time flagged situations.
 *
 * - rankHospitals - A function that handles the hospital ranking process.
 * - RankHospitalsInput - The input type for the rankHospitals function.
 * - RankedHospital - The type for a single ranked hospital.
 * - RankHospitalsOutput - The return type for the rankHospitals function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HospitalSchema = z.object({
  id: z.string(),
  name: z.string().describe('Name of the hospital'),
  latitude: z.number().describe('Latitude of the hospital'),
  longitude: z.number().describe('Longitude of the hospital'),
  equipmentScore: z.number().describe('Score representing equipment availability'),
  doctorAvailabilityScore: z.number().describe('Score representing doctor availability'),
  flaggedSituation: z.string().optional().describe('Optional real-time flagged situation (e.g., overwhelmed)'),
});

const RankHospitalsInputSchema = z.object({
  patientCondition: z
    .enum(['mild', 'moderate', 'critical'])
    .describe('The patient condition (mild, moderate, or critical)'),
  ambulanceLatitude: z.number().describe('Latitude of the ambulance'),
  ambulanceLongitude: z.number().describe('Longitude of the ambulance'),
  hospitals: z.array(HospitalSchema).describe('Array of hospital objects'),
});
export type RankHospitalsInput = z.infer<typeof RankHospitalsInputSchema>;

const RankedHospitalSchema = HospitalSchema.extend({
  distanceKm: z.number().describe('Distance from ambulance to hospital in kilometers'),
  overallScore: z.number().describe('Overall score combining all factors'),
});
export type RankedHospital = z.infer<typeof RankedHospitalSchema>;

const RankHospitalsOutputSchema = z.array(RankedHospitalSchema);
export type RankHospitalsOutput = z.infer<typeof RankHospitalsOutputSchema>;

export async function rankHospitals(
  input: RankHospitalsInput
): Promise<RankHospitalsOutput> {
  return rankHospitalsFlow(input);
}

// Haversine formula
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = degreesToRadians(lat2 - lat1);
  const dLon = degreesToRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(degreesToRadians(lat1)) *
      Math.cos(degreesToRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

function degreesToRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

const adjustWeightsTool = ai.defineTool(
  {
    name: 'adjustWeights',
    description:
      'Dynamically adjusts the weighting of hospital parameters based on real-time flagged situations.',
    inputSchema: z.object({
      flaggedSituation: z
        .string()
        .optional()
        .describe(
          'Real-time flagged situation at a hospital (e.g., overwhelmed)'
        ),
    }),
    outputSchema: z.object({
      equipmentWeight: z
        .number()
        .describe('Adjusted weight for equipment availability'),
      doctorAvailabilityWeight: z
        .number()
        .describe('Adjusted weight for doctor availability'),
      distanceWeight: z.number().describe('Adjusted weight for distance'),
    }),
  },
  async ({flaggedSituation}) => {
    let equipmentWeight = 0.4;
    let doctorAvailabilityWeight = 0.4;
    let distanceWeight = 0.2;

    if (flaggedSituation === 'overwhelmed') {
      // If a hospital is overwhelmed, distance becomes much more important.
      equipmentWeight = 0.2;
      doctorAvailabilityWeight = 0.2;
      distanceWeight = 0.6;
    }
    return { equipmentWeight, doctorAvailabilityWeight, distanceWeight };
  }
);


const rankHospitalsFlow = ai.defineFlow(
  {
    name: 'rankHospitalsFlow',
    inputSchema: RankHospitalsInputSchema,
    outputSchema: RankHospitalsOutputSchema,
    tools: [adjustWeightsTool],
  },
  async input => {
    const { hospitals, ambulanceLatitude, ambulanceLongitude, patientCondition } = input;
    
    const rankedHospitals: RankedHospital[] = [];

    for (const hospital of hospitals) {
      const distanceKm = calculateDistance(
        ambulanceLatitude,
        ambulanceLongitude,
        hospital.latitude,
        hospital.longitude
      );

      const weights = await adjustWeightsTool({
        flaggedSituation: hospital.flaggedSituation,
      });

      // Invert distance so that smaller distances get higher scores
      const distanceScore = 1 / (distanceKm + 0.1); 

      // Higher patient condition means equipment and doctors are more important.
      const conditionMultiplier = patientCondition === 'critical' ? 1.5 : (patientCondition === 'moderate' ? 1.2 : 1.0);

      const overallScore =
        (hospital.equipmentScore * weights.equipmentWeight * conditionMultiplier) +
        (hospital.doctorAvailabilityScore * weights.doctorAvailabilityWeight * conditionMultiplier) +
        (distanceScore * weights.distanceWeight);

      rankedHospitals.push({
        ...hospital,
        distanceKm,
        overallScore: parseFloat(overallScore.toFixed(2)),
      });
    }

    return rankedHospitals.sort((a, b) => b.overallScore - a.overallScore);
  }
);
