# High-Level Architectural Analysis

## System Overview
The Virtual Stock Market simulates stock trading in an educational environment, allowing users to trade stocks and engage in market strategies without financial risk.

## Architecture Layers Diagram
![Architecture Layers Diagram](path/to/architecture-diagram.png)

## Database Schema
- **Users Table**  
  - user_id: Primary Key  
  - username: VARCHAR  
  - password_hash: VARCHAR  
  - email: VARCHAR  

- **Stocks Table**  
  - stock_id: Primary Key  
  - stock_name: VARCHAR  
  - stock_price: DECIMAL  
  - market_cap: DECIMAL  

- **Transactions Table**  
  - transaction_id: Primary Key  
  - user_id: Foreign Key  
  - stock_id: Foreign Key  
  - quantity: INTEGER  
  - transaction_type: ENUM('buy', 'sell')  

## API Endpoints
- **GET /api/stocks** - Retrieve available stocks.
- **POST /api/trade** - Execute a trade transaction.
- **GET /api/user/{id}/portfolio** - Get user's stock portfolio.

## Business Logic
- Trading is only allowed when the market is open.
- Users can only trade stocks that are available in the system.

## Frontend Architecture
Utilizes React.js with Redux for state management.

## Security Considerations
- User data is encrypted both in transit and at rest.
- Two-factor authentication for user login.

## Data Flow Examples
1. User logs in and requests the current stock prices.
2. The frontend makes an API call to the backend, which queries the database and returns stock data.

## Deployment Structure
The application is containerized using Docker and deployed on AWS using ECS for orchestration.