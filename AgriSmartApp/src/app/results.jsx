import { StyleSheet, Text, View } from 'react-native';

import AppScreen from '../components/AppScreen';
import { Card } from '../components/ui';
import { colors, spacing } from '../constants/theme';

const modelData = [
  { model: 'Random Forest', accuracy: 99.55 },
  { model: 'SVM', accuracy: 98.41 },
  { model: 'XGBoost', accuracy: 98.41 },
  { model: 'Decision Tree', accuracy: 97.95 },
  { model: 'KNN', accuracy: 97.73 },
];

export default function Results() {
  return (
    <AppScreen
      title="Model Results"
      subtitle="Crop recommendation performance"
    >
      <Card style={styles.heroCard}>
        <Text style={styles.heroLabel}>BEST MODEL</Text>
        <Text style={styles.heroTitle}>Random Forest</Text>
        <Text style={styles.heroAccuracy}>99.55%</Text>
        <Text style={styles.heroText}>
          Highest accuracy among the five evaluated crop recommendation
          models.
        </Text>
      </Card>

      <View style={styles.summaryRow}>
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryValue}>5</Text>
          <Text style={styles.summaryLabel}>Models tested</Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryValue}>99.55%</Text>
          <Text style={styles.summaryLabel}>Best accuracy</Text>
        </Card>
      </View>

      <Card style={styles.resultsCard}>
        <Text style={styles.sectionTitle}>Model accuracy</Text>
        <Text style={styles.sectionText}>
          Comparison of the evaluated machine learning algorithms.
        </Text>

        {modelData.map((item, index) => (
          <View key={item.model} style={styles.modelRow}>
            <View style={styles.modelHeader}>
              <View style={styles.modelNameWrap}>
                <View style={styles.rank}>
                  <Text style={styles.rankText}>{index + 1}</Text>
                </View>
                <Text style={styles.modelName}>{item.model}</Text>
              </View>
              <Text style={styles.modelAccuracy}>{item.accuracy}%</Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${(item.accuracy - 95) * 20}%` },
                ]}
              />
            </View>
          </View>
        ))}
      </Card>

      <Card style={styles.noteCard}>
        <Text style={styles.noteIcon}>ℹ️</Text>
        <View style={styles.noteTextWrap}>
          <Text style={styles.noteTitle}>About these results</Text>
          <Text style={styles.noteText}>
            These results are based on evaluation using the crop
            recommendation dataset. Random Forest was selected as the final
            model.
          </Text>
        </View>
      </Card>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  heroLabel: {
    color: '#D9F1DA',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
    marginTop: spacing.sm,
  },
  heroAccuracy: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '900',
    marginTop: spacing.sm,
  },
  heroText: {
    color: '#E7F2E8',
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  summaryCard: {
    flex: 1,
  },
  summaryValue: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '900',
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  resultsCard: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  sectionText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
  },
  modelRow: {
    marginBottom: spacing.lg,
  },
  modelHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modelNameWrap: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  rank: {
    alignItems: 'center',
    backgroundColor: colors.secondary,
    borderRadius: 14,
    height: 28,
    justifyContent: 'center',
    marginRight: spacing.sm,
    width: 28,
  },
  rankText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  modelName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  modelAccuracy: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: '800',
  },
  track: {
    backgroundColor: '#E8EEE8',
    borderRadius: 5,
    height: 10,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  fill: {
    backgroundColor: colors.primary,
    borderRadius: 5,
    height: '100%',
  },
  noteCard: {
    flexDirection: 'row',
    marginTop: spacing.lg,
  },
  noteIcon: {
    fontSize: 22,
    marginRight: spacing.sm,
  },
  noteTextWrap: {
    flex: 1,
  },
  noteTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  noteText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
});
