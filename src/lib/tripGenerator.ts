import { generateTripPlan } from '../data/tripGenerator';
import { GeneratedTrip, PlannerCity, PlannerConfig } from '../types/planner';

export { generateTripPlan };

export interface GenerateTripRequestOptions {
  fromCity: PlannerCity;
  toCity: PlannerCity;
  userId?: string;
}

export interface GenerateTripResult {
  ok: true;
  trip: GeneratedTrip;
  source: 'server' | 'client-fallback';
}

export interface GenerateTripRateLimitResult {
  ok: false;
  rateLimited: true;
  error: string;
}

/**
 * Attempts POST /api/trip/generate when server.ts is running.
 * Automatically falls back to the dynamic client-side trip generator when
 * deployed statically (e.g. Vercel returning 404/405/HTML or network errors)
 * so trip generation always succeeds without showing server error messages.
 */
export async function requestOrGenerateTrip(
  config: PlannerConfig,
  options: GenerateTripRequestOptions
): Promise<GenerateTripResult | GenerateTripRateLimitResult> {
  let source: 'server' | 'client-fallback' = 'client-fallback';

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (options.userId) {
      headers['x-user-id'] = options.userId;
    }

    const response = await fetch('/api/trip/generate', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        scope: config.scope,
        direction: config.direction,
        fromCityId: config.fromCityId,
        toCityId: config.toCityId,
        startDate: config.startDate,
        durationDays: config.durationDays,
        travelers: config.travelers,
        budgetLevel: config.budgetLevel,
        activities: config.activities,
      }),
    });

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const isJson = contentType.includes('application/json');

    // Respect real server-side rate limiting (HTTP 429 JSON from server.ts)
    if (response.status === 429 && isJson) {
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      return {
        ok: false,
        rateLimited: true,
        error:
          payload.error ||
          'Too many requests. Please wait a minute and try again.',
      };
    }

    if (response.ok && isJson) {
      source = 'server';
    }
    // Any 404, 405 (static host rejecting POST), 5xx, or non-JSON SPA rewrite
    // silently falls through to the client-side dynamic generator below.
  } catch {
    // Offline or static hosting with no backend — fall back seamlessly.
  }

  // Brief pacing so the transition feels calm and intentional
  await new Promise((resolve) => window.setTimeout(resolve, 650));

  const trip = generateTripPlan(config, {
    fromCity: options.fromCity,
    toCity: options.toCity,
  });

  return { ok: true, trip, source };
}
