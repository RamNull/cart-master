# Cart Service Unit Tests

## Test Coverage Summary

All unit tests are passing with excellent coverage:

- **Total Tests**: 61 passed
- **Test Suites**: 3 passed
- **Overall Coverage**: 98.91% statements, 97.43% branches, 100% functions, 100% lines

## Test Structure

```
test/
└── unit/
    ├── middleware/
    │   └── error.middleware.test.ts    (9 tests)
    ├── repository/
    │   └── cart.repository.test.ts     (22 tests)
    └── utils/
        └── validation.test.ts          (30 tests)
```

## Test Files

### 1. `test/unit/repository/cart.repository.test.ts` (22 tests)

Tests for the in-memory cart repository covering all CRUD operations:

- **createCart**: Empty carts, carts with userId/currency, carts with initial items, total calculation
- **getCart**: Retrieving existing carts, handling non-existent carts
- **deleteCart**: Deleting existing carts, handling non-existent carts
- **addItem**: Adding new items, updating quantity for existing SKUs, updating prices, error cases
- **updateItem**: Updating quantities, recalculating totals, error cases
- **removeItem**: Removing items, updating totals, handling edge cases

### 2. `test/unit/utils/validation.test.ts` (30 tests)

Comprehensive validation testing for all input validation functions:

- **validateCartCreate**: Valid data acceptance, invalid currency/userId/items validation
- **validateCartItemCreate**: Required fields validation, type validation, boundary testing (price >= 0, quantity >= 1, integer validation)
- **validateUpdateQuantity**: Quantity validation, type checking, boundary testing

### 3. `test/unit/middleware/error.middleware.test.ts` (9 tests)

Error handling middleware tests:

- **AppError**: Creation with/without details, inheritance from Error
- **errorHandler**: Handling AppError with proper status codes, handling unexpected errors, logging behavior

## Coverage Details

| File                  | Statements | Branches | Functions | Lines |
|-----------------------|------------|----------|-----------|-------|
| error.middleware.ts   | 100%       | 100%     | 100%      | 100%  |
| cart.repository.ts    | 98.07%     | 91.66%   | 100%      | 100%  |
| validation.ts         | 100%       | 100%     | 100%      | 100%  |

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Framework

- **Framework**: Jest 29.5.0
- **TypeScript Support**: ts-jest 29.1.0
- **Test Environment**: Node.js

## Key Testing Patterns

1. **Arrange-Act-Assert**: Clear test structure with setup, execution, and assertion phases
2. **Edge Case Coverage**: Testing boundary conditions (empty strings, negative numbers, zero values)
3. **Error Path Testing**: Comprehensive testing of validation failures and error conditions
4. **Mocking**: Express request/response mocking for middleware tests
5. **Isolation**: Each test has fresh repository instance via `beforeEach`

## Test Categories

### Happy Path Tests
- Valid data acceptance
- Successful CRUD operations
- Correct calculations

### Edge Cases
- Empty carts
- Zero prices
- Minimum/maximum quantities
- Removing all items

### Error Cases
- Invalid data types
- Missing required fields
- Negative values
- Non-existent resources
- Boundary violations

## Files Not Tested

The following files are excluded from coverage (as configured in jest.config.js):
- `src/server.ts` - Application entry point (integration testing scope)
- `src/routes/cart.routes.ts` - Express routes (integration testing scope)
- `src/models/cart.model.ts` - TypeScript interfaces (no runtime logic)
