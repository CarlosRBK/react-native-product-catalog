import { fireEvent, render, screen } from '@testing-library/react-native';
import { ProductGallery } from './ProductGallery';
import { Dimensions } from 'react-native';

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

test('actualiza la posición al deslizar y omite fotos repetidas o vacías', async () => {
  await render(
    <ProductGallery
      images={['a', '', 'a', 'b']}
      thumbnail="thumb"
      title="Teléfono"
    />,
  );
  const gallery = screen.getByLabelText('Teléfono, foto 1 de 2');
  const { width } = Dimensions.get('window');
  expect(gallery.props.contentOffset.x).toBe(width);
  await fireEvent(gallery, 'momentumScrollEnd', {
    nativeEvent: { contentOffset: { x: 2 * width } },
  });
  expect(screen.getByLabelText('Teléfono, foto 2 de 2')).toBeOnTheScreen();
  await fireEvent(gallery, 'momentumScrollEnd', {
    nativeEvent: { contentOffset: { x: 3 * width } },
  });
  expect(screen.getByLabelText('Teléfono, foto 1 de 2')).toBeOnTheScreen();
  await fireEvent(gallery, 'momentumScrollEnd', {
    nativeEvent: { contentOffset: { x: 0 } },
  });
  expect(screen.getByLabelText('Teléfono, foto 2 de 2')).toBeOnTheScreen();
});

test('usa la miniatura sin carrusel cuando no hay fotos', async () => {
  await render(
    <ProductGallery images={[]} thumbnail="thumb" title="Teléfono" />,
  );
  expect(screen.getByLabelText('Teléfono')).toBeOnTheScreen();
  expect(screen.queryByLabelText(/foto 1 de/)).toBeNull();
});
