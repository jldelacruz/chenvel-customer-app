import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { fonts, palette } from '../theme';

type Props = {
  icon: string;
  message: string;
};

// Shown in place of a list that has nothing in it yet.
export default function EmptyState({ icon, message }: Props) {
  return (
    <View style={styles.container}>
      <Icon source={icon} size={40} color={palette.border} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 12,
  },
  message: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: palette.muted,
    textAlign: 'center',
  },
});
