import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../App';

// Create a test query client
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

// Mock fetch for tests
global.fetch = jest.fn(() =>
  Promise.resolve({
    json: () => Promise.resolve([]),
  })
);

test('renders TODO App heading', async () => {
  const testQueryClient = createTestQueryClient();

  render(
    <QueryClientProvider client={testQueryClient}>
      <App />
    </QueryClientProvider>
  );

  const headingElement = await screen.findByText(/TODO App/i);
  expect(headingElement).toBeInTheDocument();
});

test('should delete a todo when delete button is clicked', async () => {
  const testQueryClient = createTestQueryClient();
  const mockTodos = [
    { id: 1, title: 'Test Todo', completed: false },
    { id: 2, title: 'Another Todo', completed: false },
  ];

  // Mock initial fetch to return todos
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve(mockTodos),
      ok: true,
    })
  );

  render(
    <QueryClientProvider client={testQueryClient}>
      <App />
    </QueryClientProvider>
  );

  // Wait for todos to load
  await waitFor(() => {
    expect(screen.getByText('Test Todo')).toBeInTheDocument();
  });

  // Mock delete request
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve({}),
      ok: true,
    })
  );

  // Mock fetch after delete to return updated list
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve([mockTodos[1]]),
      ok: true,
    })
  );

  // Find and click delete button for first todo
  const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
  await userEvent.click(deleteButtons[0]);

// Verify DELETE request was made with correct ID
await waitFor(() => {
  const deleteCalls = global.fetch.mock.calls.filter(
    call => call[1]?.method === 'DELETE'
  );
  expect(deleteCalls.length).toBe(1);
});

// Verify the URL contains the correct ID
const deleteCalls = global.fetch.mock.calls.filter(
  call => call[1]?.method === 'DELETE'
);
expect(deleteCalls[0][0]).toContain('/api/todos/1');
});
test('should edit a todo when edit button is clicked and saved', async () => {
  const testQueryClient = createTestQueryClient();
  const mockTodos = [
    { id: 1, title: 'Original Title', completed: false },
  ];

  // Mock initial fetch
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve(mockTodos),
      ok: true,
    })
  );

  render(
    <QueryClientProvider client={testQueryClient}>
      <App />
    </QueryClientProvider>
  );

  // Wait for todo to load
  await waitFor(() => {
    expect(screen.getByText('Original Title')).toBeInTheDocument();
  });

  // Click edit button
  const editButton = screen.getByRole('button', { name: /edit/i });
  await userEvent.click(editButton);

  // Should show input field with current title
  const editInput = await screen.findByDisplayValue('Original Title');
  expect(editInput).toBeInTheDocument();

  // Clear and type new title
  await userEvent.clear(editInput);
  await userEvent.type(editInput, 'Updated Title');

  // Mock PUT/PATCH request
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve({ id: 1, title: 'Updated Title', completed: false }),
      ok: true,
    })
  );

  // Mock refetch after update
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve([{ id: 1, title: 'Updated Title', completed: false }]),
      ok: true,
    })
  );

  // Find and click save button
  const saveButton = screen.getByRole('button', { name: /save/i });
  await userEvent.click(saveButton);

  // Verify PUT/PATCH request was made
  await waitFor(() => {
    const updateCalls = global.fetch.mock.calls.filter(
      call => call[1]?.method === 'PUT' || call[1]?.method === 'PATCH'
    );
    expect(updateCalls.length).toBeGreaterThan(0);
  });
});

test('should display correct stats for incomplete and completed todos', async () => {
  const testQueryClient = createTestQueryClient();
  const mockTodos = [
    { id: 1, title: 'Todo 1', completed: false },
    { id: 2, title: 'Todo 2', completed: false },
    { id: 3, title: 'Todo 3', completed: true },
    { id: 4, title: 'Todo 4', completed: true },
    { id: 5, title: 'Todo 5', completed: true },
  ];

  // Mock fetch to return todos
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve(mockTodos),
      ok: true,
    })
  );

  render(
    <QueryClientProvider client={testQueryClient}>
      <App />
    </QueryClientProvider>
  );

// Wait for todos to load and stats to update
await waitFor(() => {
  expect(screen.getByText('2 items left')).toBeInTheDocument();
});
expect(screen.getByText('3 completed')).toBeInTheDocument()});

test('should display empty state message when no todos exist', async () => {
  const testQueryClient = createTestQueryClient();

  // Mock fetch to return empty array
  global.fetch.mockImplementationOnce(() =>
    Promise.resolve({
      json: () => Promise.resolve([]),
      ok: true,
    })
  );

  render(
    <QueryClientProvider client={testQueryClient}>
      <App />
    </QueryClientProvider>
  );

  // Wait for loading to complete and empty state to appear
  await waitFor(() => {
    expect(screen.getByText(/no todos yet/i)).toBeInTheDocument();
  });
});

test('should display error message when API fails', async () => {
  const testQueryClient = createTestQueryClient();

  // Mock fetch to reject/fail
  global.fetch.mockImplementationOnce(() =>
    Promise.reject(new Error('Failed to fetch'))
  );

  render(
    <QueryClientProvider client={testQueryClient}>
      <App />
    </QueryClientProvider>
  );

  // Wait for error message to appear
  await waitFor(() => {
    expect(screen.getByText(/error loading todos/i)).toBeInTheDocument();
  });
});

afterEach(() => {
  jest.clearAllMocks();
});
