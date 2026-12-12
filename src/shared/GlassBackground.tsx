import { BlurView } from '@sbaiahmed1/react-native-blur';
import { StyleSheet, View, type ViewStyle } from 'react-native';

type Props = { amount: number; tint: string; style: ViewStyle };

export function GlassBackground({ amount, tint, style }: Props) {
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.clip, style]}
    >
      <BlurView
        blurType="light"
        blurAmount={amount}
        overlayColor={tint}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({ clip: { overflow: 'hidden' } });
