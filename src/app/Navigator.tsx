import { NavigationContainer } from '@react-navigation/native';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../features/products/HomeScreen';
import { FavoritesScreen } from '../features/favorites/FavoritesScreen';
import { DetailScreen } from '../features/products/DetailScreen';
import { FloatingTabBar } from './FloatingTabBar';
import { useReducedMotion } from '../shared/useReducedMotion';
import type { RootStack, Tabs } from './navigation';

const Stack = createNativeStackNavigator<RootStack>();
const Tab = createBottomTabNavigator<Tabs>();

function CatalogTabs() {
  const reduced = useReducedMotion();
  function renderBar(props: BottomTabBarProps) {
    return <FloatingTabBar {...props} reduced={reduced} />;
  }
  return (
    <Tab.Navigator
      tabBar={renderBar}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        transitionSpec: reduced
          ? { animation: 'timing', config: { duration: 0 } }
          : undefined,
      }}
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
