import { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  HomeScreen,
  FavoritesScreen,
} from '../features/products/CatalogScreen';
import { DetailScreen } from '../features/products/DetailScreen';
import { color, type } from '../shared/theme';
import { Icon } from '../shared/Visuals';
import type { RootStack, Tabs } from './navigation';

const Stack = createNativeStackNavigator<RootStack>();
const Tab = createBottomTabNavigator<Tabs>();
function FloatingBar({ state, navigation, insets }: BottomTabBarProps) {
  const { width, fontScale } = useWindowDimensions();
  const barWidth = Math.min(296 * Math.max(1, fontScale), width - 32);
  const segment = (barWidth - 10) / 2;
  const progress = useRef(new Animated.Value(state.index)).current;
  useEffect(() => {
    const animation = Animated.spring(progress, {
      toValue: state.index,
      overshootClamping: true,
      speed: 22,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, state.index]);
  return (
    <>
      <View
        pointerEvents="none"
        style={[styles.fade, { height: insets.bottom + 104 }]}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="fade" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0" stopColor={color.white} stopOpacity={0} />
              <Stop offset="0.7" stopColor={color.white} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#fade)" />
        </Svg>
      </View>
      <View
        style={[styles.bar, { bottom: insets.bottom + 13, width: barWidth }]}
      >
        <Animated.View
          style={[
            styles.indicator,
            {
              width: segment,
              transform: [{ translateX: Animated.multiply(progress, segment) }],
            },
          ]}
        />
        {state.routes.map((route, index) => {
          const selected = index === state.index;
          const home = route.name === 'Products';
          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!selected && !event.defaultPrevented)
              navigation.navigate(route.name);
          };
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={onPress}
              style={styles.tab}
            >
              <Icon
                name={home ? 'grid' : 'heart'}
                tint={selected ? color.white : color.muted}
                fill={selected ? color.white : 'none'}
              />
              <Text
                style={[type.label, styles.label, selected && styles.active]}
              >
                {home ? 'Productos' : 'Favoritos'}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}
function renderBar(props: BottomTabBarProps) {
  return <FloatingBar {...props} />;
}
function CatalogTabs() {
  return (
    <Tab.Navigator
      tabBar={renderBar}
      screenOptions={{ headerShown: false, animation: 'fade' }}
    >
      <Tab.Screen name="Products" component={HomeScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
    </Tab.Navigator>
  );
}
export function Navigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Catalog" component={CatalogTabs} />
        <Stack.Screen name="Detail" component={DetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
const styles = StyleSheet.create({
  fade: { position: 'absolute', bottom: 0, width: '100%' },
  bar: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: '#FFFFFFF5',
    padding: 5,
    borderRadius: 60,
    elevation: 8,
    boxShadow: '0 5px 16px #132B5626',
  },
  indicator: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: 5,
    borderRadius: 50,
    backgroundColor: color.blue,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    flexDirection: 'row',
  },
  label: { flexShrink: 1 },
  active: { color: color.white },
});
