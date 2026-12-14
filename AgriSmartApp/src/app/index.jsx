import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import AppScreen from '../components/AppScreen';
import { Card, PrimaryButton } from '../components/ui';
import { colors, spacing } from '../constants/theme';

const features = [
  {
    icon: '🌾',
    title: 'Crop Recommendation',
    description: 'Use soil and weather values to find a suitable crop.',
    route: '/crop-recommendation',
  },
  {
    icon: '🍃',
    title: 'Disease Prediction',
    description: 'Upload a leaf image for AI-based disease detection.',
    route: '/disease-prediction',
  },
  {
    icon: '📊',
    title: 'Model Results',
    description: 'Review crop recommendation model performance.',
    route: '/results',
  },
  {
    icon: '🤖',
    title: 'About AgriSmart',
    description: 'Learn about the technology behind this app.',
    route: '/about',
  },
];

export default function Home() {
  const router = useRouter();

  return (
    <AppScreen
      title="AgriSmart AI"
      subtitle="Smart agriculture in your pocket"
      showBack={false}
    >
      <View style={styles.hero}>
        <Text style={styles.badge}>AI-POWERED AGRICULTURE</Text>
        <Text style={styles.heroTitle}>Smarter farming starts here.</Text>
        <Text style={styles.heroText}>
          Get crop recommendations and identify plant diseases using
          intelligent machine learning models.
        </Text>
        <View style={styles.heroActions}>
          <PrimaryButton
            title="Recommend a Crop"
            onPress={() => router.push('/crop-recommendation')}
          />
          <View style={styles.actionGap} />
          <PrimaryButton
            title="Detect a Disease"
            secondary
            onPress={() => router.push('/disease-prediction')}
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Everything you need</Text>
      <Text style={styles.sectionText}>
        Explore the tools and insights available in AgriSmart AI.
      </Text>

      {features.map((feature) => (
        <Pressable
          key={feature.route}
          accessibilityRole="button"
          onPress={() => router.push(feature.route)}
          style={({ pressed }) => [
            styles.featurePressable,
            pressed && styles.featurePressed,
          ]}
        >
          <Card style={styles.featureCard}>
            <Text style={styles.featureIcon}>{feature.icon}</Text>
            <View style={styles.featureTextWrap}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>
                {feature.description}
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Card>
        </Pressable>
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primaryDark,
    borderRadius: 24,
    marginBottom: spacing.xl,
    padding: spacing.lg,
  },
  badge: {
    color: '#D9F1DA',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: spacing.md,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: '800',
    lineHeight: 38,
  },
  heroText: {
    color: '#E7F2E8',
    fontSize: 15,
    lineHeight: 23,
    marginTop: spacing.md,
  },
  heroActions: {
    marginTop: spacing.lg,
  },
  actionGap: {
    height: spacing.sm,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 23,
    fontWeight: '800',
  },
  sectionText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
  },
  featurePressable: {
    marginBottom: spacing.md,
  },
  featurePressed: {
    opacity: 0.74,
  },
  featureCard: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  featureIcon: {
    fontSize: 30,
    marginRight: spacing.md,
  },
  featureTextWrap: {
    flex: 1,
  },
  featureTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  featureDescription: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  arrow: {
    color: colors.primary,
    fontSize: 30,
    marginLeft: spacing.sm,
  },
});
