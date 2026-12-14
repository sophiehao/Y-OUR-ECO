/**
 * Places the new-log form suggests for "Location", with where each sits on the
 * form's map image (assets/ui/map.png) as fractions of its width and height.
 * Worked out from each city's latitude and longitude with a map projection
 * fitted to that image, so they're close, not survey-exact.
 */
export interface Place {
  name: string;
  x: number;
  y: number;
}

export const PLACES: Place[] = [
  { name: 'Albuquerque, NM', x: 0.3228, y: 0.619 },
  { name: 'Ann Arbor, MI', x: 0.7137, y: 0.3412 },
  { name: 'Asheville, NC', x: 0.7559, y: 0.5936 },
  { name: 'Atlanta, GA', x: 0.7297, y: 0.671 },
  { name: 'Austin, TX', x: 0.4824, y: 0.8242 },
  { name: 'Baltimore, MD', x: 0.8397, y: 0.4576 },
  { name: 'Boise, ID', x: 0.1953, y: 0.2545 },
  { name: 'Boston, MA', x: 0.922, y: 0.2654 },
  { name: 'Burlington, VT', x: 0.8732, y: 0.2025 },
  { name: 'Charlotte, NC', x: 0.7867, y: 0.6 },
  { name: 'Chicago, IL', x: 0.6521, y: 0.3681 },
  { name: 'Cleveland, OH', x: 0.7491, y: 0.3616 },
  { name: 'Columbus, OH', x: 0.7332, y: 0.425 },
  { name: 'Dallas, TX', x: 0.502, y: 0.7284 },
  { name: 'Denver, CO', x: 0.361, y: 0.4458 },
  { name: 'Detroit, MI', x: 0.7246, y: 0.3367 },
  { name: 'Eugene, OR', x: 0.0887, y: 0.1964 },
  { name: 'Fargo, ND', x: 0.4998, y: 0.1778 },
  { name: 'Houston, TX', x: 0.5276, y: 0.8443 },
  { name: 'Kansas City, MO', x: 0.5404, y: 0.484 },
  { name: 'Las Vegas, NV', x: 0.1941, y: 0.5392 },
  { name: 'Los Angeles, CA', x: 0.1425, y: 0.5993 },
  { name: 'Madison, WI', x: 0.6207, y: 0.3249 },
  { name: 'Miami, FL', x: 0.8414, y: 0.9476 },
  { name: 'Minneapolis, MN', x: 0.5557, y: 0.252 },
  { name: 'Missoula, MT', x: 0.2405, y: 0.1451 },
  { name: 'Nashville, TN', x: 0.6805, y: 0.5866 },
  { name: 'New Orleans, LA', x: 0.6325, y: 0.8313 },
  { name: 'New York, NY', x: 0.8831, y: 0.3292 },
  { name: 'Oklahoma City, OK', x: 0.4897, y: 0.6242 },
  { name: 'Omaha, NE', x: 0.5163, y: 0.3995 },
  { name: 'Philadelphia, PA', x: 0.8624, y: 0.4096 },
  { name: 'Phoenix, AZ', x: 0.2345, y: 0.659 },
  { name: 'Pittsburgh, PA', x: 0.7806, y: 0.3923 },
  { name: 'Portland, ME', x: 0.9249, y: 0.2119 },
  { name: 'Portland, OR', x: 0.1019, y: 0.1466 },
  { name: 'Raleigh, NC', x: 0.8216, y: 0.567 },
  { name: 'Rapid City, SD', x: 0.399, y: 0.2827 },
  { name: 'Sacramento, CA', x: 0.0954, y: 0.4061 },
  { name: 'Salt Lake City, UT', x: 0.251, y: 0.3815 },
  { name: 'San Diego, CA', x: 0.1571, y: 0.6569 },
  { name: 'San Francisco, CA', x: 0.0771, y: 0.4286 },
  { name: 'Seattle, WA', x: 0.118, y: 0.0734 },
  { name: 'St. Louis, MO', x: 0.6159, y: 0.4987 },
  { name: 'Tampa, FL', x: 0.7879, y: 0.8786 },
  { name: 'Tucson, AZ', x: 0.2496, y: 0.7113 },
  { name: 'Washington, DC', x: 0.8346, y: 0.4695 },
];

/** The known place with this name (ignoring case and extra spaces), if any. */
export function findPlace(name: string): Place | undefined {
  const key = name.trim().toLowerCase();
  return PLACES.find((p) => p.name.toLowerCase() === key);
}
