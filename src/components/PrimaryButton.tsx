import { StyleSheet, View } from 'react-native';
import { Button, Icon } from 'react-native-paper';

import { fonts } from '../theme';

const ICON_SIZE = 22;

type Props = {
  label: string;
  icon?: string;
  /** Which side of the label the icon sits on. */
  iconPosition?: 'left' | 'right';
  /** Shows a spinner in place of the icon and ignores presses. */
  loading?: boolean;
  onPress: () => void;
};

// The large, rounded call-to-action used at the bottom of each screen.
export default function PrimaryButton({
  label,
  icon,
  iconPosition = 'left',
  loading = false,
  onPress,
}: Props) {
  return (
    <View style={styles.shadow}>
      <Button
        mode="contained"
        // Paper sizes a named icon to match the label text, so the icon is
        // rendered by hand to make it larger.
        icon={
          icon
            ? ({ color }) => <Icon source={icon} size={ICON_SIZE} color={color} />
            : undefined
        }
        loading={loading}
        onPress={loading ? undefined : onPress}
        accessibilityState={{ busy: loading }}
        style={styles.button}
        contentStyle={[styles.content, iconPosition === 'right' && styles.contentReversed]}
        labelStyle={styles.label}
      >
        {label}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    width: '100%',
    borderRadius: 16,
    boxShadow: '0 10px 24px rgba(26, 86, 219, 0.28)',
  },
  button: {
    borderRadius: 16,
  },
  content: {
    height: 56,
  },
  contentReversed: {
    flexDirection: 'row-reverse',
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    letterSpacing: 0.2,
  },
});
