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

const adjustWeightsTool = ai.defineTool({
  name: 'adjustWeights',
  description: 'Dynamically adjusts the weighting of hospital parameters based on real-time flagged situations.',
  inputSchema: z.object({
    patientCondition: z
      .enum(['mild', 'moderate', 'critical'])
      .describe('The patient condition'),
    flaggedSituation: z
      .string()
      .optional()
      .describe('Real-time flagged situation at a hospital (e.g., overwhelmed)'),
    equipmentWeight: z.number().describe('Current weight for equipment availability'),
    doctorAvailabilityWeight: z
      .number()
      .describe('Current weight for doctor availability'),
    distanceWeight: z.number().describe('Current weight for distance'),
  }),
  outputSchema: z.object({
    equipmentWeight: z.number().describe('Adjusted weight for equipment availability'),
    doctorAvailabilityWeight: z
      .number()
      .describe('Adjusted weight for doctor availability'),
    distanceWeight: z.number().describe('Adjusted weight for distance'),
  }),
  async resolve(input) {
    // In a real application, this would call an external API or database
    // to get the adjusted weights based on the flagged situation.
    // For this example, we'll just return some dummy values.
    if (input.flaggedSituation === 'overwhelmed') {
      return {
        equipmentWeight: input.equipmentWeight * 0.7,
        doctorAvailabilityWeight: input.doctorAvailabilityWeight * 0.7,
        distanceWeight: input.distanceWeight * 1.3,
      };
    }
    return {
      equipmentWeight: input.equipmentWeight,
      doctorAvailabilityWeight: input.doctorAvailabilityWeight,
      distanceWeight: input.distanceWeight,
    };
  },
});

const rankHospitalsPrompt = ai.definePrompt({
  name: 'rankHospitalsPrompt',
  tools: [adjustWeightsTool],
  input: {schema: RankHospitalsInputSchema},
  output: {schema: RankHospitalsOutputSchema},
  prompt: `You are an expert in emergency medical services logistics.

You are provided with the patient's condition, the ambulance's location, and a list of hospitals with their equipment availability, doctor availability, distance, and any real-time flagged situations.

Based on these factors, rank the hospitals according to which one would be most suitable for the patient. Use the adjustWeights tool to weigh the scores and situations and determine the final hospital ranking. 

Patient Condition: {{{patientCondition}}}
Ambulance Latitude: {{{ambulanceLatitude}}}
Ambulance Longitude: {{{ambulanceLongitude}}}
Hospitals: {{#each hospitals}}{{{this}}}{{/each}}

Return a JSON array of hospitals, ranked by suitability, including the distance in KM and an overall score.
`,
});

const rankHospitalsFlow = ai.defineFlow(
  {
    name: 'rankHospitalsFlow',
    inputSchema: RankHospitalsInputSchema,
    outputSchema: RankHospitalsOutputSchema,
  },
  async input => {
    const equipmentWeight = 0.3;
    const doctorAvailabilityWeight = 0.3;
    const distanceWeight = 0.4;

    // Adjust weights based on flagged situations using the tool
    const adjustedWeights = await adjustWeightsTool({
      patientCondition: input.patientCondition,
      flaggedSituation: input.hospitals[0]?.flaggedSituation, // Assuming the first hospital's situation is representative
      equipmentWeight: equipmentWeight,
      doctorAvailabilityWeight: doctorAvailabilityWeight,
      distanceWeight: distanceWeight,
    });

    const rankedHospitals = input.hospitals
      .map(hospital => {
        // Calculate distance using Haversine formula (simplified for example)
        const distanceKm = calculateDistance(
          input.ambulanceLatitude,
          input.ambulanceLongitude,
          hospital.latitude,
          hospital.longitude
        );

        // Calculate overall score
        const overallScore = calculateOverallScore(
          hospital.equipmentScore,
          hospital.doctorAvailabilityScore,
          distanceKm,
          adjustedWeights.equipmentWeight,
          adjustedWeights.doctorAvailabilityWeight,
          adjustedWeights.distanceWeight
        );

        return {
          ...hospital,
          distanceKm,
          overallScore,
        };
      })
      .sort((a, b) => b.overallScore - a.overallScore);

    return rankedHospitals;
  }
);

// Haversine formula (simplified)
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = degreesToRadians(lat2 - lat1);
  const dLon = degreesToRadians(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(degreesToRadians(lat1)) * Math.cos(degreesToRadians(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance;
}

function degreesToRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

function calculateOverallScore(
  equipmentScore: number,
  doctorAvailabilityScore: number,
  distanceKm: number,
  equipmentWeight: number,
  doctorAvailabilityWeight: number,
  distanceWeight: number
): number {
  // Invert distance so that smaller distances get higher scores
  const distanceScore = 1 / (distanceKm + 0.1); // Adding 0.1 to avoid division by zero

  const overallScore = (
    equipmentScore * equipmentWeight +
    doctorAvailabilityScore * doctorAvailabilityWeight +
    distanceScore * distanceWeight
  );

  return overallScore;
}
