/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { httpClient } from '../src/shared/api/httpClient';

jest.mock('../src/shared/api/httpClient', () => ({
  httpClient: { get: jest.fn() },
}));
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

test('renders a product from the first page and searches after 300 ms', async () => {
  jest.useFakeTimers();
  const get = jest.mocked(httpClient.get);
  get.mockResolvedValue({
    data: {
      products: [
        {
          id: 1,
          title: 'Phone',
          price: 42,
          description: 'Good',
          images: [],
          thumbnail: '',
        },
      ],
      skip: 0,
      total: 1,
    },
  });
  let app!: ReactTestRenderer.ReactTestRenderer;
  try {
    await ReactTestRenderer.act(async () => {
      app = ReactTestRenderer.create(<App />);
    });
    expect(
      app.root.findAllByProps({ children: 'Phone' }).length,
    ).toBeGreaterThan(0);
    const input = app.root.findAllByProps({
      placeholder: 'Buscar por título',
    })[0];
    await ReactTestRenderer.act(async () => {
      input.props.onChangeText('pho');
    });
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(299);
    });
    expect(get).toHaveBeenCalledTimes(1);
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(get).toHaveBeenLastCalledWith(
      '/products/search',
      expect.objectContaining({
        params: expect.objectContaining({ q: 'pho' }),
      }),
    );
  } finally {
    await ReactTestRenderer.act(async () => {
      app?.unmount();
    });
    jest.useRealTimers();
  }
});
