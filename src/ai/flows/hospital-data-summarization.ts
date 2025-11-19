'use server';
/**
 * @fileOverview Summarizes key information about each hospital from various data sources using GenAI.
 *
 * - summarizeHospitalData - A function that takes hospital data and returns a summary.
 * - SummarizeHospitalDataInput - The input type for the summarizeHospitalData function.
 * - SummarizeHospitalDataOutput - The return type for the summarizeHospitalData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeHospitalDataInputSchema = z.object({
  hospitalName: z.string().describe('The name of the hospital.'),
  hospitalData: z.string().describe('The available data about the hospital (e.g., reviews, news articles).'),
});
export type SummarizeHospitalDataInput = z.infer<typeof SummarizeHospitalDataInputSchema>;

const SummarizeHospitalDataOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the hospital data.'),
});
export type SummarizeHospitalDataOutput = z.infer<typeof SummarizeHospitalDataOutputSchema>;

export async function summarizeHospitalData(input: SummarizeHospitalDataInput): Promise<SummarizeHospitalDataOutput> {
  return summarizeHospitalDataFlow(input);
}

const summarizeHospitalDataPrompt = ai.definePrompt({
  name: 'summarizeHospitalDataPrompt',
  input: {schema: SummarizeHospitalDataInputSchema},
  output: {schema: SummarizeHospitalDataOutputSchema},
  prompt: `You are an expert in summarizing hospital data for ambulance drivers.

  Given the following information about {{hospitalName}}, create a concise summary that highlights key capabilities and current situations that would be relevant to ambulance drivers.

  Hospital Data: {{{hospitalData}}}`,
});

const summarizeHospitalDataFlow = ai.defineFlow(
  {
    name: 'summarizeHospitalDataFlow',
    inputSchema: SummarizeHospitalDataInputSchema,
    outputSchema: SummarizeHospitalDataOutputSchema,
  },
  async input => {
    const {output} = await summarizeHospitalDataPrompt(input);
    return output!;
  }
);
