import type { ReactNode, Ref } from 'react';
import { FlatList, StyleSheet, View, type FlatListProps } from 'react-native';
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

type Props = Pick<
  FlatListProps<Product>,
  | 'data'
  | 'onScroll'
  | 'onRefresh'
  | 'refreshing'
  | 'onEndReached'
  | 'ListEmptyComponent'
  | 'ListFooterComponent'
> & {
  ref?: Ref<FlatList<Product>>;
  children: ReactNode;
};

function Separator() {
  return <View style={styles.separator} />;
}

export function ProductList({ children, ref, ...props }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStack>>();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <Sky />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
        {children}
        <FlatList
          {...props}
          ref={ref}
          keyExtractor={item => String(item.id)}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.content,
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
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.white },
  safe: { flex: 1, paddingHorizontal: space.gutter },
  content: { flexGrow: 1 },
  separator: { height: 1, backgroundColor: color.line, marginLeft: 92 },
});
