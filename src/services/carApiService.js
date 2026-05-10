const NHTSA_BASE = 'https://vpic.nhtsa.dot.gov/api/vehicles';

export async function fetchCarMakes() {
  const res = await fetch(`${NHTSA_BASE}/GetAllMakes?format=json`);
  const data = await res.json();
  return data.Results.map((m) => ({
    id: m.Make_ID,
    name: m.Make_Name,
  })).sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchModelsForMake(makeName) {
  const res = await fetch(
    `${NHTSA_BASE}/GetModelsForMake/${encodeURIComponent(makeName)}?format=json`,
  );
  const data = await res.json();
  return data.Results.map((m) => ({
    id: m.Model_ID,
    name: m.Model_Name,
  })).sort((a, b) => a.name.localeCompare(b.name));
}

export function generateCarImages(make, model, year) {
  const baseUrl = 'https://cdn.imagin.studio/getimage';
  const params = new URLSearchParams({
    customer: 'hrjavascript-mastery',
    make: make,
    modelFamily: model.toLowerCase().replace(/\s+/g, '-'),
    modelYear: year || new Date().getFullYear().toString(),
    paintId: 'pspc0035',
  });

  const angles = [1, 9, 13, 23, 29];
  return angles.map((angle) => `${baseUrl}?${params.toString()}&angle=${angle}`);
}

export function generateCarDescription(make, model, year) {
  return `${year || new Date().getFullYear()} ${make} ${model} — a well-maintained vehicle available for rent. Comfortable, reliable, and ready for your next trip.`;
}
