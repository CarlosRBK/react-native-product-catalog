/* eslint-env jest */
jest.mock('@sbaiahmed1/react-native-blur', () => ({
  BlurView: require('react-native').View,
  ProgressiveBlurView: require('react-native').View,
}));
jest.mock('@react-native-async-storage/async-storage', () => {
  const storage = {
    getItem: jest.fn().mockResolvedValue(null),
    setItem: jest.fn().mockResolvedValue(undefined),
  };
  return { createAsyncStorage: () => storage };
});
