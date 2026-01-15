import { Solution } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function fetchSolution(diskCount: number): Promise<Solution> {
  const response = await fetch(`${API_URL}/solve?disks=${diskCount}`);

  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }

  return response.json();
}
