import { StyleSheet, Text, View } from 'react-native';

import AppScreen from '../components/AppScreen';
import { Card } from '../components/ui';
import { colors, spacing } from '../constants/theme';

const technologies = [
  'React Native',
  'Expo',
  'Python',
  'Flask',
  'Machine Learning',
  'Deep Learning',
];

export default function About() {
  return (
    <AppScreen title="About AgriSmart" subtitle="Technology for smarter agriculture">
      <Card>
        <Text style={styles.icon}>🌱</Text>
        <Text style={styles.title}>What is AgriSmart AI?</Text>
        <Text style={styles.text}>
          AgriSmart AI is an intelligent agricultural system designed to help
          farmers choose suitable crops and identify possible crop diseases.
        </Text>
        <Text style={styles.text}>
          The system uses environmental and soil data for crop recommendation,
          and leaf images for disease prediction.
        </Text>
      </Card>

      <Card style={styles.cardGap}>
        <Text style={styles.icon}>🤖</Text>
        <Text style={styles.title}>Generative AI</Text>
        <Text style={styles.text}>
          Generative AI supports the creation of synthetic crop-disease images
          for underrepresented classes, helping improve dataset balance and
          model robustness.
        </Text>
      </Card>

      <Card style={styles.cardGap}>
        <Text style={styles.title}>Technology stack</Text>
        <View style={styles.technologyGrid}>
          {technologies.map((technology) => (
            <View key={technology} style={styles.technology}>
              <Text style={styles.technologyText}>{technology}</Text>
            </View>
          ))}
        </View>
      </Card>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  icon: {
    fontSize: 34,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: spacing.sm,
  },
  text: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.md,
  },
  cardGap: {
    marginTop: spacing.lg,
  },
  technologyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  technology: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  technologyText: {
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
});
