export interface CountryOption {
  code: string;
  name: string;
}

export const COUNTRY_OPTIONS: CountryOption[] = [
  { code: 'BD', name: 'Bangladesh' },
  { code: 'IN', name: 'India' },
  { code: 'US', name: 'United States' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'JP', name: 'Japan' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'FR', name: 'France' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'SG', name: 'Singapore' },
  { code: 'MY', name: 'Malaysia' },
  { code: 'ID', name: 'Indonesia' },
  { code: 'TH', name: 'Thailand' },
  { code: 'KR', name: 'South Korea' },
  { code: 'AU', name: 'Australia' },
  { code: 'NZ', name: 'New Zealand' },
  { code: 'CA', name: 'Canada' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'PK', name: 'Pakistan' },
  { code: 'NP', name: 'Nepal' },
  { code: 'LK', name: 'Sri Lanka' },
  { code: 'TR', name: 'Turkey' },
  { code: 'BR', name: 'Brazil' },
  { code: 'MX', name: 'Mexico' },
];

export interface DetectedCountry {
  name: string;
  code: string;
  autoDetected: boolean;
}

export async function detectUserCountry(): Promise<DetectedCountry> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3800);

  try {
    const response = await fetch('https://ipwho.is/', {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error('Geo lookup unavailable');
    }
    const data = (await response.json()) as {
      success?: boolean;
      country?: string;
      country_code?: string;
    };

    if (data && data.success !== false && data.country) {
      return {
        name: data.country,
        code: data.country_code || '',
        autoDetected: true,
      };
    }
    throw new Error('Invalid geo response');
  } catch {
    return {
      name: 'Bangladesh',
      code: 'BD',
      autoDetected: false,
    };
  } finally {
    window.clearTimeout(timer);
  }
}
