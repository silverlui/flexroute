import { Job, MOCK_CUSTOMERS, WeatherForecast } from '@/constants/MockData';

const GEMINI_API_KEY = 'AIzaSyAtebttOijJ0F3JyzD8mvDuCwmadubO6aQ';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

interface RescheduleRecommendation {
    jobId: string;
    reason: string;
    priority: 'high' | 'medium';
}

export interface RouteAnalysis {
    summary: string;
    rescheduleJobs: RescheduleRecommendation[];
    canProceed: boolean;
}

export async function analyzeRouteForReschedule(
    jobs: Job[],
    weather: WeatherForecast | null
): Promise<RouteAnalysis> {
    if (jobs.length === 0) {
        return {
            summary: "No jobs scheduled for today.",
            rescheduleJobs: [],
            canProceed: true
        };
    }

    // Build context about the jobs
    const jobDetails = jobs.map(job => {
        const customer = MOCK_CUSTOMERS.find(c => c.id === job.customerId);
        return {
            id: job.id,
            customer: customer?.name || 'Unknown',
            serviceType: customer?.serviceType || 'Unknown',
            time: job.time,
            status: job.status,
            weatherImpact: job.weatherImpact
        };
    }).filter(j => j.status === 'Scheduled'); // Only analyze scheduled jobs

    if (jobDetails.length === 0) {
        return {
            summary: "All jobs completed or in progress.",
            rescheduleJobs: [],
            canProceed: true
        };
    }

    const prompt = `You are a field service route optimizer. Analyze today's weather and jobs to identify which specific jobs should be rescheduled.

WEATHER CONDITIONS:
${weather ? `
- Condition: ${weather.condition}
- Temperature: ${weather.temp}°F
- Precipitation: ${weather.precipitationChance}%
` : 'Weather data unavailable'}

SCHEDULED JOBS:
${JSON.stringify(jobDetails, null, 2)}

RULES:
- Pool services should be rescheduled if precipitation > 60% or Storm conditions
- Lawn services should be rescheduled if precipitation > 70% or Storm/heavy Rain
- HVAC services can proceed in most conditions
- Only flag jobs with actual weather concerns

Return JSON with this exact structure:
{
  "summary": "Brief 1 sentence assessment of conditions",
  "rescheduleJobs": [
    {
      "jobId": "the exact job id from the list",
      "reason": "Brief reason why (e.g., '80% rain chance affects pool service')",
      "priority": "high or medium"
    }
  ],
  "canProceed": true/false if route is generally safe to proceed
}

Only include jobs that genuinely need rescheduling. Empty array if conditions are fine.`;

    try {
        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.3,
                    maxOutputTokens: 500,
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!text) {
            throw new Error('No response from Gemini');
        }

        // Parse JSON from response
        let jsonStr = text;
        if (text.includes('```json')) {
            jsonStr = text.split('```json')[1].split('```')[0].trim();
        } else if (text.includes('```')) {
            jsonStr = text.split('```')[1].split('```')[0].trim();
        }

        const parsed = JSON.parse(jsonStr);

        // Validate job IDs exist
        const validJobs = (parsed.rescheduleJobs || []).filter((rec: RescheduleRecommendation) =>
            jobs.some(j => j.id === rec.jobId)
        );

        return {
            summary: parsed.summary || 'Route analyzed.',
            rescheduleJobs: validJobs,
            canProceed: parsed.canProceed !== false
        };

    } catch (error) {
        console.error('Gemini API error:', error);

        // Fallback: basic weather analysis
        const hasRain = weather?.condition === 'Rain' || weather?.condition === 'Storm';
        const hasHighPrecip = (weather?.precipitationChance || 0) > 60;
        const isStorm = weather?.condition === 'Storm';

        const rescheduleJobs: RescheduleRecommendation[] = [];

        if (hasRain || hasHighPrecip) {
            jobs.forEach(job => {
                if (job.status !== 'Scheduled') return;

                const customer = MOCK_CUSTOMERS.find(c => c.id === job.customerId);
                if (!customer) return;

                if (customer.serviceType === 'Pool' && (hasHighPrecip || isStorm)) {
                    rescheduleJobs.push({
                        jobId: job.id,
                        reason: isStorm
                            ? 'Storm conditions unsafe for pool service'
                            : `${weather?.precipitationChance}% precipitation affects pool service`,
                        priority: isStorm ? 'high' : 'medium'
                    });
                } else if (customer.serviceType === 'Lawn' && (weather?.precipitationChance || 0) > 70) {
                    rescheduleJobs.push({
                        jobId: job.id,
                        reason: 'Heavy rain expected - lawn service not recommended',
                        priority: isStorm ? 'high' : 'medium'
                    });
                }
            });
        }

        return {
            summary: hasRain
                ? `${weather?.condition} conditions may affect ${rescheduleJobs.length} outdoor service${rescheduleJobs.length !== 1 ? 's' : ''}.`
                : 'Weather conditions are favorable for today\'s route.',
            rescheduleJobs,
            canProceed: !isStorm
        };
    }
}
