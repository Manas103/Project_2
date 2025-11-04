const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:5001';

export async function callPythonApi(endpoint: string, method: string = 'GET', body?: any): Promise<any> {
  const url = `${PYTHON_API_URL}${endpoint}`;
  
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (body && method !== 'GET') {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error: any) {
    console.error(`Python API error (${endpoint}):`, error);
    throw error;
  }
}

export async function initializePythonService(cities: any[]): Promise<void> {
  try {
    await callPythonApi('/api/initialize', 'POST', { cities });
  } catch (error) {
    console.error('Failed to initialize Python service:', error);
    throw error;
  }
}

