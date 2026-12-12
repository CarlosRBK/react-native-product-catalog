import type { ReactNode, Ref } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
  useWindowDimensions,
  type FlatListProps,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import type { RootStack } from '../../app/navigation';
import { color, space } from '../../shared/theme';
import { Sky } from '../../shared/Visuals';
import { ProductRow } from './ProductView';
import type { Product } from './types';
import { rowLayout } from './rowLayout';

type Props = Pick<
  FlatListProps<Product>,
  | 'data'
  | 'onScroll'
  | 'onRefresh'
  | 'refreshing'
  | 'onEndReached'
  | 'ListEmptyComponent'
  | 'ListFooterComponent'
  | 'progressViewOffset'
> & {
  ref?: Ref<FlatList<Product>>;
  children: ReactNode;
  headerSpace?: number;
};

function Separator() {
  const { separator } = rowLayout(useWindowDimensions().width);
  return <View style={[styles.separator, separator]} />;
}

export function ProductList({
  children,
  ref,
  headerSpace = 0,
  ...props
}: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStack>>();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <Sky />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        <View style={styles.viewport}>
          {!headerSpace && children}
          <FlatList
            {...props}
            ref={ref}
            keyExtractor={item => String(item.id)}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            contentContainerStyle={[
              styles.content,
              { paddingTop: headerSpace },
              { paddingBottom: space.navClearance + bottom },
            ]}
            renderItem={({ item }) => (
              <ProductRow
                product={item}
                onOpen={() => navigation.navigate('Detail', { product: item })}
              />
            )}
            ItemSeparatorComponent={Separator}
            onEndReachedThreshold={0.35}
          />
          {headerSpace > 0 && children}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.white },
  safe: { flex: 1, paddingHorizontal: space.gutter },
  viewport: { flex: 1 },
  content: { flexGrow: 1 },
  separator: { height: 1, backgroundColor: color.line },
});
