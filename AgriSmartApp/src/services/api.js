import Constants from 'expo-constants';
import { Platform } from 'react-native';

function getHostFromUri(uri) {
  if (!uri) {
    return null;
  }

  const withoutScheme = uri.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
  return withoutScheme.split('/')[0].split(':')[0];
}

function getApiBaseUrl() {
  const configuredUrl =
    process.env.EXPO_PUBLIC_API_URL ||
    Constants.expoConfig?.extra?.apiUrl;

  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `http://${window.location.hostname}:5000`;
  }

  const expoHost =
    getHostFromUri(Constants.expoConfig?.hostUri) ||
    getHostFromUri(Constants.linkingUri);

  return expoHost
    ? `http://${expoHost}:5000`
    : 'http://127.0.0.1:5000';
}

export const API_BASE_URL = getApiBaseUrl();

async function parseResponse(response) {
  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error('The server returned an invalid response.');
  }

  if (!response.ok) {
    throw new Error(result.error || 'The request failed.');
  }

  return result;
}

async function request(path, options) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new Error(
      `Cannot reach the AgriSmart backend at ${API_BASE_URL}. ` +
        'Start it with "npm run backend" and make sure your phone and computer are on the same Wi-Fi network.'
    );
  }

  return parseResponse(response);
}

export async function recommendCrop(data) {
  return request('/api/crop-recommend', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
}

export async function predictDisease(asset) {
  // Native: send the image as base64 JSON (same transport as crop
  // recommendation, which is reliable on phones).
  if (Platform.OS !== 'web' && asset.base64) {
    return request('/api/disease-predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ image_base64: asset.base64 }),
    });
  }

  const formData = new FormData();
  const fileName = asset.fileName || `leaf-${Date.now()}.jpg`;
  const mimeType = asset.mimeType || 'image/jpeg';

  if (Platform.OS === 'web') {
    const blob = await fetch(asset.uri).then((response) => response.blob());
    formData.append('image', blob, fileName);
  } else {
    formData.append('image', {
      uri: asset.uri,
      name: fileName,
      type: mimeType,
    });
  }

  return request('/api/disease-predict', {
    method: 'POST',
    body: formData,
  });
}
