-- ============================================================
-- Virtual Stock Trading Platform — Database Schema
-- Run this entire file once in MySQL Workbench
-- ============================================================

-- Create and select the database
CREATE DATABASE IF NOT EXISTS stock_platform;
USE stock_platform;

-- ============================================================
-- TABLE 1: users
-- Stores every registered user
-- ============================================================
CREATE TABLE users (
    id          INT AUTO_INCREMENT PRIMARY KEY,  -- unique ID for each user
    name        VARCHAR(100) NOT NULL,            -- full name
    email       VARCHAR(150) NOT NULL UNIQUE,     -- email must be unique (no duplicates)
    password    VARCHAR(255) NOT NULL,            -- we store a HASHED password, never plain text
    balance     DECIMAL(15,2) NOT NULL DEFAULT 100000.00,  -- virtual wallet, starts at ₹1,00,000
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE 2: stocks
-- Master list of all available stocks
-- ============================================================
CREATE TABLE stocks (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    symbol      VARCHAR(20) NOT NULL UNIQUE,      -- e.g. "TCS", "INFY", "AAPL"
    name        VARCHAR(100) NOT NULL,             -- e.g. "Tata Consultancy Services"
    price       DECIMAL(10,2) NOT NULL,            -- current price per share
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE 3: portfolio
-- What each user currently owns
-- ============================================================
CREATE TABLE portfolio (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT NOT NULL,
    stock_id    INT NOT NULL,
    quantity    INT NOT NULL DEFAULT 0,
    avg_price   DECIMAL(10,2) NOT NULL,  -- average price they paid (for profit/loss calc)
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Foreign keys: link to users and stocks tables
    FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE,

    -- A user can only have ONE row per stock (no duplicates)
    UNIQUE KEY unique_user_stock (user_id, stock_id),

    -- Quantity can never go negative
    CONSTRAINT chk_quantity CHECK (quantity >= 0)
);

-- ============================================================
-- TABLE 4: transactions
-- Permanent history of every buy and sell
-- ============================================================
CREATE TABLE transactions (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    stock_id        INT NOT NULL,
    type            ENUM('buy', 'sell') NOT NULL,   -- only 'buy' or 'sell' allowed
    quantity        INT NOT NULL,
    price_per_share DECIMAL(10,2) NOT NULL,          -- price at the time of trade
    total_amount    DECIMAL(15,2) NOT NULL,           -- quantity × price
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE,

    -- Quantity must be positive
    CONSTRAINT chk_tx_quantity CHECK (quantity > 0)
);

-- ============================================================
-- TABLE 5: watchlist (bonus)
-- Stocks a user is watching
-- ============================================================
CREATE TABLE watchlist (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    stock_id   INT NOT NULL,
    added_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE,

    UNIQUE KEY unique_watchlist (user_id, stock_id)
);

-- ============================================================
-- SAMPLE DATA — Insert some stocks to get started
-- ============================================================
INSERT INTO stocks (symbol, name, price) VALUES
    ('TCS',    'Tata Consultancy Services', 3450.50),
    ('INFY',   'Infosys Limited',           1520.75),
    ('AAPL',   'Apple Inc.',                17800.00),
    ('RELIANCE','Reliance Industries',       2890.25),
    ('HDFCBANK','HDFC Bank',                1670.00),
    ('WIPRO',  'Wipro Limited',              450.30),
    ('GOOGL',  'Alphabet Inc.',             13200.00),
    ('MSFT',   'Microsoft Corporation',     35600.00);

-- ============================================================
-- TRIGGER 1: After a BUY transaction, deduct money from user balance
-- A trigger is code that runs AUTOMATICALLY when something happens in the DB
-- ============================================================
DELIMITER $$

CREATE TRIGGER after_buy_transaction
AFTER INSERT ON transactions
FOR EACH ROW
BEGIN
    IF NEW.type = 'buy' THEN
        -- Deduct total amount from user's balance
        UPDATE users 
        SET balance = balance - NEW.total_amount 
        WHERE id = NEW.user_id;

        -- Add to portfolio (INSERT if first time, UPDATE if already owns)
        INSERT INTO portfolio (user_id, stock_id, quantity, avg_price)
        VALUES (NEW.user_id, NEW.stock_id, NEW.quantity, NEW.price_per_share)
        ON DUPLICATE KEY UPDATE
            avg_price = ((avg_price * quantity) + (NEW.price_per_share * NEW.quantity)) / (quantity + NEW.quantity),
            quantity  = quantity + NEW.quantity;
    END IF;
END$$

-- ============================================================
-- TRIGGER 2: After a SELL transaction, add money to user balance
-- ============================================================
CREATE TRIGGER after_sell_transaction
AFTER INSERT ON transactions
FOR EACH ROW
BEGIN
    IF NEW.type = 'sell' THEN
        -- Add money back to user's balance
        UPDATE users 
        SET balance = balance + NEW.total_amount 
        WHERE id = NEW.user_id;

        -- Reduce quantity in portfolio
        UPDATE portfolio 
        SET quantity = quantity - NEW.quantity
        WHERE user_id = NEW.user_id AND stock_id = NEW.stock_id;

        -- Remove stock from portfolio if quantity reaches 0
        DELETE FROM portfolio
        WHERE user_id = NEW.user_id AND stock_id = NEW.stock_id AND quantity = 0;
    END IF;
END$$

DELIMITER ;

-- ============================================================
-- STORED PROCEDURE: Get a user's full portfolio with current values
-- ============================================================
DELIMITER $$

CREATE PROCEDURE GetUserPortfolio(IN userId INT)
BEGIN
    SELECT 
        s.symbol,
        s.name,
        p.quantity,
        p.avg_price,
        s.price AS current_price,
        (p.quantity * s.price) AS current_value,
        ((s.price - p.avg_price) * p.quantity) AS profit_loss
    FROM portfolio p
    JOIN stocks s ON p.stock_id = s.id
    WHERE p.user_id = userId AND p.quantity > 0
    ORDER BY current_value DESC;
END$$

DELIMITER ;