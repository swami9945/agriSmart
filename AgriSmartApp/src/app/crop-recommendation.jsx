import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AppScreen from '../components/AppScreen';
import { Card, ErrorMessage, Field, PrimaryButton } from '../components/ui';
import { colors, spacing } from '../constants/theme';
import { recommendCrop } from '../services/api';

const initialForm = {
  N: '',
  P: '',
  K: '',
  temperature: '',
  humidity: '',
  ph: '',
};

const fields = [
  { key: 'N', label: 'Nitrogen', unit: 'N', placeholder: 'Example: 90' },
  { key: 'P', label: 'Phosphorus', unit: 'P', placeholder: 'Example: 42' },
  { key: 'K', label: 'Potassium', unit: 'K', placeholder: 'Example: 43' },
  {
    key: 'temperature',
    label: 'Temperature',
    unit: '°C',
    placeholder: 'Example: 25',
  },
  {
    key: 'humidity',
    label: 'Humidity',
    unit: '%',
    placeholder: 'Example: 80',
  },
  { key: 'ph', label: 'pH', placeholder: 'Example: 6.5' },
];

export default function CropRecommendation() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const reset = () => {
    setForm(initialForm);
    setResult(null);
    setError('');
  };

  const submit = async () => {
    setError('');
    setResult(null);

    if (Object.values(form).some((value) => value.trim() === '')) {
      setError('Please fill in all fields.');
      return;
    }

    const values = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, Number(value)])
    );

    if (Object.values(values).some((value) => !Number.isFinite(value))) {
      setError('Please enter valid numbers.');
      return;
    }

    setLoading(true);

    try {
      const response = await recommendCrop(values);
      setResult(response);
    } catch (requestError) {
      setError(
        requestError.message ||
          'Crop recommendation service is currently unavailable.'
      );
    } finally {
      setLoading(false);
    }
  };

  const crop =
    result?.recommended_crop || result?.crop || result?.prediction;

  return (
    <AppScreen
      title="Crop Recommendation"
      subtitle="Find the right crop for your field"
    >
      <Card>
        <Text style={styles.cardTitle}>Environmental conditions</Text>
        <Text style={styles.cardText}>
          Enter the soil and weather values from your field.
        </Text>

        {fields.map((field) => (
          <Field
            key={field.key}
            label={field.label}
            unit={field.unit}
            value={form[field.key]}
            onChangeText={(value) => updateField(field.key, value)}
            placeholder={field.placeholder}
          />
        ))}

        <ErrorMessage message={error} />

        <PrimaryButton
          title="Get Recommendation"
          loading={loading}
          onPress={submit}
        />
        <View style={styles.buttonGap} />
        <PrimaryButton title="Reset" secondary onPress={reset} />
      </Card>

      {crop ? (
        <Card style={styles.resultCard}>
          <Text style={styles.resultIcon}>🌱</Text>
          <Text style={styles.resultLabel}>RECOMMENDED CROP</Text>
          <Text style={styles.resultTitle}>{crop}</Text>
          <Text style={styles.resultText}>
            Based on the environmental and soil conditions you provided.
          </Text>
        </Card>
      ) : (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🌾</Text>
          <Text style={styles.emptyTitle}>Your result will appear here</Text>
          <Text style={styles.emptyText}>
            Complete the form and tap Get Recommendation.
          </Text>
        </Card>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  cardTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  cardText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
  },
  buttonGap: {
    height: spacing.sm,
  },
  resultCard: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  resultIcon: {
    fontSize: 42,
  },
  resultLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: spacing.md,
  },
  resultTitle: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    marginTop: spacing.xs,
    textTransform: 'capitalize',
  },
  resultText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  emptyIcon: {
    fontSize: 38,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    marginTop: spacing.sm,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
