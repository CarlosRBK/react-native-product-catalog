import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../App';
import { httpClient } from '../src/shared/api/httpClient';

jest.mock('../src/shared/api/httpClient', () => ({
  httpClient: { get: jest.fn() },
}));
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const get = jest.mocked(httpClient.get);
const product = {
  id: 1,
  title: 'Phone',
  price: 42,
  description: 'Teléfono de prueba',
  images: [],
  thumbnail: '',
};

beforeEach(() => {
  get.mockReset().mockResolvedValue({
    data: { products: [product], skip: 0, total: 1 },
  });
});

test('espera 300 ms desde la última tecla antes de buscar', async () => {
  jest.useFakeTimers();
  try {
    await render(<App />);
    expect(screen.getByRole('header', { name: 'Productos.' })).toBeVisible();
    expect(screen.getByText('Phone')).toBeVisible();
    const input = screen.getByPlaceholderText('Buscar por título');
    await fireEvent.changeText(input, 'ph');
    await act(() => {
      jest.advanceTimersByTime(200);
    });
    await fireEvent.changeText(input, 'pho');
    await act(() => {
      jest.advanceTimersByTime(299);
    });
    expect(get).toHaveBeenCalledTimes(1);
    await act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(get).toHaveBeenLastCalledWith(
      '/products/search',
      expect.objectContaining({
        params: expect.objectContaining({ q: 'pho' }),
      }),
    );
  } finally {
    jest.useRealTimers();
  }
});

test('muestra la carga hasta recibir la primera página', async () => {
  let finish!: () => void;
  get.mockImplementationOnce(
    () =>
      new Promise(resolve => {
        finish = () =>
          resolve({ data: { products: [product], skip: 0, total: 1 } });
      }),
  );
  await render(<App />);
  expect(
    screen.getByRole('progressbar', { name: 'Cargando productos' }),
  ).toBeVisible();
  expect(screen.queryByText('Sin resultados')).toBeNull();
  await act(async () => finish());
  expect(screen.queryByLabelText('Cargando productos')).toBeNull();
  expect(screen.getByText('Phone')).toBeVisible();
});

test('recupera el catálogo después de un error de red', async () => {
  get.mockRejectedValueOnce(new Error('Sin conexión'));
  await render(<App />);
  expect(
    screen.getByText('No se pudieron cargar los productos.'),
  ).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
  expect(screen.getByText('Phone')).toBeVisible();
  expect(screen.queryByText('Reintentar')).toBeNull();
});

test('permite guardar un producto y quitarlo desde Favoritos', async () => {
  await render(<App />);
  await fireEvent.press(screen.getByLabelText('Agregar a favoritos: Phone'));
  await fireEvent.press(screen.getByRole('tab', { name: 'Favoritos' }));
  expect(
    screen.getByRole('tab', { name: 'Favoritos', selected: true }),
  ).toBeOnTheScreen();
  expect(screen.getByText('Phone')).toBeOnTheScreen();
  await fireEvent.press(screen.getByLabelText('Quitar de favoritos: Phone'));
  expect(screen.getByText('Aún no tenés favoritos')).toBeOnTheScreen();
  expect(screen.queryByText('Phone')).toBeNull();
  expect(screen.getByText('Ya no está en favoritos')).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Deshacer' }));
  expect(screen.getByText('Phone')).toBeOnTheScreen();
  expect(screen.queryByText('Deshacer')).toBeNull();
  await fireEvent.press(screen.getByLabelText('Quitar de favoritos: Phone'));
});

test('reinicia el plazo al cambiar de favorito y oculta Deshacer a los cuatro segundos', async () => {
  jest.useFakeTimers();
  try {
    await render(<App />);
    await fireEvent.press(screen.getByLabelText('Agregar a favoritos: Phone'));
    expect(screen.getByText('Guardado en favoritos')).toBeVisible();
    await act(() => {
      jest.advanceTimersByTime(3000);
    });
    await fireEvent.press(screen.getByLabelText('Quitar de favoritos: Phone'));
    await act(() => {
      jest.advanceTimersByTime(3999);
    });
    expect(screen.getByText('Deshacer')).toBeVisible();
    await act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(screen.queryByText('Deshacer')).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});
