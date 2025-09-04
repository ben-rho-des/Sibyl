'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import SwaggerUI to avoid SSR issues
const SwaggerUI = dynamic(() => import('swagger-ui-react'), {
  ssr: false,
  loading: () => <div className="p-8">Loading API documentation...</div>,
});

export default function ApiDocPage() {
  const [swaggerSpec, setSwaggerSpec] = useState(null);

  useEffect(() => {
    // Fetch the OpenAPI spec from our API
    fetch('/api/openapi.json')
      .then((res) => res.json())
      .then((spec) => setSwaggerSpec(spec))
      .catch((err) => console.error('Failed to load API spec:', err));
  }, []);

  if (!swaggerSpec) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">API Documentation</h1>
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
            <p>Loading API documentation...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Sibyl API Documentation
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Complete API reference for Sibyl's spiritual guide services
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <SwaggerUI 
            spec={swaggerSpec} 
            docExpansion="list"
            defaultModelsExpandDepth={2}
            defaultModelExpandDepth={2}
          />
        </div>
      </div>
    </div>
  );
}
