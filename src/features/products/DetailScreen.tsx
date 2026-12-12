import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { RootStack } from '../../app/navigation';
import { color, type } from '../../shared/theme';
import { Icon, Sky } from '../../shared/Visuals';
import { FavoriteButton, Price, ProductImage } from './ProductView';

export function DetailScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStack, 'Detail'>) {
  // Keep the detail open even when the last favorite is removed.
  const { product } = route.params;
  return (
    <View style={styles.root}>
      <Sky detail />
      <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
        <Pressable
          accessibilityLabel="Volver"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <Icon name="back" tint={color.heading} />
        </Pressable>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <ProductImage uri={product.images[0] || product.thumbnail} />
          </View>
          <View style={styles.sheet}>
            <Text style={[type.heading, styles.name]}>{product.title}</Text>
            <Price value={product.price} large />
            <Text style={[type.title, styles.heading]}>Descripción</Text>
            <Text style={type.body}>{product.description}</Text>
          </View>
        </ScrollView>
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <FavoriteButton product={product} detail />
        </SafeAreaView>
      </SafeAreaView>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1 },
  back: {
    marginLeft: 20,
    marginVertical: 6,
    width: 48,
    height: 48,
    backgroundColor: '#FFFFFFCC',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 275,
    zIndex: 1,
    marginBottom: -58,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    padding: 22,
    paddingTop: 70,
    backgroundColor: color.white,
    gap: 8,
  },
  name: { fontSize: 26 },
  heading: {
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: color.line,
  },
  footer: {
    backgroundColor: color.white,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
});
