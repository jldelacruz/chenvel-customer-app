import { ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text, TouchableRipple } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, palette } from '../theme';

type Props = {
  firstName?: string;
  onOpenOrders: () => void;
  onOpenPickups: () => void;
};

type CardProps = {
  title: string;
  description: string;
  icon: string;
  onPress: () => void;
};

function HomeCard({ title, description, icon, onPress }: CardProps) {
  return (
    <View style={styles.cardShadow}>
      <TouchableRipple
        onPress={onPress}
        borderless
        style={styles.card}
        rippleColor="rgba(26, 86, 219, 0.12)"
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        <View style={styles.cardContent}>
          <View style={styles.cardIcon}>
            <Icon source={icon} size={28} color={palette.primary} />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardDescription}>{description}</Text>
          </View>
          <Icon source="chevron-right" size={24} color={palette.muted} />
        </View>
      </TouchableRipple>
    </View>
  );
}

export default function HomeScreen({ firstName, onOpenOrders, onOpenPickups }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <View style={styles.inner}>
        <Text style={styles.greeting}>{firstName ? `Hello, ${firstName}` : 'Hello'}</Text>
        <Text style={styles.subtitle}>What would you like to do today?</Text>

        <HomeCard
          title="Orders"
          description="View and track your orders"
          icon="package-variant-closed"
          onPress={onOpenOrders}
        />
        <HomeCard
          title="Pickups"
          description="Schedule and manage pickups"
          icon="truck-outline"
          onPress={onOpenPickups}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 480,
  },
  greeting: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.5,
    color: palette.ink,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 22,
    color: palette.muted,
    marginTop: 8,
    marginBottom: 28,
  },
  cardShadow: {
    borderRadius: 20,
    marginBottom: 16,
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.06)',
  },
  card: {
    borderRadius: 20,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: palette.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    lineHeight: 24,
    color: palette.ink,
  },
  cardDescription: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: palette.muted,
    marginTop: 2,
  },
});
