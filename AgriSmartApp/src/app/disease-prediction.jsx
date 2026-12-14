import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import AppScreen from '../components/AppScreen';
import { Card, ErrorMessage, PrimaryButton } from '../components/ui';
import { colors, spacing } from '../constants/theme';
import { predictDisease } from '../services/api';

export default function DiseasePrediction() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickImage = async () => {
    setError('');

    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setError('Media library permission is required to choose a leaf image.');
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!pickerResult.canceled && pickerResult.assets?.[0]) {
      setImage(pickerResult.assets[0]);
      setResult(null);
    }
  };

  const submit = async () => {
    if (!image) {
      setError('Please select a leaf image first.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await predictDisease(image);
      setResult(response);
    } catch (requestError) {
      setError(
        requestError.message ||
          'Disease prediction service is currently unavailable.'
      );
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    setImage(null);
    setResult(null);
    setError('');
  };

  const disease =
    result?.disease ||
    result?.predicted_disease ||
    result?.prediction;

  return (
    <AppScreen
      title="Disease Prediction"
      subtitle="Analyze a crop leaf image"
    >
      <Card>
        <Text style={styles.cardTitle}>Upload leaf image</Text>
        <Text style={styles.cardText}>
          Choose a clear JPG or PNG image showing the leaf.
        </Text>

        {image ? (
          <View>
            <Image
              accessibilityLabel="Selected crop leaf"
              source={{ uri: image.uri }}
              style={styles.preview}
            />
            <View style={styles.buttonGap} />
            <PrimaryButton
              title="Choose Another Image"
              secondary
              onPress={pickImage}
            />
            <View style={styles.buttonGap} />
            <PrimaryButton title="Remove Image" secondary onPress={removeImage} />
          </View>
        ) : (
          <View style={styles.uploadArea}>
            <Text style={styles.uploadIcon}>📷</Text>
            <Text style={styles.uploadTitle}>Select a leaf image</Text>
            <Text style={styles.uploadText}>JPG or PNG</Text>
            <View style={styles.uploadButton}>
              <PrimaryButton title="Choose Image" onPress={pickImage} />
            </View>
          </View>
        )}

        <View style={styles.buttonGap} />
        <ErrorMessage message={error} />
        <PrimaryButton
          title="Predict Disease"
          disabled={!image}
          loading={loading}
          onPress={submit}
        />
      </Card>

      {disease ? (
        <Card style={styles.resultCard}>
          <Text style={styles.resultLabel}>PREDICTED DISEASE</Text>
          <Text style={styles.resultTitle}>{disease}</Text>
          {result.confidence != null ? (
            <Text style={styles.confidence}>
              Confidence: {Number(result.confidence).toFixed(2)}%
            </Text>
          ) : null}
          {result.symptoms ? (
            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Symptoms</Text>
              <Text style={styles.infoText}>{result.symptoms}</Text>
            </View>
          ) : null}
          {result.prevention ? (
            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Prevention</Text>
              <Text style={styles.infoText}>{result.prevention}</Text>
            </View>
          ) : null}
          {result.management ? (
            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Management</Text>
              <Text style={styles.infoText}>{result.management}</Text>
            </View>
          ) : null}
        </Card>
      ) : (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>🍃</Text>
          <Text style={styles.emptyTitle}>Disease result</Text>
          <Text style={styles.emptyText}>
            Select an image and tap Predict Disease.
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
  uploadArea: {
    alignItems: 'center',
    backgroundColor: '#F8FBF8',
    borderColor: colors.border,
    borderRadius: 16,
    borderStyle: 'dashed',
    borderWidth: 2,
    padding: spacing.lg,
  },
  uploadIcon: {
    fontSize: 38,
  },
  uploadTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginTop: spacing.sm,
  },
  uploadText: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
  uploadButton: {
    marginTop: spacing.lg,
    width: '100%',
  },
  preview: {
    borderRadius: 16,
    height: 280,
    width: '100%',
  },
  buttonGap: {
    height: spacing.sm,
  },
  resultCard: {
    marginTop: spacing.lg,
  },
  resultLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  resultTitle: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  confidence: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  infoSection: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    marginTop: spacing.lg,
    paddingTop: spacing.md,
  },
  infoTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  infoText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs,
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
